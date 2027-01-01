import { removeStep, researchStep } from '@/utils/T11Modifications/upgradeGraph'
import {
   t11ModificationInitialState,
   type IT11ModificationContextActions,
   type IT11ModificationReducerState,
} from './Types'

/**
 * @description The rules of the tree are in upgradeGraph.ts, the reducer only decides which one to apply
 */
export default function T11ModificationReducer(
   state: IT11ModificationReducerState,
   action: IT11ModificationContextActions,
): IT11ModificationReducerState {
   switch (action.type) {
      case 'TOGGLE_STEP': {
         const { tree, stepId } = action.payload
         const changeStep = state.researchedSteps.includes(stepId) ? removeStep : researchStep
         return { ...state, researchedSteps: changeStep(tree, state.researchedSteps, stepId) }
      }
      case 'RESEARCH_ALL': {
         return { ...state, researchedSteps: action.payload.tree.steps.map((step) => step.id) }
      }
      case 'RESET':
         return t11ModificationInitialState
      default:
         return state
   }
}
