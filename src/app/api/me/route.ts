import { cookies } from "next/headers"
import { NextResponse } from "next/server"

export const dynamic = "force-dynamic"

export async function GET() {
  const cookieStore = await cookies()
  const token = cookieStore.get("user_access_token")?.value

  if (!token) {
    return NextResponse.json(null, { status: 401 })
  }

  try {
    const res = await fetch(`${process.env.API_URL}/client/auth/me`, {
      headers: { Cookie: `user_access_token=${token}` },
      cache: "no-store",
    })

    if (!res.ok) {
      return NextResponse.json(null, { status: 401 })
    }

    const data = await res.json()
    return NextResponse.json(data)
  } catch {
    return NextResponse.json(null, { status: 500 })
  }
}