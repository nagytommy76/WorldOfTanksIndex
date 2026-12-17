import type { CardTanksType } from '@/types/VehicleDetails/Vehicle'
import { getVehicleList, type VehicleCategory } from '@/lib/queries/vehicles'

/**
 *
 * @param nation Vehicle's nation
 * @param category techtree | premium | collectors | other, default: 'techtree'
 * @returns
 */
export default async function returnVehicles(
   nation: string,
   category: VehicleCategory = 'techtree',
): Promise<CardTanksType[]> {
   return getVehicleList(category, nation)
}
