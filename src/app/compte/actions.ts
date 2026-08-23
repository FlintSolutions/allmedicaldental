/* eslint-disable @typescript-eslint/no-explicit-any */
"use server"

import { cookies } from "next/headers"
import { revalidatePath } from "next/cache"

const API = process.env.API_URL

async function getToken(): Promise<string | null> {
  const cookieStore = await cookies()
  return cookieStore.get("user_access_token")?.value ?? null
}

export type ActionResult = {
  success: boolean
  error?: string
  ts: number
}

export async function updateProfileAction(
  prev: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const token = await getToken()
  if (!token) return { success: false, error: "Non autorisé", ts: Date.now() }

  const body = {
    accountType: formData.get("accountType"),
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    phone: formData.get("phone"),
    acceptedCGV: true,
    deliveryAddress: formData.get("deliveryAddress"),
    deliveryCity: formData.get("deliveryCity"),
    deliveryPostalCode: formData.get("deliveryPostalCode"),
    raisonSociale: formData.get("raisonSociale"),
    rc: formData.get("rc"),
    siegeSameAsDelivery: formData.get("siegeSameAsDelivery") === "true",
    siegeAddress: formData.get("siegeAddress"),
    siegeCity: formData.get("siegeCity"),
    siegePostalCode: formData.get("siegePostalCode"),
  }

  try {
    const res = await fetch(`${API}/client/auth/complete-profile`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: `user_access_token=${token}`,
      },
      body: JSON.stringify(body),
    })
    const data = await res.json()
    if (!res.ok) return { success: false, error: data.message || "Erreur lors de la mise à jour", ts: Date.now() }
    revalidatePath("/profile")
    return { success: true, ts: Date.now() }
  } catch {
    return { success: false, error: "Impossible de joindre le serveur", ts: Date.now() }
  }
}

export async function changePasswordAction(
  prev: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const token = await getToken()
  if (!token) return { success: false, error: "Non autorisé", ts: Date.now() }

  const currentPassword = formData.get("currentPassword") as string
  const newPassword = formData.get("newPassword") as string
  const confirmPassword = formData.get("confirmPassword") as string

  if (!currentPassword || !newPassword || !confirmPassword) {
    return { success: false, error: "Tous les champs sont requis", ts: Date.now() }
  }
  if (newPassword !== confirmPassword) {
    return { success: false, error: "Les mots de passe ne correspondent pas", ts: Date.now() }
  }
  if (newPassword.length < 8) {
    return { success: false, error: "Le mot de passe doit contenir au moins 8 caractères", ts: Date.now() }
  }

  try {
    const res = await fetch(`${API}/client/auth/change-password`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: `user_access_token=${token}`,
      },
      body: JSON.stringify({ currentPassword, newPassword }),
    })
    const data = await res.json()
    if (!res.ok) return { success: false, error: data.message || "Erreur lors du changement", ts: Date.now() }
    return { success: true, ts: Date.now() }
  } catch {
    return { success: false, error: "Impossible de joindre le serveur", ts: Date.now() }
  }
}

export async function getCities(): Promise<string[]> {
  try {
    const res = await fetch(`${process.env.API_URL}/shipping/cities`, { cache: "no-store" })
    if (!res.ok) return []
    const data = await res.json()
    return data.map((c: { city: string }) => c.city)
  } catch {
    return []
  }
}

export async function addDeliveryAddressAction(
  prev: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const token = await getToken()
  if (!token) return { success: false, error: "Non autorisé", ts: Date.now() }

  const body = {
    label: formData.get("label"),
    address: formData.get("address"),
    city: formData.get("city"),
    postalCode: formData.get("postalCode"),
  }

  try {
    const res = await fetch(`${API}/client/addresses`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: `user_access_token=${token}` },
      body: JSON.stringify(body),
    })
    const data = await res.json()
    if (!res.ok) return { success: false, error: data.message || "Erreur", ts: Date.now() }
    return { success: true, ts: Date.now() }
  } catch {
    return { success: false, error: "Impossible de joindre le serveur", ts: Date.now() }
  }
}

export async function updateDeliveryAddressAction(
  prev: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const token = await getToken()
  if (!token) return { success: false, error: "Non autorisé", ts: Date.now() }

  const id = formData.get("id") as string
  const body = {
    label: formData.get("label"),
    address: formData.get("address"),
    city: formData.get("city"),
    postalCode: formData.get("postalCode"),
  }

  try {
    const res = await fetch(`${API}/client/addresses/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Cookie: `user_access_token=${token}` },
      body: JSON.stringify(body),
    })
    const data = await res.json()
    if (!res.ok) return { success: false, error: data.message || "Erreur", ts: Date.now() }
    return { success: true, ts: Date.now() }
  } catch {
    return { success: false, error: "Impossible de joindre le serveur", ts: Date.now() }
  }
}

export async function setDefaultAddressAction(id: number): Promise<ActionResult> {
  const token = await getToken()
  if (!token) return { success: false, error: "Non autorisé", ts: Date.now() }

  try {
    const res = await fetch(`${API}/client/addresses/${id}/default`, {
      method: "PATCH",
      headers: { Cookie: `user_access_token=${token}` },
    })
    if (!res.ok) {
      const data = await res.json()
      return { success: false, error: data.message || "Erreur", ts: Date.now() }
    }
    return { success: true, ts: Date.now() }
  } catch {
    return { success: false, error: "Impossible de joindre le serveur", ts: Date.now() }
  }
}

export async function deleteDeliveryAddressAction(id: number): Promise<ActionResult> {
  const token = await getToken()
  if (!token) return { success: false, error: "Non autorisé", ts: Date.now() }

  try {
    const res = await fetch(`${API}/client/addresses/${id}`, {
      method: "DELETE",
      headers: { Cookie: `user_access_token=${token}` },
    })
    if (!res.ok) {
      const data = await res.json()
      return { success: false, error: data.message || "Erreur", ts: Date.now() }
    }
    return { success: true, ts: Date.now() }
  } catch {
    return { success: false, error: "Impossible de joindre le serveur", ts: Date.now() }
  }
}

export async function getAddressesAction(token: string): Promise<any[]> {
  try {
    const res = await fetch(`${API}/client/addresses`, {
      headers: { Cookie: `user_access_token=${token}` },
      cache: "no-store",
    })
    if (!res.ok) return []
    return await res.json()
  } catch {
    return []
  }
}