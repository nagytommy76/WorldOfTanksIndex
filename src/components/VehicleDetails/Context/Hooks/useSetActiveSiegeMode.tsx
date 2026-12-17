import { useEffect } from 'react'
import type { SiegeModeModifiers } from '@VehicleTypes/Vehicle'

export default function useSetActiveSiegeMode(siegeMode: SiegeModeModifiers | null) {
   useEffect(() => {
      if (siegeMode) {
         // console.log('TANK DETAILS: ', siegeMode)
      }
   }, [siegeMode])

   return null
}
