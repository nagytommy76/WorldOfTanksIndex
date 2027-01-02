import MODIFIER_CONFIG from '@/utils/modifierConfig'
import applyStatPipeline from '@/utils/applyStatPipeline'
import { createDeviceTransformer } from '@/utils/ApplyModifiers'
import createUpgradeTransformer from '@/utils/T11Modifications/ApplyUpgrades'
import { collectUpgradeModifiers } from '@/utils/T11Modifications/collectUpgradeModifiers'
import { upgradeShell } from '@/utils/T11Modifications/upgradeShell'

import type { DeviceModifiers } from '@/DevicesContext/Types'
import type { IModifierOp } from '@Models/FieldModifications/FieldModificationTypes'

import MockTaschenratte from '@/__tests__/mocks/Taschenratte'
import { MockExecutorTree } from '@/__tests__/mocks/ExecutorUpgradeTree'
import { createUpgradeTree } from '@/__tests__/mocks/createUpgradeTree'

/**
 * @description The applied upgrades of a vehicle that researched one upgrade with these modifiers
 */
function applyModifiers(...modifiers: IModifierOp[]) {
   return collectUpgradeModifiers(createUpgradeTree([{ modifiers }]), [1])
}

describe('createUpgradeTransformer', () => {
   it('should return the same values when nothing is researched', () => {
      const stats = { maxHealth: 1950 }
      expect(createUpgradeTransformer<typeof stats>(null)(stats)).toBe(stats)
   })

   it('should change the base value before the equipment', () => {
      const appliedUpgrades = applyModifiers({ operation: 'add', name: 'descrAttrs/hull/maxHealth', value: 50 })
      const improvedHardening = {
         extraHealthReserve: [{ name: 'vehicleStrength', value: 1.08 }],
      } as Partial<DeviceModifiers> as DeviceModifiers

      const { maxHealth } = applyStatPipeline({ maxHealth: 1950 }, [
         createUpgradeTransformer(appliedUpgrades),
         createDeviceTransformer(improvedHardening),
      ])
      // (1950 + 50) * 1.08, the other order would be 1950 * 1.08 + 50 = 2156
      expect(maxHealth).toBeCloseTo(2160)
   })

   it('should divide the repair time by the repair speed', () => {
      const appliedUpgrades = applyModifiers({
         operation: 'mul',
         name: 'miscAttrs/chassisRepairSpeedFactor',
         value: 1.2,
      })
      const { chassisRepairSpeed } = createUpgradeTransformer(appliedUpgrades)({ chassisRepairSpeed: 12 })
      expect(chassisRepairSpeed).toBeCloseTo(10)
   })

   it('should count the gun depression once, although the game repeats it for every section', () => {
      const sections = [0, 1, 2, 3].map(
         (section): IModifierOp => ({
            operation: 'add',
            name: `descrAttrs/gunPitchLimits/maxPitchDegrees/${section}`,
            value: 1,
         }),
      )
      const transform = createUpgradeTransformer(applyModifiers(...sections))
      expect(transform({ gunDepression: 8 })).toEqual({ gunDepression: 9 })
   })

   it('should know the stat of every ordinary upgrade that has a row', () => {
      const unknownUpgrades = MockExecutorTree.steps
         .filter(({ id }) => {
            const names = Object.keys(collectUpgradeModifiers(MockExecutorTree, [id]) ?? {})
            return names.some((name) => !MODIFIER_CONFIG[name])
         })
         .map(({ action }) => action.displayName)

      // The details table has no row for the penalties of a damaged module
      expect(unknownUpgrades).toEqual(['Ammo Rack Penalty', 'Engine Penalty'])
   })
})

describe('upgradeShell', () => {
   const [standardShell, specialShell, heShell] = MockTaschenratte.stats.turrets[0].guns[0].shells

   it('should return the same shell when nothing is researched', () => {
      expect(upgradeShell(standardShell, 0, null)).toBe(standardShell)
   })

   it('should only change the shell at the position of the upgrade', () => {
      const appliedUpgrades = applyModifiers(
         { operation: 'add', name: 'descrAttrs/shot0/piercingPower', value: 5 },
         { operation: 'add', name: 'descrAttrs/shot1/speed', value: 50 },
      )
      const upgradedStandardShell = upgradeShell(standardShell, 0, appliedUpgrades)
      expect(upgradedStandardShell.piercingPower).toEqual([273, 263])
      expect(upgradedStandardShell.speed).toBe(standardShell.speed)

      const upgradedSpecialShell = upgradeShell(specialShell, 1, appliedUpgrades)
      expect(upgradedSpecialShell.piercingPower).toEqual(specialShell.piercingPower)
      expect(upgradedSpecialShell.speed).toBe(specialShell.speed + 50)
   })

   it('should change both values of a damage that drops with the distance', () => {
      const appliedUpgrades = applyModifiers({ operation: 'add', name: 'descrAttrs/shell0/armorDamage', value: 10 })
      const shell = { ...standardShell, damage: { armor: [320, 280], devices: 180 } }
      expect(upgradeShell(shell, 0, appliedUpgrades).damage).toEqual({ armor: [330, 290], devices: 180 })
   })

   it('should raise the damage of the HE explosion in proportion to the shell', () => {
      const appliedUpgrades = applyModifiers(
         { operation: 'add', name: 'descrAttrs/shell2/armorDamage', value: 66 },
         { operation: 'mul', name: 'descrAttrs/shell2/deviceDamage', value: 1.2 },
      )
      const { damage, armorSpalls } = upgradeShell(heShell, 2, appliedUpgrades)
      expect(damage).toEqual({ armor: 726, devices: 216 })
      // 330 and 90 before: +10% like 660 → 726, and +20%
      expect(armorSpalls?.damage.armor).toBeCloseTo(363)
      expect(armorSpalls?.damage.devices).toBeCloseTo(108)
      expect(armorSpalls?.impactRadius).toBe(2.86)
   })

   it('should not change the stock shell', () => {
      const heShellBefore = JSON.stringify(heShell)
      const everyShellUpgrade = Object.keys(MODIFIER_CONFIG)
         .filter((name) => /^descrAttrs\/(shell|shot)2/.test(name))
         .map((name): IModifierOp => ({ operation: 'add', name, value: 10 }))
      expect(everyShellUpgrade).toHaveLength(4)

      upgradeShell(heShell, 2, applyModifiers(...everyShellUpgrade))
      expect(JSON.stringify(heShell)).toBe(heShellBefore)
   })
})
