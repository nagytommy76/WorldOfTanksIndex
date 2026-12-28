import HeaderTitle from '@/componentsVehiclesTable/Includes/HeaderTitle'
import FlagLinks from '@/componentsVehiclesTable/Includes/FlagLinks'

// @next-codemod-ignore Cache Components adoption: this segment temporarily allows blocking.
// Remove this opt-out after verifying the segment passes validation without it.
// See: https://nextjs.org/docs/app/guides/migrating-to-cache-components
export const instant = false;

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
