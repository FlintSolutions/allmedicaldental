"use server"

import { cookies } from "next/headers"

const API = process.env.API_URL

export type InscriptionState = {
  step: "email" | "otp" | "profile" | "done"
  userId?: number
  error?: string
  redirect?: string
  ts?: number
}

export async function registerAction(
  prev: InscriptionState,
  formData: FormData
): Promise<InscriptionState> {
  const email = formData.get("email") as string
  const password = formData.get("password") as string
  const confirm = formData.get("confirm") as string

  if (!email || !password) {
    return { step: "email", error: "Tous les champs sont requis", ts: Date.now() }
  }
  if (password !== confirm) {
    return { step: "email", error: "Les mots de passe ne correspondent pas", ts: Date.now() }
  }
  if (password.length < 8) {
    return { step: "email", error: "Le mot de passe doit contenir au moins 8 caractères", ts: Date.now() }
  }

  let data: { userId?: number; message?: string; step?: string }
  let res: Response

  try {
    res = await fetch(`${API}/client/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    })
    data = await res.json()
  } catch {
    return { step: "email", error: "Impossible de joindre le serveur", ts: Date.now() }
  }

  if (!res.ok) {
    if (data.step === "login_to_complete" || data.step === "already_exists") {
      return { step: "email", error: "Cet email est déjà utilisé.", ts: Date.now() }
    }
    return { step: "email", error: data.message || "Erreur lors de l'inscription", ts: Date.now() }
  }

  if (data.step === "verify_otp") {
    return { step: "otp", userId: data.userId, ts: Date.now() }
  }

  return { step: "otp", userId: data.userId, ts: Date.now() }
}

export async function verifyOtpRegisterAction(
  prev: InscriptionState,
  formData: FormData
): Promise<InscriptionState> {
  const userId = formData.get("userId") as string
  const code = formData.get("code") as string

  if (!code) {
    return { step: "otp", userId: Number(userId), error: "Code requis", ts: Date.now() }
  }

  let data: { userId?: number; message?: string; step?: string }
  let res: Response

  try {
    res = await fetch(`${API}/client/auth/verify-email-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: Number(userId), code }),
    })
    data = await res.json()
  } catch {
    return { step: "otp", userId: Number(userId), error: "Impossible de joindre le serveur", ts: Date.now() }
  }

  if (!res.ok) {
    return { step: "otp", userId: Number(userId), error: data.message || "Code invalide", ts: Date.now() }
  }

  return { step: "profile", userId: Number(userId), ts: Date.now() }
}

export async function completeProfileAction(
  prev: InscriptionState,
  formData: FormData
): Promise<InscriptionState> {
  const userId = formData.get("userId") as string
  const accountType = formData.get("accountType") as string
  const siegeSameAsDelivery = formData.get("siegeSameAsDelivery") === "true"

  const body = {
    userId: Number(userId),
    accountType,
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    phone: formData.get("phone"),
    acceptedCGV: formData.get("acceptedCGV") === "true",
    deliveryAddress: formData.get("deliveryAddress"),
    deliveryCity: formData.get("deliveryCity"),
    deliveryPostalCode: formData.get("deliveryPostalCode"),
    ...(accountType === "PROFESSIONNEL" && {
      raisonSociale: formData.get("raisonSociale"),
      rc: formData.get("rc"),
      siegeSameAsDelivery,
      ...(!siegeSameAsDelivery && {
        siegeAddress: formData.get("siegeAddress"),
        siegeCity: formData.get("siegeCity"),
        siegePostalCode: formData.get("siegePostalCode"),
      }),
    }),
  }

  let data: { message?: string }
  let res: Response

  try {
    res = await fetch(`${API}/client/auth/complete-profile-public`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })
    data = await res.json()
  } catch {
    return { step: "profile", error: "Impossible de joindre le serveur", ts: Date.now() }
  }

  if (!res.ok) {
    return { step: "profile", error: data.message || "Erreur lors de la création du profil", ts: Date.now() }
  }

  // AFTER
  const cookieStore = await cookies()

  const setCookie = res.headers.get("set-cookie")
  if (setCookie) {
    const nameVal = setCookie.split(";")[0].trim()
    const eqIdx = nameVal.indexOf("=")
    const name = nameVal.slice(0, eqIdx)
    const value = nameVal.slice(eqIdx + 1)
    const maxAgeAttr = setCookie.split(";").map(p => p.trim()).find(a => a.toLowerCase().startsWith("max-age="))
    const maxAge = maxAgeAttr ? parseInt(maxAgeAttr.split("=")[1]) : 60 * 60 * 24 * 7
    cookieStore.set(name, value, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge,
      path: "/",
      sameSite: "lax",
    })
  } else {
    const pendingToken = cookieStore.get("pending_google_token")?.value
    if (pendingToken) {
      cookieStore.set("user_access_token", pendingToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        maxAge: 60 * 60 * 24 * 7,
        path: "/",
        sameSite: "lax",
      })
      cookieStore.delete("pending_google_token")
    }
  }

  if (accountType === "PROFESSIONNEL") {
    cookieStore.set("user_pro_validated", "0", {
      httpOnly: false,
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 7,
      path: "/",
      sameSite: "lax",
    })
    return { step: "done", redirect: "/non-verifie", ts: Date.now() }
  }

  cookieStore.set("user_pro_validated", "1", {
    httpOnly: false,
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 7,
    path: "/",
    sameSite: "lax",
  })
  return { step: "done", ts: Date.now() }
}

export async function getCities(): Promise<string[]> {
  try {
    const res = await fetch(`${API}/shipping/cities`, { cache: "no-store" })
    if (!res.ok) return []
    const data = await res.json()
    return data.map((c: { city: string }) => c.city)
  } catch {
    return []
  }
}