/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @next/next/no-img-element */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"
import { useRef, useState, useEffect, useCallback } from "react"
import Link from "next/link"
import ProductCard from "@/components/card/ProductCard"
import { useAuth } from "@/context/AuthContext"
import type { Section3Data, Section3Product } from "./actions"

const IMG_BASE = process.env.NEXT_PUBLIC_API_URL ?? ""

type Props = { data: Section3Data }

function FeaturedCard({ product, height }: { product: Section3Product; height?: number }) {
  const variant = product.variants.find(v => v.isActive) ?? product.variants[0]
  const img = product.images.find(x => x.isPrimary) ?? product.images[0]
  const hasDiscount = variant?.discountParticulier != null
  const price = hasDiscount
    ? Math.round(variant.priceParticulier * (1 - variant.discountParticulier! / 100))
    : Math.round(variant?.priceParticulier ?? 0)
  const original = hasDiscount ? Math.round(variant.priceParticulier) : null

  return (
    <Link href={`/boutique/${product.slug}`} className="block" style={{ height: height ? `${height}px` : "100%" }}>
      <div
        className="relative rounded-2xl overflow-hidden flex flex-col p-3"
        style={{
          height: "100%",
          backgroundImage: `url(/section3card.png)`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="relative z-10 flex flex-col p-4 gap-2 flex-shrink-0">
          {hasDiscount && (
            <span className="self-start px-2 py-0.5 rounded-xl text-white text-[13px] " style={{ background: "rgba(255,255,255,0.33)" }}>
              -{variant.discountParticulier} %
            </span>
          )}
          <p className="text-white font-black leading-tight line-clamp-2" style={{ fontSize: "clamp(16px, 1.5vw, 28px)" }}>{product.title}</p>
          <div className="flex items-end gap-1">
            <span className="text-white font-black" style={{ fontSize: "clamp(14px, 1.2vw, 24px)" }}>{price}</span>
            <span className="text-white/60 font-light text-xs mb-0.5">MAD</span>
            {original && <span className="text-white/50 text-xs line-through ml-1 mb-0.5">{original} MAD</span>}
          </div>
        </div>
        <div className="relative z-10 flex-1 mx-4 mb-4 rounded-xl overflow-hidden">
          {img ? (
            <img src={`${IMG_BASE}${img.url}`} alt={product.title} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-white/10">
              <span className="text-white/30 text-2xl font-black">{product.title[0]}</span>
            </div>
          )}
        </div>
      </div>
    </Link>
  )
}

const CartSvg = ({ size = 19 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 19 19" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M1.58301 1.5835H3.16634L5.30384 11.4793C5.39031 11.8145 5.58421 12.112 5.85586 12.3265C6.12752 12.541 6.46196 12.6605 6.80801 12.6668H14.5663C14.9259 12.6782 15.2786 12.5668 15.5664 12.351C15.8542 12.1351 16.0599 11.8277 16.1497 11.4793L17.4163 5.54183H4.03717" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M6.33268 17.4168C6.76991 17.4168 7.12435 17.0624 7.12435 16.6252C7.12435 16.1879 6.76991 15.8335 6.33268 15.8335C5.89546 15.8335 5.54102 16.1879 5.54102 16.6252C5.54102 17.0624 5.89546 17.4168 6.33268 17.4168Z" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M15.0417 17.4168C15.4789 17.4168 15.8333 17.0624 15.8333 16.6252C15.8333 16.1879 15.4789 15.8335 15.0417 15.8335C14.6044 15.8335 14.25 16.1879 14.25 16.6252C14.25 17.0624 14.6044 17.4168 15.0417 17.4168Z" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

function CircleArrow({ dir, disabled, onClick }: { dir: "left" | "right"; disabled: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`w-10 h-10 rounded-full flex items-center justify-center transition-all cursor-pointer flex-shrink-0 ${disabled ? "bg-gray-200 text-gray-400 cursor-not-allowed" : "bg-[#2579C8] text-white hover:bg-[#1a6ab8]"}`}
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        {dir === "left" ? <polyline points="15,18 9,12 15,6" /> : <polyline points="9,6 15,12 9,18" />}
      </svg>
    </button>
  )
}

export default function Section3({ data }: Props) {
  const { accountType } = useAuth()
  const scrollRef = useRef<HTMLDivElement>(null)
  const [currentIndex, setCurrentIndex] = useState(0)
  const productCardRef = useRef<HTMLDivElement>(null)
  const [mobileCardHeight, setMobileCardHeight] = useState<number | undefined>(undefined)
  const bottomRowRef = useRef<HTMLDivElement>(null)
  const [rowHeight, setRowHeight] = useState<number | undefined>(undefined)

  const measureBottomRow = useCallback(() => {
    if (!bottomRowRef.current) return
    const firstCard = bottomRowRef.current.firstElementChild as HTMLElement | null
    if (!firstCard) return
    const h = firstCard.getBoundingClientRect().height
    if (h > 0) setRowHeight(h)
  }, [])

  const measureMobileCard = useCallback(() => {
    if (!productCardRef.current) return
    const h = productCardRef.current.getBoundingClientRect().height
    if (h > 0) setMobileCardHeight(h)
  }, [])

  useEffect(() => {
    measureBottomRow()
    const ro = new ResizeObserver(measureBottomRow)
    if (bottomRowRef.current) ro.observe(bottomRowRef.current)
    return () => ro.disconnect()
  }, [measureBottomRow, data])

  useEffect(() => {
    measureMobileCard()
    const ro = new ResizeObserver(measureMobileCard)
    if (productCardRef.current) ro.observe(productCardRef.current)
    return () => ro.disconnect()
  }, [measureMobileCard, data])

  if (!data) return null

  const carouselItems = [
    ...(data.product1 ? [{ type: "featured" as const, product: data.product1, key: "f1" }] : []),
    ...(data.product2 ? [{ type: "featured" as const, product: data.product2, key: "f2" }] : []),
    ...data.featuredProducts.slice(0, 3).map(fp => ({ type: "regular" as const, product: fp.product, key: `fp-${fp.id}` })),
  ]

  const cardWidthVw = 42.5
  const gapVw = 5

  const scrollTo = (index: number) => {
    if (!scrollRef.current) return
    const clampedIndex = Math.max(0, Math.min(index, carouselItems.length - 1))
    const vw = window.innerWidth / 100
    const cardWidth = cardWidthVw * vw
    const gap = gapVw * vw
    const offset = clampedIndex * (cardWidth + gap)
    scrollRef.current.scrollTo({ left: offset, behavior: "smooth" })
    setCurrentIndex(clampedIndex)
  }

  const goLeft = () => scrollTo(currentIndex - 1)
  const goRight = () => scrollTo(currentIndex + 1)

  return (
    <section className="w-full pb-14 lg:pb-20 bg-white overflow-hidden">

      <div className="hidden lg:flex flex-col gap-4 w-[90%] mx-auto">
        <h2 className="font-black text-gray-900" style={{ fontSize: "clamp(28px, 2.5vw, 52px)", fontFamily: "MozillaHeadline, Arial, sans-serif" }}>Meilleures ventes</h2>

        <div
          ref={bottomRowRef}
          className="grid grid-cols-4 gap-4"
          style={{
            visibility: rowHeight ? "hidden" : "visible",
            position: rowHeight ? "absolute" : "static",
            pointerEvents: rowHeight ? "none" : "auto",
          }}
        >
          <div className="col-span-1">
            {data.product2
              ? <ProductCard product={data.product2 as any} accountType={accountType} />
              : <div className="rounded-2xl bg-gray-100 h-64" />}
          </div>
          {data.featuredProducts.slice(0, 3).map(fp => (
            <div key={fp.id} className="col-span-1">
              <ProductCard product={fp.product as any} accountType={accountType} />
            </div>
          ))}
        </div>

        {rowHeight && (
          <>
            <div className="grid grid-cols-4 gap-4" style={{ height: rowHeight }}>
              <div className="col-span-1">
                {data.product1
                  ? <FeaturedCard product={data.product1} height={rowHeight} />
                  : <div className="rounded-2xl bg-gray-100" style={{ height: rowHeight }} />}
              </div>
              <div
                className="col-span-3 rounded-2xl overflow-hidden flex flex-row"
                style={{ backgroundColor: "#F8F8F8", height: rowHeight }}
              >
                <div className="flex flex-col justify-center gap-5 p-8" style={{ width: "50%" }}>
                  <h3 className="font-black text-gray-900 leading-tight max-w-[100%]" style={{ fontSize: "clamp(22px, 2vw, 42px)", fontFamily: "MozillaHeadline, Arial, sans-serif" }}>{data.header}</h3>
                  {data.description && (
                    <p className="max-w-[80%] text-gray-500 leading-relaxed" style={{ fontSize: "clamp(13px, 1vw, 20px)" }}>{data.description}</p>
                  )}
                  {data.buttonHref && (
                    <Link href={data.buttonHref} className="self-start flex items-center gap-2 px-5 py-3 rounded-full bg-[#2579C8] text-white font-bold hover:bg-[#1a6ab8] transition-colors" style={{ fontSize: "clamp(11px, 0.85vw, 16px)" }}>
                      Tout voir
                      <CartSvg />
                    </Link>
                  )}
                </div>
                <div className="flex-1 overflow-hidden flex items-center justify-center">
                  {data.image
                    ? <img src={`${IMG_BASE}${data.image}`} alt="" className="h-full w-full object-contain" />
                    : <div className="w-full h-full" style={{ backgroundColor: "#F8F8F8" }} />}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-4" style={{ height: rowHeight }}>
              <div className="col-span-1">
                {data.product2
                  ? <FeaturedCard product={data.product2} height={rowHeight} />
                  : <div className="rounded-2xl bg-gray-100" style={{ height: rowHeight }} />}
              </div>
              {data.featuredProducts.slice(0, 3).map(fp => (
                <div key={fp.id} className="col-span-1" style={{ height: rowHeight }}>
                  <ProductCard product={fp.product as any} accountType={accountType} />
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      <div className="flex lg:hidden flex-col gap-5">

        <div className="w-[90%] mx-auto">
          <h2 className="text-3xl font-black text-gray-900" style={{ fontFamily: "MozillaHeadline, Arial, sans-serif" }}>Meilleures ventes</h2>
        </div>

        <div className="w-[90%] mx-auto">
          <div
            className="relative rounded-2xl overflow-hidden flex flex-row items-stretch"
            style={{ minHeight: 200, backgroundColor: "#F8F8F8" }}
          >
            <div className="flex flex-col justify-center gap-3 p-5 z-10" style={{ width: "60%" }}>
              <h3 className="text-md font-black text-gray-900 leading-tight" style={{ fontFamily: "MozillaHeadline, Arial, sans-serif" }}>{data.header}</h3>
              {data.description && (
                <p className="text-xs text-gray-500 leading-relaxed line-clamp-3">{data.description}</p>
              )}
              {data.buttonHref && (
                <Link href={data.buttonHref} className="self-start flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#2579C8] text-white text-xs font-bold">
                  Tout voir
                  <CartSvg size={15} />
                </Link>
              )}
            </div>
            {data.image && (
              <div className="overflow-hidden rounded-r-2xl" style={{ width: "45%" }}>
                <img src={`${IMG_BASE}${data.image}`} alt="" className="w-full h-full object-contain" />
              </div>
            )}
          </div>
        </div>

        <div
          style={{
            position: "absolute",
            visibility: "hidden",
            pointerEvents: "none",
            width: `${cardWidthVw}vw`,
          }}
          ref={productCardRef}
        >
          {carouselItems.find(x => x.type === "regular") && (
            <ProductCard
              product={carouselItems.find(x => x.type === "regular")!.product as any}
              accountType={accountType}
            />
          )}
        </div>

        <div
          ref={scrollRef}
          className="flex overflow-x-auto w-full"
          style={{
            scrollbarWidth: "none",
            msOverflowStyle: "none",
            WebkitOverflowScrolling: "touch" as React.CSSProperties["WebkitOverflowScrolling"],
          }}
        >
          {carouselItems.map((item, i) => {
            const isLast = i === carouselItems.length - 1
            return (
              <div
                key={item.key}
                data-card
                style={{
                  width: `${cardWidthVw}vw`,
                  flexShrink: 0,
                  marginLeft: `${gapVw}vw`,
                  marginRight: isLast ? `${gapVw}vw` : "0",
                  height: mobileCardHeight ? `${mobileCardHeight}px` : "auto",
                }}
              >
                {item.type === "featured"
                  ? <FeaturedCard product={item.product as Section3Product} height={mobileCardHeight} />
                  : <div style={{ height: mobileCardHeight ? `${mobileCardHeight}px` : "auto" }}>
                    <ProductCard product={item.product as any} accountType={accountType} />
                  </div>}
              </div>
            )
          })}
        </div>

        <div className="flex items-center justify-center gap-3">
          <CircleArrow dir="left" disabled={currentIndex === 0} onClick={goLeft} />
          <CircleArrow dir="right" disabled={currentIndex === carouselItems.length - 1} onClick={goRight} />
        </div>

      </div>

    </section>
  )
}