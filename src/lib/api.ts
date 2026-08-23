import { cookies } from "next/headers"

export async function apiCall(endpoint: string, options: RequestInit = {}, withCredentials = false) {
  const base = process.env.API_URL

  let cookieHeader = ""
  if (withCredentials) {
    try {
      const cookieStore = await cookies()
      cookieHeader = cookieStore.toString()
    } catch {
    }
  }

  const res = await fetch(`${base}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(cookieHeader ? { Cookie: cookieHeader } : {}),
      ...options.headers,
    },
  })

  const data = await res.json()

  if (!res.ok) {
    throw new Error(data.message || "Une erreur est survenue")
  }

  return { data, res }
}