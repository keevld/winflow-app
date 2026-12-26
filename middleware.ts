import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          )
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { pathname } = request.nextUrl

  // Public routes — no auth required
  const isPublic =
    pathname === '/' ||
    pathname === '/en' || // landing en inglés
    pathname === '/privacidad' ||
    pathname === '/nueva' || // redirige a «/» (antes era la vista previa)
    pathname.startsWith('/login') ||
    pathname.startsWith('/auth/callback') ||
    pathname.startsWith('/p/') ||
    pathname.startsWith('/api/public/') ||
    pathname.startsWith('/api/track/') ||
    pathname.startsWith('/api/webhooks/') || // firmados con el secreto del proveedor dentro de la ruta
    pathname.startsWith('/api/cron/') // protegido con CRON_SECRET dentro de la ruta

  if (!user && !isPublic) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  // /panel decide en servidor a dónde va cada quien: el dueño a su panel de negocio, los demás al de su agencia.
  if (user && pathname === '/login') {
    return NextResponse.redirect(new URL('/panel', request.url))
  }

  return supabaseResponse
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.png$|.*\\.svg$|.*\\.jpg$|.*\\.webp$).*)'],
}
