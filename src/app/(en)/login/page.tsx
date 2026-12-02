import type { Metadata } from 'next'
import LoginPage from '@/src/sections/LoginPage'
import { googleSignInEnabled } from '@/src/libs/auth'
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
  return (
    <LoginPage
      locale='en'
      googleEnabled={googleSignInEnabled}
      userName={userName}
      {...state}
    />
  )
}
