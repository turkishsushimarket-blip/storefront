"use client"
import { useEffect } from "react"
import brand from "../brand.config"

export default function LocaleInit() {
  useEffect(() => {
    if (!document.cookie.includes("locale=")) {
      document.cookie = `locale=${brand.defaultLocale || "tr"};path=/;max-age=31536000`
    }
  }, [])
  return null
}
