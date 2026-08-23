import { cookies } from "next/headers"
import { NextResponse } from "next/server"

export const dynamic = "force-dynamic"

export async function GET() {
  const cookieStore = await cookies()
  const token = cookieStore.get("user_access_token")?.value
  if (!token) return NextResponse.json([], { status: 401 })

  try {
    const res = await fetch(`${process.env.API_URL}/client/addresses`, {
      headers: { Cookie: `user_access_token=${token}` },
      cache: "no-store",
    })
    if (!res.ok) return NextResponse.json([])
    return NextResponse.json(await res.json())
  } catch {
    return NextResponse.json([])
  }
}