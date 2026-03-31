"use client"
import brand from "../brand.config"
import Link from "next/link"

const content = {
  ru: {
    flag: "🇷🇺",
    title: "О нас",
    about_title: "О ресторане",
    about_text: `${brand.name} — доставка свежей японской кухни в Алании. Мы готовим роллы, суши и горячие блюда из свежих ингредиентов и доставляем быстро прямо к вашей двери.`,
    contacts_title: "Контакты",
    hours_title: "Режим работы",
    hours: "11:00 — 23:00, ежедневно без выходных",
    phone_label: "Телефон",
    whatsapp_label: "WhatsApp",
    address_label: "Адрес",
  },
  tr: {
    flag: "🇹🇷",
    title: "Hakkımızda",
    about_title: "Restoran Hakkında",
    about_text: `${brand.name} — Alanya'da taze Japon mutfağı teslimatı. Taze malzemelerden rulo, suşi ve sıcak yemekler hazırlıyor, kapınıza hızlıca teslim ediyoruz.`,
    contacts_title: "İletişim",
    hours_title: "Çalışma Saatleri",
    hours: "11:00 — 23:00, her gün, tatil yok",
    phone_label: "Telefon",
    whatsapp_label: "WhatsApp",
    address_label: "Adres",
  },
  en: {
    flag: "🇬🇧",
    title: "About Us",
    about_title: "About the Restaurant",
    about_text: `${brand.name} — fresh Japanese cuisine delivery in Alanya. We prepare rolls, sushi and hot dishes from fresh ingredients and deliver fast right to your door.`,
    contacts_title: "Contacts",
    hours_title: "Working Hours",
    hours: "11:00 — 23:00, daily, no days off",
    phone_label: "Phone",
    whatsapp_label: "WhatsApp",
    address_label: "Address",
  },
}

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto px-4 py-8">
        <Link href="/" className="text-sm text-gray-400 hover:text-black mb-6 inline-block">← {brand.name}</Link>
        <h1 className="text-2xl font-bold mb-6">{brand.emoji} About / О нас / Hakkımızda</h1>
        <div className="space-y-4">
          {Object.values(content).map((c) => (
            <div key={c.flag} className="bg-white rounded-2xl p-6 space-y-4 text-sm text-gray-600 leading-relaxed">
              <h2 className="font-bold text-black text-base">{c.flag} {c.title}</h2>
              <div>
                <p className="font-semibold text-black mb-1">{c.about_title}</p>
                <p>{c.about_text}</p>
              </div>
              <hr />
              <div>
                <p className="font-semibold text-black mb-2">{c.contacts_title}</p>
                <div className="space-y-1">
                  <p><span className="text-gray-400">{c.phone_label}:</span> <a href={`tel:${brand.contacts.phone}`} className="font-medium text-black hover:text-orange-500">{brand.contacts.phone}</a></p>
                  <p><span className="text-gray-400">{c.whatsapp_label}:</span> <a href={`https://wa.me/${brand.contacts.whatsapp.replace(/\D/g,"")}`} target="_blank" className="font-medium text-black hover:text-orange-500">{brand.contacts.whatsapp}</a></p>
                  <p><span className="text-gray-400">{c.address_label}:</span> <span className="font-medium text-black">{brand.contacts.address}</span></p>
                </div>
              </div>
              <hr />
              <p><span className="text-gray-400">{c.hours_title}:</span> <span className="font-medium text-black">{c.hours}</span></p>
            </div>
          ))}
          <p className="text-xs text-gray-400 text-center pb-4">© {new Date().getFullYear()} {brand.legal.company}</p>
        </div>
      </div>
    </div>
  )
}
