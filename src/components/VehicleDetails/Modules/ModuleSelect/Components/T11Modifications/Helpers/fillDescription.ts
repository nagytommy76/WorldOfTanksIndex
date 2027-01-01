import ReturnPercentValue from '@/helpers/returnPercentValue'
import type { IModifierOp } from '@Models/FieldModifications/FieldModificationTypes'

/**
 * @description Fills in the numbers of an in-game description: {value} and {value0} are the first KPI,
 * {value1} is the second, ... The text already says "Reduces" or "Increases", so the numbers have no sign.
 * @example
 * fillDescription('Reduces reload time of auxiliary guns by {value}%.', [
 *    { operation: 'mul', name: 'value', value: 0.9 },
 * ])
 * // 'Reduces reload time of auxiliary guns by 10%.'
 */
export function fillDescription(description: string, kpis: IModifierOp[]): string {
   return description.replace(/\{value(\d*)\}/g, (placeholder, index: string) => {
      const kpi = kpis[Number(index)]
      if (!kpi) return placeholder
      return String(Math.abs(kpi.operation === 'mul' ? ReturnPercentValue(kpi.value) : kpi.value))
   })
}
