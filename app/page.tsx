import { Suspense } from 'react'
import type { Metadata } from 'next'

import { pageMetadata, SITE_NAME, SITE_URL } from '@/lib/seo'

import HeaderSection from '@/componentsMainPage/HeaderSection'
import PopularTanks from '@/componentsMainPage/PopularTanks'

import Typography from '@mui/material/Typography'

import FlagLinks from '@/componentsVehiclesTable/Includes/FlagLinks'
import JsonLd from '@/Base/JsonLd'

// @next-codemod-ignore Cache Components adoption: this segment temporarily allows blocking.
// Remove this opt-out after verifying the segment passes validation without it.
// See: https://nextjs.org/docs/app/guides/migrating-to-cache-components
export const instant = false;

export const metadata: Metadata = pageMetadata({
   title: { absolute: `${SITE_NAME}: Tank Stats, Marks of Excellence & Mastery` },
   description:
      'Stats for every World of Tanks vehicle from the game files, a module and crew configurator, and daily Marks of Excellence and Mastery Badge requirements.',
   path: '/',
})

// Google uses this to pick the site name it shows in search results
const websiteJsonLd = {
   '@context': 'https://schema.org',
   '@type': 'WebSite',
   name: SITE_NAME,
   alternateName: ['WoT Index', 'Tank Index'],
   url: SITE_URL,
}

function HeaderText({ children }: { children: React.ReactNode }) {
   return (
      <Typography variant='h4' className='font-semibold text-center my-10 xl:text-5xl text-2xl'>
         {children}
      </Typography>
   )
}

export default function Home() {
   return (
      <section className='min-h-screen'>
         <JsonLd data={websiteJsonLd} />
         <HeaderSection />
         <Suspense fallback={<section id='popularTanks' className='min-h-screen' />}>
            <PopularTanks />
         </Suspense>
         <section className='xl:min-h-[400px]'>
            <HeaderText>Explore more Tech Tree vehicles</HeaderText>
            <FlagLinks opacity={100} vehicleTypeProp={'techtree'} flagSize={85} />
            <HeaderText>
               Explore more <span className='text-amber-500'>Premium</span> Tanks!
            </HeaderText>
            <FlagLinks opacity={100} vehicleTypeProp={'premium'} flagSize={85} />
         </section>
      </section>
   )
}
