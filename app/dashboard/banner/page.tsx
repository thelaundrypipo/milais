"use client"

import { useState, useEffect } from "react"
import { BannerManager } from "@/components/banner-manager"

export default function BannerSettingsPage() {
  const [currentBannerUrl, setCurrentBannerUrl] = useState<string>("/images/hero-background.jpeg")
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetch("/api/banner")
      .then((res) => res.json())
      .then((data) => {
        if (data.url) {
          setCurrentBannerUrl(data.url)
        }
      })
      .catch(console.error)
      .finally(() => setIsLoading(false))
  }, [])

  const handleBannerUpdate = (newUrl: string) => {
    setCurrentBannerUrl(newUrl)
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Homepage Hero Banner</h2>
        <p className="text-muted-foreground">
          Manage the background image for the hero section with "Raising Quality from Day One" text.
        </p>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-milais-orange mx-auto mb-2"></div>
            <p className="text-sm text-gray-600">Loading banner settings...</p>
          </div>
        </div>
      ) : (
        <BannerManager currentBannerUrl={currentBannerUrl} onBannerUpdate={handleBannerUpdate} />
      )}
    </div>
  )
}
