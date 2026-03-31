"use client"
import brand from "../brand.config"
import OrderStatus from "./OrderStatus"
import { useState, useEffect } from "react"
import { useTranslations, useLocale } from "next-intl"
import { useCart } from "../context/cart"
import dynamic from "next/dynamic"
const AddressMap = dynamic(() => import("./AddressMap"), { ssr: false })

const BASE_URL = brand.apiBase
const PUBLISHABLE_KEY = brand.publishableKey

type Step = "cart" | "checkout" | "success"

interface CheckoutForm {
  name: string
  phone: string
  address: string
  building: string
  apartment: string
  block: string
  doorCode: string
  comment: string
  lat: number
  lng: number
  paymentMethod: "cash" | "card"
  deliverySlot: string
  deliveryDate: string | null
}

export default function CartDrawer() {
  const { cart, cartOpen, setCartOpen, removeItem, updateItem, isLoading, clearCart } = useCart()
  const t = useTranslations("cart")
  const [currentLocale, setCurrentLocale] = useState<string>("ru")
  useEffect(() => {
    const loc = document.cookie.match(/locale=([^;]+)/)?.[1] || "ru"
    setCurrentLocale(loc)
  }, [cartOpen])
  const tc = useTranslations("checkout")
  const ts = useTranslations("success")
  const intlLocale = useLocale()
  const [step, setStep] = useState<Step>("cart")
  const [form, setForm] = useState<CheckoutForm>({ name: "", phone: "", address: "", building: "", apartment: "", block: "", doorCode: "", comment: "", lat: 0, lng: 0, paymentMethod: "cash", deliverySlot: "asap", deliveryDate: null })
  const [submitting, setSubmitting] = useState(false)
  const [orderNote, setOrderNote] = useState("")
  const [kcOrderId, setKcOrderId] = useState<number | null>(null)
  const [zoneOk, setZoneOk] = useState(false)
  const [zoneName, setZoneName] = useState("")
  const [slots, setSlots] = useState<{id: string, title: string, date: string | null}[]>([])

  useEffect(() => {
    fetch(`${BASE_URL}/store/delivery-slots`, {
      headers: { "x-publishable-api-key": PUBLISHABLE_KEY }
    }).then(r => r.json()).then(d => setSlots(d.slots || []))
  }, [])

  const itemCount = cart?.items?.reduce((sum, item) => sum + item.quantity, 0) || 0
  const total = cart?.total || 0

  function handleClose() {
    if (step === "success") {
      const CONFIRM_TEXT: Record<string, string> = {
        ru: "Если закроете — не сможете отслеживать статус заказа. Закрыть?",
        en: "If you close — you won't be able to track your order. Close anyway?",
        tr: "Kapatırsanız siparişinizi takip edemezsiniz. Yine de kapatılsın mı?",
        uk: "Якщо закриєте — не зможете відстежувати замовлення. Закрити?",
        de: "Wenn Sie schließen, können Sie Ihre Bestellung nicht verfolgen. Trotzdem schließen?",
      }
      const locale = document.cookie.match(/locale=([^;]+)/)?.[1] || "ru"
      const msg = CONFIRM_TEXT[locale] || CONFIRM_TEXT.ru
      if (!window.confirm(msg)) return
    }
    setCartOpen(false)
    setTimeout(() => setStep("cart"), 300)
  }

  async function handleCheckout() {
    if (!cart || !form.name || !form.phone || !form.address || !form.building) return
    setSubmitting(true)
    try {
      // Получаем свежие items прямо из API
      const freshCartRes = await fetch(`${BASE_URL}/store/carts/${cart.id}`, {
        headers: { "x-publishable-api-key": PUBLISHABLE_KEY }
      })
      const freshCartData = await freshCartRes.json()
      const freshItems = freshCartData.cart?.items || []

      const res = await fetch(`${BASE_URL}/store/submit-order`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-publishable-api-key": PUBLISHABLE_KEY,
        },
        body: JSON.stringify({
          cart_id: cart.id,
          payment_method: form.paymentMethod,
          customer_name: form.name,
          order_prefix: brand.orderPrefix || "[WEB]",
          kc_source: brand.kc?.source || "Web",
          kc_city_id: brand.kc?.cityId || 2,
          customer_phone: form.phone,
          delivery_address: form.address,
          building: form.building,
          block: form.block,
          apartment: form.apartment,
          door_code: form.doorCode,
          comment: form.comment,
          date_to: form.deliveryDate,
          lat: form.lat || 0,
          lng: form.lng || 0,
          zone: zoneName,
          locale: intlLocale,
          items: freshItems.map((i: {title: string, quantity: number, unit_price: number}) => ({ title: i.title, quantity: i.quantity, unit_price: i.unit_price })),
        }),
      })
      const result = await res.json()
      if (!res.ok) {
        alert("Ошибка при оформлении заказа. Попробуйте ещё раз.")
        return
      }
      const NOTE_LABELS: Record<string, Record<string, string>> = {
        order:    { ru: "№ заказа", en: "Order", tr: "Sipariş", uk: "№ замовлення", de: "Bestellung" },
        name:     { ru: "Имя", en: "Name", tr: "Ad", uk: "Ім'я", de: "Name" },
        phone:    { ru: "Телефон", en: "Phone", tr: "Telefon", uk: "Телефон", de: "Telefon" },
        address:  { ru: "Адрес", en: "Address", tr: "Adres", uk: "Адреса", de: "Adresse" },
        items:    { ru: "Состав", en: "Items", tr: "Ürünler", uk: "Склад", de: "Bestellung" },
        total:    { ru: "Итого", en: "Total", tr: "Toplam", uk: "Разом", de: "Gesamt" },
      }
      const nl = (key: string) => NOTE_LABELS[key]?.[intlLocale] || NOTE_LABELS[key]?.["ru"] || key
      const itemsSummary = cart.items
        .map((i) => `${i.title} x${i.quantity} = ₺${((i.unit_price * i.quantity) / 100).toFixed(0)}`)
        .join("\n")
      const note =
        `${nl("order")}: ${result.kc_order_id}\n` +
        `${nl("name")}: ${form.name}\n` +
        `${nl("phone")}: ${form.phone}\n` +
        `${nl("address")}: ${form.address}\n` +
        (form.building ? `Bina: ${form.building}\n` : "") +
        (form.block ? `Blok: ${form.block}\n` : "") +
        (form.apartment ? `Daire: ${form.apartment}\n` : "") +
        (form.doorCode ? `Kapı kodu: ${form.doorCode}\n` : "") +
        (form.comment ? `Not: ${form.comment}\n` : "") +
        `\n${nl("items")}:\n${itemsSummary}\n` +
        `${nl("total")}: ₺${(total / 100).toFixed(0)}`
      setOrderNote(note)
      setKcOrderId(result.kc_order_id)
      clearCart()
      setStep("success")
    } catch (e) {
      console.error("Checkout error:", e)
      alert("Ошибка соединения. Попробуйте ещё раз.")
    } finally {
      setSubmitting(false)
    }
  }
  function openWhatsApp() {
    const encoded = encodeURIComponent(orderNote)
    window.open(`https://wa.me/?text=${encoded}`, "_blank")
  }

  return (
    <>
      <button
        onClick={() => setCartOpen(true)}
        className="fixed bottom-6 right-4 px-4 py-2 rounded-full flex items-center gap-2 shadow-lg z-50 transition-colors" style={{background: "#E8674A", color: "white"}}
      >
        <span style={{fontSize: "22px", lineHeight: 1}}>🛒</span>
        {itemCount > 0 && (
          <span style={{background: "white", color: "#E8674A", borderRadius: "50%", width: "20px", height: "20px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "11px", fontWeight: "700"}}>
            {itemCount}
          </span>
        )}
      </button>

      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-black/50" onClick={handleClose} />
          <div className="relative bg-white w-full max-w-sm flex flex-col shadow-xl" style={{height: "100%", maxHeight: "100dvh", overflowY: "hidden"}}>

            <div className="p-4 border-b flex justify-between items-center" style={{background: "#1A1A1A", color: "white"}}>
              <div className="flex items-center gap-2">
                {step === "checkout" && (
                  <button onClick={() => setStep("cart")} className="mr-1 opacity-70 hover:opacity-100">←</button>
                )}
                <h2 className="text-lg font-bold">
                  {step === "cart" && "🛒 " + t("title")}
                  {step === "checkout" && "📋 " + tc("title")}
                  {step === "success" && "✅ " + ts("title")}
                </h2>
              </div>
              <button onClick={handleClose} className="text-2xl opacity-70 hover:opacity-100 leading-none">×</button>
            </div>

            {step === "cart" && (
              <>
                <div className="flex-1 overflow-y-auto p-4">
                  {!cart?.items?.length ? (
                    <div className="text-center mt-16">
                      <div className="text-5xl mb-4">🍱</div>
                      <p className="text-gray-500">{t("empty")}</p>
                      <button onClick={handleClose} className="mt-4 text-sm text-black underline">
                        Перейти к меню
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {cart.items.map((item) => (
                        <div key={item.id} className="flex items-center gap-3 py-3 border-b last:border-0">
                          <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center text-xl flex-shrink-0">🍣</div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-sm leading-tight truncate">{item.title}</p>
                            <p className="text-gray-500 text-xs mt-0.5">₺{(item.unit_price / 100).toFixed(0)} за шт</p>
                          </div>
                          <div className="flex items-center gap-2 flex-shrink-0">
                            <button
                              onClick={() => updateItem(item.id, item.quantity - 1)}
                              disabled={isLoading}
                              className="w-7 h-7 rounded-full border border-gray-300 flex items-center justify-center text-sm hover:bg-gray-50 disabled:opacity-40"
                            >−</button>
                            <span className="w-5 text-center text-sm font-medium">{item.quantity}</span>
                            <button
                              onClick={() => updateItem(item.id, item.quantity + 1)}
                              disabled={isLoading}
                              className="w-7 h-7 rounded-full border border-gray-300 flex items-center justify-center text-sm hover:bg-gray-50 disabled:opacity-40"
                            >+</button>
                          </div>
                          <div className="text-right flex-shrink-0">
                            <p className="font-bold text-sm">₺{((item.unit_price * item.quantity) / 100).toFixed(0)}</p>
                            <button
                              onClick={() => removeItem(item.id)}
                              disabled={isLoading}
                              className="text-red-400 text-xs hover:text-red-600 mt-0.5"
                            >{t("remove")}</button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                {(cart?.items?.length ?? 0) > 0 && (
                  <div className="p-4 border-t bg-gray-50">
                    <div className="flex justify-between mb-2">
                      <span className="text-gray-600">{t("total")}</span>
                      <span className="font-bold text-lg">₺{(total / 100).toFixed(0)}</span>
                    </div>
                    {(() => {
                      const minAmount = (brand.minOrderAmount || 600) * 100
                      const progress = Math.min((total / minAmount) * 100, 100)
                      const remaining = Math.max(minAmount - total, 0)
                      const reached = total >= minAmount
                      return (
                        <div className="mb-3">
                          <div style={{height: "6px", borderRadius: "3px", background: "#F0EDE8", overflow: "hidden", marginBottom: "4px"}}>
                            <div style={{height: "100%", width: `${progress}%`, background: reached ? "#22C55E" : "#E8674A", borderRadius: "3px", transition: "width 0.3s ease"}}/>
                          </div>
                          {!reached && (
                            <div style={{fontSize: "11px", color: "#B8A99A", textAlign: "center"}}>
                              ₺{(remaining / 100).toFixed(0)} → min ₺{brand.minOrderAmount || 600}
                            </div>
                          )}
                        </div>
                      )
                    })()}
                    <button
                      onClick={() => setStep("checkout")}
                      disabled={total < (brand.minOrderAmount || 600) * 100}
                      className="w-full text-white py-3 rounded-xl font-semibold transition-colors"
                      style={{background: total >= (brand.minOrderAmount || 600) * 100 ? "#E8674A" : "#D0C8C0"}}
                    >{t("checkout")} →</button>
                  </div>
                )}
              </>
            )}

            {step === "checkout" && (
              <>
                <div className="flex-1 overflow-y-auto">
                  <div className="px-4 py-3 bg-gray-50 border-b">
                    {cart?.items?.map((item) => (
                      <div key={item.id} className="flex justify-between text-sm text-gray-600 py-0.5">
                        <span>{item.title} ×{item.quantity}</span>
                        <span>₺{((item.unit_price * item.quantity) / 100).toFixed(0)}</span>
                      </div>
                    ))}
                    <div className="flex justify-between font-bold text-black pt-2 border-t mt-2 text-sm">
                      <span>{t("total")}</span>
                      <span>₺{(total / 100).toFixed(0)}</span>
                    </div>
                  </div>
                  <div className="p-4 space-y-5">
                    <div>
                      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">{tc("contacts")}</p>
                      <div className="space-y-2">
                        <input type="text" value={form.name} onChange={(e) => setForm(prev => ({ ...prev, name: e.target.value }))}
                          placeholder={tc("name_placeholder")}
                          className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-black" />
                        <input type="tel" value={form.phone} onChange={(e) => setForm(prev => ({ ...prev, phone: e.target.value }))}
                          placeholder={tc("phone_placeholder")}
                          className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-black" />
                      </div>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">{tc("address")}</p>
                      <AddressMap onAddressSelect={(addr, lat, lng) => setForm(prev => ({ ...prev, address: addr, lat, lng }))} onZoneCheck={(found, zone) => { setZoneOk(found); setZoneName(zone?.description || "") }} />

                      <div className="grid grid-cols-2 gap-2 mt-2">
                        <input type="text" value={form.building} onChange={(e) => setForm(prev => ({ ...prev, building: e.target.value }))}
                          placeholder="Bina adı / Apart. *"
                          className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-black" />
                        <input type="text" value={form.apartment} onChange={(e) => setForm(prev => ({ ...prev, apartment: e.target.value }))}
                          placeholder="Daire No"
                          className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-black" />
                        <input type="text" value={form.block} onChange={(e) => setForm(prev => ({ ...prev, block: e.target.value }))}
                          placeholder="Blok (A, B...)"
                          className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-black" />
                        <input type="text" value={form.doorCode} onChange={(e) => setForm(prev => ({ ...prev, doorCode: e.target.value }))}
                          placeholder="Kapı kodu"
                          className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-black" />
                      </div>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">{tc("delivery_time")}</p>
                      <select
                        value={form.deliverySlot}
                        onChange={(e) => {
                          const slot = slots.find(s => s.id === e.target.value)
                          setForm(prev => ({ ...prev, deliverySlot: e.target.value, deliveryDate: slot?.date || null }))
                        }}
                        className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-black bg-white"
                      >
                        {slots.map(s => (
                          <option key={s.id} value={s.id}>{s.id === "asap" ? tc("asap") : s.title}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">{tc("payment")}</p>
                      <div className="grid grid-cols-2 gap-2">
                        <button type="button" onClick={() => setForm(prev => ({ ...prev, paymentMethod: "cash" }))}
                          style={{
                            display: "flex", flexDirection: "column", alignItems: "center", gap: "4px",
                            padding: "12px", borderRadius: "12px", border: "1.5px solid",
                            borderColor: form.paymentMethod === "cash" ? "#E8674A" : "#F0EDE8",
                            background: form.paymentMethod === "cash" ? "#FFF5F0" : "white",
                            cursor: "pointer", transition: "all 0.15s", flex: 1
                          }}>
                          <span style={{fontSize: "28px"}}>💵</span>
                        </button>
                        <button type="button" onClick={() => setForm(prev => ({ ...prev, paymentMethod: "card" }))}
                          style={{
                            display: "flex", flexDirection: "column", alignItems: "center", gap: "4px",
                            padding: "12px", borderRadius: "12px", border: "1.5px solid",
                            borderColor: form.paymentMethod === "card" ? "#E8674A" : "#F0EDE8",
                            background: form.paymentMethod === "card" ? "#FFF5F0" : "white",
                            cursor: "pointer", transition: "all 0.15s", flex: 1
                          }}>
                          <span style={{fontSize: "28px"}}>💳</span>
                        </button>
                      </div>
                    </div>
                    <input type="text" value={form.comment} onChange={(e) => setForm(prev => ({ ...prev, comment: e.target.value }))}
                      placeholder="Комментарий / Sipariş notu"
                      className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-black" />
                  </div>
                </div>
                <div className="p-4 border-t">
                  <button onClick={handleCheckout}
                    disabled={submitting || !form.name || !form.phone || !form.address || !form.building || !zoneOk}
                    className="w-full text-white py-3.5 rounded-xl font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed text-sm" style={{background: "#E8674A"}}>
                    {submitting ? tc("sending") : `${tc("order_button_prefix")} · ₺${(total / 100).toFixed(0)}`}
                  </button>
                  {(!zoneOk && form.address) && (
                    <p className="text-center text-xs text-red-500 mt-2">Укажите адрес в зоне доставки</p>
                  )}
                </div>
              </>
            )}
            {step === "success" && (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                <div className="text-6xl mb-4">🎉</div>
                <h3 className="text-xl font-bold mb-2">{ts("title")}!</h3>
                
                {kcOrderId && (
                  <OrderStatus
                    orderId={kcOrderId}
                    phone={form.phone}
                    apiBase={BASE_URL}
                    pubKey={PUBLISHABLE_KEY}
                    locale={intlLocale}
                  />
                )}
                <div className="bg-gray-50 rounded-xl p-4 text-xs text-left text-gray-600 w-full mb-6 whitespace-pre-wrap font-mono">
                  {orderNote}
                </div>
                <button onClick={handleClose}
                  className="w-full py-3 rounded-xl font-semibold transition-colors mb-3"
                  style={{background: "#1A1A1A", color: "white", fontSize: "20px"}}>
                  🏠
                </button>
              </div>
            )}

          </div>
        </div>
      )}
    </>
  )
}
