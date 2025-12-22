import useSWR from "swr"
import type { ChickBreed } from "@/lib/chick-data"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export function useFeaturedChickBreeds() {
  const { data, error, isLoading, mutate } = useSWR<ChickBreed[]>("/api/chick-breeds/featured", fetcher)

  return {
    featuredBreeds: data,
    isLoading,
    isError: error,
    mutate, // Allows manual revalidation
  }
}
