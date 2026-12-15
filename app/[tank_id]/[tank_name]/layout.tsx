import Header from '@/VehicleDetails/Header/Header'
import TabsProvider from '@/Providers/TabsProvider'
import ScrollToTop from '@/VehicleDetails/Header/ScrollToTop'

export default async function layout({
   children,
   params,
}: Readonly<{
   children: React.ReactNode
   params: Promise<{ tank_id: string; tank_name: string }>
}>) {
   const { tank_id, tank_name } = await params
   return (
      <section className='min-h-screen max-w-[1650px] mx-auto px-1 xl:px-0 my-10 xl:my-0'>
         <Header tank_name={tank_name} tank_id={tank_id} />
         <TabsProvider baseHref={`/${tank_id}/${tank_name}`} />
         {children}
         <ScrollToTop />
      </section>
   )
}
