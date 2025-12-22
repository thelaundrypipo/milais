"use client"

import { useEffect } from "react"
import { useUserSession } from "@/hooks/use-user-session"

export function UserSessionChecker() {
  const { user, loading } = useUserSession()

  useEffect(() => {
    if (!loading) {
      console.log("User session:", user ? "Authenticated" : "Not authenticated")
    }
  }, [user, loading])

  return null // This component doesn't render anything
}
