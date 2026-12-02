import { defineArrayMember, defineField, defineType } from 'sanity'

const HHMM = /^([01]\d|2[0-3]):([0-5]\d)$/

/** Singleton (`_id: bookingSettings`): time slots, capacity and booking rules for the Beach Lounge. */
const bookingSettings = defineType({
  name: 'bookingSettings',
  title: 'Beach booking settings',
  type: 'document',
  fields: [
    defineField({
      name: 'enabled',
      title: 'Online booking is on',
      type: 'boolean',
      initialValue: true,
      description: 'Switch off to pause ALL online bookings (the form then asks guests to message you).'
    }),
    defineField({
      name: 'slots',
      title: 'Time slots',
      type: 'array',
      description:
        'Each slot has its own capacity (max persons per day). A slot closes by itself when full. Leave empty to use 9–12, 12–3 and 3–6 with 40 persons each.',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'slot',
          fields: [
            defineField({ name: 'start', title: 'Starts (HH:MM, 24h)', type: 'string', initialValue: '09:00', validation: Rule => Rule.required().regex(HHMM, { name: 'HH:MM' }) }),
            defineField({ name: 'end', title: 'Ends (HH:MM, 24h)', type: 'string', initialValue: '12:00', validation: Rule => Rule.required().regex(HHMM, { name: 'HH:MM' }) }),
            defineField({ name: 'capacity', title: 'Capacity (persons)', type: 'number', initialValue: 40, validation: Rule => Rule.required().integer().min(0) }),
            defineField({ name: 'active', title: 'Offered', type: 'boolean', initialValue: true }),
            defineField({ name: 'labelEn', title: 'Label (English, optional)', type: 'string', description: 'Defaults to e.g. "9 am – 12 pm".' }),
            defineField({ name: 'labelAr', title: 'Label (Arabic, optional)', type: 'string', description: 'Defaults to e.g. "٩ ص – ١٢ م".' })
          ],
          preview: {
            select: { start: 'start', end: 'end', capacity: 'capacity', active: 'active' },
            prepare: ({ start, end, capacity, active }) => ({
              title: `${start ?? '?'} – ${end ?? '?'}${active === false ? ' (not offered)' : ''}`,
              subtitle: `${capacity ?? 0} persons`
            })
          }
        })
      ]
    }),
    defineField({
      name: 'minDaysAhead',
      title: 'Book at least … days ahead',
      type: 'number',
      initialValue: 1,
      description: '0 = same-day bookings allowed (a slot closes once it starts). 1 = from tomorrow.',
      validation: Rule => Rule.integer().min(0).max(30)
    }),
    defineField({ name: 'horizonDays', title: 'Booking opens … days ahead', type: 'number', initialValue: 60, validation: Rule => Rule.integer().min(1).max(365) }),
    defineField({
      name: 'maxPersons',
      title: 'Max persons per booking',
      type: 'number',
      initialValue: 10,
      description: 'Bigger groups are asked to message you.',
      validation: Rule => Rule.integer().min(1).max(100)
    })
  ],
  preview: { prepare: () => ({ title: 'Beach booking settings' }) }
})

export default bookingSettings
