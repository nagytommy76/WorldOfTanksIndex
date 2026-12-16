import { useContext, useEffect } from 'react'
import type { Dispatch, SetStateAction } from 'react'
import { CrewContext } from '@/CrewContext/CrewContext'
import { DeviceContext } from '@/DevicesContext/DeviceContext'

/**
 * @description Blocks the crew directive while a device directive or another crew directive is applied
 * (one directive slot per vehicle).
 * @param {string} boosterIcon The crew directive's icon, e.g: naturalCover | driver_virtuoso
 * @param {Dispatch<SetStateAction<boolean>>} setIsBolcked State set function of the blocked state
 * @returns {void}
 */
export default function useSetBlocked(boosterIcon: string, setIsBolcked: Dispatch<SetStateAction<boolean>>) {
   const { hasAppliedCrewBooster } = useContext(CrewContext)
   const {
      deviceReducer: { appliedBattleBoosterModifiers },
   } = useContext(DeviceContext)

   useEffect(() => {
      const isDeviceDirectiveApplied = Object.keys(appliedBattleBoosterModifiers ?? {}).length > 0
      const isOtherCrewDirectiveApplied =
         hasAppliedCrewBooster !== undefined && hasAppliedCrewBooster !== boosterIcon

      setIsBolcked(isDeviceDirectiveApplied || isOtherCrewDirectiveApplied)
   }, [hasAppliedCrewBooster, appliedBattleBoosterModifiers, boosterIcon, setIsBolcked])
}
