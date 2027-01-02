import ReturnPercentValue from '@/helpers/returnPercentValue'
import type { IModifierOp } from '@Models/FieldModifications/FieldModificationTypes'

/** @param isValue true for a filled in number with its unit, which the tooltip highlights */
export interface DescriptionPart {
   text: string
   isValue: boolean
}

/** A placeholder with the unit after it. Of an unknown unit only the number is highlighted */
const PLACEHOLDER_WITH_UNIT = /(\{value\d*\}(?:%| km\/h| s\b)?)/

/**
 * @description Fills in the numbers of an in-game description: {value} and {value0} are the first KPI,
 * {value1} is the second, ... The text already says "Reduces" or "Increases", so the numbers have no sign.
 * @returns The description in parts, so that the numbers can have their own style
 * @example
 * fillDescription('Reduces reload time of auxiliary guns by {value}%.', [
 *    { operation: 'mul', name: 'value', value: 0.9 },
 * ])
 * // [
 * //    { text: 'Reduces reload time of auxiliary guns by ', isValue: false },
 * //    { text: '10%', isValue: true },
 * //    { text: '.', isValue: false },
 * // ]
 */
export function fillDescription(description: string, kpis: IModifierOp[]): DescriptionPart[] {
   return description
      .split(PLACEHOLDER_WITH_UNIT)
      .filter((text) => text !== '')
      .map((text) => {
         const placeholder = text.match(/^\{value(\d*)\}/)
         const kpi = placeholder && kpis[Number(placeholder[1])]
         if (!kpi) return { text, isValue: false }

         const amount = Math.abs(kpi.operation === 'mul' ? ReturnPercentValue(kpi.value) : kpi.value)
         return { text: text.replace(placeholder[0], String(amount)), isValue: true }
      })
}
