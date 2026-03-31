"use client"
import { useEffect, useRef } from "react"

const CATEGORY_EMOJI: Record<string, string> = {
  "Rolls": "🍣",
  "Hot Rolls": "🔥",
  "Luxe Rolls": "👑",
  "Soups": "🍜",
  "Pizza": "🍕",
  "WOK": "🥢",
  "Tempura": "🍤",
  "Salads and Poke": "🥗",
  "Drinks": "🧃",
}

interface Category {
  id: string
  name: string
  rank?: number
}

export default function CategoryNav({ categories }: { categories: Category[] }) {
  const scrollRef = useRef<HTMLDivElement>(null)

  function scrollToCategory(id: string) {
    const el = document.getElementById(`category-${id}`)
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  return (
    <div style={{ position: "sticky", top: 0, zIndex: 30, background: "white", borderBottom: "1px solid #F0EDE8" }}>
      <div ref={scrollRef} style={{
        display: "flex", overflowX: "auto", gap: "8px",
        padding: "10px 16px",
        whiteSpace: "nowrap",
      }}>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => scrollToCategory(cat.id)}
            style={{
              display: "inline-flex", alignItems: "center", gap: "6px",
              padding: "7px 14px", borderRadius: "20px",
              border: "1px solid #F0EDE8", background: "white",
              color: "#1A1A1A", fontSize: "13px", fontWeight: "500",
              cursor: "pointer", whiteSpace: "nowrap", transition: "all 0.15s",
            }}
            onMouseEnter={e => {
              (e.currentTarget as HTMLButtonElement).style.background = "#E8674A"
              ;(e.currentTarget as HTMLButtonElement).style.color = "white"
              ;(e.currentTarget as HTMLButtonElement).style.borderColor = "#E8674A"
            }}
            onMouseLeave={e => {
              (e.currentTarget as HTMLButtonElement).style.background = "white"
              ;(e.currentTarget as HTMLButtonElement).style.color = "#1A1A1A"
              ;(e.currentTarget as HTMLButtonElement).style.borderColor = "#F0EDE8"
            }}
          >
            <span style={{fontSize: "16px"}}>{CATEGORY_EMOJI[cat.name] || "🍱"}</span>
            {cat.name}
          </button>
        ))}
      </div>
    </div>
  )
}
