import { NextRequest, NextResponse } from "next/server"

export async function GET(req: NextRequest) {
    const step = req.nextUrl.searchParams.get("step")
    const token = req.nextUrl.searchParams.get("token")
    const userId = req.nextUrl.searchParams.get("userId")

    // Determine the true public origin
    const host = req.headers.get("x-forwarded-host") || req.headers.get("host")
    const proto = req.headers.get("x-forwarded-proto") || "https"
    const origin = process.env.NEXT_PUBLIC_SITE_URL || `${proto}://${host}`

    if (!token) {
        return NextResponse.redirect(new URL("/connexion?error=google_failed", origin))
    }

    if (step === "step2" && userId) {
        const res = NextResponse.redirect(new URL(`/inscription?step=2&userId=${userId}`, origin))
        res.cookies.set("pending_google_token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            maxAge: 60 * 60,
            path: "/",
            sameSite: "lax",
        })
        return res
    }

    if (step === "non-verifie") {
        const res = NextResponse.redirect(new URL("/non-verifie", origin))
        res.cookies.set("user_access_token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            maxAge: 60 * 60 * 24 * 7,
            path: "/",
            sameSite: "lax",
        })
        res.cookies.set("user_pro_validated", "0", {
            httpOnly: false,
            secure: process.env.NODE_ENV === "production",
            maxAge: 60 * 60 * 24 * 7,
            path: "/",
            sameSite: "lax",
        })
        return res
    }

    const res = NextResponse.redirect(new URL("/", origin))
    res.cookies.set("user_access_token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        maxAge: 60 * 60 * 24 * 7,
        path: "/",
        sameSite: "lax",
    })
    res.cookies.set("user_pro_validated", "1", {
        httpOnly: false,
        secure: process.env.NODE_ENV === "production",
        maxAge: 60 * 60 * 24 * 7,
        path: "/",
        sameSite: "lax",
    })
    return res
}