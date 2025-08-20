"use client"

import { useRouter } from "next/navigation"
import { LogOut } from "lucide-react"

export function LogoutButton() {
  const router = useRouter()

  const handleLogout = () => {
    // Remove the auth token
    localStorage.removeItem("authToken")
    // Redirect to signin page
    router.push("/auth/signin")
  }

  return (
    <button 
      onClick={handleLogout}
      className="flex items-center gap-2 px-4 py-2 text-red-600 bg-red-50 hover:bg-red-100 rounded-md transition-colors"
    >
      <LogOut size={16} />
      <span>Logout</span>
    </button>
  )
}
