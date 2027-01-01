import Image from 'next/image'
import Typography from '@mui/material/Typography'

import type { T11Step } from '@/types/Modifications/T11Modification.types'
import { fillDescription } from '../../Helpers/fillDescription'
import { formatUpgradeKpi } from '../../Helpers/formatUpgradeKpi'

import UpgradeImage from './UpgradeImage'

/**
 * @description What an upgrade gives. The mechanics have a picture, and their numbers are part of the description:
 * their KPIs only have the generic name "value".
 * @param vehicleXmlId e.g. 'GB158_Executor', the name of the mechanic's picture
 */
export default function UpgradeTooltip({
   step,
   vehicleXmlId,
   icon,
}: {
   step: T11Step
   vehicleXmlId: string
   icon: {
      size: number
      className: string
   }
}) {
   const { type, xp, action } = step
   const isMechanic = action.category === 'mechanics'
   const kpis = action.type === 'modification' ? action.kpi : []

   return (
      <section className='w-[300px] bg-[#121212] p-2.5'>
         <div className='flex flex-row mb-4'>
            <Image
               className='mr-5 object-contain'
               src={`/Upgrades/${type}/${action.imgName}.png`}
               alt=''
               width={icon.size}
               height={icon.size}
            />
            <div>
               <Typography variant='caption' className='capitalize text-white/50'>
                  category: {action.category}
               </Typography>
               <Typography variant='subtitle1' fontWeight={700}>
                  {action.displayName}
               </Typography>
            </div>
         </div>
         {isMechanic ? (
            <Image
               src={`/Upgrades/tankImage/${vehicleXmlId}.png`}
               alt=''
               width={280}
               height={160}
               className='my-2'
            />
         ) : action.category === 'special' ? (
            action.imgName === 'shellsConsumablesSwitch' || action.imgName === 'optDevBoostersSwitch' ? (
               <UpgradeImage imageName={'alternateLoadout'} />
            ) : (
               <UpgradeImage imageName={'specificAbility'} />
            )
         ) : (
            <>
               {kpis.map((kpi) => {
                  const { amount, text, img } = formatUpgradeKpi(kpi)
                  return (
                     <Typography key={kpi.name} variant='body2' className='flex items-center gap-2'>
                        <span className='shrink-0 font-bold text-green-500'>{amount}</span>
                        {img && <Image src={img} alt='stat icon' width={30} height={30} />}
                        <span>{text}</span>
                     </Typography>
                  )
               })}
            </>
         )}
         {action.description && (
            <Typography variant='body2' className='mt-1 text-white/70'>
               {fillDescription(action.description, kpis)}
            </Typography>
         )}
         {type === 'final' && (
            <Typography variant='caption' className='mt-2 block text-white/50'>
               Needs all the other upgrades.
            </Typography>
         )}
         <Typography variant='caption' className='mt-2 flex items-center text-amber-400'>
            Unlock cost: {xp.toLocaleString('en-US')}
            <Image src='/icons/currency/xp.png' alt='XP' width={25} height={25} />
         </Typography>
      </section>
   )
}
