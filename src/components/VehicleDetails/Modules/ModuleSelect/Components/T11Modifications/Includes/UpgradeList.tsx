import Typography from '@mui/material/Typography'

import type { T11ModificationTree } from '@/types/Modifications/T11Modification.types'
import useT11Upgrades from '../Hooks/useT11Upgrades'
import { CATEGORY_ORDER } from '../Helpers/constants'

import UpgradeButton from './UpgradeButton'

/**
 * @description Every upgrade of the vehicle grouped by category, without the connections of the tree
 */
export default function UpgradeList({ tree }: { tree: T11ModificationTree }) {
   const { getStepState, toggleStep } = useT11Upgrades(tree)

   return (
      <div role='group' aria-label='Upgrade list' className='flex w-full flex-col gap-3'>
         {CATEGORY_ORDER.map((category) => {
            const steps = tree.steps.filter((step) => step.action.category === category)
            if (steps.length === 0) return null

            return (
               <section key={category}>
                  <Typography variant='body2' className='mb-2 capitalize text-white/60'>
                     {category}
                  </Typography>
                  <div className='grid grid-cols-5 gap-2.5'>
                     {steps.map((step) => (
                        <UpgradeButton
                           key={step.id}
                           step={step}
                           state={getStepState(step)}
                           vehicleXmlId={tree.vehicleXmlId}
                           onToggle={toggleStep}
                        />
                     ))}
                  </div>
               </section>
            )
         })}
      </div>
   )
}
