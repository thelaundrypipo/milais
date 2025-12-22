import { Badge } from "@/components/ui/badge"
import { Clock, CheckCircle, Calendar } from "lucide-react"

interface AvailabilityBadgeProps {
  status: string
  daysUntilReady?: number
  className?: string
}

export function AvailabilityBadge({ status, daysUntilReady, className }: AvailabilityBadgeProps) {
  const getStatusConfig = (status: string) => {
    switch (status) {
      case "ready":
        return {
          label: "Ready Now",
          variant: "default" as const,
          icon: CheckCircle,
          className: "bg-green-500 hover:bg-green-600 text-white",
        }
      case "ready_in_2_days":
        return {
          label: "Ready in 2 Days",
          variant: "secondary" as const,
          icon: Clock,
          className: "bg-orange-500 hover:bg-orange-600 text-white",
        }
      case "ready_in_4_days":
        return {
          label: "Ready in 4 Days",
          variant: "secondary" as const,
          icon: Clock,
          className: "bg-yellow-500 hover:bg-yellow-600 text-white",
        }
      case "ready_in_1_week":
        return {
          label: "Ready in 1 Week",
          variant: "outline" as const,
          icon: Calendar,
          className: "bg-blue-500 hover:bg-blue-600 text-white",
        }
      default:
        return null
    }
  }

  const config = getStatusConfig(status)

  if (!config) return null

  const Icon = config.icon

  return (
    <Badge variant={config.variant} className={`${config.className} ${className}`}>
      <Icon className="h-3 w-3 mr-1" />
      {config.label}
    </Badge>
  )
}
