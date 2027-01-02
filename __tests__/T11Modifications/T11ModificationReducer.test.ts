import T11ModificationReducer from '@/VehicleContext/T11ModificationContext/T11ModificationReducer'
import { t11ModificationInitialState } from '@/VehicleContext/T11ModificationContext/Types'
import { MockExecutorTree } from '@/__tests__/mocks/ExecutorUpgradeTree'

const toggleStep = (stepId: number) =>
   ({ type: 'TOGGLE_STEP', payload: { tree: MockExecutorTree, stepId } }) as const

describe('T11ModificationReducer', () => {
   it('should research a step with its route, then remove only the clicked one', () => {
      const researched = T11ModificationReducer(t11ModificationInitialState, toggleStep(6))
      expect(new Set(researched.researchedSteps)).toEqual(new Set([1, 3, 6]))

      const removed = T11ModificationReducer(researched, toggleStep(6))
      expect(new Set(removed.researchedSteps)).toEqual(new Set([1, 3]))
   })

   it('should research the whole tree and clear it', () => {
      const all = T11ModificationReducer(t11ModificationInitialState, {
         type: 'RESEARCH_ALL',
         payload: { tree: MockExecutorTree },
      })
      expect(all.researchedSteps).toHaveLength(26)

      expect(T11ModificationReducer(all, { type: 'RESET' }).researchedSteps).toEqual([])
   })

   it('should not change the previous state', () => {
      const state = { researchedSteps: [1, 3, 6] }
      T11ModificationReducer(state, toggleStep(3))
      T11ModificationReducer(state, toggleStep(8))

      expect(state.researchedSteps).toEqual([1, 3, 6])
   })
})
