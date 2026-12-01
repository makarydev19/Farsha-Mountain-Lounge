import type { NextAuthOptions } from 'next-auth'
import { SanityAdapter } from 'next-auth-sanity'
import GoogleProvider from 'next-auth/providers/google'

import { sanityWriteClient } from './sanity'

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string
    })
  ],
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
