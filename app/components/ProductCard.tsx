"use client"
import { useState } from "react"
import { useTranslations } from "next-intl"
import { useCart } from "../context/cart"

interface Variant {
  id: string
  calculated_price?: { calculated_amount: number }
  prices?: { amount: number; currency_code: string }[]
}

interface Product {
  id: string
  title: string
  description?: string
  thumbnail?: string
  variants: Variant[]
  categories?: { name: string }[]
  translatedTitle?: string
  translatedDescription?: string
}

export default function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart()
  const t = useTranslations("cart")
  const [loading, setLoading] = useState(false)
  const [added, setAdded] = useState(false)

  const translated = {
    title: product.translatedTitle || product.title,
    description: product.translatedDescription || product.description
  }

  const variant = product.variants?.[0]
  const variantId = variant?.id
  const priceAmount =
    variant?.calculated_price?.calculated_amount ??
    variant?.prices?.find((p) => p.currency_code === "try")?.amount ??
    11100
  const displayPrice = Math.round(priceAmount / 100)

  async function handleAdd() {
    if (!variantId) return
    setLoading(true)
    try {
      await addItem(variantId)
      setAdded(true)
      setTimeout(() => setAdded(false), 1500)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="rounded-2xl overflow-hidden" style={{background: "white", border: "1px solid #F0EDE8", transition: "box-shadow 0.2s"}} onMouseEnter={e => e.currentTarget.style.boxShadow="0 4px 20px rgba(232,103,74,0.1)"} onMouseLeave={e => e.currentTarget.style.boxShadow="none"}>
      <div className="w-full h-56 flex items-center justify-center text-5xl" style={{background: "#FFFFFF"}}>
        {product.thumbnail ? (
          <img src={product.thumbnail} alt={translated.title} className="w-full h-full object-contain" />
        ) : (
          "🍣"
        )}
      </div>
      <div className="p-4">
        {product.categories?.[0] && (
          <span className="text-xs uppercase tracking-wide" style={{color: "#E8674A", fontWeight: "500"}}>{product.categories[0].name}</span>
        )}
        <h3 className="font-semibold text-base mt-0.5 leading-snug">{translated.title}</h3>
        {translated.description && (
          <p className="text-gray-500 text-xs mt-1 line-clamp-2 leading-relaxed">{translated.description}</p>
        )}
        <div className="flex items-center justify-between mt-3">
          <span className="font-bold text-lg">₺{displayPrice}</span>
          <button
            onClick={handleAdd}
            disabled={loading}
            className="px-4 py-2 rounded-lg text-sm font-medium text-white disabled:opacity-50 transition-all active:scale-95"
            style={{background: added ? "#2D9B6F" : "#E8674A"}}
          >
            {loading ? "..." : added ? "✓ " + t("added") : "+ " + t("add_to_cart")}
          </button>
        </div>
      </div>
    </div>
  )
}
