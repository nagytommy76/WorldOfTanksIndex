import { notFound } from 'next/navigation'

import getHeaderData from '@/lib/getHeaderData'

import Header from '@/VehicleDetails/Header/Header'
import TabsProvider from '@/Providers/TabsProvider'
import ScrollToTop from '@/VehicleDetails/Header/ScrollToTop'

// @next-codemod-ignore Cache Components adoption: this segment temporarily allows blocking.
// Remove this opt-out after verifying the segment passes validation without it.
// See: https://nextjs.org/docs/app/guides/migrating-to-cache-components
export const instant = false;

export default async function layout({
   children,
   params,
}: Readonly<{
   children: React.ReactNode
   params: Promise<{ tank_id: string; tank_name: string }>
}>) {
   const { tank_id, tank_name } = await params
   // Checked here, above the tabs' loading.tsx, so an unknown vehicle gets a real 404 status
   // (inside a Suspense boundary the 200 header is already sent). Cached: Header reuses the result.
   if (!(await getHeaderData(tank_name, tank_id))) notFound()

   return (
      <section className='min-h-screen max-w-[1650px] mx-auto px-1 xl:px-0 my-10 xl:my-0'>
         <Header tank_name={tank_name} tank_id={tank_id} />
         <TabsProvider baseHref={`/${tank_id}/${tank_name}`} />
         {children}
         <ScrollToTop />
      </section>
   )
}
