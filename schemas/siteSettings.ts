import { defineField, defineType } from 'sanity'

/**
 * One editable document for venue details the website shows in "Find us".
 * Anything left empty falls back to the copy in src/content/site.ts
 * (which points guests to Instagram instead of inventing details).
 */
const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Site settings',
  type: 'document',
  fields: [
    defineField({ name: 'hoursEn', title: 'Opening hours (English)', type: 'string', description: 'e.g. "Daily, 9 am – 2 am". Leave empty to show "Ask us on Instagram".' }),
    defineField({ name: 'hoursAr', title: 'Opening hours (Arabic)', type: 'string' }),
    defineField({ name: 'phone', title: 'Phone', type: 'string', description: 'International format, e.g. +20 …' }),
    defineField({ name: 'whatsapp', title: 'WhatsApp number', type: 'string', description: 'Digits only with country code, e.g. 2010…' }),
    defineField({ name: 'email', title: 'Email', type: 'string' }),
    defineField({ name: 'mapUrl', title: 'Google Maps link', type: 'url', description: 'Optional exact pin. Defaults to a Google Maps search for "Farsha Mountain Lounge".' }),
    defineField({ name: 'noticeEn', title: 'Notice (English)', type: 'string', description: 'Optional short announcement shown under the hero.' }),
    defineField({ name: 'noticeAr', title: 'Notice (Arabic)', type: 'string' })
  ],
  preview: { prepare: () => ({ title: 'Site settings' }) }
})

export default siteSettings
