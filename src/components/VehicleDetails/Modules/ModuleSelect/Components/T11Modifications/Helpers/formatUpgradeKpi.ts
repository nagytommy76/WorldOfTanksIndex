import { ReturnHighlightedValueString } from '@/VehicleDetails/Modules/ModuleSelect/Components/Devices/DeviceGroup/Includes/TooltipTitle/ReturnDisplayString'
import ReturnPercentValue from '@/helpers/returnPercentValue'
import type { IModifierOp } from '@Models/FieldModifications/FieldModificationTypes'

const GUN_DEPRESSION = 'gunDepression'

/**
 * @description How the stats of the upgrades are shown
 * - unit: unit of an 'add' KPI, which is a flat term. A 'mul' KPI is always a percentage
 * - text: only where the equipment tooltips have no text for the stat, or theirs means something else
 * - img: the icon that the details table shows for the same stat, or the closest one in public/icons
 */
export const UPGRADE_KPIS: Record<string, { unit?: string; text?: string; img?: string }> = {
   // --- Firepower ---
   additionalShellAmmoCapacity: {
      unit: 'shells',
      text: ' to ammo capacity',
      img: '/icons/miscellaneous/continuousShotsPerMinute.png',
   },
   allShellDamage: { unit: 'HP', text: ' to damage of all shells', img: '/icons/firepower/avgDamage.png' },
   basicShellDamage: { unit: 'HP', text: ' to standard shell damage', img: '/icons/firepower/avgDamage.png' },
   nonHEShellDamage: {
      unit: 'HP',
      text: ' to damage of non-HE shells',
      img: '/icons/firepower/avgDamage.png',
   },
   specialShellDamage: {
      unit: 'HP',
      text: ' to special shell damage',
      img: '/icons/firepower/avgDamage.png',
   },
   standardShellDamage: {
      unit: 'HP',
      text: ' to standard shell damage',
      img: '/icons/firepower/avgDamage.png',
   },
   shellModuleDamage: { text: ' to module damage of shells', img: '/icons/firepower/shellModuleDamage.png' },
   HEShellPenetration: {
      unit: 'mm',
      text: ' to HE shell penetration',
      img: '/icons/firepower/avgPiercingPower.png',
   },
   specialShellPenetration: {
      unit: 'mm',
      text: ' to special shell penetration',
      img: '/icons/firepower/avgPiercingPower.png',
   },
   standardShellPenetration: {
      unit: 'mm',
      text: ' to standard shell penetration',
      img: '/icons/firepower/avgPiercingPower.png',
   },
   allShellsVelocity: {
      unit: 'm/s',
      text: ' to velocity of all shells',
      img: '/icons/firepower/shellVelocity.png',
   },
   HEshellVelocity: { unit: 'm/s', text: ' to HE shell velocity', img: '/icons/firepower/shellVelocity.png' },
   specialShellVelocity: {
      unit: 'm/s',
      text: ' to special shell velocity',
      img: '/icons/firepower/shellVelocity.png',
   },
   standardShellVelocity: {
      unit: 'm/s',
      text: ' to standard shell velocity',
      img: '/icons/firepower/shellVelocity.png',
   },
   vehicleGunReloadTime: { unit: 's', img: '/icons/firepower/reloadTimeSecs.png' },
   reloadTimeInClip: {
      unit: 's',
      text: ' to inner clip reload time',
      img: '/icons/firepower/burstFireRate.png',
   },
   reloadTimeSingle: {
      unit: 's',
      text: ' to reload time after a single shot',
      img: '/icons/firepower/reloadTimeSecs.png',
   },
   reloadTimeSalvo: {
      unit: 's',
      text: ' to reload time after a salvo',
      img: '/icons/firepower/reloadTimeSecs.png',
   },
   vehicleGunAimSpeed: { unit: 's', text: ' to aiming time', img: '/icons/firepower/aimingTime.png' },
   vehicleGunShotFullDispersion: {
      unit: 'm',
      text: ' to dispersion at 100 m',
      img: '/icons/firepower/shotDispersionAngle.png',
   },
   vehicleGunShotDispersionChassisMovement: {
      img: '/icons/firepower/vehicleGunShotDispersionChassisMovement.png',
   },
   vehicleGunShotDispersionChassisRotation: {
      img: '/icons/firepower/vehicleGunShotDispersionChassisRotation.png',
   },
   vehicleGunShotDispersionTurretRotation: {
      img: '/icons/firepower/vehicleGunShotDispersionTurretRotation.png',
   },
   vehicleGunShotDispersionAfterShot: { img: '/icons/firepower/vehicleGunShotDispersionAfterShot.png' },
   vehicleGunShotDispersionWhileGunDamaged: {
      img: '/icons/firepower/vehicleGunShotDispersionWhileGunDamaged.png',
   },
   [GUN_DEPRESSION]: { unit: 'deg', text: ' to gun depression', img: '/icons/firepower/pitchLimits.png' },
   gunElevation: { unit: 'deg', text: ' to gun elevation', img: '/icons/firepower/pitchLimits.png' },
   gunTraverse: {
      unit: 'deg',
      text: ' to horizontal gun traverse angles',
      img: '/icons/mobility/gunYawLimits.png',
   },
   turretTraverse: {
      unit: 'deg',
      text: ' to horizontal turret traverse angles',
      img: '/icons/mobility/gunYawLimits.png',
   },
   vehicleTurretOrCuttingRotationSpeed: { unit: 'deg/s', img: '/icons/mobility/turretRotationSpeed.png' },
   hullElevationSpeed: {
      text: ' to hull elevation speed',
      img: '/icons/mobility/pillboxVerticalRotationSpeed.png',
   },

   // --- Mobility ---
   vehicleEnginePower: { unit: 'hp', img: '/icons/mobility/enginePower.png' },
   vehicleForwardMaxSpeed: { unit: 'km/h', img: '/icons/mobility/speedLimits.png' },
   vehicleBackwardMaxSpeed: { unit: 'km/h', img: '/icons/mobility/speedLimits.png' },
   vehicleAllGroundRotationSpeed: { unit: 'deg/s', img: '/icons/mobility/chassisRotationSpeed.png' },
   vehPenaltyForDamagedEngine: { img: '/icons/survivability/vehPenaltyForDamagedEngine.png' },

   // --- Survivability ---
   vehicleStrength: { unit: 'HP', img: '/icons/survivability/maxHealth.png' },
   vehicleAmmoBayStrength: {
      text: ' to ammo rack durability',
      img: '/icons/survivability/vehicleAmmoBayStrength.png',
   },
   vehPenaltyForDamagedAmmorack: { img: '/icons/survivability/vehPenaltyForDamagedAmmorack.png' },
   engineHP: {
      text: ' to engine durability',
      img: '/icons/survivability/vehicleAmmoBayEngineFuelStrength.png',
   },
   fuelTankHP: { text: ' to fuel tank durability', img: '/icons/survivability/fuelTankHP.png' },
   vehicleFireChance: { img: '/icons/miscellaneous/vehicleFireChance.png' },
   vehicleChassisStrength: { img: '/icons/survivability/vehicleChassisStrength.png' },
   vehicleChassisRepairSpeed: { img: '/icons/survivability/vehicleChassisRepairSpeed.png' },
   vehicleHEShellDamageResistance: { img: '/icons/firepower/vehicleHEShellDamageResistance.png' },
   vehicleRamDamageResistance: { img: '/icons/survivability/vehicleRamDamageResistance.png' },
   crewStunDuration: { img: '/icons/firepower/stunMinDuration.png' },
   crewHitChance: { img: '/icons/survivability/crewHitChance.png' },

   // --- Spotting ---
   vehicleCircularVisionRadius: { unit: 'm', img: '/icons/spot/circularVisionRadius.png' },
   demaskFoliageFactor: { img: '/icons/spot/demaskFoliageFactor.png' },
   demaskMovingFactor: { img: '/icons/spot/demaskMovingFactor.png' },

   // --- Concealment ---
   vehicleInvisibilityAfterShot: { img: '/icons/concealment/invisibilityStillFactor.png' },
}

/**
 * @description Turns the KPI of an upgrade into a display row. formatKpi of the field modifications can't be used:
 * its units come from the equipment tooltips (+50 hp would be "+50%"), and it colors a shorter aiming time red.
 * Every upgrade improves the vehicle, so there is no good or bad change here.
 * @returns amount: the signed change with its unit, text: the name of the stat, img: its icon, if it has one
 * @example
 * formatUpgradeKpi({ operation: 'add', name: 'vehicleEnginePower', value: 50 })
 * // { amount: '+50 hp', text: ' to engine power', img: '/icons/mobility/enginePower.png' }
 * formatUpgradeKpi({ operation: 'mul', name: 'crewHitChance', value: 1.2 })
 * // { amount: '+20%', text: ' to crew protection from injuries', img: '/icons/survivability/crewHitChance.png' }
 */
export function formatUpgradeKpi({ operation, name, value }: IModifierOp): {
   amount: string
   text: string
   img?: string
} {
   const { unit, text, img } = UPGRADE_KPIS[name] ?? {}
   const change = operation === 'mul' ? ReturnPercentValue(value) : value
   // The game stores one more degree of depression as -1 in most trees and as 1 in the others
   const shownChange = name === GUN_DEPRESSION ? Math.abs(change) : change
   const shownUnit = operation === 'mul' ? '%' : unit ? ` ${unit}` : ''

   return {
      amount: `${shownChange > 0 ? '+' : ''}${shownChange}${shownUnit}`,
      text: text ?? ReturnHighlightedValueString(value)[name]?.text ?? ` ${name}`,
      img,
   }
}
