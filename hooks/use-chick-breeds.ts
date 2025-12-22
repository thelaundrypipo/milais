"use client"

import useSWR from "swr"

export type ChickBreed = {
  id: string
  name: string
  price: string
  image?: string
  short_description?: string
  long_description?: string
  breed_info?: Record<string, string>
  care_info?: Record<string, string>
  environment_info?: Record<string, string>
  is_featured?: boolean
  display_order?: number | null
}

type ApiResponse = {
  breeds: ChickBreed[]
  featuredCount: number
}

const fetcher = async (url: string): Promise<ApiResponse> => {
  const res = await fetch(url, { cache: "no-store" })
  if (!res.ok) {
    const text = await res.text().catch(() => "")
    throw new Error(text || "Failed to fetch")
  }
  return res.json()
}

export function useChickBreeds() {
  const { data, error, isLoading, mutate } = useSWR<ApiResponse>("/api/chick-breeds", fetcher, {
    revalidateOnFocus: true,
    shouldRetryOnError: false,
  })

  return {
    chickBreeds: data?.breeds ?? [],
    featuredCount: data?.featuredCount ?? 0,
    isLoading,
    isError: !!error,
    mutate,
  }
}
