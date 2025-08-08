import type { Metadata } from 'next'
import './globals.css'
import { Sidebar } from "@/components/sidebar";

export const metadata: Metadata = {
  title: 'v0 App',
  description: 'Created with v0',
  generator: 'v0.dev',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className="flex min-h-screen">
        <Sidebar />
        <main className="flex-1 bg-gray-50 dark:bg-black">{children}</main>
      </body>
    </html>
  )
}
