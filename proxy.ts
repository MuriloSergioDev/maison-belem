import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function proxy(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return request.cookies.getAll() },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  if (request.nextUrl.pathname.startsWith('/auth/callback')) {
    return supabaseResponse
  }

  const { data: { user } } = await supabase.auth.getUser()

  const authRoutes = ['/entrar', '/cadastrar', '/esqueci-senha']
  const protectedRoutes = ['/conta']

  const isAuthRoute = authRoutes.some(r => request.nextUrl.pathname.startsWith(r))
  const isProtectedRoute = protectedRoutes.some(r => request.nextUrl.pathname.startsWith(r))

  if (!user && isProtectedRoute) {
    const url = request.nextUrl.clone()
    url.pathname = '/entrar'
    url.searchParams.set('redirect', request.nextUrl.pathname)
    return NextResponse.redirect(url)
  }

  if (user && isAuthRoute) {
    const url = request.nextUrl.clone()
    url.pathname = '/conta'
    return NextResponse.redirect(url)
  }

  return supabaseResponse
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'],
}
