import Button from '@mui/material/Button'

import type { T11ModificationTree } from '@/types/Modifications/T11Modification.types'
import useT11Upgrades from '../Hooks/useT11Upgrades'

/**
 * @description Researches or removes every upgrade at once
 */
export default function UpgradeActions({ tree }: { tree: T11ModificationTree }) {
   const { researchedSteps, researchAll, reset } = useT11Upgrades(tree)

   return (
      <div className='flex gap-2'>
         <Button
            size='small'
            variant='contained'
            onClick={researchAll}
            disabled={researchedSteps.length === tree.steps.length}
         >
            All
         </Button>
         <Button size='small' variant='outlined' onClick={reset} disabled={researchedSteps.length === 0}>
            Clear all
         </Button>
      </div>
   )
}
