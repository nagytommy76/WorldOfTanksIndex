import type { T11ModificationTree, T11Step } from '@/types/Modifications/T11Modification.types'

/**
 * @description The steps that point to the given one: its neighbours, or all 25 other steps for the final one
 */
function getPreviousSteps(tree: T11ModificationTree, stepId: number): T11Step[] {
   return tree.steps.filter((step) => step.unlocks.includes(stepId))
}

/**
 * @description Can the step be researched next? 'any' needs one researched neighbour,
 * 'all' needs every step that points to it. The tree always starts at the root step.
 * @param researchedSteps Ids of the researched steps
 */
export function isStepUnlocked(tree: T11ModificationTree, researchedSteps: number[], step: T11Step): boolean {
   if (step.id === tree.rootStep) return true

   const previousSteps = getPreviousSteps(tree, step.id)
   return step.unlockStrategy === 'all'
      ? previousSteps.every(({ id }) => researchedSteps.includes(id))
      : previousSteps.some(({ id }) => researchedSteps.includes(id))
}

/**
 * @description The cheapest way in XP from the root to a step. Researched steps cost nothing,
 * so the route continues from the part of the tree that is already researched.
 * @returns Step ids from the root to the given step, empty when no route leads there
 */
function findCheapestRoute(tree: T11ModificationTree, researchedSteps: number[], stepId: number): number[] {
   const stepsById = new Map(tree.steps.map((step) => [step.id, step]))
   const getPrice = (id: number) => (researchedSteps.includes(id) ? 0 : (stepsById.get(id)?.xp ?? Infinity))

   const routes = new Map([[tree.rootStep, { xp: getPrice(tree.rootStep), stepIds: [tree.rootStep] }]])
   // A step is queued again when a cheaper route to it turns up, because its neighbours get cheaper too
   const queue = [tree.rootStep]

   for (const currentId of queue) {
      const route = routes.get(currentId)
      if (!route) continue

      for (const nextId of stepsById.get(currentId)?.unlocks ?? []) {
         const xp = route.xp + getPrice(nextId)
         if (xp >= (routes.get(nextId)?.xp ?? Infinity)) continue

         routes.set(nextId, { xp, stepIds: [...route.stepIds, nextId] })
         queue.push(nextId)
      }
   }

   return routes.get(stepId)?.stepIds ?? []
}

/**
 * @description Researches a step together with everything it needs: the cheapest route to it,
 * or every other step for the final one
 * @param researchedSteps Ids of the researched steps
 * @returns The new list of researched step ids
 * @example
 * // Executor: 1 ─ 3 ─ 6
 * researchStep(tree, [], 6) // [1, 3, 6]
 */
export function researchStep(tree: T11ModificationTree, researchedSteps: number[], stepId: number): number[] {
   const step = tree.steps.find(({ id }) => id === stepId)
   if (!step) return researchedSteps

   if (step.unlockStrategy === 'all' && step.id !== tree.rootStep) {
      const withPreviousSteps = getPreviousSteps(tree, stepId).reduce(
         (researched, previousStep) => researchStep(tree, researched, previousStep.id),
         researchedSteps,
      )
      return [...new Set([...withPreviousSteps, stepId])]
   }

   return [...new Set([...researchedSteps, ...findCheapestRoute(tree, researchedSteps, stepId)])]
}

/**
 * @description Removes a researched step, and every step that can't be reached from the root without it
 * @param researchedSteps Ids of the researched steps
 * @returns The new list of researched step ids
 */
export function removeStep(tree: T11ModificationTree, researchedSteps: number[], stepId: number): number[] {
   const candidates = tree.steps.filter(({ id }) => id !== stepId && researchedSteps.includes(id))
   let connected: number[] = []
   let newlyConnected: T11Step[]

   // Research the remaining steps again from the root, whatever can't be unlocked any more is left out
   do {
      const alreadyConnected = connected
      newlyConnected = candidates.filter(
         (step) => !alreadyConnected.includes(step.id) && isStepUnlocked(tree, alreadyConnected, step),
      )
      connected = [...alreadyConnected, ...newlyConnected.map(({ id }) => id)]
   } while (newlyConnected.length > 0)

   return connected
}

/**
 * @description The XP price of the researched steps
 */
export function getResearchedXp(tree: T11ModificationTree, researchedSteps: number[]): number {
   return tree.steps.reduce((total, step) => (researchedSteps.includes(step.id) ? total + step.xp : total), 0)
}
