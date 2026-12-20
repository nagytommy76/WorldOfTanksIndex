import React from 'react'
import type { VictoriousMechanics } from '../../Types'
import TableRowComponent from '../../../Includes/TableRow'

export default function Victorious({ mechanics }: { mechanics: VictoriousMechanics }) {
   return (
      <>
         <TableRowComponent
            iconSrc='/icons/mechanics/victorious/combatThrottleCooldown.png'
            titleText='Cooldown'
            valueText={mechanics.mechanics.combatThrottleCooldown}
            unit='seconds'
         />
         <TableRowComponent
            iconSrc='/icons/mechanics/victorious/combatThrottleDuration.png'
            titleText='Duration'
            valueText={mechanics.mechanics.combatThrottleDuration}
            unit='seconds'
         />
         <TableRowComponent
            iconSrc='/icons/mobility/enginePower.png'
            titleText='Engine Power (h.p.)'
            valueText={mechanics.mechanics.enginePower}
            unit='hp'
         />
         <TableRowComponent
            iconSrc='/icons/mobility/chassisRotationSpeed.png'
            titleText='Traverse Speed'
            valueText={mechanics.mechanics.chassisRotationSpeed}
            unit='deg/s'
         />
         <TableRowComponent
            iconSrc='/icons/mobility/speedLimits.png'
            titleText='Top Speed/Reverse Speed'
            valueText={mechanics.mechanics.speedLimits}
            unit='km/h'
         />
         <TableRowComponent
            iconSrc='/icons/firepower/vehicleGunShotDispersionChassisMovement.png'
            titleText='To Dispersion During Movement'
            valueText={mechanics.mechanics.vehicleGunShotDispersionChassisMovement}
            unit=''
         />
         <TableRowComponent
            iconSrc='/icons/firepower/vehicleGunShotDispersionTurretRotation.png'
            titleText='To Dispersion During Hull Traverse'
            valueText={mechanics.mechanics.vehicleGunShotDispersionChassisRotation}
            unit=''
         />
      </>
   )
}
