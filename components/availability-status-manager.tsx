"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { CalendarIcon } from "lucide-react"

interface AvailabilityStatusManagerProps {
  breedId: string
  currentStatus?: string
  currentDate?: string
  currentDays?: number
  isAvailableSoon?: boolean
}

const statusOptions = [
  { value: "not_available", label: "Not Available", days: null },
  { value: "ready_in_1_week", label: "Ready in 1 Week", days: 7 },
  { value: "ready_in_4_days", label: "Ready in 4 Days", days: 4 },
  { value: "ready_in_2_days", label: "Ready in 2 Days", days: 2 },
  { value: "ready", label: "Ready Now", days: 0 },
]

export function AvailabilityStatusManager({
  breedId,
  currentStatus = "not_available",
  currentDate = "",
  currentDays = 0,
  isAvailableSoon = false,
}: AvailabilityStatusManagerProps) {
  const [status, setStatus] = useState(currentStatus)
  const [availableDate, setAvailableDate] = useState(currentDate)
  const [daysUntilReady, setDaysUntilReady] = useState(currentDays)
  const [showOnHomepage, setShowOnHomepage] = useState(isAvailableSoon)
  const [isUpdating, setIsUpdating] = useState(false)

  const handleStatusChange = (newStatus: string) => {
    setStatus(newStatus)
    const selectedOption = statusOptions.find((opt) => opt.value === newStatus)
    if (selectedOption?.days !== null) {
      setDaysUntilReady(selectedOption.days)
      // Calculate available date based on days
      const futureDate = new Date()
      futureDate.setDate(futureDate.getDate() + selectedOption.days)
      setAvailableDate(futureDate.toISOString().split("T")[0])
      setShowOnHomepage(true)
    } else {
      setDaysUntilReady(0)
      setAvailableDate("")
      setShowOnHomepage(false)
    }
  }

  const handleUpdate = async () => {
    setIsUpdating(true)
    try {
      const response = await fetch(`/api/breeds/${breedId}/availability`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          availability_status: status,
          available_date: availableDate || null,
          days_until_ready: daysUntilReady,
          is_available_soon: showOnHomepage,
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to update availability")
      }

      // Show success feedback
      console.log("[v0] Availability updated successfully")
    } catch (error) {
      console.error("[v0] Error updating availability:", error)
    } finally {
      setIsUpdating(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CalendarIcon className="h-5 w-5" />
          Chick Availability Status
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="status">Availability Status</Label>
          <Select value={status} onValueChange={handleStatusChange}>
            <SelectTrigger>
              <SelectValue placeholder="Select availability status" />
            </SelectTrigger>
            <SelectContent>
              {statusOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {status !== "not_available" && (
          <>
            <div className="space-y-2">
              <Label htmlFor="available-date">Available Date</Label>
              <Input
                id="available-date"
                type="date"
                value={availableDate}
                onChange={(e) => setAvailableDate(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="days-until-ready">Days Until Ready</Label>
              <Input
                id="days-until-ready"
                type="number"
                min="0"
                value={daysUntilReady}
                onChange={(e) => setDaysUntilReady(Number.parseInt(e.target.value) || 0)}
              />
            </div>

            <div className="flex items-center space-x-2">
              <Switch id="show-homepage" checked={showOnHomepage} onCheckedChange={setShowOnHomepage} />
              <Label htmlFor="show-homepage">Show in "Upcoming Breeds" on homepage</Label>
            </div>
          </>
        )}

        <Button onClick={handleUpdate} disabled={isUpdating} className="w-full">
          {isUpdating ? "Updating..." : "Update Availability"}
        </Button>
      </CardContent>
    </Card>
  )
}
