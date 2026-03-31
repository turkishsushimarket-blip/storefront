"use client"
import { useEffect, useState } from "react"

const STATUS_LABELS: Record<string, Record<string, string>> = {
  waiting_for_filling: { ru: "Обрабатывается", en: "Processing", tr: "İşleniyor", uk: "Обробляється", de: "Wird bearbeitet" },
  new: { ru: "Принят", en: "Accepted", tr: "Kabul edildi", uk: "Прийнятий", de: "Angenommen" },
  waiting_for_shop_confirmation: { ru: "Ожидает подтверждения", en: "Awaiting confirmation", tr: "Onay bekleniyor", uk: "Очікує підтвердження", de: "Wartet auf Bestätigung" },
  confirmed_by_shop: { ru: "Готовится", en: "Being prepared", tr: "Hazırlanıyor", uk: "Готується", de: "Wird zubereitet" },
  cooking: { ru: "Готовится", en: "Cooking", tr: "Pişiriliyor", uk: "Готується", de: "Wird gekocht" },
  waiting_for_courier: { ru: "Ожидает курьера", en: "Waiting for courier", tr: "Kurye bekleniyor", uk: "Очікує кур'єра", de: "Wartet auf Kurier" },
  courier_delivers_an_order: { ru: "Курьер в пути", en: "On the way", tr: "Kurye yolda", uk: "Кур'єр в дорозі", de: "Unterwegs" },
  completed: { ru: "Доставлен", en: "Delivered", tr: "Teslim edildi", uk: "Доставлено", de: "Geliefert" },
  canceled: { ru: "Отменён", en: "Cancelled", tr: "İptal edildi", uk: "Скасований", de: "Storniert" },
}

const PROGRESS_STEPS = [
  { slug: "waiting_for_filling", icon: "⏳" },
  { slug: "cooking",             icon: "👨‍🍳" },
  { slug: "waiting_for_courier", icon: "📦" },
  { slug: "courier_delivers_an_order", icon: "🛵" },
  { slug: "completed",           icon: "✅" },
]

const WATCH_TEXT: Record<string, string> = {
  ru: "Не закрывайте окно — отслеживайте статус заказа в реальном времени",
  en: "Don't close this window — track your order status in real time",
  tr: "Bu pencereyi kapatmayın — siparişinizi gerçek zamanlı takip edin",
  uk: "Не закривайте вікно — відстежуйте статус замовлення в реальному часі",
  de: "Fenster nicht schließen — verfolgen Sie Ihre Bestellung in Echtzeit",
}

const UPDATED_TEXT: Record<string, string> = {
  ru: "Обновлено", en: "Updated", tr: "Güncellendi", uk: "Оновлено", de: "Aktualisiert",
}

interface OrderStatusProps {
  orderId: number
  phone: string
  apiBase: string
  pubKey: string
  locale?: string
}

export default function OrderStatus({ orderId, phone, apiBase, pubKey, locale: localeProp }: OrderStatusProps) {
  const [slug, setSlug] = useState<string>("waiting_for_filling")
  const [closed, setClosed] = useState(false)
  const [loading, setLoading] = useState(true)
  const [lastUpdate, setLastUpdate] = useState("")

  const locale = localeProp || (typeof document !== "undefined"
    ? document.cookie.match(/locale=([^;]+)/)?.[1] || "ru"
    : "ru")

  const label = STATUS_LABELS[slug]?.[locale] || STATUS_LABELS[slug]?.["ru"] || slug

  async function fetchStatus() {
    try {
      const cleanPhone = phone.replace(/\D/g, "")
      const res = await fetch(
        `${apiBase}/store/order-status?order_id=${orderId}&phone=${cleanPhone}&locale=${locale}`,
        { headers: { "x-publishable-api-key": pubKey } }
      )
      const data = await res.json()
      if (!data.slug) return
      setSlug(data.slug)
      setClosed(data.closed || false)
      setLastUpdate(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }))
    } catch (e) {
      console.error("Status fetch error:", e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchStatus()
    const interval = setInterval(fetchStatus, 30000)
    return () => clearInterval(interval)
  }, [])

  const currentStepIndex = PROGRESS_STEPS.findIndex(s =>
    s.slug === slug ||
    (slug === "new" && s.slug === "waiting_for_filling") ||
    (slug === "confirmed_by_shop" && s.slug === "cooking") ||
    (slug === "waiting_for_shop_confirmation" && s.slug === "waiting_for_filling")
  )

  const isCanceled = slug === "canceled"
  const isCompleted = slug === "completed"

  return (
    <div style={{ marginBottom: "16px", width: "100%" }}>

      {/* Watch banner */}
      {!closed && (
        <div style={{
          background: "#FFF5F0", border: "1px solid #FDDDD5",
          borderRadius: "12px", padding: "10px 14px",
          fontSize: "12px", color: "#C84B31", fontWeight: "500",
          marginBottom: "12px", textAlign: "center", lineHeight: "1.4"
        }}>
          👁 {WATCH_TEXT[locale] || WATCH_TEXT.ru}
        </div>
      )}

      {/* Progress bar */}
      {!isCanceled && (
        <div style={{
          background: "#FAFAF7", borderRadius: "12px",
          padding: "16px 12px", marginBottom: "12px"
        }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            {PROGRESS_STEPS.map((step, i) => {
              const isActive = i === currentStepIndex
              const isDone = i < currentStepIndex || isCompleted
              return (
                <div key={step.slug} style={{ display: "flex", alignItems: "center", flex: i < PROGRESS_STEPS.length - 1 ? 1 : 0 }}>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px" }}>
                    <div style={{
                      width: "36px", height: "36px", borderRadius: "50%",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: "18px",
                      background: isDone ? "#E8674A" : isActive ? "#FFF5F0" : "#F0EDE8",
                      border: isActive ? "2px solid #E8674A" : isDone ? "2px solid #E8674A" : "2px solid #E0DDD8",
                      transition: "all 0.3s ease",
                      position: "relative",
                    }}>
                      {step.icon}
                      {isActive && !closed && (
                        <div style={{
                          position: "absolute", top: "-2px", right: "-2px",
                          width: "10px", height: "10px", borderRadius: "50%",
                          background: "#E8674A", animation: "pulse 2s infinite"
                        }}/>
                      )}
                    </div>
                  </div>
                  {i < PROGRESS_STEPS.length - 1 && (
                    <div style={{
                      flex: 1, height: "2px", margin: "0 4px",
                      background: isDone ? "#E8674A" : "#F0EDE8",
                      transition: "background 0.3s ease"
                    }}/>
                  )}
                </div>
              )
            })}
          </div>

          {/* Current status label */}
          <div style={{
            textAlign: "center", marginTop: "12px",
            fontSize: "14px", fontWeight: "700",
            color: isCompleted ? "#1A7A3C" : "#E8674A"
          }}>
            {label}
          </div>
          <div style={{ textAlign: "center", fontSize: "11px", color: "#B8A99A", marginTop: "4px" }}>
            #{orderId} · {UPDATED_TEXT[locale] || "Updated"}: {lastUpdate}
            {!closed && (
              <span style={{
                display: "inline-block", width: "6px", height: "6px",
                borderRadius: "50%", background: "#E8674A",
                marginLeft: "6px", animation: "pulse 2s infinite",
                verticalAlign: "middle"
              }}/>
            )}
          </div>
        </div>
      )}

      {/* Canceled */}
      {isCanceled && (
        <div style={{
          background: "#FFF0F0", border: "1px solid #FFD0D0",
          borderRadius: "12px", padding: "14px 16px",
          display: "flex", alignItems: "center", gap: "10px",
          marginBottom: "12px"
        }}>
          <span style={{ fontSize: "28px" }}>❌</span>
          <div>
            <div style={{ fontSize: "15px", fontWeight: "700", color: "#C84B31" }}>
              {label}
            </div>
            <div style={{ fontSize: "11px", color: "#B8A99A", marginTop: "2px" }}>
              #{orderId} · {UPDATED_TEXT[locale] || "Updated"}: {lastUpdate}
            </div>
          </div>
        </div>
      )}

      {loading && (
        <div style={{ textAlign: "center", color: "#B8A99A", fontSize: "12px", padding: "8px" }}>
          ⏳
        </div>
      )}
    </div>
  )
}
