"use server"

import { cookies } from "next/headers"

const API = process.env.API_URL

export type ConnexionState = {
  step: "credentials" | "otp"
  userId?: number
  error?: string
  redirect?: string
  ts?: number
}

async function extractAndSetCookie(setCookie: string, proValidated?: boolean) {
  const parts = setCookie.split(";").map(p => p.trim())
  const [nameVal, ...attrs] = parts
  const eqIdx = nameVal.indexOf("=")
  const name = nameVal.slice(0, eqIdx)
  const value = nameVal.slice(eqIdx + 1)
  const maxAgeAttr = attrs.find(a => a.toLowerCase().startsWith("max-age="))
  const maxAge = maxAgeAttr ? parseInt(maxAgeAttr.split("=")[1]) : 60 * 60 * 24 * 7
  const cookieStore = await cookies()
  cookieStore.set(name, value, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    maxAge,
    path: "/",
    sameSite: "lax",
  })
  if (proValidated !== undefined) {
    cookieStore.set("user_pro_validated", proValidated ? "1" : "0", {
      httpOnly: false,
      secure: process.env.NODE_ENV === "production",
      maxAge,
      path: "/",
      sameSite: "lax",
    })
  }
}

async function getRawToken(setCookie: string): Promise<string> {
  const nameVal = setCookie.split(";")[0].trim()
  return nameVal.slice(nameVal.indexOf("=") + 1)
}

async function isProUnverified(token: string): Promise<boolean> {
  try {
    const res = await fetch(`${API}/client/auth/me`, {
      headers: { Cookie: `user_access_token=${token}` },
    })
    if (!res.ok) return false
    const data = await res.json()
    const profile = data.profile
    if (!profile) return false
    return profile.accountType === "PROFESSIONNEL" && profile.proValidated === false
  } catch {
    return false
  }
}

export async function loginAction(
  prev: ConnexionState,
  formData: FormData
): Promise<ConnexionState> {
  const email = formData.get("email") as string
  const password = formData.get("password") as string

  if (!email || !password) {
    return { step: "credentials", error: "Email et mot de passe requis", ts: Date.now() }
  }

  let data: { step?: string; userId?: number; message?: string }
  let res: Response

  try {
    res = await fetch(`${API}/client/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    })
    data = await res.json()
  } catch {
    return { step: "credentials", error: "Impossible de joindre le serveur", ts: Date.now() }
  }

  if (!res.ok) {
    if (data.step === "incomplete_profile") {
      return { step: "credentials", redirect: `/inscription?step=2&userId=${data.userId}`, ts: Date.now() }
    }
    return { step: "credentials", error: data.message || "Identifiants invalides", ts: Date.now() }
  }

  if (data.step === "verify_otp") {
    return { step: "otp", userId: data.userId, ts: Date.now() }
  }

  const setCookie = res.headers.get("set-cookie")
  if (setCookie) {
    const token = await getRawToken(setCookie)
    const unverified = await isProUnverified(token)
    if (unverified) {
      await extractAndSetCookie(setCookie, false)
      return { step: "credentials", redirect: "/non-verifie", ts: Date.now() }
    }
    await extractAndSetCookie(setCookie, true)
  }

  return { step: "credentials", redirect: "/", ts: Date.now() }
}

export async function verifyOtpLoginAction(
  prev: ConnexionState,
  formData: FormData
): Promise<ConnexionState> {
  const userId = formData.get("userId") as string
  const code = formData.get("code") as string

  if (!code) {
    return { step: "otp", userId: Number(userId), error: "Code requis", ts: Date.now() }
  }

  let data: { step?: string; userId?: number; message?: string }
  let res: Response

  try {
    res = await fetch(`${API}/client/auth/verify-otp-and-login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: Number(userId), code }),
    })
    data = await res.json()
  } catch {
    return { step: "otp", userId: Number(userId), error: "Impossible de joindre le serveur", ts: Date.now() }
  }

  if (!res.ok) {
    if (data.step === "incomplete_profile") {
      return { step: "otp", userId: Number(userId), redirect: `/inscription?step=2&userId=${data.userId}`, ts: Date.now() }
    }
    return { step: "otp", userId: Number(userId), error: data.message || "Code invalide", ts: Date.now() }
  }

  const setCookie = res.headers.get("set-cookie")
  if (setCookie) {
    const token = await getRawToken(setCookie)
    const unverified = await isProUnverified(token)
    if (unverified) {
      await extractAndSetCookie(setCookie, false)
      return { step: "otp", redirect: "/non-verifie", ts: Date.now() }
    }
    await extractAndSetCookie(setCookie, true)
  }

  return { step: "otp", redirect: "/", ts: Date.now() }
}