/* eslint-disable @next/next/no-img-element */
/* eslint-disable react-hooks/set-state-in-effect */
"use client"

import { useEffect, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { getEligibleProductsAction, getMyReviewsAction, submitReviewAction, EligibleProduct, Review, ReviewResult } from "./actions"

const IMG_BASE = process.env.NEXT_PUBLIC_API_URL ?? ""

function Stars({ rating, onChange }: { rating: number; onChange?: (r: number) => void }) {
  const [hover, setHover] = useState(0)
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map(s => (
        <button key={s} type="button"
          onClick={() => onChange?.(s)}
          onMouseEnter={() => onChange && setHover(s)}
          onMouseLeave={() => onChange && setHover(0)}
          className={onChange ? "cursor-pointer" : "cursor-default"}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26"
              stroke="#295DA9" fill={(hover || rating) >= s ? "#295DA9" : "none"}
              strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      ))}
    </div>
  )
}

function SmallStars({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map(s => (
        <svg key={s} width="13" height="13" viewBox="0 0 24 24" fill="none">
          <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26"
            stroke="#295DA9" fill={rating >= s ? "#295DA9" : "none"}
            strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ))}
    </div>
  )
}

export default function AvisPage() {
  const [eligible, setEligible] = useState<EligibleProduct[]>([])
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState<EligibleProduct | null>(null)
  const [rating, setRating] = useState(0)
  const [message, setMessage] = useState("")
  const [result, setResult] = useState<ReviewResult | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const load = async () => {
    const [e, r] = await Promise.all([getEligibleProductsAction(), getMyReviewsAction()])
    setEligible(e)
    setReviews(r)
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const handleSubmit = async () => {
    if (!selected || rating === 0 || !message.trim()) return
    setSubmitting(true)
    const res = await submitReviewAction({ productId: selected.productId, orderId: selected.orderId, rating, message: message.trim() })
    setResult(res)
    setSubmitting(false)
    if (res.success) {
      setSelected(null)
      setRating(0)
      setMessage("")
      await load()
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <div className="w-6 h-6 border-2 border-[#295DA9] border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="w-full mx-auto ">
      <div className="flex flex-col lg:flex-row gap-5 px-0 md:px-5 py-5">

        {/* Left — products to review */}
        <div className="flex-1 ">
          <div className="bg-white sm:rounded-2xl  overflow-hidden">
            <div className=" px-0 md:px-5 py-5 border-b border-gray-100">
              <h2 className="text-base font-bold text-black">Laisser un avis</h2>
              <p className="text-xs text-gray-400 mt-0.5">Produits de vos commandes expédiées</p>
            </div>

            {eligible.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 gap-3 px-4">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-gray-200">
                  <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" stroke="currentColor" />
                </svg>
                <p className="text-sm font-semibold text-gray-400">Aucun produit à évaluer</p>
                <p className="text-xs text-gray-300 text-center">Vos produits éligibles apparaîtront ici une fois vos commandes expédiées</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-50">
                {eligible.map(product => (
                  <div key={`${product.productId}-${product.orderId}`}>
                    <button onClick={() => {
                      setSelected(s => s?.productId === product.productId && s?.orderId === product.orderId ? null : product)
                      setRating(0); setMessage(""); setResult(null)
                    }}
                      className="w-full flex items-center gap-4  px-0 md:px-5 py-4 hover:bg-gray-50 transition-colors cursor-pointer text-left group">
                      <div className="w-11 h-11 rounded-xl overflow-hidden bg-gray-50 border border-gray-100 flex-shrink-0">
                        {product.imageUrl
                          ? <img src={`${IMG_BASE}${product.imageUrl}`} alt={product.title} className="w-full h-full object-cover" />
                          : <div className="w-full h-full bg-gray-100" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-black truncate">{product.title}</p>
                        <p className="text-xs text-gray-400 mt-0.5">Commande {product.orderCode}</p>
                      </div>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"
                        className={`text-gray-300 group-hover:text-gray-400 transition-all flex-shrink-0 ${selected?.productId === product.productId && selected?.orderId === product.orderId ? "rotate-90" : ""}`}>
                        <path d="M9 18l6-6-6-6" />
                      </svg>
                    </button>

                    <AnimatePresence>
                      {selected?.productId === product.productId && selected?.orderId === product.orderId && (
                        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                          <div className="px-5 pb-5 space-y-4 border-t border-gray-50 pt-4">
                            <div>
                              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Note</p>
                              <Stars rating={rating} onChange={setRating} />
                            </div>
                            <div>
                              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Votre avis</p>
                              <textarea value={message} onChange={e => setMessage(e.target.value)} rows={4}
                                placeholder="Partagez votre expérience avec ce produit..."
                                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-[#F8F8F8] text-sm text-black placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#295DA9]/20 focus:border-[#295DA9] transition-all resize-none" />
                            </div>
                            {result && !result.success && (
                              <p className="text-xs text-red-500 font-medium">{result.error}</p>
                            )}
                            <div className="flex gap-2">
                              <button onClick={handleSubmit} disabled={submitting || rating === 0 || !message.trim()}
                                className="px-6 py-2.5 rounded-full bg-[#295DA9] text-white text-sm font-bold disabled:opacity-40 cursor-pointer hover:opacity-90 transition-opacity">
                                {submitting ? "Envoi..." : "Publier l'avis"}
                              </button>
                              <button onClick={() => { setSelected(null); setRating(0); setMessage(""); setResult(null) }}
                                className="px-6 py-2.5 rounded-full border border-gray-200 text-sm font-medium text-gray-500 hover:text-black cursor-pointer transition-colors">
                                Annuler
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right — my reviews */}
        <div className="w-full flex-1 mb-20 lg:mb-0">
          <div className="bg-white sm:rounded-2xl border border-gray-100 overflow-hidden lg:sticky lg:top-24">
            <div className=" px-0 md:px-5 py-5 border-b border-gray-100">
              <h2 className="text-base font-bold text-black">Mes avis</h2>
              <p className="text-xs text-gray-400 mt-0.5">{reviews.length} avis publié{reviews.length > 1 ? "s" : ""}</p>
            </div>

            {reviews.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 gap-3 px-4">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-gray-200">
                  <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" stroke="currentColor" />
                </svg>
                <p className="text-sm font-semibold text-gray-400">Aucun avis</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-50 max-h-[70vh] overflow-y-auto">
                {reviews.map((review, i) => {
                  const img = review.product.images?.find(x => x.isPrimary)?.url ?? review.product.images?.[0]?.url
                  return (
                    <motion.div key={review.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}
                      className="p-4 space-y-2">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg overflow-hidden bg-gray-50 border border-gray-100 flex-shrink-0">
                          {img ? <img src={`${IMG_BASE}${img}`} alt={review.product.title} className="w-full h-full object-cover" /> : <div className="w-full h-full bg-gray-100" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold text-black truncate">{review.product.title}</p>
                          <SmallStars rating={review.rating} />
                        </div>
                      </div>
                      <p className="text-xs text-gray-600 leading-relaxed line-clamp-3">{review.message}</p>
                      <p className="text-[10px] text-gray-400">{new Date(review.createdAt).toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" })}</p>
                    </motion.div>
                  )
                })}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  )
}