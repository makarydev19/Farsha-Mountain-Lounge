import type { NextAuthOptions } from 'next-auth'
import { SanityAdapter } from 'next-auth-sanity'
import GoogleProvider from 'next-auth/providers/google'
import CredentialsProvider from 'next-auth/providers/credentials'
import { checkLoginCode } from './emailCode'

import { sanityWriteClient } from './sanity'

/**
 * Google sign-in only works with the OAuth client and the next-auth secret in place.
 * Without them the /login page still renders: the Google button is disabled and guests carry on.
 */
export const googleSignInEnabled = Boolean(
  process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET && process.env.NEXTAUTH_SECRET
)

/** Any email signs in with a code sent to it (see emailCode.ts). Needs only the next-auth secret here. */
export const signInEnabled = Boolean(process.env.NEXTAUTH_SECRET)

export const authOptions: NextAuthOptions = {
  providers: [
    ...(signInEnabled
      ? [
          CredentialsProvider({
            id: 'email-code',
            name: 'Email code',
            credentials: { email: { type: 'email' }, code: { type: 'text' } },
            authorize: async c => {
              const email = c?.email?.trim().toLowerCase()
              if (!email || !c?.code || !(await checkLoginCode(email, c.code.trim()))) return null
              return { id: email, email, name: email.split('@')[0] }
            }
          })
        ]
      : []),
    ...(googleSignInEnabled
      ? [
          GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID as string,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET as string
          })
        ]
      : [])
  ],
  // Our own bilingual page replaces next-auth's default sign-in and error screens.
  // next-auth appends ?callbackUrl= / ?error=; /login forwards to /ar/login when the guest came from /ar.
  pages: {
    signIn: '/login',
    error: '/login'
  },
  session: {
    strategy: 'jwt'
  },
  // The Sanity adapter stores users; it needs the write token. Without it, sign-in still works with JWT only.
  // next-auth-sanity is typed against an older @sanity/client; the runtime API it uses is unchanged.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  adapter: sanityWriteClient ? SanityAdapter(sanityWriteClient as any) : undefined,
  debug: process.env.NODE_ENV === 'development',
  secret: process.env.NEXTAUTH_SECRET,
  callbacks: {
    session: async ({ session, token }) => {
      if (!token?.email || !sanityWriteClient) return session

      const userIdObj = await sanityWriteClient
        .fetch<{ _id: string } | null>(`*[_type == "user" && email == $email][0] { _id }`, {
          email: token.email
        })
        .catch(() => null)

      return {
        ...session,
        user: {
          ...session.user,
          id: userIdObj?._id || ''
        }
      }
    }
  }
}
