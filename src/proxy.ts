import { NextResponse, type NextRequest } from 'next/server'

export async function proxy(request: NextRequest) {
    // Skip auth check if Supabase is not configured
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    if (!supabaseUrl) {
        return NextResponse.next()
    }

    // Dynamic import to avoid build errors when supabase is not configured
    const { updateSession } = await import('@/lib/supabase/middleware')
    return await updateSession(request)
}

export const config = {
    matcher: [
        '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
    ],
}
