import type { IModifierOp } from '@Models/FieldModifications/FieldModificationTypes'

// ─────────────────────────────────────────────────────────────────────────────
// DB TYPES
// ─────────────────────────────────────────────────────────────────────────────

/** Decides the size and shape of the node: common and special = circle, major and final = diamond */
export const T11_STEP_TYPES = ['common', 'major', 'special', 'final'] as const
export type T11StepType = (typeof T11_STEP_TYPES)[number]

export const T11_CATEGORIES = [
   'firepower',
   'survivability',
   'mobility',
   'spotting',
   'concealment',
   'mechanics',
   'special',
] as const
export type T11Category = (typeof T11_CATEGORIES)[number]

export const T11_SIDES = ['left', 'right', 'top', 'bottom'] as const
export type T11Side = (typeof T11_SIDES)[number]

/** 'any' = one researched neighbour is enough, 'all' = every step that points here is needed (final step) */
export const T11_UNLOCK_STRATEGIES = ['any', 'all'] as const
export type T11UnlockStrategy = (typeof T11_UNLOCK_STRATEGIES)[number]

/** @param filter See RawT11Modifier. Without it a siege-only bonus would look like a permanent one */
export interface T11ModifierOp extends IModifierOp {
   filter?: string
}

/**
 * @param key XML tag name, e.g. "g187_node1" or "roleSlot"
 * @param xmlId Numeric id from the XML file
 * @param imgName Icon key
 * @param locName Localization key. Not unique inside a tree: "hitPoints" can appear twice
 * @param displayName In-game title, e.g. "Auxiliary Gun Rammer"
 * @param description In-game text with its placeholders kept, the frontend fills in the numbers:
 *  "Reduces reload time of auxiliary guns by {value}%."
 *  {value} or {value0} = kpi[0], {value1} = kpi[1], ...
 *
 *  Only mechanics have placeholders. null = the game has no description for it
 */
export interface T11ActionBase {
   key: string
   xmlId: number
   imgName: string
   locName: string
   displayName: string
   description: string | null
   category: T11Category
}

/**
 * @param modifiers Engine values, for calculating the vehicle's stats
 * @param kpi Display values. They can differ from the modifiers, and mechanics often use the generic name "value"
 */
export interface T11ModificationAction extends T11ActionBase {
   type: 'modification'
   modifiers: T11ModifierOp[]
   kpi: IModifierOp[]
}

/** Slot and loadout features from features.xml: they have no modifiers */
export interface T11FeatureAction extends T11ActionBase {
   type: 'feature'
}

export type T11StepAction = T11ModificationAction | T11FeatureAction

/** Center of the node in tree units, not pixels. The y axis points down */
export interface T11Position {
   x: number
   y: number
}

/**
 * @param id Step id, local to this tree
 * @param xp Tier 11 price from prices.xml
 * @param unlocks Neighbouring step ids, including the hidden link to the final step
 */
export interface T11Step {
   id: number
   type: T11StepType
   level: number
   xp: number
   position: T11Position
   unlocks: number[]
   unlockStrategy: T11UnlockStrategy
   action: T11StepAction
}

/** One visible line. The XML lists most of them from both ends, here each one is stored once */
export interface T11Connection {
   from: number
   to: number
   fromSide: T11Side
   toSide: T11Side
}

/**
 * @description
 * Upgrade tree of one tier 11 vehicle, one document per vehicle.
 *
 * Join with vehicle: vehicle.xmlId === tree.vehicleXmlId
 *
 * @param vehicleXmlId The config file's base name, e.g. "G187_Taschenratte"
 * @param xmlId Numeric id from the XML file, e.g. 10100
 * @param rootStep Id of the step where the tree starts
 */
export interface T11ModificationTree {
   vehicleXmlId: string
   xmlId: number
   rootStep: number
   steps: T11Step[]
   connections: T11Connection[]
}
