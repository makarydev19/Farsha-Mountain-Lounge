/**
 * Builds the day's bookings as an .xlsx. Used in the browser by the Studio download button, and on the
 * server for the file attached to each booking email (no browser APIs in buildDayXlsx).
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
  instagram?: string
  note?: string
  staffNote?: string
  createdAt?: string
}

export type ExportSlot = { key: string; label: string; capacity: number; active?: boolean }
export type SlotGroup<T extends ExportBooking = ExportBooking> = { key: string; label: string; capacity: number | null; rows: T[] }

/**
 * Groups a day's bookings by slot: every offered slot, plus slots that are switched off or were
 * deleted from the settings but still hold bookings that day (labelled from the stored snapshot).
 */
export function groupBySlot<T extends ExportBooking>(slots: ExportSlot[], bookings: T[]): SlotGroup<T>[] {
  const known = new Set(slots.map(s => s.key))
  const groups: SlotGroup<T>[] = slots
    .map(s => ({ key: s.key, label: s.label, capacity: s.capacity as number | null, rows: bookings.filter(b => b.slotKey === s.key), active: s.active !== false }))
    .filter(g => g.active || g.rows.length)
    .map(({ active, ...g }) => (active ? g : { ...g, label: `${g.label} (not offered)` }))
  const orphans = new Map<string, SlotGroup<T>>()
  for (const b of bookings) {
    const key = b.slotKey ?? 'unknown'
    if (known.has(key)) continue
    if (!orphans.has(key)) orphans.set(key, { key, label: b.slotLabel ? `${b.slotLabel} (old slot)` : 'Other time', capacity: null, rows: [] })
    orphans.get(key)!.rows.push(b)
  }
  return [...groups, ...[...orphans.values()].sort((a, b) => (a.rows[0]?.slotStart ?? '').localeCompare(b.rows[0]?.slotStart ?? ''))]
}

const persons = (rows: ExportBooking[]) => rows.filter(b => b.status !== 'cancelled').reduce((n, b) => n + (b.persons ?? 0), 0)

const cairoTime = (iso?: string) =>
  iso
    ? new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Cairo', dateStyle: 'short', timeStyle: 'short' }).format(new Date(iso))
    : ''

export async function buildDayXlsx(date: string, slots: ExportSlot[], bookings: ExportBooking[]) {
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
    { header: 'Instagram', key: 'instagram', width: 34 },
    { header: 'Status', key: 'status', width: 11 },
    { header: 'Reference', key: 'ref', width: 11 },
    { header: 'Guest note', key: 'note', width: 34 },
    { header: 'Staff note', key: 'staffNote', width: 24 },
    { header: 'Booked at (Sharm)', key: 'createdAt', width: 17 }
  ]
  const header = ws.getRow(1)
  header.font = { bold: true, color: { argb: 'FFF4EAD5' } }
  header.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF23306B' } }

  const groups = groupBySlot(slots, bookings)
  for (const g of groups) {
    const rows = [...g.rows].sort((a, b) => (a.createdAt ?? '').localeCompare(b.createdAt ?? ''))
    for (const b of rows) {
      const row = ws.addRow({
        date: b.date,
        slot: g.label,
        name: b.name ?? '',
        persons: b.persons ?? 0,
        // Strings on purpose: phone numbers must stay text (no "+20…" turned into a number or formula).
        phone: b.phone ?? '',
        email: b.email ?? '',
        instagram: b.instagram ?? '',
        status: b.status ?? 'confirmed',
        ref: b.ref ?? '',
        note: b.note ?? '',
        staffNote: b.staffNote ?? '',
        createdAt: cairoTime(b.createdAt)
      })
      if (b.status === 'cancelled') row.font = { strike: true, color: { argb: 'FF8A8A8A' } }
    }
  }

  ws.addRow({})
  const totalTitle = ws.addRow({ slot: 'Totals', name: 'Booked persons / capacity' })
  totalTitle.font = { bold: true }
  for (const g of groups) {
    const booked = persons(g.rows)
    ws.addRow({ slot: g.label, name: g.capacity === null ? `${booked}` : `${booked} / ${g.capacity}`, persons: booked })
  }
  const all = persons(bookings)
  const totalRow = ws.addRow({ slot: 'All day', persons: all })
  totalRow.font = { bold: true }

  return wb.xlsx.writeBuffer()
}

export async function downloadDayXlsx(date: string, slots: ExportSlot[], bookings: ExportBooking[]) {
  const buffer = await buildDayXlsx(date, slots, bookings)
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
