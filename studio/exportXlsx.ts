/**
 * Builds the day's bookings as an .xlsx in the browser (Studio only). Data comes live from the
 * signed-in editor's Studio client, so no extra credentials or HTTP export route are needed.
 */
export type ExportBooking = {
  ref?: string
  status?: string
  date: string
  slotKey?: string
  slotLabel?: string
  slotStart?: string
  persons?: number
  name?: string
  phone?: string
  email?: string
  note?: string
  staffNote?: string
  createdAt?: string
}

export type ExportSlot = { key: string; label: string; capacity: number }

const cairoTime = (iso?: string) =>
  iso
    ? new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Cairo', dateStyle: 'short', timeStyle: 'short' }).format(new Date(iso))
    : ''

export async function downloadDayXlsx(date: string, slots: ExportSlot[], bookings: ExportBooking[]) {
  const mod = await import('exceljs')
  const Workbook = mod.Workbook ?? (mod as unknown as { default: typeof mod }).default.Workbook
  const wb = new Workbook()
  wb.creator = 'Farsha Studio'
  wb.created = new Date()

  const ws = wb.addWorksheet(`Bookings ${date}`, { views: [{ state: 'frozen', ySplit: 1 }] })
  ws.columns = [
    { header: 'Date', key: 'date', width: 12 },
    { header: 'Time slot', key: 'slot', width: 16 },
    { header: 'Name', key: 'name', width: 26 },
    { header: 'Persons', key: 'persons', width: 9 },
    { header: 'Phone / WhatsApp', key: 'phone', width: 18 },
    { header: 'Email', key: 'email', width: 26 },
    { header: 'Status', key: 'status', width: 11 },
    { header: 'Reference', key: 'ref', width: 11 },
    { header: 'Guest note', key: 'note', width: 34 },
    { header: 'Staff note', key: 'staffNote', width: 24 },
    { header: 'Booked at (Sharm)', key: 'createdAt', width: 17 }
  ]
  const header = ws.getRow(1)
  header.font = { bold: true, color: { argb: 'FFF4EAD5' } }
  header.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF23306B' } }

  const order = new Map(slots.map((s, i) => [s.key, i]))
  const sorted = [...bookings].sort(
    (a, b) =>
      (order.get(a.slotKey ?? '') ?? 99) - (order.get(b.slotKey ?? '') ?? 99) ||
      (a.slotStart ?? '').localeCompare(b.slotStart ?? '') ||
      (a.createdAt ?? '').localeCompare(b.createdAt ?? '')
  )
  for (const b of sorted) {
    const row = ws.addRow({
      date: b.date,
      slot: slots.find(s => s.key === b.slotKey)?.label ?? b.slotLabel ?? '',
      name: b.name ?? '',
      persons: b.persons ?? 0,
      // Strings on purpose: phone numbers must stay text (no "+20…" turned into a number or formula).
      phone: b.phone ?? '',
      email: b.email ?? '',
      status: b.status ?? 'confirmed',
      ref: b.ref ?? '',
      note: b.note ?? '',
      staffNote: b.staffNote ?? '',
      createdAt: cairoTime(b.createdAt)
    })
    if (b.status === 'cancelled') row.font = { strike: true, color: { argb: 'FF8A8A8A' } }
  }

  ws.addRow({})
  const totalTitle = ws.addRow({ slot: 'Totals', name: 'Booked persons / capacity' })
  totalTitle.font = { bold: true }
  for (const s of slots) {
    const booked = bookings.filter(b => b.slotKey === s.key && b.status !== 'cancelled').reduce((n, b) => n + (b.persons ?? 0), 0)
    ws.addRow({ slot: s.label, name: `${booked} / ${s.capacity}`, persons: booked })
  }
  const all = bookings.filter(b => b.status !== 'cancelled').reduce((n, b) => n + (b.persons ?? 0), 0)
  const totalRow = ws.addRow({ slot: 'All day', persons: all })
  totalRow.font = { bold: true }

  const buffer = await wb.xlsx.writeBuffer()
  const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `farsha-beach-bookings-${date}.xlsx`
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}
