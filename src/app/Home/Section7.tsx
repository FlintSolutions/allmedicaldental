/* eslint-disable @next/next/no-img-element */
"use client"
import { useState, useEffect } from "react"
import Link from "next/link"
import type { Section7Data } from "./actions"

const IMG_BASE = process.env.NEXT_PUBLIC_API_URL ?? ""

type Props = { data: Section7Data }

function useCountdown(expiresAt: string | null) {
  const [parts, setParts] = useState<{ value: string; label: string }[]>([])

  useEffect(() => {
    if (!expiresAt) return
    const calc = () => {
      const diff = new Date(expiresAt).getTime() - Date.now()
      if (diff <= 0) { setParts([]); return }
      const d = Math.floor(diff / 86400000)
      const h = Math.floor((diff % 86400000) / 3600000)
      const m = Math.floor((diff % 3600000) / 60000)
      const s = Math.floor((diff % 60000) / 1000)
      if (d > 0) {
        setParts([
          { value: String(d).padStart(2, "0"), label: "jours" },
          { value: String(h).padStart(2, "0"), label: "heures" },
          { value: String(m).padStart(2, "0"), label: "min" },
        ])
      } else {
        setParts([
          { value: String(h).padStart(2, "0"), label: "heures" },
          { value: String(m).padStart(2, "0"), label: "min" },
          { value: String(s).padStart(2, "0"), label: "sec" },
        ])
      }
    }
    calc()
    const t = setInterval(calc, 1000)
    return () => clearInterval(t)
  }, [expiresAt])

  return parts
}

const CartSvg = ({ color = "white" }: { color?: string }) => (
  <svg width="19" height="19" viewBox="0 0 19 19" fill="none" xmlns="http://www.w3.org/2000/svg">
    <g clipPath="url(#clip0_s7)">
      <path d="M1.58301 1.58301H3.16634L5.30384 11.4788C5.39031 11.814 5.58421 12.1115 5.85586 12.326C6.12752 12.5405 6.46196 12.66 6.80801 12.6663H14.5663C14.9259 12.6777 15.2786 12.5663 15.5664 12.3505C15.8542 12.1346 16.0599 11.8272 16.1497 11.4788L17.4163 5.54134H4.03717" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M6.33268 17.4163C6.76991 17.4163 7.12435 17.0619 7.12435 16.6247C7.12435 16.1874 6.76991 15.833 6.33268 15.833C5.89546 15.833 5.54102 16.1874 5.54102 16.6247C5.54102 17.0619 5.89546 17.4163 6.33268 17.4163Z" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M15.0417 17.4163C15.4789 17.4163 15.8333 17.0619 15.8333 16.6247C15.8333 16.1874 15.4789 15.833 15.0417 15.833C14.6044 15.833 14.25 16.1874 14.25 16.6247C14.25 17.0619 14.6044 17.4163 15.0417 17.4163Z" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </g>
    <defs>
      <clipPath id="clip0_s7">
        <rect width="19" height="19" fill="white" />
      </clipPath>
    </defs>
  </svg>
)

export default function Section7({ data }: Props) {
  const parts = useCountdown(data.expiresAt)
  const href = data.type === "flash" ? "/ventes-flash" : "/promotions"
  const mobileBg = data.mobileImage ? `${IMG_BASE}${data.mobileImage}` : null

  return (
    <section className="w-[90%] mx-auto py-6 lg:py-10">
      <div className="relative w-full rounded-2xl overflow-hidden">

        <div className="hidden lg:block" style={{ aspectRatio: "19 / 9", position: "relative" }}>
          {data.image ? (
            <img src={`${IMG_BASE}${data.image}`} alt="" className="w-full h-full object-cover block absolute inset-0" />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-[#164F7F] to-[#2579C8]" />
          )}
          <div className="absolute inset-0 z-10 flex flex-row">
            <div className="flex-[6]" />
            <div className="flex-[4] flex items-center justify-center p-8">
              <div className="flex flex-col gap-6 items-start">
                {parts.length > 0 && (
                  <div className="flex items-center gap-3">
                    {parts.map((p, i) => (
                      <div
                        key={i}
                        className="flex flex-col items-center justify-center rounded-xl bg-white shadow-lg"
                        style={{
                          width: "clamp(56px, 5vw, 90px)",
                          height: "clamp(56px, 5vw, 90px)",
                        }}
                      >
                        <span
                          className="font-semibold text-black leading-none"
                          style={{ fontSize: "clamp(20px, 1.8vw, 34px)" }}
                        >
                          {p.value}
                        </span>
                        <span
                          className="font-semibold text-black tracking-wider mt-0.5 capitalize"
                          style={{ fontSize: "clamp(10px, 0.7vw, 14px)" }}
                        >
                          {p.label}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
                {data.title1 && (
                  <p
                    className="font-black text-[#6FD2FF] leading-tight"
                    style={{
                      maxWidth: "80%",
                      fontFamily: "MozillaHeadline, Arial, sans-serif",
                      fontSize: "clamp(28px, 3.2vw, 58px)",
                    }}
                  >
                    {data.title1}
                  </p>
                )}
                {data.title2 && (
                  <p
                    className="font-normal text-white leading-tight"
                    style={{
                      maxWidth: "70%",
                      fontSize: "clamp(22px, 2.5vw, 46px)",
                    }}
                  >
                    {data.title2}
                  </p>
                )}
                <Link
                  href={href}
                  className="flex items-center gap-2 rounded-full bg-[#2579C8] text-white font-bold hover:bg-[#1a6ab8] transition-colors"
                  style={{
                    fontSize: "clamp(11px, 0.85vw, 16px)",
                    padding: "clamp(8px, 0.7vw, 14px) clamp(16px, 1.4vw, 28px)",
                  }}
                >
                  Voir nos offres
                  <CartSvg />
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="flex lg:hidden rounded-2xl overflow-hidden relative" style={{ aspectRatio: "1 / 1.5" }}>
          {mobileBg ? (
            <img src={mobileBg} alt="" className="absolute inset-0 w-full h-full object-cover" />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-[#164F7F] to-[#2579C8]" />
          )}
          <div className="absolute bottom-0 left-0 right-0 z-10 flex flex-col gap-4 px-6 pt-16 pb-7" style={{ background: "linear-gradient(to top, #103D67 60%, transparent 100%)" }}>
            {parts.length > 0 && (
              <div className="flex items-end gap-1 self-start px-4 py-3 rounded-2xl backdrop-blur-md" style={{ background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.15)" }}>
                {parts.map((p, i) => (
                  <div key={i} className="flex items-end gap-0.5">
                    <span className="text-2xl font-black text-white tabular-nums leading-none">{p.value}</span>
                    <span className="text-[10px] text-white/60 mb-0.5 mr-2">{p.label}</span>
                  </div>
                ))}
              </div>
            )}
            {data.title1 && (
              <p className="text-2xl font-black text-[#6FD2FF] leading-tight" style={{ fontFamily: "MozillaHeadline, Arial, sans-serif" }}>{data.title1}</p>
            )}
            {data.title2 && (
              <p className="text-sm font-normal text-white/70 leading-relaxed">{data.title2}</p>
            )}
            <Link
              href={href}
              className="flex items-center gap-2 self-start px-6 py-3 rounded-full bg-white text-[#2579C8] text-sm font-bold hover:bg-gray-100 transition-colors"
            >
              Voir nos offres
              <CartSvg color="#2579C8" />
            </Link>
          </div>
        </div>

      </div>
    </section>
  )
}