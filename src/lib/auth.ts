import jwt from 'jsonwebtoken'
import { NextRequest } from 'next/server'

export const JWT_SECRET = process.env.JWT_SECRET || 'surf-city-house-secret-key-change-in-production'

export interface AuthUser {
  id: string
  email: string
  role: string
}

export function verifyAuth(request: NextRequest): AuthUser | null {
  try {
    const authHeader = request.headers.get('authorization')
    if (!authHeader?.startsWith('Bearer ')) {
      return null
    }

    const token = authHeader.substring(7)
    const decoded = jwt.verify(token, JWT_SECRET) as AuthUser
    return decoded
  } catch {
    return null
  }
}

export function requireAuth(request: NextRequest): AuthUser | Response | null {
  const user = verifyAuth(request)
  if (!user) {
    return new Response(
      JSON.stringify({ error: 'Unauthorized' }),
      { status: 401, headers: { 'Content-Type': 'application/json' } }
    )
  }
  return user
}
