'use cache'
import type { Metadata } from 'next'
import { Montserrat } from 'next/font/google'
import './globals.css'

import { DEFAULT_OG_IMAGE, SITE_NAME, SITE_URL } from '@/lib/seo'

import Providers from '@/ProvidersProviders'

import Footer from '@/components/Footer/Footer'
import Navbar from '@/componentsNavbar/Navbar'

// @next-codemod-ignore Cache Components adoption: this segment temporarily allows blocking.
// Remove this opt-out after verifying the segment passes validation without it.
// See: https://nextjs.org/docs/app/guides/migrating-to-cache-components
export const instant = false

const montserrat = Montserrat({
   subsets: ['latin'],
})

export const metadata: Metadata = {
   metadataBase: new URL(SITE_URL),
   // Pages set only their own part of the title, e.g. 'About' -> 'About | World of Tanks Index'
   title: { default: SITE_NAME, template: `%s | ${SITE_NAME}` },
   description:
      'Stats for every World of Tanks vehicle from the game files, with daily Marks of Excellence and Mastery Badge requirements for the EU, NA and Asia servers.',
   applicationName: SITE_NAME,
   authors: [{ name: 'Nagy Tamás', url: 'https://www.linkedin.com/in/tamasnagy93/' }],
   creator: 'Nagy Tamás',
   category: 'games',
   keywords: [
      'World of Tanks',
      'WoT',
      'tank stats',
      'tank database',
      'Marks of Excellence',
      'gun marks',
      'Mastery Badge',
      'Ace Tanker',
   ],
   // Indexing is allowed by default; this only lets Google show large images and full snippets.
   // (No 'index, follow' here, so it never contradicts the 'noindex' of 404 and empty pages.)
   robots: {
      googleBot: { 'max-image-preview': 'large', 'max-snippet': -1 },
   },
   openGraph: {
      type: 'website',
      siteName: SITE_NAME,
      locale: 'en_US',
      images: [DEFAULT_OG_IMAGE],
   },
   // Pages don't override it, so every page inherits the large card; X reads the rest from og: tags
   twitter: { card: 'summary_large_image' },
}

export default async function RootLayout({
   children,
}: Readonly<{
   children: React.ReactNode
}>) {
   return (
      <html className={montserrat.className} lang='en' data-scroll-behavior='smooth'>
         <body>
            <main>
               <Providers>
                  <Navbar />
                  {children}
                  <Footer />
               </Providers>
            </main>
         </body>
      </html>
   )
}
