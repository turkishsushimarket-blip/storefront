import brand from "./brand.config"
import type { Metadata } from "next"
import { Geist } from "next/font/google"
import "./globals.css"
import { CartProvider } from "./context/cart"
import IntlProvider from "./components/IntlProvider"
import CartDrawer from "./components/CartDrawer"
import { getLocale } from "next-intl/server"
import SchemaOrg from "./components/SchemaOrg"
import LocaleInit from "./components/LocaleInit"
import { cookies } from "next/headers"

const geist = Geist({ subsets: ["latin", "cyrillic"] })

export async function generateMetadata(): Promise<Metadata> {
  const cookieStore = await cookies()
  const locale = cookieStore.get("locale")?.value || "ru"
  const seo = brand.seo[locale as keyof typeof brand.seo] || brand.seo.ru
  return {
    title: seo.title,
    description: seo.description,
    keywords: seo.keywords,
    icons: {
      icon: "/favicon.svg",
      apple: "/favicon.svg",
    },
    openGraph: {
      title: seo.title,
      description: seo.description,
      type: "website",
      locale: locale,
      siteName: brand.name,
    },
    other: {
      "geo.region": `${brand.country}-07`,
      "geo.placename": brand.city,
      "geo.position": `${brand.geo.lat};${brand.geo.lng}`,
      "ICBM": `${brand.geo.lat}, ${brand.geo.lng}`,
    }
  }
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies()
  const locale = cookieStore.get("locale")?.value || "ru"
  return (
    <html lang={locale}>
      <head>
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/lipis/flag-icons@7.2.3/css/flag-icons.min.css" />
      </head>
      <body className={geist.className}>
        <SchemaOrg />
        <LocaleInit />
        <IntlProvider>
          <CartProvider>
            {children}
            <CartDrawer />
          </CartProvider>
        </IntlProvider>
      </body>
    </html>
  )
}
