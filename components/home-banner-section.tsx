"use client"

import { useHomeBanner } from "@/hooks/use-home-banner"

export default function HomeBannerSection() {
  const { banner, isLoading } = useHomeBanner()

  const headline = banner?.headline || "Raising Quality from Day One"
  const active = banner?.active ?? true

  if (!active) return null

  return (
    <section aria-label="Quality Banner" className="relative my-16 rounded-xl overflow-hidden">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-br from-milais-cream via-milais-orange to-milais-brown"
      />
      <div className="absolute inset-0 bg-black/20" />
      <div className="relative z-10 px-4 py-20 md:py-28 text-center">
        <h2 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight drop-shadow-lg">
          {isLoading ? "..." : headline}
        </h2>
      </div>
    </section>
  )
}
