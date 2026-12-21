import HeaderTitle from '@/componentsVehiclesTable/Includes/HeaderTitle'
import FlagLinks from '@/componentsVehiclesTable/Includes/FlagLinks'

export default async function layout({
   children,
}: Readonly<{
   children: React.ReactNode
}>) {
   return (
      <section className={'min-h-screen'}>
         <HeaderTitle />
         <FlagLinks />
         {children}
      </section>
   )
}
