import Image from 'next/image'

import type {
   T11ModificationTree,
   T11Step,
   T11StepType,
} from '@/types/Modifications/T11Modification.types'
import useT11Upgrades from '../Hooks/useT11Upgrades'
import { BOARD } from '../Helpers/constants'
import { getConnectionPath } from '../Helpers/getConnectionPath'
import { getNodeStyle } from '../Helpers/getNodeStyle'

import UpgradeButton from './UpgradeButton'

/**
 * @description Place of the price label: below the node on its right side, compared to the box of the node.
 * With these values no label covers a line or another node on any of the current trees.
 */
const PRICE_POSITION: Record<T11StepType, string> = {
   common: 'left-[94%] top-[85%]',
   special: 'left-[94%] top-[85%]',
   major: 'left-[87%] top-[71%]',
   final: 'left-[87%] top-[66%]',
}

/**
 * @description The upgrade tree like in the game: an SVG with the lines, and the upgrades as buttons above it.
 * Both use the coordinates of the tree, so they scale together. It is as wide as its parent, but at least 1000px.
 */
export default function UpgradeTree({ tree }: { tree: T11ModificationTree }) {
   const { researchedSteps, getStepState, toggleStep } = useT11Upgrades(tree)

   return (
      <div
         role='group'
         aria-label='Upgrade tree'
         className='@container relative min-w-[1000px]'
         style={{ aspectRatio: `${BOARD.width} / ${BOARD.height}` }}
      >
         <Lines tree={tree} researchedSteps={researchedSteps} />
         {tree.steps.map((step) => {
            const state = getStepState(step)

            return (
               <div
                  key={step.id}
                  className='absolute -translate-x-1/2 -translate-y-1/2'
                  style={getNodeStyle(step)}
               >
                  <UpgradeButton
                     step={step}
                     state={state}
                     vehicleXmlId={tree.vehicleXmlId}
                     onToggle={toggleStep}
                  />
                  {state !== 'researched' && <Price step={step} />}
               </div>
            )
         })}
      </div>
   )
}

/**
 * @description The lines between the upgrades. A line lights up when the upgrades on both of its ends are researched.
 */
function Lines({ tree, researchedSteps }: { tree: T11ModificationTree; researchedSteps: number[] }) {
   const stepsById = new Map(tree.steps.map((step) => [step.id, step]))

   const lines = tree.connections.flatMap((connection) => {
      const from = stepsById.get(connection.from)
      const to = stepsById.get(connection.to)
      if (!from || !to) return []

      return {
         key: `${connection.from}-${connection.to}`,
         path: getConnectionPath(from, to, connection),
         isLit: researchedSteps.includes(from.id) && researchedSteps.includes(to.id),
      }
   })
   // Lines can share a part: the lit ones have to be drawn last
   const sortedLines = [...lines].sort((first, second) => Number(first.isLit) - Number(second.isLit))

   return (
      <svg
         aria-hidden
         viewBox={`${BOARD.x} ${BOARD.y} ${BOARD.width} ${BOARD.height}`}
         fill='none'
         className='absolute inset-0 h-full w-full'
      >
         {sortedLines.map(({ key, path, isLit }) => (
            <path
               key={key}
               d={path}
               strokeWidth={2}
               vectorEffect='non-scaling-stroke'
               className={`transition-colors duration-200 ${isLit ? 'stroke-[#f0dcae]' : 'stroke-[#7a756a]'}`}
            />
         ))}
      </svg>
   )
}

/**
 * @description The price label of an upgrade that is not researched yet
 */
function Price({ step: { type, xp } }: { step: T11Step }) {
   return (
      <span
         className={`pointer-events-none absolute flex items-center gap-[0.2em] whitespace-nowrap text-[max(10px,0.95cqw)] leading-none text-white/80 ${PRICE_POSITION[type]}`}
      >
         {xp.toLocaleString('en-US')}
         <Image src='/icons/currency/xp.png' alt='XP' width={20} height={20} className='size-[1.5em]' />
      </span>
   )
}
