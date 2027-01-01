import Image from 'next/image'
import SettingsIcon from '@mui/icons-material/Settings'

import HtmlTooltip from '@/helpers/HtmlTooltip'
import type { T11Step, T11StepType } from '@/types/Modifications/T11Modification.types'
import type { TUpgradeState } from '../Hooks/useT11Upgrades'

import UpgradeTooltip from './Tooltips/UpgradeTooltip'

const CIRCLE = 'inset-0 rounded-full'
// A square turned by 45 degrees: with this inset its diagonal is as long as the side of the box
const DIAMOND = 'inset-[14.65%] rotate-45 rounded-[4%]'

const SHAPE_CLASSES: Record<T11StepType, string> = {
   common: CIRCLE,
   special: CIRCLE,
   major: DIAMOND,
   final: DIAMOND,
}

/**
 * @description Size of the source image in px, and its width compared to the box
 */
const ICONS: Record<T11StepType, { size: number; className: string }> = {
   common: { size: 40, className: 'w-[74%]' },
   special: { size: 40, className: 'w-[74%]' },
   major: { size: 80, className: 'w-[87%]' },
   final: { size: 110, className: 'w-[92%]' },
}

const STATE_CLASSES: Record<TUpgradeState, { frame: string; icon: string }> = {
   locked: {
      frame: 'border-white/25 bg-[#14171a] hover:border-white/60',
      icon: 'opacity-50 grayscale peer-hover:opacity-80 peer-focus-visible:opacity-80',
   },
   available: {
      frame: 'border-[#e8dcc0]/80 bg-[#14171a] hover:border-[#f5d78e]',
      icon: 'opacity-80 peer-hover:opacity-100 peer-focus-visible:opacity-100',
   },
   researched: {
      frame: 'border-[#f5d78e] bg-[#2b2413] shadow-[0_0_12px_rgba(245,215,142,0.5)]',
      icon: 'opacity-100',
   },
}

interface IUpgradeButtonProps {
   step: T11Step
   state: TUpgradeState
   vehicleXmlId: string
   onToggle: (stepId: number) => void
}

/**
 * @description One upgrade of the list or the tree: a circle or a diamond with its icon and tooltip.
 * It is as wide as its parent. The button is only the frame, so a click next to a diamond doesn't hit it.
 */
export default function UpgradeButton({ step, state, vehicleXmlId, onToggle }: IUpgradeButtonProps) {
   const { id, type, action } = step
   const icon = ICONS[type]
   const classes = STATE_CLASSES[state]

   return (
      <div className='relative aspect-square w-full'>
         <HtmlTooltip
            describeChild
            placement='top'
            title={<UpgradeTooltip icon={icon} step={step} vehicleXmlId={vehicleXmlId} />}
            disableInteractive
         >
            <button
               type='button'
               aria-label={action.displayName}
               aria-pressed={state === 'researched'}
               data-state={state}
               onClick={() => onToggle(id)}
               className={`peer absolute cursor-pointer border-2 ring-3 ring-black/50 transition duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-400 ${SHAPE_CLASSES[type]} ${classes.frame}`}
            />
         </HtmlTooltip>
         <Image
            // Thin light lines on a transparent background: the optimizer would only blur them
            unoptimized
            src={`/Upgrades/${type}/${action.imgName}.png`}
            alt=''
            width={icon.size}
            height={icon.size}
            draggable={false}
            className={`pointer-events-none absolute inset-0 m-auto h-auto transition duration-200 ${icon.className} ${classes.icon}`}
         />
         {type === 'special' && (
            <SettingsIcon className='pointer-events-none absolute bottom-0 left-1/2 h-auto w-[36%] -translate-x-1/2 translate-y-1/3 rounded-full bg-[#14171a] text-[#8f8a7e]' />
         )}
      </div>
   )
}
