import { defineConfig } from 'sanity'
import { structureTool } from 'sanity/structure'
import { visionTool } from '@sanity/vision'
import { CalendarIcon } from '@sanity/icons/Calendar'
import { schemaTypes } from './schemas'
import { structure } from './studio/structure'
import BookingsTool from './studio/BookingsTool'
import { reviewBookingAction } from './studio/reviewBookingAction'

export default defineConfig({
  name: 'default',
  title: 'Farsha Mountain Lounge',

  // Placeholders keep the config valid at build time; /studio shows a notice when env vars are missing.
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || 'missing-project-id',
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || 'production',

  basePath: '/studio',

  plugins: [structureTool({ structure }), visionTool()],

  // Day view of beach bookings: close a day, see each slot fill up, download the day as .xlsx.
  tools: prev => [...prev, { name: 'bookings', title: 'Beach bookings', icon: CalendarIcon, component: BookingsTool }],

  schema: {
    types: schemaTypes,
    // Bookings are created only by the website under the private `booking.` ID path; a Studio
    // "create new" would mint a public, root-path ID.
    templates: prev => prev.filter(t => t.schemaType !== 'booking')
  },

  document: {
    // Singletons are opened from the structure, never created from the global "+" menu.
    newDocumentOptions: prev => prev.filter(t => !['siteSettings', 'bookingSettings', 'booking'].includes(t.templateId)),
    actions: (prev, ctx) => {
      if (ctx.schemaType === 'booking') return [reviewBookingAction, ...prev.filter(a => a.action !== 'duplicate')]
      if (ctx.schemaType === 'siteSettings' || ctx.schemaType === 'bookingSettings') {
        return prev.filter(a => a.action !== 'duplicate' && a.action !== 'delete')
      }
      return prev
    }
  }
})
