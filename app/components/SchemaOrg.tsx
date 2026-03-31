import brand from "../brand.config"

export default function SchemaOrg() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    "name": brand.name,
    "description": brand.seo.ru.description,
    "url": brand.apiBase,
    "telephone": brand.contacts.phone,
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "Saray Mah, Tolupaşa Cad, No 3",
      "addressLocality": "Alanya",
      "addressRegion": "Antalya",
      "addressCountry": "TR"
    },
    "geo": {
      "@type": "GeoCoordinates",
      "latitude": brand.geo.lat,
      "longitude": brand.geo.lng
    },
    "openingHours": "Mo-Su 11:00-23:00",
    "servesCuisine": "Japanese",
    "priceRange": "$$",
    "hasMap": `https://maps.google.com/?q=${brand.geo.lat},${brand.geo.lng}`,
    "image": `${brand.apiBase}/logo.svg`,
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  )
}
