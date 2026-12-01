import type { ITankData } from '@Types/VehicleDetails/Vehicle'

export type RequestData = Pick<
   ITankData,
   'id' | '_id' | 'xmlId' | 'type' | 'tier' | 'nation' | 'name' | 'tankDetails'
>
