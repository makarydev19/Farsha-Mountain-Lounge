'use client'

import type { Locale } from '@/src/content/site'
import { findUs, notes, t } from '@/src/content/site'
import HandForm from '../forms/HandForm'

export default function ReviewForm({ locale }: { locale: Locale }) {
  const submit = async (values: Record<string, string>) => {
    const res = await fetch('/api/review', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(values)
    })
    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      throw new Error(data.error || 'Submission failed')
    }
  }
  return (
    <HandForm
      fields={[
        { id: 'rating', type: 'rating', label: t(notes.rating, locale), required: true },
        { id: 'message', type: 'textarea', label: t(notes.message, locale), placeholder: t(notes.messageHint, locale), required: true },
        { id: 'name', type: 'text', label: t(notes.name, locale), required: true, autoComplete: 'name' }
      ]}
      onSubmit={submit}
      submitText={t(notes.submit, locale)}
      sendingText={t(notes.sending, locale)}
      successMessage={t(notes.success, locale)}
      errorMessage={t(notes.error, locale)}
      requiredText={t(findUs.required, locale)}
      invalidEmailText={t(findUs.invalidEmail, locale)}
      starsText={t(notes.stars, locale)}
    />
  )
}
