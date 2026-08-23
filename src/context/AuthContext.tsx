/* eslint-disable react-hooks/set-state-in-effect */
"use client"

import { createContext, useContext, useEffect, useState, ReactNode } from "react"

type AccountType = "PARTICULIER" | "PROFESSIONNEL" | null

type AuthUser = {
  id: number
  email: string
  profile: {
    firstName: string
    lastName: string
    accountType: string
    proValidated: boolean
  } | null
} | null

type AuthContextType = {
  user: AuthUser
  accountType: AccountType
  isPro: boolean
  isLoading: boolean
  refresh: () => Promise<void>
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  accountType: null,
  isPro: false,
  isLoading: true,
  refresh: async () => { },
})

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser>(null)
  const [isLoading, setIsLoading] = useState(true)

  async function fetchUser() {
    try {
      const res = await fetch("/api/me")
      if (!res.ok) {
        setUser(null)
        return
      }
      const data = await res.json()
      setUser(data)
    } catch {
      setUser(null)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchUser()
  }, [])

  const accountType = (user?.profile?.accountType as AccountType) ?? null
  const isPro = accountType === "PROFESSIONNEL"

  console.log("[Auth]", { accountType, isPro, profile: user?.profile })

  return (
    <AuthContext.Provider value={{ user, accountType, isPro, isLoading, refresh: fetchUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}