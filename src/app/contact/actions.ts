"use server"

export async function sendContactMessage(data: {
  firstName: string
  lastName: string
  email: string
  message: string
  userId?: number
}) {
  try {
    const res = await fetch(`${process.env.API_URL}/contact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    })
    if (!res.ok) {
      const d = await res.json()
      return { success: false, error: d.message ?? "Erreur" }
    }
    return { success: true }
  } catch {
    return { success: false, error: "Erreur réseau" }
  }
}