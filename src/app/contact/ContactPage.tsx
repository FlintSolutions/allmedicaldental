/* eslint-disable react-hooks/set-state-in-effect */
"use client"
import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Send, Check, Mail, User, MessageSquare } from "lucide-react"
import { useAuth } from "@/context/AuthContext"
import { sendContactMessage } from "./actions"

export default function ContactPage() {
  const { user, isLoading } = useAuth()
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", message: "" })
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    if (user?.profile) {
      setForm(f => ({
        ...f,
        firstName: user.profile?.firstName ?? "",
        lastName: user.profile?.lastName ?? "",
        email: user.email ?? "",
      }))
    }
  }, [user])

  const handleSubmit = async () => {
    setError("")
    if (!form.firstName.trim() || !form.lastName.trim() || !form.email.trim() || !form.message.trim()) {
      setError("Veuillez remplir tous les champs.")
      return
    }
    setLoading(true)
    const result = await sendContactMessage({
      ...form,
      userId: user?.id,
    })
    setLoading(false)
    if (result.success) {
      setSent(true)
    } else {
      setError(result.error ?? "Une erreur est survenue.")
    }
  }

  const inputCls = "w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#2579C8] focus:bg-white transition-all"

  return (
    <div className="min-h-screen bg-white pt-14 lg:pt-16 pb-20 lg:pb-0">
      <div className="w-[90%] mx-auto pt-12 pb-20 max-w-2xl">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          <p className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-3">Contact</p>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 leading-tight mb-3">Nous contacter</h1>
          <p className="text-gray-500 text-base mb-10">Une question, une demande ? Écrivez-nous et nous vous répondrons dans les plus brefs délais.</p>

          <AnimatePresence mode="wait">
            {sent ? (
              <motion.div key="sent" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}
                className="flex flex-col items-center justify-center py-20 text-center gap-4">
                <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center">
                  <Check size={28} className="text-emerald-500" />
                </div>
                <div>
                  <p className="text-lg font-bold text-gray-900 mb-1">Message envoyé !</p>
                  <p className="text-sm text-gray-500">Nous vous répondrons dans les plus brefs délais.</p>
                </div>
                <button onClick={() => { setSent(false); setForm(f => ({ ...f, message: "" })) }}
                  className="mt-2 text-sm font-semibold text-[#2579C8] hover:underline cursor-pointer">
                  Envoyer un autre message
                </button>
              </motion.div>
            ) : (
              <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1.5 uppercase tracking-wider">Prénom</label>
                    <div className="relative">
                      <User size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        className={`${inputCls} pl-10`}
                        placeholder="Prénom"
                        value={form.firstName}
                        onChange={e => setForm(f => ({ ...f, firstName: e.target.value }))}
                        disabled={isLoading}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1.5 uppercase tracking-wider">Nom</label>
                    <div className="relative">
                      <User size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        className={`${inputCls} pl-10`}
                        placeholder="Nom"
                        value={form.lastName}
                        onChange={e => setForm(f => ({ ...f, lastName: e.target.value }))}
                        disabled={isLoading}
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1.5 uppercase tracking-wider">Email</label>
                  <div className="relative">
                    <Mail size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="email"
                      className={`${inputCls} pl-10`}
                      placeholder="votre@email.com"
                      value={form.email}
                      onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                      disabled={isLoading}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1.5 uppercase tracking-wider">Message</label>
                  <div className="relative">
                    <MessageSquare size={14} className="absolute left-3.5 top-3.5 text-gray-400" />
                    <textarea
                      rows={6}
                      className={`${inputCls} pl-10 resize-none`}
                      placeholder="Votre message..."
                      value={form.message}
                      onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
                    />
                  </div>
                </div>

                <AnimatePresence>
                  {error && (
                    <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                      className="text-sm text-red-500 font-medium">
                      {error}
                    </motion.p>
                  )}
                </AnimatePresence>

                <button
                  onClick={handleSubmit}
                  disabled={loading || isLoading}
                  className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-[#2579C8] text-white text-sm font-bold hover:bg-[#0c2e4e] disabled:opacity-50 transition-all cursor-pointer"
                >
                  {loading ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <Send size={14} />
                      Envoyer le message
                    </>
                  )}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  )
}