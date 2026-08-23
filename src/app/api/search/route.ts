import { NextRequest, NextResponse } from "next/server"

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q")
  if (!q) return NextResponse.json({ products: [] })

  const res = await fetch(
    `${process.env.API_URL}/products?search=${encodeURIComponent(q)}&limit=8&status=ACTIVE`,
    { cache: "no-store" }
  )
  if (!res.ok) return NextResponse.json({ products: [] })
  const data = await res.json()
  return NextResponse.json(data)
}