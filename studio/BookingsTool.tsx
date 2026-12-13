'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useClient } from 'sanity'
import { IntentLink } from 'sanity/router'
import { Badge, Box, Button, Card, Container, Flex, Grid, Heading, Spinner, Stack, Switch, Text, TextInput } from '@sanity/ui'
import { ChevronLeftIcon } from '@sanity/icons/ChevronLeft'
import { ChevronRightIcon } from '@sanity/icons/ChevronRight'
import { DownloadIcon } from '@sanity/icons/Download'
import { RefreshIcon } from '@sanity/icons/Refresh'
import { addDays, cairoNow, isValidDate, normalizeSettings, slotLabel, whatsappLink, type RawSettings } from '@/src/libs/booking/logic'
import { downloadDayXlsx, groupBySlot, type ExportBooking } from './exportXlsx'

type Row = ExportBooking & { _id: string; reviewUrl?: string }
type DayDoc = { _id: string; closed?: boolean }
type Overview = { date: string; persons: number }

type Data = {
  settings: RawSettings
  days: DayDoc[]
  bookings: Row[]
  upcoming: Overview[]
  upcomingClosed: string[]
  pending: Row[]
}

const query = `{
  "settings": *[_id == "bookingSettings"][0]{ enabled, horizonDays, minDaysAhead, maxPersons, slots[]{ _key, start, end, capacity, labelEn, labelAr, active } },
  "days": *[_type == "bookingDay" && date == $date && !(_id in path("drafts.**"))]{ _id, closed },
  "bookings": *[_type == "booking" && _id in path("booking.*") && date == $date] | order(slotStart asc, createdAt asc){
    _id, ref, status, date, slotKey, slotLabel, slotStart, persons, name, phone, email, instagram, note, staffNote, createdAt, reviewUrl
  },
  "pending": *[_type == "booking" && _id in path("booking.*") && status == "pending" && date >= $today] | order(date asc, slotStart asc, createdAt asc){
    _id, ref, status, date, slotLabel, persons, name, phone, instagram, note, createdAt, reviewUrl
  },
  "upcoming": *[_type == "booking" && _id in path("booking.*") && status != "cancelled" && date >= $today && date <= $end]{ date, persons },
  "upcomingClosed": *[_type == "bookingDay" && !(_id in path("drafts.**")) && closed == true && date >= $today && date <= $end].date
}`

const fmtDay = (date: string, opts: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-GB', { ...opts, timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`))

/** Studio tool: one day of beach bookings, per slot, with "Close this day" and "Download .xlsx". */
export default function BookingsTool() {
  const client = useClient({ apiVersion: '2025-01-01' })
  const today = useMemo(() => cairoNow().date, [])
  const [date, setDate] = useState(today)
  const [data, setData] = useState<(Data & { forDate: string }) | null>(null)
  const [busy, setBusy] = useState<'close' | 'xlsx' | null>(null)
  const [error, setError] = useState<string | null>(null)
  const reqId = useRef(0)

  const load = useCallback(async () => {
    const id = ++reqId.current
    try {
      const result = await client.fetch<Data>(query, { date, today, end: addDays(today, 13) })
      if (id === reqId.current) {
        setData({ ...result, forDate: date })
        setError(null)
      }
    } catch (e) {
      if (id === reqId.current) setError((e as Error).message)
    }
  }, [client, date, today])

  useEffect(() => {
    // Initial load + re-load (debounced) whenever a booking or closure changes anywhere.
    let timer: ReturnType<typeof setTimeout> | undefined = setTimeout(load, 0)
    const sub = client
      .listen(`*[_type in ["booking", "bookingDay"]]`, {}, { visibility: 'query', includeResult: false })
      .subscribe(() => {
        clearTimeout(timer)
        timer = setTimeout(load, 600)
      })
    return () => {
      clearTimeout(timer)
      sub.unsubscribe()
    }
  }, [client, load])

  const loading = !data || data.forDate !== date
  const settings = normalizeSettings(data?.settings ?? null)
  const slots = settings.slots.filter(s => s.active !== false)
  const allSlots = settings.slots.map(s => ({ key: s.key, label: slotLabel(s, 'en'), capacity: s.capacity, active: s.active }))
  const closed = Boolean(data?.days.some(d => d.closed))
  const bookings = data?.bookings ?? []
  const groups = groupBySlot(allSlots, bookings)
  const live = bookings.filter(b => b.status !== 'cancelled')
  const totalPersons = live.reduce((n, b) => n + (b.persons ?? 0), 0)
  const totalCapacity = slots.reduce((n, s) => n + s.capacity, 0)

  const toggleClosed = async (next: boolean) => {
    setBusy('close')
    try {
      const docs = data?.days ?? []
      if (docs.length) {
        const tx = client.transaction()
        docs.forEach(d => tx.patch(d._id, p => p.set({ closed: next })))
        await tx.commit()
      } else {
        await client.createIfNotExists({ _id: `bookingDay-${date}`, _type: 'bookingDay', date, closed: next })
      }
      await load()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(null)
    }
  }

  const download = async () => {
    setBusy('xlsx')
    try {
      // Re-read right before exporting so the sheet is never stale.
      const fresh = await client.fetch<Data>(query, { date, today, end: addDays(today, 13) })
      const s = normalizeSettings(fresh.settings)
      await downloadDayXlsx(
        date,
        s.slots.map(x => ({ key: x.key, label: slotLabel(x, 'en'), capacity: x.capacity, active: x.active })),
        fresh.bookings
      )
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(null)
    }
  }

  const upcomingByDate = new Map<string, number>()
  for (const u of data?.upcoming ?? []) upcomingByDate.set(u.date, (upcomingByDate.get(u.date) ?? 0) + (u.persons ?? 0))
  const upcomingClosed = new Set(data?.upcomingClosed ?? [])

  return (
    <Container width={4} paddingX={4} paddingY={5}>
      <Stack gap={5}>
        <Flex align='center' gap={3} wrap='wrap' justify='space-between'>
          <Stack gap={3}>
            <Heading size={3}>Beach bookings</Heading>
            <Text muted size={1}>
              Live from the website. Times are Sharm El-Sheikh time. Today is {fmtDay(today, { weekday: 'long', day: 'numeric', month: 'long' })}.
            </Text>
          </Stack>
          <Flex gap={2} align='center'>
            <Button icon={ChevronLeftIcon} mode='ghost' aria-label='Previous day' onClick={() => setDate(d => addDays(d, -1))} />
            <TextInput
              type='date'
              value={date}
              onChange={e => isValidDate(e.currentTarget.value) && setDate(e.currentTarget.value)}
              style={{ minWidth: 160 }}
            />
            <Button icon={ChevronRightIcon} mode='ghost' aria-label='Next day' onClick={() => setDate(d => addDays(d, 1))} />
            <Button text='Today' mode='ghost' onClick={() => setDate(today)} disabled={date === today} />
            <Button icon={RefreshIcon} mode='bleed' aria-label='Refresh' onClick={load} />
          </Flex>
        </Flex>

        {/* Next two weeks at a glance */}
        <Flex gap={2} style={{ overflowX: 'auto', paddingBottom: 4 }}>
          {Array.from({ length: 14 }, (_, i) => addDays(today, i)).map(d => (
            <Card
              key={d}
              as='button'
              type='button'
              padding={2}
              radius={2}
              border
              tone={d === date ? 'primary' : upcomingClosed.has(d) ? 'critical' : 'default'}
              onClick={() => setDate(d)}
              style={{ minWidth: 72, cursor: 'pointer', textAlign: 'center' }}
            >
              <Stack gap={2}>
                <Text size={0} muted>{fmtDay(d, { weekday: 'short' })}</Text>
                <Text size={1} weight='semibold'>{fmtDay(d, { day: 'numeric', month: 'short' })}</Text>
                <Text size={0}>{upcomingClosed.has(d) ? 'closed' : `${upcomingByDate.get(d) ?? 0} pers.`}</Text>
              </Stack>
            </Card>
          ))}
        </Flex>

        <Card padding={4} radius={3} shadow={1} tone={closed ? 'critical' : 'positive'}>
          <Flex align='center' gap={4} wrap='wrap' justify='space-between'>
            <Stack gap={3}>
              <Heading size={2}>{fmtDay(date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</Heading>
              <Text size={1}>
                {!settings.enabled
                  ? 'Online booking is switched off for ALL days (Beach booking settings).'
                  : closed
                    ? 'Closed: guests cannot book this day online.'
                    : 'Open: guests can book this day (full slots close by themselves).'}
              </Text>
              <Text size={1} weight='semibold'>
                {totalPersons} / {totalCapacity} persons booked · {live.length} booking{live.length === 1 ? '' : 's'}
              </Text>
            </Stack>
            <Flex gap={3} align='center' wrap='wrap'>
              <Flex as='label' gap={2} align='center' style={{ cursor: 'pointer' }}>
                <Switch checked={closed} disabled={busy !== null || loading} onChange={e => toggleClosed(e.currentTarget.checked)} />
                <Text weight='semibold'>{busy === 'close' ? 'Saving…' : 'Close this day'}</Text>
              </Flex>
              <Button
                icon={DownloadIcon}
                text={busy === 'xlsx' ? 'Preparing…' : 'Download .xlsx'}
                tone='primary'
                disabled={busy !== null || loading}
                onClick={download}
              />
            </Flex>
          </Flex>
        </Card>

        {/* Requests waiting for staff: any day */}
        {(data?.pending.length ?? 0) > 0 && (
          <Card padding={4} radius={3} shadow={1} tone='caution'>
            <Stack gap={4}>
              <Heading size={1}>
                {data!.pending.length} request{data!.pending.length === 1 ? '' : 's'} waiting for confirmation
              </Heading>
              <Text size={1} muted>
                Check the guest’s Instagram, then Review to confirm or decline. The guest is emailed either way. Requests hold their spots until declined.
              </Text>
              {data!.pending.map(b => (
                <Card key={b._id} padding={3} radius={2} border>
                  <Flex gap={3} align='center' justify='space-between' wrap='wrap'>
                    <Stack gap={2}>
                      <Text weight='semibold'>
                        {b.name} · {b.persons} pers.
                      </Text>
                      <Text size={1}>
                        {fmtDay(b.date, { weekday: 'short', day: 'numeric', month: 'short' })} · {b.slotLabel} · {b.ref}
                      </Text>
                      {b.note && <Text size={1} muted>“{b.note}”</Text>}
                    </Stack>
                    <Flex gap={2} wrap='wrap'>
                      {b.instagram && <Button as='a' href={b.instagram} target='_blank' rel='noreferrer' mode='ghost' text='Instagram' />}
                      {b.phone && <Button as='a' href={whatsappLink(b.phone)} target='_blank' rel='noreferrer' mode='ghost' text='WhatsApp' />}
                      {b.reviewUrl && <Button as='a' href={b.reviewUrl} target='_blank' rel='noreferrer' tone='primary' text='Review' />}
                    </Flex>
                  </Flex>
                </Card>
              ))}
            </Stack>
          </Card>
        )}

        {error && (
          <Card padding={3} radius={2} tone='critical'>
            <Text size={1}>{error}</Text>
          </Card>
        )}

        {loading ? (
          <Flex justify='center' padding={5}>
            <Spinner muted />
          </Flex>
        ) : (
          <Grid gridTemplateColumns={[1, 1, groups.length > 2 ? 3 : Math.max(1, groups.length)]} gap={4}>
            {groups.map(s => {
              const rows = s.rows
              const used = rows.filter(b => b.status !== 'cancelled').reduce((n, b) => n + (b.persons ?? 0), 0)
              const full = s.capacity !== null && used >= s.capacity
              return (
                <Card key={s.key} padding={3} radius={3} border>
                  <Stack gap={3}>
                    <Flex align='center' justify='space-between' gap={2}>
                      <Text weight='semibold'>{s.label}</Text>
                      <Badge tone={s.capacity === null ? 'default' : full ? 'critical' : used > s.capacity * 0.75 ? 'caution' : 'positive'}>
                        {s.capacity === null ? used : `${used} / ${s.capacity}`}
                      </Badge>
                    </Flex>
                    {rows.length === 0 && <Text size={1} muted>No bookings yet.</Text>}
                    {rows.map(b => (
                      <Card key={b._id} padding={3} radius={2} tone={b.status === 'cancelled' ? 'transparent' : 'default'} border>
                        <Stack gap={2}>
                          <Flex justify='space-between' gap={2}>
                            <Text size={1} weight='semibold' style={b.status === 'cancelled' ? { textDecoration: 'line-through' } : undefined}>
                              <IntentLink intent='edit' params={{ id: b._id, type: 'booking' }}>
                                {b.name}
                              </IntentLink>
                            </Text>
                            <Text size={1}>{b.persons} pers.</Text>
                          </Flex>
                          {b.phone && (
                            <Text size={1}>
                              <a href={whatsappLink(b.phone)} target='_blank' rel='noreferrer'>
                                {b.phone}
                              </a>
                            </Text>
                          )}
                          {b.instagram && (
                            <Text size={1}>
                              <a href={b.instagram} target='_blank' rel='noreferrer'>
                                Instagram
                              </a>
                            </Text>
                          )}
                          {b.note && <Text size={1} muted>“{b.note}”</Text>}
                          <Text size={0} muted>
                            {b.ref} · {b.status === 'pending' ? 'request: not confirmed yet' : (b.status ?? 'confirmed')}
                            {b.status === 'pending' && b.reviewUrl && (
                              <>
                                {' · '}
                                <a href={b.reviewUrl} target='_blank' rel='noreferrer'>
                                  Review
                                </a>
                              </>
                            )}
                          </Text>
                        </Stack>
                      </Card>
                    ))}
                  </Stack>
                </Card>
              )
            })}
          </Grid>
        )}
        <Box>
          <Text size={1} muted>
            Tip: new requests show at the top until you confirm or decline them. Open a booking to mark it Arrived, No-show or Cancelled (cancelled bookings free their spots). Slots and capacity live in
            “Beach booking settings”.
          </Text>
        </Box>
      </Stack>
    </Container>
  )
}
