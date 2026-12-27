import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import logo from '../../public/techboard.svg'
import '@fontsource/ibm-plex-mono/latin-400.css'
import '@fontsource/ibm-plex-mono/latin-500.css'
import '@fontsource/ibm-plex-mono/latin-600.css'
import '@fontsource/workbench/latin-400.css'
import '../site.css'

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
