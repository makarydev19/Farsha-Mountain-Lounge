import type { Metadata } from 'next'
import LoginPage from '@/src/sections/LoginPage'
import { emailCodeEnabled } from '@/src/libs/emailCode'
import { redirect } from 'next/navigation'
import { googleSignInEnabled } from '@/src/libs/auth'
import { bookingAdmin } from '@/src/libs/booking/server'
import {
  type LoginSearchParams,
  loginMetadata,
  loginUser,
  resolveLogin
} from '@/src/libs/login'

export const metadata: Metadata = loginMetadata('en')

export default async function Page({
  searchParams
}: {
  searchParams: LoginSearchParams
}) {
  const state = await resolveLogin('en', searchParams)
  const userName = await loginUser()
  // Signed-in admins skip this page: the dashboard (or the review link they came for).
  if (userName !== null && (await bookingAdmin()).admin) redirect(state.callbackPath === '/' ? '/reservations/review' : state.callbackPath)
  return (
    <LoginPage
      locale='en'
      codeEnabled={emailCodeEnabled()}
      googleEnabled={googleSignInEnabled}
      userName={userName}
      {...state}
    />
  )
}
