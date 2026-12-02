// Protects any future account pages (same behaviour as the previous middleware.ts).
// withAuth does not read authOptions, so the custom sign-in page is repeated here.
// The matcher never touches /login or /ar/login.
import { withAuth } from 'next-auth/middleware'

export const proxy = withAuth({ pages: { signIn: '/login' } })

export const config = {
  matcher: ['/users/:path*']
}
