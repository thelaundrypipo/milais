"use client"

import useSWR from "swr"

type BannerResponse = {
  headline: string
  image_url: string
  active: boolean
}

async function fetcher(url: string): Promise<BannerResponse> {
  const res = await fetch(url, { cache: "no-store" })
  if (!res.ok) throw new Error("Failed to load banner")
  return res.json()
}

export function useHomeBanner() {
  const { data, error, isLoading, mutate } = useSWR<BannerResponse>("/api/home-banner", fetcher, {
    revalidateOnFocus: false,
  })

  return {
    banner: data,
    isLoading,
    isError: error,
    mutate,
  }
}
