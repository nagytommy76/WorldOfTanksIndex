import { existsSync } from 'node:fs'
import { join } from 'node:path'

import { fillDescription } from '@/VehicleDetails/Modules/ModuleSelect/Components/T11Modifications/Helpers/fillDescription'
import {
   formatUpgradeKpi,
   UPGRADE_KPIS,
} from '@/VehicleDetails/Modules/ModuleSelect/Components/T11Modifications/Helpers/formatUpgradeKpi'
import { MockExecutorTree } from '@/__tests__/mocks/ExecutorUpgradeTree'

describe('formatUpgradeKpi', () => {
   it('should show the flat changes with the unit of the stat', () => {
      expect(formatUpgradeKpi({ operation: 'add', name: 'vehicleEnginePower', value: 50 })).toMatchObject({
         amount: '+50 hp',
         text: ' to engine power',
      })
      expect(formatUpgradeKpi({ operation: 'add', name: 'vehicleGunAimSpeed', value: -0.1 })).toMatchObject({
         amount: '-0.1 s',
         text: ' to aiming time',
      })
   })

   it('should show the multipliers as percentages', () => {
      expect(
         formatUpgradeKpi({ operation: 'mul', name: 'vehicleGunShotDispersionChassisMovement', value: 0.9 }),
      ).toMatchObject({ amount: '-10%', text: ' to dispersion during movement' })
   })

   it('should show more gun depression as a gain, whatever sign the game stores', () => {
      const expected = { amount: '+1 deg', text: ' to gun depression' }

      expect(formatUpgradeKpi({ operation: 'add', name: 'gunDepression', value: -1 })).toMatchObject(expected)
      expect(formatUpgradeKpi({ operation: 'add', name: 'gunDepression', value: 1 })).toMatchObject(expected)
   })

   it('should give the icon of the stat, if it has one', () => {
      expect(formatUpgradeKpi({ operation: 'add', name: 'vehicleEnginePower', value: 50 }).img).toBe(
         '/icons/mobility/enginePower.png',
      )
      expect(formatUpgradeKpi({ operation: 'mul', name: 'crewHitChance', value: 1.2 }).img).toBe(
         '/icons/survivability/crewHitChance.png',
      )
      expect(formatUpgradeKpi({ operation: 'add', name: 'brandNewStat', value: 2 }).img).toBeUndefined()
   })

   it('should only use icons that exist in the public folder', () => {
      const missing = Object.values(UPGRADE_KPIS)
         .flatMap(({ img }) => img ?? [])
         .filter((img) => !existsSync(join(process.cwd(), 'public', img)))

      expect(missing).toEqual([])
   })

   it('should fall back to the name of an unknown stat', () => {
      expect(formatUpgradeKpi({ operation: 'add', name: 'brandNewStat', value: 2 })).toEqual({
         amount: '+2',
         text: ' brandNewStat',
      })
   })

   it('should have a text and an icon for every stat of the Executor', () => {
      const incomplete = MockExecutorTree.steps
         .filter(({ action }) => action.category !== 'mechanics') // their numbers are in the description
         .flatMap(({ action }) => (action.type === 'modification' ? action.kpi : []))
         .filter((kpi) => formatUpgradeKpi(kpi).text === ` ${kpi.name}` || !formatUpgradeKpi(kpi).img)

      expect(incomplete).toEqual([])
   })
})

describe('fillDescription', () => {
   it('should turn a multiplier into a percentage without a sign', () => {
      expect(
         fillDescription('Reduces reload time of auxiliary guns by {value}%.', [
            { operation: 'mul', name: 'value', value: 0.9 },
         ]),
      ).toEqual([
         { text: 'Reduces reload time of auxiliary guns by ', isValue: false },
         { text: '10%', isValue: true },
         { text: '.', isValue: false },
      ])
   })

   it('should show a flat change without a sign', () => {
      expect(
         fillDescription('Reduces the cooldown time by {value} s.', [
            { operation: 'add', name: 'value', value: -5 },
         ]),
      ).toEqual([
         { text: 'Reduces the cooldown time by ', isValue: false },
         { text: '5 s', isValue: true },
         { text: '.', isValue: false },
      ])
   })

   it('should fill the numbered placeholders in the order of the KPIs', () => {
      expect(
         fillDescription('Speed +{value0} km/h, power +{value1}%.', [
            { operation: 'add', name: 'value', value: 3 },
            { operation: 'mul', name: 'value', value: 1.15 },
         ]),
      ).toEqual([
         { text: 'Speed +', isValue: false },
         { text: '3 km/h', isValue: true },
         { text: ', power +', isValue: false },
         { text: '15%', isValue: true },
         { text: '.', isValue: false },
      ])
   })

   it('should keep a placeholder that has no KPI', () => {
      const parts = fillDescription('By {value1}%.', [{ operation: 'mul', name: 'value', value: 1.1 }])

      expect(parts.map(({ text }) => text).join('')).toBe('By {value1}%.')
      expect(parts.some(({ isValue }) => isValue)).toBe(false)
   })
})
