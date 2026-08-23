import { cookies } from "next/headers"

export async function getUserToken() {
  const cookieStore = await cookies()
  return cookieStore.get("user_access_token")?.value ?? null
}

export async function getCookieHeader() {
  const cookieStore = await cookies()
  return cookieStore.toString()
}

export async function setUserCookie(token: string) {
  const cookieStore = await cookies()
  cookieStore.set("user_access_token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 7,
    path: "/",
    sameSite: "lax",
  })
}

export async function clearUserToken() {
  const cookieStore = await cookies()
  cookieStore.delete("user_access_token")
}