import { NextRequest, NextResponse } from 'next/server'
import { createMiddlewareClient } from '@/lib/supabase/server'

export async function middleware(request: NextRequest) {
  const response = NextResponse.next({ request })
  const supabase = createMiddlewareClient(request, response)

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { pathname } = request.nextUrl
  const rotaLogin = pathname === '/login'
  const rotaTrocarSenha = pathname === '/trocar-senha'

  if (!user && !rotaLogin) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  if (user) {
    const precisaTrocarSenha = user.user_metadata?.must_change_password === true

    if (rotaLogin) {
      return NextResponse.redirect(new URL(precisaTrocarSenha ? '/trocar-senha' : '/dashboard', request.url))
    }

    if (precisaTrocarSenha && !rotaTrocarSenha) {
      return NextResponse.redirect(new URL('/trocar-senha', request.url))
    }
  }

  return response
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'],
}
