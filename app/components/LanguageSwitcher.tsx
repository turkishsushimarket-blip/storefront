"use client"
import { useTransition } from "react"

const LANGUAGES = [
  { code: "ru", country: "ru" },
  { code: "tr", country: "tr" },
  { code: "de", country: "de" },
  { code: "en", country: "gb" },
  { code: "uk", country: "ua" },
]

export default function LanguageSwitcher({ current }: { current: string }) {
  const [isPending, startTransition] = useTransition()

  function switchLang(code: string) {
    document.cookie = `locale=${code};path=/;max-age=31536000`
    startTransition(() => { window.location.reload() })
  }

  return (
    <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
      {LANGUAGES.map((lang) => {
        const isActive = lang.code === current
        return (
          <button
            key={lang.code}
            onClick={() => switchLang(lang.code)}
            disabled={isPending || isActive}
            title={lang.code.toUpperCase()}
            style={{
              padding: 0,
              border: isActive ? "2px solid #E8674A" : "2px solid transparent",
              borderRadius: "4px",
              background: "none",
              cursor: isActive ? "default" : "pointer",
              opacity: isActive ? 1 : 0.45,
              transition: "all 0.15s ease",
              lineHeight: 0,
              overflow: "hidden",
            }}
            onMouseEnter={e => {
              if (!isActive) (e.currentTarget as HTMLButtonElement).style.opacity = "0.85"
            }}
            onMouseLeave={e => {
              if (!isActive) (e.currentTarget as HTMLButtonElement).style.opacity = "0.45"
            }}
          >
            <span
              className={`fi fi-${lang.country}`}
              style={{ width: "24px", height: "18px", display: "block", backgroundSize: "cover" }}
            />
          </button>
        )
      })}
    </div>
  )
}
