"use client"
import brand from "../brand.config"
import { useTranslations } from "next-intl"
import { useEffect, useRef, useState } from "react"

const API_BASE = brand.apiBase
const PUB_KEY = brand.publishableKey

interface AddressMapProps {
  onAddressSelect: (address: string, lat: number, lng: number) => void
  onZoneCheck?: (found: boolean, zone?: any) => void
}

export default function AddressMap({ onAddressSelect, onZoneCheck }: AddressMapProps) {
  const t = useTranslations("checkout")
  const mapRef = useRef<any>(null)
  const markerRef = useRef<any>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const initRef = useRef(false)
  const [loading, setLoading] = useState(false)
  const [locating, setLocating] = useState(false)
  const [selectedAddress, setSelectedAddress] = useState("")
  const [zoneStatus, setZoneStatus] = useState<{found: boolean, description?: string} | null>(null)

  async function checkZone(lat: number, lng: number) {
    try {
      const res = await fetch(`${API_BASE}/store/delivery-zones`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-publishable-api-key": PUB_KEY,
        },
        body: JSON.stringify({ lat, lng }),
      })
      const data = await res.json()
      setZoneStatus({ found: data.found, description: data.zone?.description })
      onZoneCheck?.(data.found, data.zone)
      return data.found
    } catch {
      return true
    }
  }

  async function reverseGeocode(lat: number, lng: number) {
    setLoading(true)
    try {
      const [geoRes] = await Promise.all([
        fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&accept-language=tr`),
        checkZone(lat, lng),
      ])
      const data = await geoRes.json()
      const addr = data.display_name || `${lat.toFixed(5)}, ${lng.toFixed(5)}`
      setSelectedAddress(addr)
      onAddressSelect(addr, lat, lng)
    } catch {
      const fallback = `${lat.toFixed(5)}, ${lng.toFixed(5)}`
      setSelectedAddress(fallback)
      onAddressSelect(fallback, lat, lng)
    } finally {
      setLoading(false)
    }
  }

  function placeMarker(L: any, lat: number, lng: number) {
    const map = mapRef.current
    if (!map) return
    map.setView([lat, lng], 17)
    if (markerRef.current) {
      markerRef.current.setLatLng([lat, lng])
    } else {
      markerRef.current = L.marker([lat, lng]).addTo(map)
    }
    reverseGeocode(lat, lng)
  }

  function locateMe() {
    if (!navigator.geolocation) {
      alert("Геолокация недоступна")
      return
    }
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        import("leaflet").then((L) => {
          placeMarker(L, pos.coords.latitude, pos.coords.longitude)
        })
        setLocating(false)
      },
      () => { setLocating(false) },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    )
  }

  useEffect(() => {
    if (initRef.current) return
    initRef.current = true

    Promise.all([
      import("leaflet"),
      fetch(`${API_BASE}/store/delivery-zones`, {
        headers: { "x-publishable-api-key": PUB_KEY }
      }).then(r => r.json()),
    ]).then(([L, geojson]) => {
      if (mapRef.current || !containerRef.current) return

      delete (L.Icon.Default.prototype as any)._getIconUrl
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
        iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
        shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
      })

      const map = L.map(containerRef.current, { center: [36.5435, 32.0043], zoom: 12 })
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "© OpenStreetMap",
      }).addTo(map)

      // Draw delivery zones
      if (geojson.features) {
        geojson.features.forEach((feature: any) => {
          const props = feature.properties || {}
          const color = props.fill || props.stroke || "#555"
          const fillOpacity = props["fill-opacity"] ?? 0.2
          const weight = props["stroke-width"] ?? 2
          const strokeOpacity = props["stroke-opacity"] ?? 0.7
          L.geoJSON(feature, {
            style: {
              fillColor: color,
              fillOpacity,
              color: props.stroke || color,
              weight,
              opacity: strokeOpacity,
            },
          }).addTo(map)
        })
      }

      mapRef.current = map
      map.on("click", (e: any) => placeMarker(L, e.latlng.lat, e.latlng.lng))
    })

    return () => {
      if (mapRef.current) {
        mapRef.current.remove()
        mapRef.current = null
        markerRef.current = null
        initRef.current = false
      }
    }
  }, [])

  return (
    <div>
      <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
      <div className="relative">
        <div ref={containerRef} style={{ height: "240px", width: "100%", borderRadius: "12px", overflow: "hidden" }} />
        {loading && (
          <div className="absolute inset-0 bg-white/60 flex items-center justify-center rounded-xl">
            <span className="text-sm text-gray-500">Определяем адрес...</span>
          </div>
        )}
        <button onClick={locateMe} disabled={locating} type="button"
        style={{
            position: "absolute", bottom: "10px", right: "10px", zIndex: 1000,
            background: "#E8674A", color: "white", border: "none",
            borderRadius: "50%", width: "44px", height: "44px",
            fontSize: "20px", cursor: "pointer", display: "flex",
            alignItems: "center", justifyContent: "center",
            boxShadow: "0 2px 8px rgba(232,103,74,0.4)",
            opacity: locating ? 0.7 : 1
          }}
        >
          {locating ? (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83"/></svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 2a10 10 0 0 1 0 20 10 10 0 0 1 0-20"/><line x1="12" y1="2" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="22"/><line x1="2" y1="12" x2="6" y2="12"/><line x1="18" y1="12" x2="22" y2="12"/></svg>
          )}
        </button>
      </div>
      {zoneStatus !== null && !zoneStatus.found && (
        <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700">
          ⚠️ Этот адрес вне зоны доставки. Выберите другую точку.
        </div>
      )}
      {zoneStatus?.found && (
        <div className="mt-2 p-2 bg-green-50 border border-green-200 rounded-lg text-xs text-green-800">
          ✓ {zoneStatus.description || "Доставка доступна"}
        </div>
      )}
      {selectedAddress && zoneStatus?.found && (
        <div className="mt-1 p-2 bg-gray-50 border border-gray-200 rounded-lg text-xs text-gray-600">
          📍 {selectedAddress.split(",").slice(0,2).join(",")}
        </div>
      )}
      {!selectedAddress && (
        <p className="mt-2 text-xs text-gray-400 text-center">Нажмите на карту или кнопку "Моё место"</p>
      )}
    </div>
  )
}
