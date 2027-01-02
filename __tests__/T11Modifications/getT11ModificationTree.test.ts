/**
 * @jest-environment node
 */
import { getT11ModificationTree } from '@/lib/queries/t11Modifications'
import { T11ModificationTreeModel } from '@Models/T11Modifications/T11ModificationTree.model'
import * as mockDB from '@/__tests__/lib/db'
import { MockExecutorTree } from '@/__tests__/mocks/ExecutorUpgradeTree'

beforeAll(async () => {
   await mockDB.startMongoMemoryServer()
   await T11ModificationTreeModel.create(MockExecutorTree)
})
afterAll(async () => {
   await mockDB.stopMongoMemoryServer()
})

describe('getT11ModificationTree', () => {
   it('should return the tree of the vehicle without the fields of MongoDB', async () => {
      // toStrictEqual: the features must not get empty modifiers and kpi arrays either
      expect(await getT11ModificationTree('GB158_Executor')).toStrictEqual(MockExecutorTree)
   })

   it('should return null for a vehicle without a tree', async () => {
      expect(await getT11ModificationTree('G42_Maus')).toBeNull()
   })
})
