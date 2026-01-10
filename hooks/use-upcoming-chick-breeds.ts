import useSWR from "swr"
import type { ChickBreed } from "@/lib/chick-data"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export function useUpcomingChickBreeds() {
  const { data, error, isLoading, mutate } = useSWR<ChickBreed[]>("/api/chick-breeds/upcoming", fetcher)

  return {
    upcomingBreeds: Array.isArray(data) ? data : [],
    isLoading,
    isError: error,
    mutate, // Allows manual revalidation
  }
}
