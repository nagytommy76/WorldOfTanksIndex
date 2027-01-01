import type {
   T11Connection,
   T11Position,
   T11Side,
   T11Step,
} from '@/types/Modifications/T11Modification.types'
import { CORNER_RADIUS, LINE_GAP, NODE_RADIUS } from './constants'

/**
 * @description The point next to the given side of a node where its line starts or ends
 */
function getLineEnd({ position: { x, y }, type }: T11Step, side: T11Side): T11Position {
   const distance = NODE_RADIUS[type] + LINE_GAP

   switch (side) {
      case 'left':
         return { x: x - distance, y }
      case 'right':
         return { x: x + distance, y }
      case 'top':
         return { x, y: y - distance }
      case 'bottom':
         return { x, y: y + distance }
   }
}

/**
 * @description The point of a bent line where its rounded corner begins, on the way from the corner to a line end
 */
function getCurveEnd(corner: T11Position, lineEnd: T11Position): T11Position {
   return {
      x: corner.x + Math.sign(lineEnd.x - corner.x) * CORNER_RADIUS,
      y: corner.y + Math.sign(lineEnd.y - corner.y) * CORNER_RADIUS,
   }
}

/**
 * @returns The point as SVG path coordinates without rounding errors, e.g. '15.1 36'
 */
function toPathPoint({ x, y }: T11Position) {
   return `${Number(x.toFixed(2))} ${Number(y.toFixed(2))}`
}

/**
 * @description SVG path of the line between two steps, in tree units. The line is straight, or it has one rounded
 * corner when it leaves a node sideways and reaches the other one from above or below (or the other way round).
 * @example
 * // from { x: 12, y: 36 } right to { x: 24, y: 36 } left, two circles
 * 'M15.1 36 L20.9 36'
 */
export function getConnectionPath(from: T11Step, to: T11Step, { fromSide, toSide }: T11Connection): string {
   const start = getLineEnd(from, fromSide)
   const end = getLineEnd(to, toSide)

   if (start.x === end.x || start.y === end.y) return `M${toPathPoint(start)} L${toPathPoint(end)}`

   const isLeavingSideways = fromSide === 'left' || fromSide === 'right'
   const corner = isLeavingSideways ? { x: end.x, y: start.y } : { x: start.x, y: end.y }

   return [
      `M${toPathPoint(start)}`,
      `L${toPathPoint(getCurveEnd(corner, start))}`,
      `Q${toPathPoint(corner)} ${toPathPoint(getCurveEnd(corner, end))}`,
      `L${toPathPoint(end)}`,
   ].join(' ')
}
