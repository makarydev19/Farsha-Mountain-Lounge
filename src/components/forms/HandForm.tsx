'use client'

import { useId, useState } from 'react'
import toast from 'react-hot-toast'
import { StarIcon } from '../ui/Icons'
import { cn } from '@/src/libs/utils'

export type FieldDef = {
  id: string
  label: string
  type: 'text' | 'email' | 'textarea' | 'rating'
  placeholder?: string
  required?: boolean
  autoComplete?: string
}

type Props = {
  fields: FieldDef[]
  onSubmit: (values: Record<string, string>) => Promise<void>
  submitText: string
  sendingText: string
  successMessage: string
  errorMessage: string
  requiredText: string
  invalidEmailText: string
  starsText: string
  className?: string
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

/** Shared form: visible labels, blur-first validation, errors clear as soon as the value is fixed. */
export default function HandForm(props: Props) {
  const { fields, onSubmit, submitText, sendingText, successMessage, errorMessage, requiredText, invalidEmailText, starsText, className } = props
  const uid = useId()
  const empty = () => Object.fromEntries(fields.map(f => [f.id, '']))
  const [values, setValues] = useState<Record<string, string>>(empty)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [touched, setTouched] = useState<Record<string, boolean>>({})
  const [loading, setLoading] = useState(false)

  const validate = (f: FieldDef, v: string) => {
    if (f.required && !v.trim()) return `${requiredText} ${f.label.toLowerCase()}.`
    if (f.type === 'email' && v && !EMAIL.test(v)) return invalidEmailText
    return ''
  }

  const change = (f: FieldDef, v: string) => {
    setValues(prev => ({ ...prev, [f.id]: v }))
    if (errors[f.id] && !validate(f, v)) setErrors(prev => ({ ...prev, [f.id]: '' }))
  }
  const blur = (f: FieldDef) => {
    setTouched(prev => ({ ...prev, [f.id]: true }))
    setErrors(prev => ({ ...prev, [f.id]: validate(f, values[f.id]) }))
  }

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const next = Object.fromEntries(fields.map(f => [f.id, validate(f, values[f.id])]))
    setErrors(next)
    setTouched(Object.fromEntries(fields.map(f => [f.id, true])))
    const firstBad = fields.find(f => next[f.id])
    if (firstBad) {
      document.getElementById(`${uid}-${firstBad.id}`)?.focus()
      return
    }
    setLoading(true)
    try {
      await onSubmit(values)
      toast.success(successMessage)
      setValues(empty())
      setTouched({})
    } catch (err) {
      console.error(err)
      toast.error(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={submit} noValidate className={cn('space-y-5', className)}>
      {fields.map(f => {
        const id = `${uid}-${f.id}`
        const err = touched[f.id] ? errors[f.id] : ''
        const describedBy = err ? `${id}-err` : undefined
        return (
          <div key={f.id}>
            {f.type === 'rating' ? (
              <fieldset>
                <legend className='mb-2 font-semibold'>{f.label}</legend>
                <div className='flex gap-1' role='radiogroup' aria-describedby={describedBy}>
                  {[1, 2, 3, 4, 5].map(n => {
                    const active = Number(values[f.id]) >= n
                    return (
                      <button
                        key={n}
                        id={n === 1 ? id : undefined}
                        type='button'
                        role='radio'
                        aria-checked={Number(values[f.id]) === n}
                        aria-label={`${n} ${starsText}`}
                        onClick={() => {
                          change(f, String(n))
                          setErrors(prev => ({ ...prev, [f.id]: '' }))
                        }}
                        className={cn('flex size-11 items-center justify-center rounded transition-transform hover:scale-110', active ? 'text-[#d97706]' : 'text-[#2a1c14]/35')}
                      >
                        <StarIcon filled={active} width={30} height={30} />
                      </button>
                    )
                  })}
                </div>
              </fieldset>
            ) : (
              <>
                <label htmlFor={id} className='mb-1.5 block font-semibold'>
                  {f.label}
                </label>
                {f.type === 'textarea' ? (
                  <textarea
                    id={id}
                    rows={4}
                    value={values[f.id]}
                    placeholder={f.placeholder}
                    aria-invalid={Boolean(err)}
                    aria-describedby={describedBy}
                    onChange={e => change(f, e.target.value)}
                    onBlur={() => blur(f)}
                    className='field min-h-32 resize-y'
                  />
                ) : (
                  <input
                    id={id}
                    type={f.type}
                    value={values[f.id]}
                    placeholder={f.placeholder}
                    autoComplete={f.autoComplete}
                    aria-invalid={Boolean(err)}
                    aria-describedby={describedBy}
                    onChange={e => change(f, e.target.value)}
                    onBlur={() => blur(f)}
                    className='field'
                  />
                )}
              </>
            )}
            {err && (
              <p id={`${id}-err`} className='mt-1.5 text-sm font-medium text-[#b42318]'>
                {err}
              </p>
            )}
          </div>
        )
      })}
      <button type='submit' disabled={loading} className='btn w-full bg-navy text-cream disabled:opacity-60'>
        {loading ? sendingText : submitText}
      </button>
    </form>
  )
}
