import dbConnect from '@/lib/ConnectDB'
import { VehicleModel } from '@Models/TankModel'
import type { CardTanksType, ITankData } from '@/types/VehicleDetails/Vehicle'

export type VehicleCategory = 'techtree' | 'premium' | 'collectors' | 'other'

/** Fields needed to render a vehicle card / table row */
const CARD_FIELDS = [
   'tankDetails.name',
   'tankDetails.short_name',
   'tankDetails.images',
   'price',
   'type',
   'tier',
   'tags',
   'id',
   '_id',
   'name',
   'notInShop',
   'xmlId',
   'nation',
]

/**
 * Converts Mongo documents (ObjectId, Date, ...) to plain JSON, the same shape the API
 * returns. Needed before passing data from a server component to a client component.
 */
export function toPlain<T>(data: unknown): T {
   return JSON.parse(JSON.stringify(data)) as T
}

async function findTechTree(nation: string) {
   const tier1Tank = await VehicleModel.findOne({ nation, tier: 1 }).select(CARD_FIELDS).lean()

   const techTreeVehicles = await VehicleModel.find({
      nation,
      notInShop: false,
      tankDetails: { $ne: null },
      $and: [
         { 'tankDetails.prices_xp': { $ne: null } },
         { 'tankDetails.is_gift': { $eq: false } },
         { 'tankDetails.is_premium': { $eq: false } },
      ],
   })
      .select(CARD_FIELDS)
      .sort({ tier: -1, type: 1 })
      .lean()

   if (tier1Tank) techTreeVehicles.push(tier1Tank)
   return techTreeVehicles
}

function findPremium(nation: string) {
   return VehicleModel.find({
      nation,
      tankDetails: { $ne: null },
      $or: [{ 'tankDetails.is_gift': { $eq: true } }, { 'tankDetails.is_premium': { $eq: true } }],
   })
      .select(CARD_FIELDS)
      .sort({ tier: -1, name: 1 })
      .lean()
}

function findCollectors(nation: string) {
   return VehicleModel.find({
      nation,
      notInShop: false,
      tankDetails: { $ne: null },
      tier: { $ne: 1 },
      $and: [
         { 'tankDetails.prices_xp': { $eq: null } },
         { 'tankDetails.is_gift': { $eq: false } },
         { 'tankDetails.is_premium': { $eq: false } },
      ],
   })
      .select(CARD_FIELDS)
      .sort({ tier: -1, name: 1 })
      .lean()
}

function findOther(nation: string) {
   return VehicleModel.find({
      nation,
      tankDetails: { $eq: null },
   })
      .select(CARD_FIELDS)
      .sort({ tier: -1, name: 1 })
      .lean()
}

const finders = {
   techtree: findTechTree,
   premium: findPremium,
   collectors: findCollectors,
   other: findOther,
} satisfies Record<VehicleCategory, (nation: string) => Promise<unknown[]>>

/**
 * @param category techtree | premium | collectors | other
 * @param nation Vehicle's nation, e.g. germany
 */
export async function getVehicleList(category: VehicleCategory, nation: string): Promise<CardTanksType[]> {
   await dbConnect()
   const vehicles = await finders[category](nation)
   return toPlain<CardTanksType[]>(vehicles)
}

/**
 * When tank_id is the string 'null' the vehicle is looked up by xmlId only
 * (supertest / special vehicles that have no Wargaming API id).
 */
export async function getVehicleDetails(tank_id: string, tank_name: string): Promise<ITankData | null> {
   await dbConnect()
   const filter = tank_id === 'null' ? { xmlId: tank_name } : { id: Number(tank_id), xmlId: tank_name }
   const vehicle = await VehicleModel.findOne(filter)
   return vehicle ? toPlain<ITankData>(vehicle) : null
}
