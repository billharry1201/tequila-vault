import type { Metadata } from 'next'
import { Figtree, Cormorant_Garamond } from 'next/font/google'
import './globals.css'

const sans = Figtree({ subsets: ['latin'], variable: '--font-sans' })
const serif = Cormorant_Garamond({ subsets: ['latin'], weight: ['500', '600'], variable: '--font-serif' })

export const metadata: Metadata = {
  title: { default: 'Tequila Vault', template: '%s · Tequila Vault' },
  description: 'Private barrel program from House of Brands, LLC.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable}`}>
      <body>{children}</body>
    </html>
  )
}
