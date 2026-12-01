// Protects any future account pages (same behaviour as the previous middleware.ts).
import { withAuth } from 'next-auth/middleware'

export const proxy = withAuth({})

export const config = {
  matcher: ['/users/:path*']
}
