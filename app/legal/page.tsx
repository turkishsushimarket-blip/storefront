"use client"
import brand from "../brand.config"
import Link from "next/link"

const labels = {
  company:   { ru: "Компания",   tr: "Şirket",         en: "Company"    },
  taxId:     { ru: "VKN / ИНН",  tr: "Vergi No",        en: "Tax ID"     },
  taxOffice: { ru: "Налоговая",  tr: "Vergi Dairesi",   en: "Tax Office" },
  address:   { ru: "Адрес",      tr: "Adres",           en: "Address"    },
  title:     { ru: "🇷🇺 Юридическая информация", tr: "🇹🇷 Yasal Bilgiler", en: "🇬🇧 Legal Information" },
}

export default function LegalPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto px-4 py-8">
        <Link href="/" className="text-sm text-gray-400 hover:text-black mb-6 inline-block">← {brand.name}</Link>
        <h1 className="text-2xl font-bold mb-6">Legal / Юридическое / Yasal</h1>
        <div className="space-y-4">
          {(["ru", "tr", "en"] as const).map((lang) => (
            <div key={lang} className="bg-white rounded-2xl p-6 text-sm text-gray-600">
              <h2 className="font-bold text-black text-base mb-4">{labels.title[lang]}</h2>
              <div className="space-y-3">
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-400">{labels.company[lang]}</span>
                  <span className="font-medium text-black text-right max-w-xs">{brand.legal.company}</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-400">{labels.taxId[lang]}</span>
                  <span className="font-medium text-black">{brand.legal.taxId || "—"}</span>
                </div>
                {brand.legal.taxOffice && (
                  <div className="flex justify-between py-2 border-b">
                    <span className="text-gray-400">{labels.taxOffice[lang]}</span>
                    <span className="font-medium text-black">{brand.legal.taxOffice}</span>
                  </div>
                )}
                <div className="flex justify-between py-2">
                  <span className="text-gray-400">{labels.address[lang]}</span>
                  <span className="font-medium text-black text-right max-w-xs">{brand.legal.address}</span>
                </div>
              </div>
            </div>
          ))}
          <p className="text-xs text-gray-400 text-center pb-4">© {new Date().getFullYear()} {brand.legal.company}</p>
        </div>
      </div>
    </div>
  )
}
