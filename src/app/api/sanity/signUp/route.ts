import { NextResponse, type NextRequest } from 'next/server'
import { signUpHandler } from 'next-auth-sanity'
import { sanityWriteClient } from '@/src/libs/sanity'

export async function POST(req: NextRequest) {
  if (!sanityWriteClient) {
    return NextResponse.json({ error: 'Sign up is not configured' }, { status: 503 })
  }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const response = await signUpHandler(sanityWriteClient as any)(req, undefined)
  return response ?? NextResponse.json({ error: 'Sign up failed' }, { status: 500 })
}
