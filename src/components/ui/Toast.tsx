'use client'

import { Toaster } from 'react-hot-toast'

export default function Toast() {
  return (
    <Toaster
      position='bottom-center'
      toastOptions={{
        duration: 5000,
        style: {
          background: '#23306b',
          color: '#f4ead5',
          borderRadius: '6px',
          fontFamily: 'var(--font-body)'
        }
      }}
    />
  )
}
