import { collectUpgradeModifiers } from '@/utils/T11Modifications/collectUpgradeModifiers'

import { MockExecutorTree } from '@/__tests__/mocks/ExecutorUpgradeTree'
import { createUpgradeTree } from '@/__tests__/mocks/createUpgradeTree'

/**
 * @description Id of an upgrade of the Executor
 * @param displayName In-game name of the upgrade
 */
function getStepId(displayName: string): number {
   const step = MockExecutorTree.steps.find(({ action }) => action.displayName === displayName)
   if (!step) throw new Error(`The Executor has no "${displayName}" upgrade`)
   return step.id
}

describe('collectUpgradeModifiers', () => {
   it('should return null without a tree or a researched upgrade', () => {
      expect(collectUpgradeModifiers(null, [])).toBeNull()
      expect(collectUpgradeModifiers(null, [1, 2])).toBeNull()
      expect(collectUpgradeModifiers(MockExecutorTree, [])).toBeNull()
   })

   it('should collect the engine values of the researched upgrades only', () => {
      const researchedSteps = [getStepId('Hit Points (HP)'), getStepId('Forward Speed')]
      expect(collectUpgradeModifiers(MockExecutorTree, researchedSteps)).toEqual({
         'descrAttrs/hull/maxHealth': [{ name: 'descrAttrs/hull/maxHealth', operation: 'add', value: 50 }],
         'descrAttrs/engine/maxSpeedForward': [
            { name: 'descrAttrs/engine/maxSpeedForward', operation: 'add', value: 2 },
         ],
      })
   })

   it('should count a major upgrade that changes an ordinary stat', () => {
      const enginePower = MockExecutorTree.steps.find(({ id }) => id === getStepId('Engine Power'))
      expect(enginePower?.type).toBe('major')
      expect(collectUpgradeModifiers(MockExecutorTree, [getStepId('Engine Power')])).toHaveProperty([
         'descrAttrs/engine/power',
      ])
   })

   it('should leave out the mechanics and the final upgrade', () => {
      const mechanics = MockExecutorTree.steps.filter(({ action }) => action.category === 'mechanics')
      expect(mechanics.map(({ type }) => type)).toEqual(['major', 'major', 'major', 'final'])
      expect(collectUpgradeModifiers(MockExecutorTree, mechanics.map(({ id }) => id))).toBeNull()
   })

   it('should leave out the slot and loadout features', () => {
      const features = MockExecutorTree.steps.filter(({ action }) => action.type === 'feature')
      expect(features).toHaveLength(3)
      expect(collectUpgradeModifiers(MockExecutorTree, features.map(({ id }) => id))).toBeNull()
   })

   it('should only count the modifiers of the normal mode', () => {
      const tree = createUpgradeTree([
         {
            modifiers: [
               { operation: 'add', name: 'descrAttrs/engine/maxSpeedForward', value: 2, filter: 'default' },
               { operation: 'add', name: 'descrAttrs/engine/maxSpeedBack', value: 3, filter: 'common' },
               { operation: 'add', name: 'descrAttrs/engine/power', value: 100, filter: 'siege' },
               { operation: 'add', name: 'descrAttrs/hull/maxHealth', value: 50, filter: 'wheeledDash' },
            ],
         },
      ])
      expect(Object.keys(collectUpgradeModifiers(tree, [1]) ?? {})).toEqual([
         'descrAttrs/engine/maxSpeedForward',
         'descrAttrs/engine/maxSpeedBack',
      ])
   })

   it('should add up the same upgrade, the percentages too', () => {
      const suspension = { operation: 'mul', name: 'miscAttrs/chassisHealthFactor', value: 1.1 } as const
      const applied = collectUpgradeModifiers(
         createUpgradeTree([{ modifiers: [suspension] }, { modifiers: [suspension] }]),
         [1, 2],
      )
      // 10% + 10% = 20% and not 1.1 * 1.1 = 21%
      expect(applied?.['miscAttrs/chassisHealthFactor']).toHaveLength(1)
      expect(applied?.['miscAttrs/chassisHealthFactor'][0].value).toBeCloseTo(1.2)

      // The Executor has Aiming Time twice
      const aimingTimeSteps = MockExecutorTree.steps.filter(({ action }) => action.displayName === 'Aiming Time')
      const aimingTime = collectUpgradeModifiers(MockExecutorTree, aimingTimeSteps.map(({ id }) => id))
      expect(aimingTime?.['descrAttrs/gun/aimingTime']).toEqual([
         { name: 'descrAttrs/gun/aimingTime', operation: 'add', value: -0.2 },
      ])
   })

   it('should read the engine values and not the numbers of the tooltip', () => {
      const tree = createUpgradeTree([
         {
            modifiers: [{ operation: 'add', name: 'descrAttrs/gunPitchLimits/maxPitchDegrees', value: 1 }],
            kpi: [{ operation: 'add', name: 'gunDepression', value: -1 }],
         },
      ])
      expect(collectUpgradeModifiers(tree, [1])).toEqual({
         'descrAttrs/gunPitchLimits/maxPitchDegrees': [
            { name: 'descrAttrs/gunPitchLimits/maxPitchDegrees', operation: 'add', value: 1 },
         ],
      })
   })

   it('should not change the tree', () => {
      const treeBefore = JSON.stringify(MockExecutorTree)
      const everyStep = MockExecutorTree.steps.map(({ id }) => id)
      collectUpgradeModifiers(MockExecutorTree, everyStep)
      collectUpgradeModifiers(MockExecutorTree, everyStep)
      expect(JSON.stringify(MockExecutorTree)).toBe(treeBefore)
   })
})
