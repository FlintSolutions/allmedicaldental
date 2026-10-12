/* eslint-disable @typescript-eslint/no-explicit-any */
"use server"

import { cookies, headers } from "next/headers"
import { sendServerCapiEvent } from "@/lib/pixel"

const API = process.env.API_URL

export type CheckoutState = {
  success: boolean
  orderCode?: string
  error?: string
  cmi?: { action: string; fields: Record<string, string> }
  ts: number
}

export async function placeOrderAction(
  prev: CheckoutState | null,
  formData: FormData
): Promise<CheckoutState> {
  const cookieStore = await cookies()
  const token = cookieStore.get("user_access_token")?.value

  if (!API) {
    return { success: false, error: "API_URL non configurée", ts: Date.now() }
  }

  const rawItems = formData.get("items") as string
  let items = []
  try {
    items = JSON.parse(rawItems ?? "[]")
  } catch {
    return { success: false, error: "Panier invalide", ts: Date.now() }
  }

  const headerStore = await headers()
  const userAgent = headerStore.get("user-agent") || null
  const userIp = headerStore.get("x-forwarded-for")?.split(",")[0] || null

  const body = {
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    phone: formData.get("phone"),
    email: formData.get("email"),
    deliveryAddress: formData.get("deliveryAddress"),
    deliveryCity: formData.get("deliveryCity"),
    deliveryPostalCode: formData.get("deliveryPostalCode"),
    paymentMethod: formData.get("paymentMethod") || "COD",
    saveAddress: formData.get("saveAddress") === "true",
    items,
    promoCode: formData.get("promoCode") || null,
    promoType: formData.get("promoType") || null,
    promoValue: formData.get("promoValue") ? Number(formData.get("promoValue")) : null,
  }

  const authHeaders = {
    "Content-Type": "application/json",
    ...(token ? { Cookie: `user_access_token=${token}` } : {}),
  }

  if (body.paymentMethod === "CMI") {
    if (formData.get("termsAccepted") !== "true") {
      return { success: false, error: "Veuillez accepter les conditions générales de vente", ts: Date.now() }
    }

    const t = new URLSearchParams(String(formData.get("cmiTest") ?? ""))

    try {
      const res = await fetch(`${API}/cmi/init`, {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({
          ...body,
          amountCur: t.get("amountCur") ?? undefined,
          symbolCur: t.get("symbolCur") ?? undefined,
          badHash: t.get("badhash") ?? undefined,
        }),
      })

      let data: any = {}
      try {
        data = await res.json()
      } catch {
        return { success: false, error: `Erreur serveur ${res.status}`, ts: Date.now() }
      }

      if (!res.ok) {
        return { success: false, error: data.message || "Paiement indisponible", ts: Date.now() }
      }

      return {
        success: true,
        orderCode: data.fields?.oid,
        cmi: { action: data.action, fields: data.fields },
        ts: Date.now(),
      }
    } catch (err) {
      console.error("[placeOrderAction] cmi error:", err)
      return { success: false, error: `Erreur réseau: ${String(err)}`, ts: Date.now() }
    }
  }

  try {
    const res = await fetch(`${API}/orders`, {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify(body),
    })

    let data: any = {}
    try {
      data = await res.json()
    } catch (e) {
      console.error("[placeOrderAction] JSON parse error:", e)
      return { success: false, error: `Erreur serveur ${res.status}`, ts: Date.now() }
    }

    if (!res.ok) return { success: false, error: data.message || `Erreur ${res.status}`, ts: Date.now() }

    const orderCode = data.code
    const subtotal = items.reduce((sum: number, item: any) => sum + (item.finalPrice * item.qty), 0)
    const promoVal = formData.get("promoValue") ? Number(formData.get("promoValue")) : 0
    const promoType = formData.get("promoType") as string
    const discount = promoType === "PERCENTAGE" ? subtotal * (promoVal / 100) : promoVal
    const shippingFee = data.shippingFee ?? 0
    const totalAmount = data.total ?? Math.round(Math.max(0, subtotal - discount) * 1.2) + shippingFee

    sendServerCapiEvent({
      eventName: "Purchase",
      eventId: orderCode,
      value: totalAmount,
      currency: "MAD",
      phone: formData.get("phone") as string,
      email: formData.get("email") as string,
      userIp,
      userAgent,
    }).catch((e) => console.error("[Meta CAPI] Error:", e))

    return { success: true, orderCode, ts: Date.now() }
  } catch (err) {
    console.error("[placeOrderAction] fetch error:", err)
    return { success: false, error: `Erreur réseau: ${String(err)}`, ts: Date.now() }
  }
}

export async function getShippingThreshold(): Promise<number> {
  try {
    const res = await fetch(`${API}/shipping/bar`, { cache: "no-store" })
    if (!res.ok) return 700
    const data = await res.json()
    return data.threshold ?? 700
  } catch { return 700 }
}

export async function getShippingFee(city: string): Promise<number> {
  try {
    const res = await fetch(`${API}/shipping/cities/${encodeURIComponent(city)}`, { cache: "no-store" })
    if (!res.ok) return 0
    const data = await res.json()
    return data.shippingFee ?? 0
  } catch {
    return 0
  }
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

export async function getUserAddresses(): Promise<any[]> {
  const cookieStore = await cookies()
  const token = cookieStore.get("user_access_token")?.value
  if (!token) return []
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