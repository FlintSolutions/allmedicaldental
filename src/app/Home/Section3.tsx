/* eslint-disable @next/next/no-img-element */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"
import Link from "next/link"
import ProductCard from "@/components/card/ProductCard"
import { useAuth } from "@/context/AuthContext"
import type { Section3Data, Section3Product } from "./actions"

const IMG_BASE = process.env.NEXT_PUBLIC_API_URL ?? ""

type Props = { data: Section3Data }

function FeaturedCard({ product }: { product: Section3Product }) {
  const variant = product.variants.find(v => v.isActive) ?? product.variants[0]
  const img = product.images.find(x => x.isPrimary) ?? product.images[0]
  const hasDiscount = variant?.discountParticulier != null
  const price = hasDiscount
    ? Math.round(variant.priceParticulier * (1 - variant.discountParticulier! / 100))
    : Math.round(variant?.priceParticulier ?? 0)
  const original = hasDiscount ? Math.round(variant.priceParticulier) : null

  return (
    <Link href={`/boutique/${product.slug}`} className="block h-full">
      <div
        className="relative rounded-2xl overflow-hidden h-full flex flex-col"
        style={{
          backgroundImage: `url(/section3card.png)`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="relative z-10 flex flex-col p-4 gap-2 flex-shrink-0">
          {hasDiscount && (
            <span className="self-start px-2 py-0.5 rounded-xl bg-[#E8642A] text-white text-[10px] font-bold">
              -{variant.discountParticulier}%
            </span>
          )}
          <p className="text-white font-black text-base leading-tight line-clamp-2">{product.title}</p>
          <div className="flex items-baseline gap-2">
            <span className="text-white text-lg font-black">{price} MAD</span>
            {original && <span className="text-white/60 text-xs line-through">{original} MAD</span>}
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

export default function Section3({ data }: Props) {
  const { accountType } = useAuth()
  if (!data) return null

  return (
    <section className="w-full py-14 lg:py-20 bg-white">
      <div className="w-[90%] mx-auto flex flex-col gap-6">

        <div className="hidden lg:flex flex-col gap-4">
          <h2 className="text-2xl lg:text-3xl font-black text-gray-900">Meilleures ventes</h2>
          <div className="grid grid-cols-4 gap-4">
            <div className="col-span-1">
              {data.product1
                ? <FeaturedCard product={data.product1} />
                : <div className="aspect-square rounded-2xl bg-gray-100" />}
            </div>
            <div className="col-span-3 rounded-2xl overflow-hidden flex flex-row" style={{ backgroundColor: "#F8F8F8" }}>
              <div className="w-1/2 flex flex-col justify-center gap-5 p-8">
                <h3 className="text-2xl font-black text-gray-900 leading-tight">{data.header}</h3>
                {data.description && (
                  <p className="text-base text-gray-500 leading-relaxed">{data.description}</p>
                )}
                {data.buttonHref && (
                  <Link href={data.buttonHref} className="self-start flex items-center gap-2 px-5 py-3 rounded-full bg-[#2579C8] text-white text-sm font-bold hover:bg-[#1a6ab8] transition-colors">
                    Tout voir
                    <CartSvg />
                  </Link>
                )}
              </div>
              <div className="w-1/2 overflow-hidden">
                {data.image
                  ? <img src={`${IMG_BASE}${data.image}`} alt="" className="w-full h-full object-cover" />
                  : <div className="w-full h-full" style={{ backgroundColor: "#F8F8F8" }} />}
              </div>
            </div>
          </div>
          <div className="grid grid-cols-4 gap-4">
            <div className="col-span-1">
              {data.product2
                ? <FeaturedCard product={data.product2} />
                : <div className="aspect-square rounded-2xl bg-gray-100" />}
            </div>
            {data.featuredProducts.slice(0, 3).map(fp => (
              <div key={fp.id} className="col-span-1">
                <ProductCard product={fp.product as any} accountType={accountType} />
              </div>
            ))}
          </div>
        </div>

        <div className="flex lg:hidden flex-col gap-5">
          <h2 className="text-2xl font-black text-gray-900">Meilleures ventes</h2>
          <div
            className="relative rounded-2xl overflow-hidden flex flex-row items-stretch"
            style={{ minHeight: 400, backgroundColor: "#F8F8F8" }}
          >
            <div className="flex-1 flex flex-col justify-center gap-3 p-5 z-10">
              <h3 className="text-lg font-black text-gray-900 leading-tight">{data.header}</h3>
              {data.description && (
                <p className="text-sm text-gray-500 leading-relaxed line-clamp-3">{data.description}</p>
              )}
              {data.buttonHref && (
                <Link href={data.buttonHref} className="self-start flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#2579C8] text-white text-xs font-bold">
                  Tout voir
                  <CartSvg size={15} />
                </Link>
              )}
            </div>
            {data.image && (
              <div className="w-36 flex-shrink-0 overflow-hidden rounded-r-2xl">
                <img src={`${IMG_BASE}${data.image}`} alt="" className="w-full h-full object-cover" />
              </div>
            )}
          </div>
          <div className="grid grid-cols-2 gap-3">
            {data.product1 && (
              <div className="col-span-1" style={{ minHeight: 220 }}>
                <FeaturedCard product={data.product1} />
              </div>
            )}
            {data.product2 && (
              <div className="col-span-1" style={{ minHeight: 220 }}>
                <FeaturedCard product={data.product2} />
              </div>
            )}
          </div>
          <div className="grid grid-cols-2 gap-3">
            {data.featuredProducts.slice(0, 3).map(fp => (
              <div key={fp.id}>
                <ProductCard product={fp.product as any} accountType={accountType} />
              </div>
            ))}
          </div>
        </div>

      </div>
    </section>
  )
}