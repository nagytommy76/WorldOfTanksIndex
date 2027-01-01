import Image from 'next/image'
import Typography from '@mui/material/Typography'

import type { T11ModificationTree } from '@/types/Modifications/T11Modification.types'
import useT11Upgrades from '../Hooks/useT11Upgrades'

/**
 * @description How many upgrades are researched, and how much XP they cost together
 */
export default function UpgradeSummary({ tree }: { tree: T11ModificationTree }) {
   const { researchedCount, upgradeCount, researchedXp } = useT11Upgrades(tree)

   return (
      <div className='flex items-center gap-3'>
         <Typography
            variant='body2'
            className='rounded-full border border-amber-400/50 bg-amber-400/10 px-3 py-0.5 text-amber-300'
         >
            {researchedCount} / {upgradeCount} unlocked
         </Typography>
         <Typography variant='body2' className='flex items-center gap-1'>
            {researchedXp.toLocaleString('en-US')}
            <Image src='/icons/currency/xp.png' alt='XP' width={20} height={20} />
         </Typography>
      </div>
   )
}
