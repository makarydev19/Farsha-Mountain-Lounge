import type { StructureResolver } from 'sanity/structure'
import { addDays, cairoNow } from '@/src/libs/booking/logic'

const BOOKINGS = `_type == "booking" && _id in path("booking.*")`
type Sort = { field: string; direction: 'asc' | 'desc' }[]
const HIDDEN = new Set(['siteSettings', 'bookingSettings', 'booking', 'bookingDay'])

export const structure: StructureResolver = S => {
  const today = cairoNow().date
  const tomorrow = addDays(today, 1)

  const byDate: Sort = [{ field: 'date', direction: 'asc' }, { field: 'slotStart', direction: 'asc' }]
  const bookingList = (title: string, filter: string, params: Record<string, string> = {}, ordering: Sort = byDate) =>
    S.documentList()
      .title(title)
      .schemaType('booking')
      .filter(`${BOOKINGS} && ${filter}`)
      .params(params)
      .defaultOrdering(ordering)
      .initialValueTemplates([])
      .apiVersion('2025-01-01')

  return S.list()
    .title('Content')
    .items([
      S.listItem()
        .title('Site settings')
        .id('siteSettings')
        .child(S.document().schemaType('siteSettings').documentId('siteSettings')),
      S.divider(),
      S.listItem()
        .title('Beach bookings')
        .id('beachBookings')
        .child(
          S.list()
            .title('Beach bookings')
            .items([
              S.listItem()
                .title('⏳ Requests to confirm')
                .id('bookingsPending')
                .child(bookingList('Requests to confirm', 'status == "pending"', {}, [{ field: 'createdAt', direction: 'asc' }])),
              S.listItem().title('Today').id('bookingsToday').child(bookingList('Today', 'date == $d', { d: today })),
              S.listItem().title('Tomorrow').id('bookingsTomorrow').child(bookingList('Tomorrow', 'date == $d', { d: tomorrow })),
              S.listItem()
                .title('Upcoming')
                .id('bookingsUpcoming')
                .child(bookingList('Upcoming', 'date >= $d && status != "cancelled"', { d: today })),
              S.listItem()
                .title('Newest first')
                .id('bookingsNewest')
                .child(bookingList('Newest first', 'true', {}, [{ field: 'createdAt', direction: 'desc' }])),
              S.listItem()
                .title('Past')
                .id('bookingsPast')
                .child(bookingList('Past', 'date < $d', { d: today }, [{ field: 'date', direction: 'desc' }])),
              S.listItem().title('Cancelled').id('bookingsCancelled').child(bookingList('Cancelled', 'status == "cancelled"'))
            ])
        ),
      S.listItem()
        .title('Booking days (closures)')
        .id('bookingDays')
        .child(
          S.documentTypeList('bookingDay')
            .title('Booking days (closures)')
            .defaultOrdering([{ field: 'date', direction: 'desc' }])
        ),
      S.listItem()
        .title('Beach booking settings')
        .id('bookingSettings')
        .child(S.document().schemaType('bookingSettings').documentId('bookingSettings')),
      S.divider(),
      ...S.documentTypeListItems().filter(item => !HIDDEN.has(item.getId() ?? ''))
    ])
}
