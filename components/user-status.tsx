"use client"

import { useUserSession } from "@/hooks/use-user-session"

export function UserStatus() {
  const { user, loading } = useUserSession()

  if (loading) {
    return <div>Loading...</div>
  }

  return <div>{user ? <div>Welcome, {user.email}!</div> : <div>Not logged in</div>}</div>
}
