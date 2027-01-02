import type {
   T11ModificationAction,
   T11ModificationTree,
   T11Step,
} from '@/types/Modifications/T11Modification.types'

type UpgradeForTest = Partial<T11ModificationAction> & Pick<T11ModificationAction, 'modifiers'>

/**
 * @description A small upgrade tree for modifiers that the Executor doesn't have. Step 1 is the root,
 * every step is connected to the next one
 * @param upgrades Only the fields that the test is about, the rest gets a default
 */
export function createUpgradeTree(upgrades: UpgradeForTest[]): T11ModificationTree {
   const steps = upgrades.map((upgrade, index): T11Step => {
      const id = index + 1
      return {
         id,
         type: 'common',
         level: id,
         xp: 10000,
         position: { x: id * 10, y: 36 },
         unlocks: id < upgrades.length ? [id + 1] : [],
         unlockStrategy: 'any',
         action: {
            type: 'modification',
            key: `test_node${id}`,
            xmlId: id,
            imgName: 'reloadTime',
            locName: `test${id}`,
            displayName: `Test upgrade ${id}`,
            description: null,
            category: 'firepower',
            kpi: [],
            ...upgrade,
         },
      }
   })

   return { vehicleXmlId: 'GB158_Executor', xmlId: 1, rootStep: 1, steps, connections: [] }
}
