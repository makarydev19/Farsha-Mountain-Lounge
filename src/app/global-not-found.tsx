import '@fontsource/lalezar'
import '@fontsource-variable/rubik'
import './globals.css'
import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: '404 · Farsha Mountain Lounge',
  description: 'This path does not lead to Farsha.'
}

export default function GlobalNotFound() {
  return (
    <html lang='en' data-mode='night'>
      <body>
        <main className='grain flex min-h-[100svh] flex-col items-center justify-center gap-6 px-6 text-center'>
          <span className='mark mark-plaque w-64 text-cream' aria-hidden />
          <h1 className='display text-6xl'>Lost on the stairs?</h1>
          <p className='ruqaa text-amber text-3xl' lang='ar' dir='rtl'>
            الطريق ده مش لفرشة
          </p>
          <Link href='/' className='btn btn-accent'>
            Back to the hill · ارجع للجبل
          </Link>
        </main>
      </body>
    </html>
  )
}
