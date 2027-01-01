import type { T11Step } from '@/types/Modifications/T11Modification.types'
import { BOARD, NODE_RADIUS } from './constants'

/**
 * @description Position of the node's center and its width, in percentages of the board,
 * so the nodes scale together with the SVG lines
 */
export function getNodeStyle({ position, type }: T11Step): { left: string; top: string; width: string } {
   return {
      left: `${((position.x - BOARD.x) / BOARD.width) * 100}%`,
      top: `${((position.y - BOARD.y) / BOARD.height) * 100}%`,
      width: `${((NODE_RADIUS[type] * 2) / BOARD.width) * 100}%`,
   }
}
