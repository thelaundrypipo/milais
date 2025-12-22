import useSWR from "swr"
import type { ChickBreed } from "@/lib/chick-data"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export function useChickBreedBySlug(slug: string) {
  const { data, error, isLoading } = useSWR<ChickBreed>(slug ? `/api/chick-breeds/${slug}` : null, fetcher)

  return {
    breed: data,
    isLoading,
    isError: error,
  }
}
