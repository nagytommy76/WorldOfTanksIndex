import {
   getResearchedXp,
   isStepUnlocked,
   removeStep,
   researchStep,
} from '@/utils/T11Modifications/upgradeGraph'
import { MockExecutorTree } from '@/__tests__/mocks/ExecutorUpgradeTree'

const ALL_STEPS = MockExecutorTree.steps.map(({ id }) => id)
const FINAL_STEP = 26

const sorted = (stepIds: number[]) => stepIds.toSorted((first, second) => first - second)
const without = (...removedIds: number[]) => ALL_STEPS.filter((id) => !removedIds.includes(id))

/**
 * @returns Ids of the steps that could be researched next
 */
function getUnlockedSteps(researchedSteps: number[]) {
   return MockExecutorTree.steps
      .filter((step) => !researchedSteps.includes(step.id))
      .filter((step) => isStepUnlocked(MockExecutorTree, researchedSteps, step))
      .map(({ id }) => id)
}

describe('isStepUnlocked', () => {
   it('should only unlock the root at the start', () => {
      expect(getUnlockedSteps([])).toEqual([1])
   })

   it('should unlock every neighbour of a researched step', () => {
      expect(getUnlockedSteps([1, 3])).toEqual([2, 4, 6])
   })

   it('should unlock the final step only after all the others', () => {
      expect(getUnlockedSteps(without(18, FINAL_STEP))).toEqual([18])
      expect(getUnlockedSteps(without(FINAL_STEP))).toEqual([FINAL_STEP])
   })
})

describe('researchStep', () => {
   it.each([
      { name: 'the root', stepId: 1, route: [1], xp: 10000 },
      { name: 'a step next to the root', stepId: 6, route: [1, 3, 6], xp: 40000 },
      // 1-3-6-8-13-12 has fewer steps, but it costs 80,000
      { name: 'a step with a shorter but more expensive route', stepId: 12, route: [1, 2, 3, 5, 7, 11, 12], xp: 70000 },
      { name: 'a step behind it', stepId: 17, route: [1, 2, 3, 5, 7, 11, 16, 17], xp: 90000 },
      { name: 'the end of a side branch', stepId: 18, route: [1, 3, 4, 9, 10, 15, 18, 19, 20], xp: 100000 },
   ])('should research the cheapest route to $name', ({ stepId, route, xp }) => {
      const researchedSteps = researchStep(MockExecutorTree, [], stepId)

      expect(sorted(researchedSteps)).toEqual(route)
      expect(getResearchedXp(MockExecutorTree, researchedSteps)).toBe(xp)
   })

   it('should continue from the steps that are already researched', () => {
      // From an empty tree the route to 12 goes through 2, 5, 7 and 11. From 13 it is the next step
      expect(sorted(researchStep(MockExecutorTree, [1, 3, 6, 8, 13], 12))).toEqual([1, 3, 6, 8, 12, 13])
   })

   it('should research everything for the final step', () => {
      const researchedSteps = researchStep(MockExecutorTree, [1, 3, 4], FINAL_STEP)

      expect(sorted(researchedSteps)).toEqual(ALL_STEPS)
      expect(getResearchedXp(MockExecutorTree, researchedSteps)).toBe(325000)
   })

   it('should ignore an unknown step', () => {
      expect(researchStep(MockExecutorTree, [1, 3], 99)).toEqual([1, 3])
   })
})

describe('removeStep', () => {
   it('should remove the last step of a route alone', () => {
      expect(sorted(removeStep(MockExecutorTree, [1, 3, 6], 6))).toEqual([1, 3])
   })

   it('should also remove the steps that were only connected through it', () => {
      // 18 hangs on 19, and the final step needs everything
      expect(sorted(removeStep(MockExecutorTree, ALL_STEPS, 19))).toEqual(without(18, 19, FINAL_STEP))
   })

   it('should keep the steps that are still connected another way', () => {
      expect(sorted(removeStep(MockExecutorTree, ALL_STEPS, 5))).toEqual(without(5, FINAL_STEP))
   })

   it('should remove everything together with the root', () => {
      expect(removeStep(MockExecutorTree, ALL_STEPS, 1)).toEqual([])
   })
})

describe('every step of the tree', () => {
   it.each(ALL_STEPS)('should leave no researched step without a connection to the root: %i', (stepId) => {
      const fromEmpty = researchStep(MockExecutorTree, [], stepId)
      const fromFull = removeStep(MockExecutorTree, ALL_STEPS, stepId)

      expect(fromEmpty).toContain(stepId)
      expect(fromFull).not.toContain(stepId)
      // Walking the remaining steps from the root has to reach all of them: removing an unknown step does only that
      for (const researchedSteps of [fromEmpty, fromFull]) {
         expect(sorted(removeStep(MockExecutorTree, researchedSteps, 99))).toEqual(sorted(researchedSteps))
      }
   })
})
