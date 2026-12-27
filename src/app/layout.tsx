import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import logo from '../../public/techboard.svg'
import '../transitions.css'

export const metadata: Metadata = {
  title: 'IIIT Guwahati Technical Board',
  icons: { icon: logo.src },
  description: 'Meet the four student clubs of the IIIT Guwahati Technical Board, explore Entropy, and find events and contact details.',
}

export const viewport: Viewport = { themeColor: '#17131f' }

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en">
    <body>{children}</body>
  </html>
}
