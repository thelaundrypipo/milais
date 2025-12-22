"use client"

import { useState, useEffect } from "react"

export function useBanner() {
  const [bannerUrl, setBannerUrl] = useState<string>("/images/hero-background.jpeg")
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetch("/api/banner")
      .then((res) => res.json())
      .then((data) => {
        if (data.url) {
          setBannerUrl(data.url)
        }
      })
      .catch(console.error)
      .finally(() => setIsLoading(false))
  }, [])

  return { bannerUrl, isLoading }
}
