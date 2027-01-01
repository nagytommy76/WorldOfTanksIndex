'use client'
import { createContext, useReducer } from 'react'

import { t11ModificationInitialState, type IT11ModificationContext } from './Types'
import T11ModificationReducer from './T11ModificationReducer'
import type { T11ModificationTree } from '@/types/Modifications/T11Modification.types'

export const T11ModificationContext = createContext<IT11ModificationContext>({
   tree: null,
   t11ModReducer: t11ModificationInitialState,
   t11ModDispatch: () => null,
})

/**
 * @description Holds the tier XI upgrade tree of the vehicle and the upgrades researched on the page.
 * It wraps the module tabs, so the choices survive tab switches (CustomTabPanel unmounts the inactive tabs)
 * and the details table can read them later.
 * @param tree Upgrade tree of the vehicle, null when it has none
 */
export default function T11ModificationContextProvider({
   children,
   tree,
}: {
   children: React.ReactNode
   tree: T11ModificationTree | null
}) {
   const [t11ModReducer, t11ModDispatch] = useReducer(T11ModificationReducer, t11ModificationInitialState)

   return (
      <T11ModificationContext.Provider value={{ tree, t11ModReducer, t11ModDispatch }}>
         {children}
      </T11ModificationContext.Provider>
   )
}
