import { NextRequest, NextResponse } from "next/server"

export async function GET(req: NextRequest) {
    const step = req.nextUrl.searchParams.get("step")
    const token = req.nextUrl.searchParams.get("token")
    const userId = req.nextUrl.searchParams.get("userId")

    if (!token) {
        return NextResponse.redirect(new URL("/connexion?error=google_failed", req.url))
    }

    // AFTER
    if (step === "step2" && userId) {
        const res = NextResponse.redirect(new URL(`/inscription?step=2&userId=${userId}`, req.url))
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
        const res = NextResponse.redirect(new URL("/non-verifie", req.url))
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

    const res = NextResponse.redirect(new URL("/", req.url))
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