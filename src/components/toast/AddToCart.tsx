"use client"
import { useEffect, useState } from "react"
import { createPortal } from "react-dom"
import { motion, AnimatePresence } from "framer-motion"

let triggerToast: (() => void) | null = null

export function showAddToCartToast() {
  triggerToast?.()
}

export default function AddToCartToast() {
  const [visible, setVisible] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    triggerToast = () => {
      setVisible(true)
      setTimeout(() => setVisible(false), 2500)
    }
    return () => { triggerToast = null }
  }, [])

  if (!mounted) return null

  return createPortal(
    <AnimatePresence>
      {visible && (
        <>
          {/* Desktop toast */}
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-6 right-6 z-[99999] hidden lg:flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg"
            style={{ backgroundColor: "#103D67", minWidth: 220 }}
          >
            <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <path d="M16 10a4 4 0 01-8 0" />
              </svg>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white text-sm font-semibold">Ajouté au panier</p>
              <p className="text-white/50 text-xs mt-0.5">Article ajouté avec succès</p>
            </div>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round">
              <polyline points="20,6 9,17 4,12" />
            </svg>
          </motion.div>

          {/* Mobile toast — pill at top */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="fixed top-4 left-1/2 -translate-x-1/2 z-[99999] flex lg:hidden items-center gap-2 px-4 py-2 rounded-full shadow-md"
            style={{ backgroundColor: "#103D67" }}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round">
              <polyline points="20,6 9,17 4,12" />
            </svg>
            <p className="text-white text-xs font-semibold whitespace-nowrap">Ajouté au panier</p>
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    document.body
  )
}