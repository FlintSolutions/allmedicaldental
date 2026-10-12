/* eslint-disable @next/next/no-html-link-for-pages */
"use client"

import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { getMyOrdersAction, Order } from "./actions"

const STATUS_META: Record<string, { label: string; color: string; bg: string; dot: string }> = {
  PENDING: { label: "En attente", color: "text-amber-600", bg: "bg-amber-50 border-amber-100", dot: "bg-amber-400" },
  CONFIRMED: { label: "Confirmée", color: "text-blue-600", bg: "bg-blue-50 border-blue-100", dot: "bg-blue-500" },
  SHIPPED: { label: "Expédiée", color: "text-purple-600", bg: "bg-purple-50 border-purple-100", dot: "bg-purple-500" },
  DELIVERED: { label: "Livrée", color: "text-emerald-600", bg: "bg-emerald-50 border-emerald-100", dot: "bg-emerald-500" },
  CANCELLED: { label: "Annulée", color: "text-red-500", bg: "bg-red-50 border-red-100", dot: "bg-red-400" },
}

function StatusBadge({ status }: { status: string }) {
  const meta = STATUS_META[status] ?? { label: status, color: "text-gray-500", bg: "bg-gray-50 border-gray-100", dot: "bg-gray-400" }
  return (
    <span className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full border ${meta.bg} ${meta.color}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${meta.dot}`} />
      {meta.label}
    </span>
  )
}

const CMI_STATUS = {
  PAID: { label: "Payé", color: "text-emerald-600" },
  FAILED: { label: "Échoué", color: "text-red-500" },
  UNPAID: { label: "En attente", color: "text-amber-600" },
}

function PaymentText({ order, className = "font-semibold text-gray-800" }: { order: Order; className?: string }) {
  if (order.paymentMethod !== "CMI") {
    return <span className={className}>À la livraison</span>
  }
  const s = CMI_STATUS[order.paymentStatus] ?? CMI_STATUS.UNPAID
  return (
    <span className={`${className} whitespace-nowrap`}>
      CMI <span className={`ml-1.5 ${s.color}`}>{s.label}</span>
    </span>
  )
}

export default function MesCommandesPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState<Order | null>(null)
  const [downloading, setDownloading] = useState(false)
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? ""

  useEffect(() => {
    getMyOrdersAction().then(data => {
      setOrders(data)
      setLoading(false)
    })
  }, [])

  const handleDownload = async (order: Order) => {
    setDownloading(true)
    try {
      const res = await fetch(`${apiUrl}/api/orders/${order.id}/receipt`, {
        credentials: "include",
      })
      if (!res.ok) return
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `recu-${order.code}.pdf`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } catch {}
    setDownloading(false)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <div className="w-6 h-6 border-2 border-[#295DA9] border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="w-full space-y-5">

      {selected ? (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="bg-white sm:rounded-2xl   overflow-hidden">
          <div className="flex items-center gap-3 px-0 md:px-5 py-5 border-b border-gray-100">
            <button onClick={() => setSelected(null)} className="group flex items-center justify-center w-8 h-8 rounded-full text-black hover:bg-gray-800 hover:text-white transition-colors cursor-pointer">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                <path d="M19 12H5M12 5l-7 7 7 7" />
              </svg>
            </button>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-black font-mono">{selected.code}</p>
              <p className="text-xs text-gray-400">{new Date(selected.createdAt).toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" })}</p>
            </div>
            <StatusBadge status={selected.status} />
          </div>

          <div className="px-0 md:px-5 py-5 space-y-5">
            <div className="space-y-2">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Articles</p>
              {selected.items.map((item, i) => (
                <div key={i} className="flex items-center justify-between p-3.5 bg-gray-50 rounded-xl border border-gray-100">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-800 truncate">{item.title}</p>
                    {item.variantLabel !== "Standard" && <p className="text-xs text-gray-400 mt-0.5">{item.variantLabel}</p>}
                    <p className="text-xs text-gray-400 mt-0.5">× {item.qty} · {Math.round(item.finalPrice)} MAD/u</p>
                  </div>
                  <p className="text-sm font-bold text-gray-800 flex-shrink-0 ml-4">{Math.round(item.subtotalLine)} MAD</p>
                </div>
              ))}
            </div>

            <div className="p-4 bg-gray-50 rounded-xl border border-gray-100 space-y-2">
              <div className="flex justify-between text-xs text-gray-500">
                <span>Sous-total HT</span>
                <span className="font-semibold">{Math.round(selected.subtotal)} MAD</span>
              </div>
              {selected.discount > 0 && (
                <div className="flex justify-between text-xs text-emerald-600">
                  <span>Remise {selected.promoCode ? `(${selected.promoCode})` : ""}</span>
                  <span className="font-semibold">-{Math.round(selected.discount)} MAD</span>
                </div>
              )}
              <div className="flex justify-between text-xs text-gray-500">
                <span>TVA (20%)</span>
                <span className="font-semibold">{Math.round((selected.subtotal - selected.discount) * 0.2)} MAD</span>
              </div>
              <div className="flex justify-between text-xs text-gray-500">
                <span>Livraison</span>
                <span className="font-semibold">{selected.shippingFee > 0 ? `${selected.shippingFee} MAD` : "Gratuite"}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-gray-200">
                <span className="text-sm font-bold text-black">Total TTC</span>
                <span className="text-base font-bold text-black">{Math.round(selected.total)} MAD</span>
              </div>
            </div>

            <div className="p-4 bg-gray-50 rounded-xl border border-gray-100 space-y-2">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Livraison</p>
              <p className="text-sm text-gray-700">{selected.deliveryAddress}</p>
              <p className="text-sm text-gray-500">{selected.deliveryPostalCode} {selected.deliveryCity}</p>
            </div>

            <div className="p-4 bg-gray-50 rounded-xl border border-gray-100 space-y-3">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Paiement</p>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">Méthode</span>
                <PaymentText order={selected} />
              </div>
            </div>

            <button onClick={() => handleDownload(selected)} disabled={downloading}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-full bg-[#295DA9] text-white text-sm font-bold disabled:opacity-60 cursor-pointer hover:opacity-90 transition-opacity">
              {downloading ? (
                <>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" className="animate-spin">
                    <path d="M21 12a9 9 0 11-6.219-8.56" />
                  </svg>
                  Téléchargement...
                </>
              ) : (
                <>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" y1="15" x2="12" y2="3" />
                  </svg>
                  Télécharger le reçu PDF
                </>
              )}
            </button>
          </div>
        </motion.div>
      ) : (
        <div className="bg-white sm:rounded-2xl  overflow-hidden">
          <div className="px-0 md:px-5 py-5 border-b border-gray-100">
            <h2 className="text-base font-bold text-black">Mes commandes</h2>
            <p className="text-xs text-gray-400 mt-0.5">{orders.length} commande{orders.length > 1 ? "s" : ""}</p>
          </div>

          {orders.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 gap-3 px-4">
              <svg width="40" height="40" viewBox="0 0 87 67" fill="none" className="opacity-20">
                <path d="M83.3956 39.8952C82.3898 39.1206 81.2186 38.5889 79.9733 38.3418C78.728 38.0946 77.4425 38.1387 76.2171 38.4706L74.6309 38.8377C82.6172 31.4132 86.6562 24.0548 86.6562 16.891C86.6562 7.57908 79.1693 0.000328234 69.9639 0.000328234C67.3678 -0.0159424 64.8036 0.572898 62.4747 1.72015C60.1457 2.8674 58.1162 4.54151 56.5469 6.6097C54.9776 4.54151 52.948 2.8674 50.6191 1.72015C48.2902 0.572898 45.726 -0.0159424 43.1298 0.000328234C33.9245 0.000328234 26.4375 7.57908 26.4375 16.891C26.4375 21.0695 27.7704 25.149 30.583 29.5075C28.2775 29.8631 26.1465 30.9479 24.5024 32.6029L15.98 41.1253H5.14062C3.77725 41.1253 2.46971 41.6669 1.50565 42.631C0.5416 43.595 0 44.9026 0 46.266V60.9535C0 62.3168 0.5416 63.6244 1.50565 64.5884C2.46971 65.5525 3.77725 66.0941 5.14062 66.0941H43.3281C43.5089 66.0941 43.6889 66.0719 43.8642 66.028L67.3642 60.153C67.4755 60.1236 67.5847 60.0868 67.691 60.0428L81.9452 53.9769L82.0664 53.9218C83.3267 53.2924 84.4061 52.3525 85.2028 51.1907C85.9995 50.0289 86.4873 48.6834 86.6202 47.281C86.7532 45.8785 86.527 44.4653 85.9628 43.1745C85.3987 41.8836 84.5152 40.7576 83.3956 39.9026V39.8952Z" fill="#295DA9" />
              </svg>
              <p className="text-sm font-semibold text-gray-400">Aucune commande pour le moment</p>
              <a href="/boutique" className="text-xs font-bold text-[#295DA9] hover:underline cursor-pointer">Découvrir la boutique</a>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {orders.map((order, i) => {
                const ttc = Math.round(order.total)
                return (
                  <motion.button key={order.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                    onClick={() => setSelected(order)}
                    className="w-full flex items-center gap-4 px-0 md:px-5 py-4 hover:bg-gray-50 transition-colors cursor-pointer text-left group">
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-bold text-black font-mono">{order.code}</p>
                        <StatusBadge status={order.status} />
                      </div>
                      <p className="text-xs text-gray-400">
                        {new Date(order.createdAt).toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" })}
                        {" · "}
                        {order.items.length} article{order.items.length > 1 ? "s" : ""}
                        {" · "}
                        {order.deliveryCity}
                        {" · "}
                        <PaymentText order={order} className="font-semibold text-gray-500" />
                      </p>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <p className="text-sm font-bold text-black">{ttc} MAD</p>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="black" strokeWidth="2" strokeLinecap="round" className="text-gray-300 group-hover:text-gray-400 transition-colors">
                        <path d="M9 18l6-6-6-6" />
                      </svg>
                    </div>
                  </motion.button>
                )
              })}
            </div>
          )}
        </div>
      )}
    </div>
  )
}