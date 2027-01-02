import { useLayoutEffect, useState } from 'react'
import Button from '@mui/material/Button'

import type { T11ModificationTree } from '@/types/Modifications/T11Modification.types'

import ReturnTypography from '../../Includes/ModuleType'
import UpgradeActions from './Includes/UpgradeActions'
import UpgradeList from './Includes/UpgradeList'
import UpgradeSummary from './Includes/UpgradeSummary'
import UpgradeTreeDialog from './Includes/UpgradeTreeDialog'

/**
 * @description The upgrades tab of the tier XI vehicles: the upgrade list, and a button that opens the tree
 * @param tree Upgrade tree of the vehicle
 */
export default function T11Modifications({ tree }: { tree: T11ModificationTree }) {
   const [isTreeOpen, setIsTreeOpen] = useState(false)
   const [dialogKey, setDialogKey] = useState(0)

   // With cacheComponents Next.js hides the page on navigation instead of unmounting it, so an open dialog would be
   // there again when the user comes back. Closing it is not enough, its fade-out would only play on the way back:
   // the new key removes it right away
   useLayoutEffect(() => {
      return () => {
         setIsTreeOpen(false)
         setDialogKey((previousKey) => previousKey + 1)
      }
   }, [])

   return (
      <section className='flex w-[330px] flex-col items-center gap-4 p-2 xl:w-[265px]'>
         <ReturnTypography text='Upgrades' />
         <UpgradeSummary tree={tree} />
         <UpgradeList tree={tree} />
         <Button fullWidth variant='contained' onClick={() => setIsTreeOpen(true)}>
            Open upgrade tree
         </Button>
         <UpgradeActions tree={tree} />
         <UpgradeTreeDialog
            key={dialogKey}
            tree={tree}
            isOpen={isTreeOpen}
            onClose={() => setIsTreeOpen(false)}
         />
      </section>
   )
}
