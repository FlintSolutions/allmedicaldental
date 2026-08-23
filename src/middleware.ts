import { NextRequest, NextResponse } from "next/server"

const guestOnlyRoutes = ["/connexion", "/inscription", "/callback"]
const authOnlyRoutes = ["/compte", "/commandes"]
const proOnlyRoutes = ["/devis", "/mesdevis"]


export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl
  const hasToken = !!req.cookies.get("user_access_token")?.value
  const proValidated = req.cookies.get("user_pro_validated")?.value

  const isUnverifiedPro = hasToken && proValidated === "0"
  const isNonVerifie = pathname === "/non-verifie" || pathname.startsWith("/non-verifie/")
  const isGuestOnly = guestOnlyRoutes.some((r) => pathname === r || pathname.startsWith(r + "/"))
  const isAuthOnly = authOnlyRoutes.some((r) => pathname === r || pathname.startsWith(r + "/"))
  const isProOnly = proOnlyRoutes.some((r) => pathname === r || pathname.startsWith(r + "/"))

  // Unverified pro = treat as guest: clear their cookies and show non-verifie once, then let them browse as guest
  if (isUnverifiedPro) {
    if (isNonVerifie) {
      // Clear the auth cookies so they become a true guest
      const res = NextResponse.next()
      res.cookies.delete("user_access_token")
      res.cookies.delete("user_pro_validated")
      return res
    }
    // First land on /non-verifie before going anywhere
    return NextResponse.redirect(new URL("/non-verifie", req.url))
  }

  // Already cleared cookies above on /non-verifie visit, so from here on hasToken is reliable

  if (!isUnverifiedPro && isNonVerifie && hasToken) {
    return NextResponse.redirect(new URL("/", req.url))
  }

  if (hasToken && isGuestOnly) {
    return NextResponse.redirect(new URL("/", req.url))
  }

  if (!hasToken && isAuthOnly) {
    return NextResponse.redirect(new URL("/connexion", req.url))
  }

  if (isProOnly) {
    if (!hasToken) {
      return NextResponse.redirect(new URL("/connexion", req.url))
    }
    if (proValidated !== "1") {
      return NextResponse.redirect(new URL("/", req.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/((?!_next|favicon.ico|.*\\..*).*)"],
}