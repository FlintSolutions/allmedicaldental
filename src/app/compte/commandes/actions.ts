"use server"

import { cookies } from "next/headers"

const API = process.env.API_URL

export type OrderItem = {
  variantId: number
  productId: number
  title: string
  variantLabel: string
  finalPrice: number
  qty: number
  subtotalLine: number
}

export type Order = {
  id: number
  code: string
  type: string
  firstName: string
  lastName: string
  phone: string
  email: string
  deliveryAddress: string
  deliveryCity: string
  deliveryPostalCode: string
  items: OrderItem[]
  subtotal: number
  shippingFee: number
  discount: number
  total: number
  promoCode: string | null
  paymentMethod: string
  paymentStatus: "UNPAID" | "PAID" | "FAILED"
  status: string
  createdAt: string
}

async function getToken(): Promise<string | null> {
  const cookieStore = await cookies()
  return cookieStore.get("user_access_token")?.value ?? null
}

export async function getMyOrdersAction(): Promise<Order[]> {
  const token = await getToken()
  if (!token) return []
  try {
    const res = await fetch(`${API}/orders/my`, {
      headers: { Cookie: `user_access_token=${token}` },
      cache: "no-store",
    })
    if (!res.ok) return []
    return await res.json()
  } catch {
    return []
  }
}

export async function getReceiptUrl(orderId: number): Promise<string> {
  return `${API}/orders/${orderId}/receipt`
}