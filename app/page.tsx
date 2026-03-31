import brand from "./brand.config"

export const dynamic = "force-dynamic"
import ProductCard from "./components/ProductCard"
import CategoryNav from "./components/CategoryNav"
import LanguageSwitcher from "./components/LanguageSwitcher"
import {getLocale, getTranslations} from "next-intl/server"

const PUBLISHABLE_KEY = brand.publishableKey
const PRODUCT_TRANSLATIONS = JSON.parse(require('fs').readFileSync('/root/storefront/messages/products.json', 'utf8'))
const BASE_URL = "http://localhost:9000"

async function getProducts() {
  const res = await fetch(`${BASE_URL}/store/products?limit=100&fields=*categories,*variants,handle,title,description,thumbnail`, {
    headers: { "x-publishable-api-key": PUBLISHABLE_KEY },
    cache: "no-store",
  })
  const data = await res.json()
  return data.products || []
}

async function getCategories() {
  const res = await fetch(`${BASE_URL}/store/product-categories?limit=50`, {
    headers: { "x-publishable-api-key": PUBLISHABLE_KEY },
    cache: "no-store",
  })
  const data = await res.json()
  return data.product_categories || []
}

export default async function Home() {
  const locale = await getLocale()
  const t = await getTranslations("info")
  const translations = PRODUCT_TRANSLATIONS[locale] || PRODUCT_TRANSLATIONS['en']
  const [products, categories] = await Promise.all([
    getProducts(),
    getCategories(),
  ])

  return (
    <main className="min-h-screen bg-gray-50">
      <header style={{background: "#FAFAF7", borderBottom: "1px solid #F0EDE8", padding: "16px 24px", display: "flex", alignItems: "center", justifyContent: "space-between"}}>
        <img src="/logo.svg" alt={brand.name} style={{height: "64px"}} />
        <a href={`https://wa.me/${brand.contacts.whatsapp.replace(/\D/g,"")}`} target="_blank"
          style={{display: "flex", alignItems: "center", gap: "6px", textDecoration: "none",
            background: "#25D366", color: "white", padding: "8px 12px", borderRadius: "20px",
            fontSize: "13px", fontWeight: "600", whiteSpace: "nowrap", flexShrink: 0}}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" style={{flexShrink: 0}}><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
          <span className="hidden sm:inline">{brand.contacts.whatsapp}</span>
        </a>
        <LanguageSwitcher current={locale} />
      </header>
      <CategoryNav categories={categories} />
      <div style={{background: "#FAFAF7", borderBottom: "1px solid #F0EDE8", overflow: "hidden", position: "relative"}}>
        <style>{`
          @keyframes marquee {
            0% { transform: translateX(0); }
            100% { transform: translateX(-50%); }
          }
          .marquee-track {
            display: flex;
            animation: marquee 18s linear infinite;
            width: max-content;
          }
          .marquee-track:hover {
            animation-play-state: paused;
          }
        `}</style>
        <div className="marquee-track" style={{gap: "12px", padding: "10px 0"}}>
          {[
            {icon: "🕐", text: t("hours"), bg: "#FFF5F0", color: "#C84B31", border: "#FDDDD5"},
            {icon: "🛒", text: t("min_order"), bg: "#F0F7FF", color: "#1A5FA8", border: "#C8DEFF"},
            {icon: "💬", text: t("whatsapp_only"), bg: "#F0FFF6", color: "#1A7A3C", border: "#C8F0D8"},
            {icon: "🛵", text: t("delivery_only"), bg: "#FFF9F0", color: "#A86A1A", border: "#FFE5B8"},
            {icon: "🕐", text: t("hours"), bg: "#FFF5F0", color: "#C84B31", border: "#FDDDD5"},
            {icon: "🛒", text: t("min_order"), bg: "#F0F7FF", color: "#1A5FA8", border: "#C8DEFF"},
            {icon: "💬", text: t("whatsapp_only"), bg: "#F0FFF6", color: "#1A7A3C", border: "#C8F0D8"},
            {icon: "🛵", text: t("delivery_only"), bg: "#FFF9F0", color: "#A86A1A", border: "#FFE5B8"},
          ].map((item, i) => (
            <div key={i} style={{display: "flex", alignItems: "center", gap: "7px",
              background: item.bg, border: `1px solid ${item.border}`, borderRadius: "20px",
              padding: "10px 20px", fontSize: "14px", fontWeight: "600", color: item.color,
              whiteSpace: "nowrap", flexShrink: 0, marginLeft: i === 0 ? "16px" : 0}}>
              <span style={{fontSize: "20px"}}>{item.icon}</span>
              {item.text}
            </div>
          ))}
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-8">
        {categories.map((category: any) => {
          const categoryProducts = products.filter((p: any) =>
            p.categories?.some((c: any) => c.id === category.id)
          )
          if (categoryProducts.length === 0) return null

          return (
            <div key={category.id} id={`cat-${category.id}`} className="mb-10">
              <h2 style={{fontSize: "20px", fontWeight: "700", color: "#1A1A1A", marginBottom: "16px", paddingBottom: "10px", borderBottom: "2px solid #F0EDE8", fontFamily: "Georgia, serif"}}>{category.name}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {categoryProducts.map((product: any) => (
                  <ProductCard key={product.id} product={{...product, translatedTitle: translations[product.handle]?.title, translatedDescription: translations[product.handle]?.description}} />
                ))}
              </div>
            </div>
          )
        })}
      </div>
      <footer className="border-t mt-16 py-8 px-4 text-center text-xs text-gray-400 space-y-2">
        <p className="font-medium text-gray-600">{brand.name}</p>
        <p>{brand.contacts.address}</p>
        <div className="flex justify-center gap-4 mt-3">
          <a href="/about" className="hover:text-black transition-colors">Hakkımızda</a>
          <a href="/privacy" className="hover:text-black transition-colors">Gizlilik</a>
          <a href="/legal" className="hover:text-black transition-colors">Yasal</a>
        </div>
        <p className="mt-3">© {new Date().getFullYear()} {brand.legal.company}</p>
      </footer>
    </main>
  )
}
