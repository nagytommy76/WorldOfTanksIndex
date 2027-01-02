import dbConnect from '@/lib/ConnectDB'
import { toPlain } from '@/lib/queries/vehicles'
import { T11ModificationTreeModel } from '@Models/T11Modifications/T11ModificationTree.model'
import type { T11ModificationTree } from '@/types/Modifications/T11Modification.types'

/**
 * @description The upgrade tree of a tier XI vehicle as plain JSON, so it can be passed to client components
 * @param vehicleXmlId The vehicle's xmlId, e.g. 'GB158_Executor'
 * @returns null when the vehicle has no upgrade tree
 */
export async function getT11ModificationTree(vehicleXmlId: string): Promise<T11ModificationTree | null> {
   await dbConnect()
   const tree = await T11ModificationTreeModel.findOne({ vehicleXmlId }).select({ _id: 0, __v: 0 }).lean()
   return tree ? toPlain<T11ModificationTree>(tree) : null
}
