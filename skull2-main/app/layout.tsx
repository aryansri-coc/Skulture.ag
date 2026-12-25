import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import './globals.css'
import { AuthProvider } from '@/context/AuthContext'
import { QueryProvider } from '@/context/QueryProvider'
import { SettingsProvider } from '@/context/SettingsContext'

export const metadata: Metadata = {
  title: 'Skulture - Premium 3D Printing & Custom Manufacturing',
  description: 'Transform your ideas into reality with Skulture. Premium 3D printing, rapid prototyping, and custom manufacturing solutions for creators and engineers.',
  keywords: ['3D printing', 'manufacturing', 'custom printing', 'prototyping'],
  generator: 'v0.app',
  icons: {
    icon: [
      {
        url: '/logo_light_v2.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/logo_light_v3.png',
        media: '(prefers-color-scheme: dark)',
      },
    ],
    apple: '/logo_light_v2.png',
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: '#000000',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="bg-background">
      <body className="font-sans antialiased">
        <QueryProvider>
          <AuthProvider>
            <SettingsProvider>
              {children}
            </SettingsProvider>
          </AuthProvider>
        </QueryProvider>
        <Analytics />
      </body>
    </html>
  )
}
