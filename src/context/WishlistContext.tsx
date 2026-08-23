/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-unused-expressions */
"use client"

import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from "react"
import { useAuth } from "./AuthContext"

type WishlistContextType = {
  wishlistIds: Set<number>
  isWished: (productId: number) => boolean
  toggle: (productId: number) => Promise<void>
  loading: boolean
}

const WishlistContext = createContext<WishlistContextType>({
  wishlistIds: new Set(),
  isWished: () => false,
  toggle: async () => {},
  loading: false,
})

const API = process.env.NEXT_PUBLIC_API_URL ?? ""

export function WishlistProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const [wishlistIds, setWishlistIds] = useState<Set<number>>(new Set())
  const [loading, setLoading] = useState(false)

  const fetchIds = useCallback(async () => {
    if (!user) { setWishlistIds(new Set()); return }
    try {
      const res = await fetch(`${API}/api/client/wishlist/ids`, { credentials: "include" })
      if (!res.ok) return
      const ids: number[] = await res.json()
      setWishlistIds(new Set(ids))
    } catch {}
  }, [user])

  useEffect(() => { fetchIds() }, [fetchIds])

  const toggle = async (productId: number) => {
    if (!user) return
    setLoading(true)
    const wasWished = wishlistIds.has(productId)
    setWishlistIds(prev => {
      const next = new Set(prev)
      wasWished ? next.delete(productId) : next.add(productId)
      return next
    })
    try {
      await fetch(`${API}/api/client/wishlist/${productId}/toggle`, {
        method: "POST",
        credentials: "include",
      })
    } catch {
      setWishlistIds(prev => {
        const next = new Set(prev)
        wasWished ? next.add(productId) : next.delete(productId)
        return next
      })
    }
    setLoading(false)
  }

  const isWished = (productId: number) => wishlistIds.has(productId)

  return (
    <WishlistContext.Provider value={{ wishlistIds, isWished, toggle, loading }}>
      {children}
    </WishlistContext.Provider>
  )
}

export function useWishlist() {
  return useContext(WishlistContext)
}