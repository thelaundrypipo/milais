import useSWR from "swr"
import type { ChickBreed } from "@/lib/chick-data"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export function useChickBreedById(id: string) {
  const { data, error, isLoading } = useSWR<ChickBreed>(id ? `/api/chick-breeds/by-id/${id}` : null, fetcher)

  return {
    breed: data,
    isLoading,
    isError: error,
  }
}
