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
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-6 right-6 z-[99999] hidden lg:flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg"
            style={{ backgroundColor: "#103D67", minWidth: 220 }}
          >
            <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0">
              <svg height="16" viewBox="0 0 20 23" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M11.347 21.6933H8.24288C4.82838 21.6933 3.12113 21.6933 2.06056 20.6327C1 19.5722 1 17.8649 1 14.4504V10.3116C1 8.3602 1 7.38552 1.60633 6.77918C2.21266 6.17285 3.18735 6.17285 5.13879 6.17285H13.4164C15.3678 6.17285 16.3425 6.17285 16.9488 6.77918C17.5552 7.38552 17.5552 8.3602 17.5552 10.3116V12.381" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                <path d="M13.4162 8.76023C13.4162 4.76009 11.5641 1 9.27746 1C6.99078 1 5.13867 4.76009 5.13867 8.76023" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                <path d="M13 18C13.6667 18.6667 14.2845 21.3578 15 21C16 20.5 17 18.5 19 16" stroke="white" stroke-width="2" stroke-linecap="round" />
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