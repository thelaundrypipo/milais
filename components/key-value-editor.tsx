"use client"

import { useEffect, useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { Plus, Trash2 } from "lucide-react"

type KV = { id: string; key: string; value: string }

function toPairs(initialData?: Record<string, string> | null): KV[] {
  if (!initialData || typeof initialData !== "object") return [{ id: crypto.randomUUID(), key: "", value: "" }]
  const entries = Object.entries(initialData)
  if (entries.length === 0) return [{ id: crypto.randomUUID(), key: "", value: "" }]
  return entries.map(([k, v]) => ({
    id: crypto.randomUUID(),
    key: String(k ?? ""),
    value: v != null ? String(v) : "",
  }))
}

function sanitizeToJsonString(rows: KV[]): string {
  const obj: Record<string, string> = {}
  for (const row of rows) {
    const k = row.key.trim()
    if (k.length === 0) continue
    obj[k] = row.value ?? ""
  }
  const hasAny = Object.keys(obj).length > 0
  return hasAny ? JSON.stringify(obj) : ""
}

export function KeyValueEditor(props: {
  name: string
  label: string
  description?: string
  initialData?: Record<string, string> | null
  keyPlaceholder?: string
  valuePlaceholder?: string
}) {
  const { name, label, description, initialData, keyPlaceholder = "Label", valuePlaceholder = "Value" } = props
  const [rows, setRows] = useState<KV[]>(() => toPairs(initialData))

  // Keep rows in sync if the initial data changes (e.g., route transition)
  useEffect(() => {
    setRows(toPairs(initialData))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(initialData ?? {})])

  const jsonValue = useMemo(() => sanitizeToJsonString(rows), [rows])

  function updateRow(id: string, field: "key" | "value", value: string) {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, [field]: value } : r)))
  }

  function addRow() {
    setRows((prev) => [...prev, { id: crypto.randomUUID(), key: "", value: "" }])
  }

  function removeRow(id: string) {
    setRows((prev) =>
      prev.length === 1 ? prev.map((r) => ({ ...r, key: "", value: "" })) : prev.filter((r) => r.id !== id),
    )
  }

  function clearAll() {
    setRows([{ id: crypto.randomUUID(), key: "", value: "" }])
  }

  return (
    <Card className="border border-gray-200">
      <CardContent className="pt-6">
        <div className="flex items-start justify-between gap-2">
          <div>
            <Label className="text-base font-medium">{label}</Label>
            {description ? <p className="text-sm text-muted-foreground mt-1">{description}</p> : null}
          </div>
          <div className="flex gap-2">
            <Button type="button" variant="outline" size="sm" onClick={addRow} aria-label="Add a new row">
              <Plus className="h-4 w-4 mr-1" />
              Add
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={clearAll} aria-label="Clear all rows">
              Clear
            </Button>
          </div>
        </div>

        <div className="mt-4 space-y-3">
          {rows.map((row, idx) => (
            <div key={row.id} className="grid grid-cols-[1fr,1fr,auto] gap-2">
              <Input
                aria-label={`${label} label ${idx + 1}`}
                placeholder={keyPlaceholder}
                value={row.key}
                onChange={(e) => updateRow(row.id, "key", e.target.value)}
              />
              <Input
                aria-label={`${label} value ${idx + 1}`}
                placeholder={valuePlaceholder}
                value={row.value}
                onChange={(e) => updateRow(row.id, "value", e.target.value)}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={`Remove row ${idx + 1}`}
                onClick={() => removeRow(row.id)}
              >
                <Trash2 className="h-4 w-4" />
                <span className="sr-only">{`Remove row ${idx + 1}`}</span>
              </Button>
            </div>
          ))}
        </div>

        {/* Hidden input that carries the JSON string to the server action */}
        <input type="hidden" name={name} value={jsonValue} />
      </CardContent>
    </Card>
  )
}
