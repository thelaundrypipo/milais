"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Input } from "@/components/ui/input"

type BucketImagePickerProps = {
  bucket?: string
  prefix?: string
  onSelect: (url: string, item?: { path: string; name: string }) => void
  trigger: React.ReactNode
}

type Item = {
  name: string
  path: string
  url: string
}

export default function BucketImagePicker({
  bucket = "chick-images",
  prefix = "",
  onSelect,
  trigger,
}: BucketImagePickerProps) {
  const [open, setOpen] = React.useState(false)
  const [items, setItems] = React.useState<Item[]>([])
  const [loading, setLoading] = React.useState(false)
  const [q, setQ] = React.useState("")

  async function load() {
    setLoading(true)
    try {
      const p = new URLSearchParams({ bucket, prefix, limit: "200", order: "desc", sort: "updated_at" })
      const res = await fetch(`/api/storage/list?${p.toString()}`, { cache: "no-store" })
      const data = (await res.json()) as { items: Item[] }
      setItems(data.items || [])
    } catch {
      // ignore
    } finally {
      setLoading(false)
    }
  }

  React.useEffect(() => {
    if (open) void load()
  }, [open])

  const filtered = React.useMemo(() => {
    const term = q.trim().toLowerCase()
    if (!term) return items
    return items.filter((i) => i.name.toLowerCase().includes(term))
  }, [items, q])

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Choose an image from storage</DialogTitle>
        </DialogHeader>
        <div className="flex items-center gap-2">
          <Input
            placeholder="Search by filename..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="flex-1"
          />
          <Button type="button" variant="outline" onClick={() => void load()} disabled={loading}>
            Refresh
          </Button>
        </div>
        <ScrollArea className="h-[420px] w-full rounded-md border">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 p-3">
            {filtered.map((item) => (
              <button
                key={item.path}
                type="button"
                onClick={() => {
                  onSelect(item.url, { path: item.path, name: item.name })
                  setOpen(false)
                }}
                className="group rounded-md border overflow-hidden hover:ring-2 hover:ring-orange-500"
                title={item.name}
              >
                <img
                  src={item.url || "/placeholder.svg?height=120&width=120&query=bucket-image"}
                  alt={item.name}
                  className="h-28 w-full object-cover"
                />
                <div className="px-2 py-1 text-xs truncate text-left">{item.name}</div>
              </button>
            ))}
            {!loading && filtered.length === 0 && (
              <div className="col-span-full text-center text-sm text-muted-foreground py-10">No images found.</div>
            )}
          </div>
        </ScrollArea>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => setOpen(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
