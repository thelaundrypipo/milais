import { createClient } from "@/lib/supabase/server"
import { type NextRequest, NextResponse } from "next/server"

// Define the response types
interface UserSessionResponse {
  loggedIn: true
  sessionValue: string
}

interface NotLoggedInResponse {
  loggedIn: false
}

type ApiResponse = UserSessionResponse | NotLoggedInResponse

interface ErrorResponse {
  error: string
  message: string
}

export async function GET(request: NextRequest): Promise<NextResponse<any>> {
  try {
    const supabase = await createClient()

    const {
      data: { user },
      error,
    } = await supabase.auth.getUser()

    if (error) {
      return NextResponse.json({ user: null, error: error.message }, { status: 401 })
    }

    if (!user) {
      return NextResponse.json({ loggedIn: false }, { status: 200 })
    }

    return NextResponse.json({ loggedIn: true, sessionValue: user.id }, { status: 200 })
  } catch (error) {
    console.error("Error accessing user session cookie:", error)

    return NextResponse.json({ user: null, error: "Internal server error" }, { status: 500 })
  }
}

// Optional: Add other HTTP methods if needed
export async function POST(request: NextRequest): Promise<NextResponse<ErrorResponse>> {
  const errorResponse: ErrorResponse = {
    error: "Method Not Allowed",
    message: "POST method is not supported for this endpoint",
  }

  return NextResponse.json(errorResponse, { status: 405 })
}

export async function PUT(request: NextRequest): Promise<NextResponse<ErrorResponse>> {
  const errorResponse: ErrorResponse = {
    error: "Method Not Allowed",
    message: "PUT method is not supported for this endpoint",
  }

  return NextResponse.json(errorResponse, { status: 405 })
}

export async function DELETE(request: NextRequest): Promise<NextResponse<ErrorResponse>> {
  const errorResponse: ErrorResponse = {
    error: "Method Not Allowed",
    message: "DELETE method is not supported for this endpoint",
  }

  return NextResponse.json(errorResponse, { status: 405 })
}
