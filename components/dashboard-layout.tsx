"use client"

import type React from "react"
import { LogoutButton } from "./logout-button"

interface DashboardLayoutProps {
  children: React.ReactNode
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  return (
    <div className="flex h-screen bg-gray-100">
      <div className="w-64 flex-shrink-0 p-4 flex flex-col">
        <div className="text-2xl font-bold mb-4">Smart Invoice</div>
        <ul className="space-y-2 flex-grow">
          <li>
            <a href="/dashboard" className="block py-2 px-4 rounded hover:bg-gray-200">
              Dashboard
            </a>
          </li>
          <li>
            <a href="/dashboard/invoices" className="block py-2 px-4 rounded hover:bg-gray-200">
              Invoices
            </a>
          </li>
          <li>
            <a href="/dashboard/subscriptions" className="block py-2 px-4 rounded hover:bg-gray-200">
              Subscriptions
            </a>
          </li>
          <li>
            <a href="/dashboard/banking" className="block py-2 px-4 rounded hover:bg-gray-200">
              Banking
            </a>
          </li>
          <li>
            <a href="/dashboard/ai" className="block py-2 px-4 rounded hover:bg-gray-200">
              AI Analysis
            </a>
          </li>
          <li>
            <a href="/dashboard/currency" className="block py-2 px-4 rounded hover:bg-gray-200">
              Currency
            </a>
          </li>
          <li>
            <a href="/dashboard/settings" className="block py-2 px-4 rounded hover:bg-gray-200">
              Settings
            </a>
          </li>
        </ul>
        <div className="mt-auto pt-4 border-t">
          <LogoutButton />
        </div>
      </div>
      <div className="flex-1 p-4 overflow-y-auto">{children}</div>
    </div>
  )
}
