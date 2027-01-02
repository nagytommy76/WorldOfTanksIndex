import { getConnectionPath } from '@/VehicleDetails/Modules/ModuleSelect/Components/T11Modifications/Helpers/getConnectionPath'
import { getNodeStyle } from '@/VehicleDetails/Modules/ModuleSelect/Components/T11Modifications/Helpers/getNodeStyle'
import { MockExecutorTree } from '@/__tests__/mocks/ExecutorUpgradeTree'

const getStep = (stepId: number) => MockExecutorTree.steps.find(({ id }) => id === stepId)!

/**
 * @returns The path of the line between two steps of the Executor's tree
 */
function getPath(fromId: number, toId: number) {
   const connection = MockExecutorTree.connections.find(({ from, to }) => from === fromId && to === toId)!
   return getConnectionPath(getStep(fromId), getStep(toId), connection)
}

describe('getConnectionPath', () => {
   it('should draw a straight line between two circles', () => {
      // (12, 36) -> (24, 36), both ends are 3.1 units away from the centers: radius 2.7 + gap 0.4
      expect(getPath(1, 3)).toBe('M15.1 36 L20.9 36')
   })

   it('should stop earlier at a diamond, because it is larger', () => {
      // (24, 36) -> (38, 36), the diamond needs 5 units
      expect(getPath(3, 6)).toBe('M27.1 36 L33 36')
   })

   it('should bend once when the line leaves sideways and arrives from above', () => {
      // (66, 4) -> (80, 16) with the corner at (80, 4)
      expect(getPath(11, 16)).toBe('M69.1 4 L79.4 4 Q80 4 80 4.6 L80 12.9')
   })

   it('should bend once when the line leaves upwards or downwards and arrives sideways', () => {
      // (52, 16) -> (66, 4) with the corner at (52, 4)
      expect(getPath(7, 11)).toBe('M52 12.9 L52 4.6 Q52 4 52.6 4 L62.9 4')
      // (94, 36) -> (104, 45) with the corner at (94, 45)
      expect(getPath(22, 25)).toBe('M94 41 L94 44.4 Q94 45 94.6 45 L100.9 45')
   })
})

describe('getNodeStyle', () => {
   it('should place the nodes in percentages of the 126 x 73 board that starts at x = 4', () => {
      const { left, top, width } = getNodeStyle(getStep(1))

      expect(left).toMatch(/%$/)
      expect(parseFloat(left)).toBeCloseTo((8 / 126) * 100)
      expect(parseFloat(top)).toBeCloseTo((36 / 73) * 100)
      expect(parseFloat(width)).toBeCloseTo((5.4 / 126) * 100)
   })
})
