import type { Metadata } from 'next'
import type { ITankData, ITankDetails } from '@/types/VehicleDetails/Vehicle'
import type { VehicleCategory } from '@/lib/queries/vehicles'

import tiers from '@/lib/tierList'
import retrunVehicleType from '@/helpers/returnVehicleType'

export const SITE_URL = 'https://tankindex.eu'
export const SITE_NAME = 'World of Tanks Index'

export type OgImage = { url: string; width: number; height: number; alt: string }

/** Used when a page has no image of its own (also the root layout's og:image) */
export const DEFAULT_OG_IMAGE: OgImage = { url: '/wot_codex.jpg', width: 1806, height: 709, alt: SITE_NAME }

/** Keys match `flagSources` in src/components/Base/FlagLinks/FlagLinks.tsx */
export const nationAdjectives: Record<string, string> = {
   germany: 'German',
   ussr: 'Soviet',
   usa: 'American',
   france: 'French',
   uk: 'British',
   china: 'Chinese',
   japan: 'Japanese',
   czech: 'Czechoslovak',
   poland: 'Polish',
   sweden: 'Swedish',
   italy: 'Italian',
}

export function isNation(nation: string): boolean {
   return Object.hasOwn(nationAdjectives, nation)
}

export const categoryNames: Record<VehicleCategory, string> = {
   techtree: 'Tech Tree',
   premium: 'Premium Tanks',
   collectors: "Collector's Vehicles",
   other: 'Supertest & Special Vehicles',
}

export type VehicleTab = 'modules' | 'gunmarks' | 'mastery'

/** The fields of a vehicle document the SEO helpers need (getHeaderData selects them) */
export type SeoVehicle = Pick<ITankData, 'id' | 'xmlId' | 'name' | 'tier' | 'nation' | 'type'> & {
   tankDetails?: Partial<Pick<ITankDetails, 'short_name' | 'is_premium' | 'is_gift' | 'prices_xp'>> | null
}

/** Same name the vehicle header shows: "Leopard 1", not the xmlId "G89_Leopard1" */
export function vehicleDisplayName(vehicle: SeoVehicle): string {
   return vehicle.tankDetails?.short_name || vehicle.name
}

/** e.g. "Tier X German Medium Tank" */
export function vehicleSummary(vehicle: SeoVehicle): string {
   return [`Tier ${tiers[vehicle.tier - 1]}`, nationAdjectives[vehicle.nation], retrunVehicleType(vehicle.type)]
      .filter(Boolean)
      .join(' ')
}

/** Vehicles without a Wargaming API id have no Marks of Excellence or Mastery data on Poliroid */
export function hasWargamingId(vehicle: Pick<ITankData, 'id'>): vehicle is Pick<ITankData, 'id'> & { id: number } {
   return typeof vehicle.id === 'number'
}

/** The one canonical URL of a vehicle tab. `null` is used for vehicles without an id, like the app's links. */
export function vehiclePath(vehicle: Pick<ITankData, 'id' | 'xmlId'>, tab: VehicleTab): string {
   return `/${vehicle.id ?? 'null'}/${vehicle.xmlId}/${tab}`
}

/** The tankopedia render the vehicle header shows. Vehicles missing from the WG API have none. */
export function vehicleImage(vehicle: SeoVehicle): OgImage {
   if (!vehicle.tankDetails) return DEFAULT_OG_IMAGE
   const tag = vehicle.xmlId.toLocaleLowerCase()
   return {
      url: `https://eu-wotp.wgcdn.co/dcont/tankopedia_images/${tag}/${tag}_image.png`,
      width: 1920,
      height: 900,
      alt: vehicleDisplayName(vehicle),
   }
}

/** Same rules as the list queries in src/lib/queries/vehicles.ts */
export function getVehicleCategory(vehicle: SeoVehicle): VehicleCategory {
   const details = vehicle.tankDetails
   if (!details) return 'other'
   if (details.is_premium || details.is_gift) return 'premium'
   if (vehicle.tier === 1 || details.prices_xp) return 'techtree'
   return 'collectors'
}

export function formatNumber(value: number): string {
   return value.toLocaleString('en-US')
}

type PageMetadataOptions = {
   /** The root layout's template adds " | World of Tanks Index"; pass `{ absolute }` to skip it */
   title: string | { absolute: string }
   description: string
   /** Path from the site root, e.g. /about. metadataBase turns it into an absolute URL. */
   path: string
   image?: OgImage
   noindex?: boolean
}

/**
 * Title, description, canonical URL and Open Graph tags of one page.
 * A page's `openGraph` replaces the parent's whole object (Next.js does not merge it),
 * so every page builds the full set here instead of setting a few fields by hand.
 */
export function pageMetadata({
   title,
   description,
   path,
   image = DEFAULT_OG_IMAGE,
   noindex = false,
}: PageMetadataOptions): Metadata {
   return {
      title,
      description,
      alternates: { canonical: path },
      openGraph: {
         type: 'website',
         siteName: SITE_NAME,
         locale: 'en_US',
         url: path,
         title: typeof title === 'string' ? title : title.absolute,
         description,
         images: [image],
      },
      ...(noindex && { robots: { index: false, follow: true } }),
   }
}

const listingDescriptions: Record<VehicleCategory, (adjective: string) => string> = {
   techtree: (adjective) =>
      `Every vehicle in the ${adjective} tech tree from Tier I to X: light, medium and heavy tanks, tank destroyers and artillery, with stats, Marks of Excellence and Mastery.`,
   premium: (adjective) =>
      `All ${adjective} premium and gift tanks in World of Tanks by tier and class, with stats from the game files, Marks of Excellence and Mastery Badge requirements.`,
   collectors: (adjective) =>
      `${adjective} collector's vehicles in World of Tanks: former tech tree tanks, with stats from the game files, Marks of Excellence and Mastery Badge requirements.`,
   other: (adjective) =>
      `${adjective} supertest, event and special vehicles found in the World of Tanks game files, with the stats of every module.`,
}

/** Metadata of /vehicles/{category}/{nation}. Call only after isNation(nation) passed. */
export function listingMetadata(category: VehicleCategory, nation: string): Metadata {
   const adjective = nationAdjectives[nation]
   const title =
      category === 'techtree'
         ? `${adjective} Tech Tree: Tier I–X Tanks`
         : `${adjective} ${categoryNames[category]}`
   return pageMetadata({
      title,
      description: listingDescriptions[category](adjective),
      path: `/vehicles/${category}/${nation}`,
   })
}
