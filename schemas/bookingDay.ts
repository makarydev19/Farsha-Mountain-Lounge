import { defineField, defineType } from 'sanity'

/**
 * Close (or re-open) beach bookings for one date. `liveEdit` = the toggle applies instantly,
 * no Publish button. Easiest from Studio → "Beach bookings" tool → "Close this day".
 * These documents are public (they hold no guest data), so never put personal details in "Note".
 */
const bookingDay = defineType({
  name: 'bookingDay',
  title: 'Booking day (closure)',
  type: 'document',
  liveEdit: true,
  fields: [
    defineField({ name: 'date', title: 'Date', type: 'date', validation: Rule => Rule.required() }),
    defineField({
      name: 'closed',
      title: 'Closed for online booking',
      type: 'boolean',
      initialValue: true,
      description: 'On = guests cannot book this date (fully booked, private event, weather…). Takes effect immediately.'
    }),
    defineField({ name: 'note', title: 'Note (internal, no personal data)', type: 'string' })
  ],
  orderings: [{ title: 'Date', name: 'date', by: [{ field: 'date', direction: 'asc' }] }],
  preview: {
    select: { date: 'date', closed: 'closed', note: 'note' },
    prepare: ({ date, closed, note }) => ({
      title: `${date ?? 'No date'}: ${closed ? 'CLOSED' : 'open'}`,
      subtitle: note
    })
  }
})

export default bookingDay
