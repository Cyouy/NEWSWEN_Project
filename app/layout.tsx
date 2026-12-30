import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Toaster } from 'sonner'
import { SiteHeader } from '@/components/layout/site-header'
import { SiteFooter } from '@/components/layout/site-footer'
import { HOME_SHARE_TITLE, SITE } from '@/lib/site'
import './globals.css'

export const metadata: Metadata = {
  metadataBase: new URL(process.env.VERCEL_ENV === 'preview' && process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : SITE.origin),
  title: { default: HOME_SHARE_TITLE, template: `%s | ${SITE.name}` },
  description: SITE.homeDescription,
  openGraph: { title: HOME_SHARE_TITLE, description: SITE.homeDescription, url: SITE.origin, siteName: SITE.name, type: 'website' },
  twitter: { card: 'summary_large_image', title: HOME_SHARE_TITLE, description: SITE.homeDescription },
}

export const viewport: Viewport = {
  themeColor: '#ffffff',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ko" className="bg-background">
      <body className="flex min-h-dvh flex-col font-sans antialiased">
        <SiteHeader />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6">{children}</main>
        <SiteFooter />
        <Toaster position="bottom-center" richColors />
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
