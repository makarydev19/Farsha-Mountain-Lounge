import { defineField, defineType } from 'sanity'

/**
 * A beach booking made on /reservations.
 *
 * PRIVACY: bookings are only ever created by the server with an ID under the `booking.` path
 * (e.g. `booking.3f2c…`). Sanity never serves sub-path IDs from a public dataset without a token,
 * so names and phone numbers are not readable through the public API. "Create new" and "Duplicate"
 * are disabled for this type in sanity.config.ts because they would mint public root-path IDs.
 * `liveEdit` means changes (e.g. status → cancelled) apply immediately, without a draft/publish step.
 */
const booking = defineType({
  name: 'booking',
  title: 'Beach booking',
  type: 'document',
  liveEdit: true,
  fields: [
    defineField({ name: 'ref', title: 'Reference', type: 'string', readOnly: true }),
    defineField({
      name: 'status',
      title: 'Status',
      type: 'string',
      initialValue: 'confirmed',
      options: {
        list: [
          { title: 'Confirmed', value: 'confirmed' },
          { title: 'Arrived', value: 'arrived' },
          { title: 'No-show', value: 'noshow' },
          { title: 'Cancelled (frees the spots)', value: 'cancelled' }
        ],
        layout: 'radio',
        direction: 'horizontal'
      },
      description: 'Set to "Cancelled" to free the spots for other guests.'
    }),
    defineField({ name: 'date', title: 'Date', type: 'date', validation: Rule => Rule.required() }),
    defineField({ name: 'slotLabel', title: 'Time slot', type: 'string', readOnly: true }),
    defineField({ name: 'slotKey', title: 'Slot id', type: 'string', readOnly: true, hidden: true }),
    defineField({ name: 'slotStart', title: 'Slot start', type: 'string', readOnly: true, hidden: true }),
    defineField({ name: 'persons', title: 'Persons', type: 'number', validation: Rule => Rule.required().integer().min(1) }),
    defineField({ name: 'name', title: 'Name', type: 'string', validation: Rule => Rule.required() }),
    defineField({ name: 'phone', title: 'Phone / WhatsApp', type: 'string' }),
    defineField({ name: 'email', title: 'Email', type: 'string' }),
    defineField({ name: 'note', title: 'Guest note', type: 'text', rows: 3 }),
    defineField({ name: 'staffNote', title: 'Staff note (internal)', type: 'text', rows: 2 }),
    defineField({ name: 'locale', title: 'Booked on', type: 'string', readOnly: true, options: { list: ['en', 'ar'] } }),
    defineField({ name: 'signedInAs', title: 'Signed in as', type: 'string', readOnly: true, hidden: ({ value }) => !value }),
    defineField({ name: 'createdAt', title: 'Booked at', type: 'datetime', readOnly: true }),
    defineField({ name: 'cancelledAt', title: 'Cancelled by the guest at', type: 'datetime', readOnly: true, hidden: ({ value }) => !value }),
    // Salted hash of the booking IP, only for the 24 h limit. Not reversible.
    defineField({ name: 'ipHash', title: 'Connection id', type: 'string', readOnly: true, hidden: true })
  ],
  orderings: [
    { title: 'Date & time', name: 'dateSlot', by: [{ field: 'date', direction: 'asc' }, { field: 'slotStart', direction: 'asc' }] },
    { title: 'Newest first', name: 'newest', by: [{ field: 'createdAt', direction: 'desc' }] }
  ],
  preview: {
    select: { name: 'name', persons: 'persons', date: 'date', slot: 'slotLabel', status: 'status', ref: 'ref' },
    prepare: ({ name, persons, date, slot, status, ref }) => ({
      title: `${status === 'cancelled' ? '✕ ' : ''}${name ?? 'Guest'} · ${persons ?? '?'} pers.`,
      subtitle: [date, slot, ref, status && status !== 'confirmed' ? String(status).toUpperCase() : null].filter(Boolean).join(' · ')
    })
  }
})

export default booking
