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

        <div className="hidden lg:block" style={{ aspectRatio: "16 / 6", position: "relative" }}>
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
                      <div key={i} className="flex flex-col items-center justify-center w-20 h-20 rounded-xl bg-white shadow-lg">
                        <span className="text-2xl font-black text-gray-900 leading-none">{p.value}</span>
                        <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mt-0.5">{p.label}</span>
                      </div>
                    ))}
                  </div>
                )}
                {data.title1 && (
                  <p className="text-5xl lg:text-6xl font-black text-[#2579C8] leading-tight" style={{ maxWidth: "80%" , fontFamily: "MozillaHeadline, Arial, sans-serif" }}>{data.title1}</p>
                )}
                {data.title2 && (
                  <p className="text-5xl lg:text-4xl font-normal text-white leading-tight" style={{ maxWidth: "50%" }}>{data.title2}</p>
                )}
                <Link
                  href={href}
                  className="flex items-center gap-2 px-6 py-3 rounded-full bg-[#2579C8] text-white text-sm font-bold hover:bg-[#1a6ab8] transition-colors"
                >
                  Voir nos offres
                  <CartSvg />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* MOBILE */}
        <div
          className="flex lg:hidden flex-col rounded-2xl overflow-hidden relative"
          style={{
            aspectRatio: "1 / 1.5",
            backgroundImage: mobileBg ? `url(${mobileBg})` : undefined,
            backgroundColor: mobileBg ? undefined : undefined,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          {!mobileBg && (
            <div className="absolute inset-0 bg-gradient-to-br from-[#164F7F] to-[#2579C8]" />
          )}
          {mobileBg && <div className="absolute inset-0 bg-black/40" />}

          <div className="relative z-10 flex flex-col justify-end h-full gap-5 p-6">
            {parts.length > 0 && (
              <div className="flex items-center gap-3">
                {parts.map((p, i) => (
                  <div key={i} className="flex flex-col items-center justify-center w-16 h-16 rounded-xl bg-white shadow-lg">
                    <span className="text-xl font-black text-gray-900 leading-none">{p.value}</span>
                    <span className="text-[9px] font-semibold text-gray-400 uppercase tracking-wider mt-0.5">{p.label}</span>
                  </div>
                ))}
              </div>
            )}
            {data.title1 && (
              <p className="text-3xl font-black text-[#7EC8FF] leading-tight" style={{ fontFamily: "MozillaHeadline, Arial, sans-serif" }}>{data.title1}</p>
            )}
            {data.title2 && (
              <p className="text-2xl font-normal text-white leading-tight">{data.title2}</p>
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