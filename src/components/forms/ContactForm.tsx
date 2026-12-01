'use client'

import type { Locale } from '@/src/content/site'
import { findUs, notes, t } from '@/src/content/site'
import HandForm from './HandForm'

/** Contact form via EmailJS (same service/template env vars as the previous site). */
export default function ContactForm({ locale }: { locale: Locale }) {
  const submit = async (values: Record<string, string>) => {
    const serviceId = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID
    const templateId = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID
    const publicKey = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY
    if (!serviceId || !templateId || !publicKey) throw new Error('EmailJS is not configured')
    const emailjs = (await import('@emailjs/browser')).default
    await emailjs.send(serviceId, templateId, { name: values.name, email: values.email, message: values.message }, publicKey)
  }
  return (
    <HandForm
      fields={[
        { id: 'name', type: 'text', label: t(findUs.contactName, locale), required: true, autoComplete: 'name' },
        { id: 'email', type: 'email', label: t(findUs.contactEmail, locale), required: true, autoComplete: 'email', placeholder: 'name@example.com' },
        { id: 'message', type: 'textarea', label: t(findUs.contactMessage, locale), required: true }
      ]}
      onSubmit={submit}
      submitText={t(findUs.contactSubmit, locale)}
      sendingText={t(findUs.contactSending, locale)}
      successMessage={t(findUs.contactSuccess, locale)}
      errorMessage={t(findUs.contactError, locale)}
      requiredText={t(findUs.required, locale)}
      invalidEmailText={t(findUs.invalidEmail, locale)}
      starsText={t(notes.stars, locale)}
    />
  )
}
