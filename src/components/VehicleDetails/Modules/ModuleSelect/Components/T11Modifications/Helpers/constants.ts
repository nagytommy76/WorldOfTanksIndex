import {
   T11_CATEGORIES,
   type T11Category,
   type T11StepType,
} from '@/types/Modifications/T11Modification.types'

/**
 * @description The part of the tree's coordinate system that the board shows, in tree units.
 * It fits every current tree (x 9 - 118, y 4 - 68) together with the price labels.
 */
export const BOARD = { x: 4, y: 0, width: 126, height: 73 }

/**
 * @description Distance from the center of a node to its edge in tree units: the radius of a circle,
 * or half the diagonal of a diamond
 */
export const NODE_RADIUS: Record<T11StepType, number> = {
   common: 2.7,
   special: 2.7,
   major: 4.6,
   final: 6,
}

/**
 * @description Space between a node and the end of its lines, in tree units
 */
export const LINE_GAP = 0.4

/**
 * @description Radius of the rounded corner of a bent line, in tree units
 */
export const CORNER_RADIUS = 0.6

/**
 * @description Order of the categories in the upgrade list: the mechanics are unique to the vehicle, so they come first
 */
export const CATEGORY_ORDER: T11Category[] = [
   'mechanics',
   ...T11_CATEGORIES.filter((category) => category !== 'mechanics'),
]
