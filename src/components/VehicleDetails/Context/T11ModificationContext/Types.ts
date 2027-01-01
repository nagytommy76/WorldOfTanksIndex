import type { T11ModificationTree } from '@/types/Modifications/T11Modification.types'

/**
 * @param researchedSteps Ids of the researched steps of the vehicle's upgrade tree, in no particular order
 */
export interface IT11ModificationReducerState {
   researchedSteps: number[]
}

/**
 * - TOGGLE_STEP: researches a step with the cheapest route to it. A researched step is removed instead,
 *   together with every step that is no longer connected to the root
 * - RESEARCH_ALL: researches the whole tree
 * - RESET: nothing researched
 */
export type IT11ModificationContextActions =
   | { type: 'TOGGLE_STEP'; payload: { tree: T11ModificationTree; stepId: number } }
   | { type: 'RESEARCH_ALL'; payload: { tree: T11ModificationTree } }
   | { type: 'RESET' }

export const t11ModificationInitialState: IT11ModificationReducerState = {
   researchedSteps: [],
}

/**
 * @param tree Upgrade tree of the vehicle, null when it has none (every vehicle below tier XI)
 */
export interface IT11ModificationContext {
   tree: T11ModificationTree | null
   t11ModReducer: IT11ModificationReducerState
   t11ModDispatch: React.Dispatch<IT11ModificationContextActions>
}
