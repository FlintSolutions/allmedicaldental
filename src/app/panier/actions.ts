"use server"
const API = process.env.API_URL

export async function getShippingThreshold(): Promise<number> {
  try {
    const res = await fetch(`${API}/shipping/bar`, { cache: "no-store" })
    if (!res.ok) return 700
    const data = await res.json()
    return data.threshold ?? 700
  } catch { return 700 }
}

export async function getWhatsapp(): Promise<string> {
  try {
    const res = await fetch(`${API}/settings`, { cache: "no-store" })
    if (!res.ok) return ""
    const data = await res.json()
    return data.whatsapp ?? ""
  } catch { return "" }
}

export type CartValidationItem = {
  variantId: number
  productId: number
  slug: string
  title: string
  variantLabel: string
  imageUrl: string | null
  requestedQty: number
  // Current state from DB
  currentStock: number
  currentPriceParticulier: number
  currentDiscountParticulier: number | null
  currentMoqParticulier: number
  currentMoqPro: number
  currentPricingTiers: { minQty: number; maxQty: number | null; pricePro: number; discountPro?: number | null }[]  // Validation result
  status: "ok" | "low_stock" | "out_of_stock" | "price_changed" | "unavailable"
  adjustedQty: number // may be capped if stock is low
  oldPrice?: number // if price changed
}

export async function validateCart(
  items: { variantId: number; productId: number; qty: number; priceParticulier: number }[]
): Promise<CartValidationItem[]> {
  const results: CartValidationItem[] = []

  for (const item of items) {
    try {
      // Fetch the product by scanning variants — we use the product endpoint by slug
      // but since we have productId, let's fetch product directly
      const res = await fetch(`${API}/products/by-variant/${item.variantId}`, {
        cache: "no-store",
      })

      if (!res.ok) {
        results.push({
          variantId: item.variantId,
          productId: item.productId,
          slug: "",
          title: "Produit introuvable",
          variantLabel: "",
          imageUrl: null,
          requestedQty: item.qty,
          currentStock: 0,
          currentPriceParticulier: item.priceParticulier,
          currentDiscountParticulier: null,
          currentMoqParticulier: 1,
          currentMoqPro: 1,
          currentPricingTiers: [],
          status: "unavailable",
          adjustedQty: 0,
        })
        continue
      }

      const data = await res.json()
      const product = data.product
      const variant = data.variant

      let status: CartValidationItem["status"] = "ok"
      let adjustedQty = item.qty

      if (variant.stock === 0) {
        status = "out_of_stock"
        adjustedQty = 0
      } else if (variant.stock < item.qty) {
        status = "low_stock"
        adjustedQty = variant.stock
      } else if (variant.priceParticulier !== item.priceParticulier) {
        status = "price_changed"
      }

      const primaryImage = product.images?.find((i: { isPrimary: boolean }) => i.isPrimary) ?? product.images?.[0]

      results.push({
        variantId: variant.id,
        productId: product.id,
        slug: product.slug,
        title: product.title,
        variantLabel: variant.label,
        imageUrl: primaryImage?.url ?? null,
        requestedQty: item.qty,
        currentStock: variant.stock,
        currentPriceParticulier: variant.priceParticulier,
        currentDiscountParticulier: variant.discountParticulier ?? null,
        currentMoqParticulier: variant.moqParticulier ?? 1,
        currentMoqPro: variant.moqPro ?? 1,
        currentPricingTiers: variant.pricingTiers ?? [],
        status,
        adjustedQty,
        oldPrice: status === "price_changed" ? item.priceParticulier : undefined,
      })
    } catch {
      results.push({
        variantId: item.variantId,
        productId: item.productId,
        slug: "",
        title: "Erreur",
        variantLabel: "",
        imageUrl: null,
        requestedQty: item.qty,
        currentStock: 0,
        currentPriceParticulier: item.priceParticulier,
        currentDiscountParticulier: null,
        currentMoqParticulier: 1,
        currentMoqPro: 1,
        currentPricingTiers: [],
        status: "unavailable",
        adjustedQty: 0,
      })
    }
  }

  return results
}
