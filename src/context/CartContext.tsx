/* eslint-disable react-hooks/set-state-in-effect */
"use client"

import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from "react"

export type CartItem = {
  productId: number
  variantId: number
  slug: string
  title: string
  variantLabel: string
  imageUrl: string | null
  priceParticulier: number
  discountParticulier: number | null
  moqParticulier: number
  moqPro: number
  pricingTiers: { minQty: number; maxQty: number | null; pricePro: number; discountPro: number | null }[]
  qty: number
  stock: number
}

type CartContextType = {
  items: CartItem[]
  count: number
  hydrated: boolean
  addItem: (item: Omit<CartItem, "qty"> & { qty?: number }) => void
  removeItem: (variantId: number) => void
  updateQty: (variantId: number, qty: number) => void
  clearCart: () => void
}

const CartContext = createContext<CartContextType>({
  items: [],
  count: 0,
  hydrated: false,
  addItem: () => { },
  removeItem: () => { },
  updateQty: () => { },
  clearCart: () => { },
})

const STORAGE_KEY = "alldental_cart"

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])
  const [hydrated, setHydrated] = useState(false)

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) setItems(JSON.parse(raw))
    } catch { }
    setHydrated(true)
  }, [])

  // Persist to localStorage whenever items change
  useEffect(() => {
    if (!hydrated) return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    } catch { }
  }, [items, hydrated])

  const addItem = useCallback((item: Omit<CartItem, "qty"> & { qty?: number }) => {
    setItems(prev => {
      const existing = prev.find(i => i.variantId === item.variantId)
      if (existing) {
        // Replace qty entirely rather than accumulating
        const newQty = Math.min(item.qty ?? existing.qty, item.stock)
        return prev.map(i => i.variantId === item.variantId ? { ...i, qty: newQty } : i)
      }
      return [...prev, { ...item, qty: item.qty ?? 1 }]
    })
  }, [])

  const removeItem = useCallback((variantId: number) => {
    setItems(prev => prev.filter(i => i.variantId !== variantId))
  }, [])

  const updateQty = useCallback((variantId: number, qty: number) => {
    setItems(prev => prev.map(i => i.variantId === variantId ? { ...i, qty } : i))
  }, [])

  const clearCart = useCallback(() => setItems([]), [])

  const count = items.length

  return (
    <CartContext.Provider value={{ items, count, hydrated, addItem, removeItem, updateQty, clearCart }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  return useContext(CartContext)
}
