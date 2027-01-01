import { useContext } from 'react'
import { T11ModificationContext } from '@/VehicleContext/T11ModificationContext/T11ModificationContext'
import { getResearchedXp, isStepUnlocked } from '@/utils/T11Modifications/upgradeGraph'

import type { T11ModificationTree, T11Step } from '@/types/Modifications/T11Modification.types'

/**
 * - locked: not connected to a researched upgrade yet, clicking it also researches the way to it
 * - available: can be researched next
 * - researched: applied to the vehicle
 */
export type TUpgradeState = 'locked' | 'available' | 'researched'

/**
 * @description The researched upgrades of the vehicle page, with the actions that change them.
 * The upgrade list and the tree dialog both use it, so they always show the same selection.
 * @param tree Upgrade tree of the vehicle
 */
export default function useT11Upgrades(tree: T11ModificationTree) {
   const {
      t11ModReducer: { researchedSteps },
      t11ModDispatch,
   } = useContext(T11ModificationContext)

   /**
    * @returns How the upgrade has to be shown
    */
   function getStepState(step: T11Step): TUpgradeState {
      if (researchedSteps.includes(step.id)) return 'researched'
      return isStepUnlocked(tree, researchedSteps, step) ? 'available' : 'locked'
   }

   /**
    * @description Researches an upgrade with the cheapest way to it, or removes a researched one
    */
   function toggleStep(stepId: number) {
      t11ModDispatch({ type: 'TOGGLE_STEP', payload: { tree, stepId } })
   }

   /**
    * @description Researches every upgrade, the final one too
    */
   function researchAll() {
      t11ModDispatch({ type: 'RESEARCH_ALL', payload: { tree } })
   }

   /**
    * @description Removes every upgrade
    */
   function reset() {
      t11ModDispatch({ type: 'RESET' })
   }

   // The final upgrade is not counted, like in the game: 25 / 25 unlocks it
   const countedSteps = tree.steps.filter((step) => step.type !== 'final')

   return {
      researchedSteps,
      researchedCount: countedSteps.filter((step) => researchedSteps.includes(step.id)).length,
      upgradeCount: countedSteps.length,
      researchedXp: getResearchedXp(tree, researchedSteps),
      getStepState,
      toggleStep,
      researchAll,
      reset,
   }
}
