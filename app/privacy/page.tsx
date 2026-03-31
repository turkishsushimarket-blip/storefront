"use client"
import brand from "../brand.config"
import Link from "next/link"

const content = [
  {
    flag: "🇷🇺",
    title: "Политика конфиденциальности",
    sections: [
      { title: "Какие данные мы собираем", text: "При оформлении заказа мы собираем имя, номер телефона и адрес доставки. Эти данные необходимы исключительно для обработки и доставки заказа." },
      { title: "Как мы используем данные", text: "Ваши данные используются только для связи по вопросам заказа и его доставки. Мы не передаём данные третьим лицам и не используем их в маркетинговых целях без вашего согласия." },
      { title: "Хранение данных", text: "Данные хранятся на защищённых серверах. Мы принимаем все необходимые меры для защиты вашей личной информации от несанкционированного доступа." },
    ]
  },
  {
    flag: "🇹🇷",
    title: "Gizlilik Politikası",
    sections: [
      { title: "Hangi verileri topluyoruz", text: "Sipariş verirken adınızı, telefon numaranızı ve teslimat adresinizi topluyoruz. Bu veriler yalnızca siparişin işlenmesi ve teslimi için gereklidir." },
      { title: "Verileri nasıl kullanıyoruz", text: "Verileriniz yalnızca sipariş ve teslimat konularında sizinle iletişim için kullanılır. Verilerinizi üçüncü taraflara aktarmıyor veya izniniz olmadan pazarlama amaçlı kullanmıyoruz." },
      { title: "Veri saklama", text: "Veriler güvenli sunucularda saklanır. Kişisel bilgilerinizi yetkisiz erişime karşı korumak için gerekli tüm önlemleri alıyoruz." },
    ]
  },
  {
    flag: "🇬🇧",
    title: "Privacy Policy",
    sections: [
      { title: "What data we collect", text: "When placing an order we collect your name, phone number and delivery address. This data is necessary solely for processing and delivering your order." },
      { title: "How we use your data", text: "Your data is used only to contact you regarding your order and delivery. We do not share your data with third parties or use it for marketing without your consent." },
      { title: "Data storage", text: "Data is stored on secure servers. We take all necessary measures to protect your personal information from unauthorized access." },
    ]
  },
]

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto px-4 py-8">
        <Link href="/" className="text-sm text-gray-400 hover:text-black mb-6 inline-block">← {brand.name}</Link>
        <h1 className="text-2xl font-bold mb-6">Privacy / Конфиденциальность / Gizlilik</h1>
        <div className="space-y-4">
          {content.map((c) => (
            <div key={c.flag} className="bg-white rounded-2xl p-6 space-y-4 text-sm text-gray-600 leading-relaxed">
              <h2 className="font-bold text-black text-base">{c.flag} {c.title}</h2>
              {c.sections.map((s) => (
                <div key={s.title}>
                  <p className="font-semibold text-black mb-1">{s.title}</p>
                  <p>{s.text}</p>
                </div>
              ))}
            </div>
          ))}
          <p className="text-xs text-gray-400 text-center pb-4">© {new Date().getFullYear()} {brand.legal.company}</p>
        </div>
      </div>
    </div>
  )
}
