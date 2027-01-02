import { useContext } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { useParams } from 'next/navigation'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

import ModuleSelect from '@/VehicleDetails/Modules/ModuleSelect/ModuleSelect'
import DetailsTable from '@/VehicleDetails/Modules/DetailsTable/DetailsTable'
import VehicleContextProvider from '@/VehicleContext/VehicleContext'
import T11ModificationContextProvider from '@/VehicleContext/T11ModificationContext/T11ModificationContext'
import { DeviceContext } from '@/DevicesContext/DeviceContext'

import type { DeviceModifiers } from '@/DevicesContext/Types'
import type { T11ModificationTree } from '@/types/Modifications/T11Modification.types'
import type { IGuns } from '@/types/VehicleDetails/Guns'
import type { ITankData } from '@/types/VehicleDetails/Vehicle'

import MockTaschenratte from '@/__tests__/mocks/Taschenratte'
import { MockExecutorTree } from '@/__tests__/mocks/ExecutorUpgradeTree'
import { createUpgradeTree } from '@/__tests__/mocks/createUpgradeTree'

jest.mock('next/navigation', () => ({
   useParams: jest.fn(),
}))

/**
 * @description The Taschenratte with another gun, e.g. with a clip
 * @param gunChanges The fields that are different
 */
function createVehicle(gunChanges: Partial<IGuns>): ITankData {
   const { stats } = MockTaschenratte
   const [turret] = stats.turrets
   const gun = { ...turret.guns[0], ...gunChanges }
   return { ...MockTaschenratte, stats: { ...stats, turrets: [{ ...turret, guns: [gun] }] } }
}

/**
 * @description Puts equipment on the vehicle. The equipments tab would load it from the API
 */
function EquippedVehicle({
   children,
   equipment,
}: {
   children: React.ReactNode
   equipment: Partial<DeviceModifiers> | null
}) {
   const deviceContext = useContext(DeviceContext)
   const deviceReducer = {
      ...deviceContext.deviceReducer,
      appliedDevicesModifiers: equipment as DeviceModifiers | null,
   }
   return (
      <DeviceContext.Provider value={{ ...deviceContext, deviceReducer }}>{children}</DeviceContext.Provider>
   )
}

/**
 * @description The modules page of a tier XI vehicle with the upgrades tab open. It has no crew
 * @param equipment Modifiers of the equipped devices, nothing is equipped by default
 */
function renderPage(
   tree: T11ModificationTree,
   vehicle: ITankData = MockTaschenratte,
   equipment: Partial<DeviceModifiers> | null = null,
) {
   jest.mocked(useParams).mockReturnValue({ tank_name: vehicle.xmlId, tank_id: 'null' })

   render(
      <QueryClientProvider client={new QueryClient()}>
         <VehicleContextProvider tankDetails={vehicle}>
            <EquippedVehicle equipment={equipment}>
               <T11ModificationContextProvider tree={tree}>
                  <ModuleSelect />
                  <DetailsTable />
               </T11ModificationContextProvider>
            </EquippedVehicle>
         </VehicleContextProvider>
      </QueryClientProvider>,
   )
   openTab('upgrades')
}

/**
 * @param pageName Key of the tab in ModuleSelect, e.g. 'shells'
 */
function openTab(pageName: string) {
   fireEvent.click(screen.getByAltText(`${pageName}-image`))
}

/**
 * @description Clicks an upgrade or a button of the upgrades tab
 */
function press(name: string) {
   fireEvent.click(screen.getByRole('button', { name }))
}

/**
 * @description The texts on the right side of a row
 * @param title Title of the row. The second gun of the Taschenratte has some of the same rows below, so the first one counts
 * @returns Differences, value, unit, e.g. ['50', '3350', 'hp']
 */
function readRow(title: string): string[] {
   const row = screen.getAllByText(title, { selector: 'th p' })[0].closest('tr')
   const texts = [...(row?.querySelectorAll('td p, td h6') ?? [])]
   return texts.map(({ textContent }) => (textContent ?? '').replace(/\s+/g, ' ').trim())
}

describe('Tier XI upgrades in the details table', () => {
   it('should show the upgraded value with its difference, and go back when it is removed', () => {
      renderPage(MockExecutorTree)
      expect(readRow('Health')).toEqual(['3300', 'hp'])

      press('Hit Points (HP)')
      expect(readRow('Health')).toEqual(['50', '3350', 'hp'])

      press('Hit Points (HP)')
      expect(readRow('Health')).toEqual(['3300', 'hp'])
   })

   it('should change the stats of every table', () => {
      renderPage(MockExecutorTree)
      press('All')

      expect(readRow('Aiming Time')).toEqual(['-0.2', '1.9', 's'])
      expect(readRow('Moving')).toEqual(['-0.022', '0.198', 'm'])
      expect(readRow('While damaged')).toEqual(['-0.4', '1.6', 'm'])
      expect(readRow('Forward Speed')).toEqual(['2', '20', 'km/h'])
      expect(readRow('Backward Speed')).toEqual(['2', '17', 'km/h'])
      expect(readRow('Hull Traverse Speed')).toEqual(['2', '17', 'deg/s'])
      expect(readRow('Engine power')).toEqual(['50', '1950', 'hp'])
      expect(readRow('View range')).toEqual(['10', '410', 'm'])
      expect(readRow('Ammo Capacity')).toEqual(['5', '65', 'shells'])
      // 65 * 510 instead of 60 * 510
      expect(readRow('Potential Damage')).toEqual(['2550', '33150', 'HP'])

      press('Clear all')
      expect(readRow('Aiming Time')).toEqual(['2.1', 's'])
      expect(readRow('Potential Damage')).toEqual(['30600', 'HP'])
   })

   it('should apply the equipment on top of the upgraded values', () => {
      renderPage(MockExecutorTree, MockTaschenratte, {
         extraHealthReserve: [{ name: 'vehicleStrength', value: 1.08 }],
         turbocharger: [{ name: 'vehicleEnginePower', value: 1.1 }],
         coatedOptics: [{ name: 'vehicleCircularVisionRadius', value: 1.1 }],
         enhancedAimDrives: [{ name: 'vehicleGunAimSpeed', value: 1.1 }],
      })
      expect(readRow('Health')).toEqual(['264', '3564', 'hp'])

      press('All')
      // (stock + upgrade) * equipment, the difference starts from the stock value
      expect(readRow('Health')).toEqual(['318', '3618', 'hp'])
      expect(readRow('Engine power')).toEqual(['245', '2145', 'hp'])
      expect(readRow('View range')).toEqual(['51', '451', 'm'])
      expect(readRow('Aiming Time')).toEqual(['-0.39', '1.71', 's'])
   })

   it('should only change the shell of the upgrade, on top of the difference between the shells', () => {
      renderPage(MockExecutorTree)
      press('All')
      expect(readRow('Penetration (at 50/500 m)')).toEqual(['5 /', '5', '273 / 263', 'mm'])
      expect(readRow('Shell velocity')).toEqual(['50', '1100', 'm/s'])

      // The special shell is compared with the stock standard shell: 335 - 268, 335 - 258 and 750 - 1050
      openTab('shells')
      press('132mm Hl Gr')
      expect(readRow('Penetration (at 50/500 m)')).toEqual(['67 /', '77', '335 / 335', 'mm'])
      expect(readRow('Shell velocity')).toEqual(['-300', '750', 'm/s'])

      // No penetration upgrade for the HE shell
      press('132mm Gr')
      expect(readRow('Penetration (at 50/500 m)')).toEqual(['-202 /', '-192', '66 / 66', 'mm'])
   })

   it('should show the effect of a damage upgrade on the DPM too', () => {
      renderPage(
         createUpgradeTree([{ modifiers: [{ operation: 'add', name: 'descrAttrs/shell0/armorDamage', value: 10 }] }]),
      )
      press('All')
      expect(readRow('Damage')).toEqual(['10', '520', 'HP'])
      // 60 / 13.8 * 10
      expect(readRow('Average Damage per Minute')).toEqual(['43.4783', '2261', 'HP/min'])
   })

   it('should widen the gun depression and the traverse limits', () => {
      renderPage(
         createUpgradeTree([
            {
               modifiers: [
                  { operation: 'add', name: 'descrAttrs/gunPitchLimits/maxPitchDegrees/0', value: 1 },
                  { operation: 'add', name: 'descrAttrs/gunPitchLimits/maxPitchDegrees/1', value: 1 },
                  { operation: 'add', name: 'descrAttrs/gun/turretYawLimitsDegrees', value: 5 },
               ],
            },
         ]),
         createVehicle({ arc: [-10, 10] }),
      )
      expect(readRow('Gun Depression / Elevation')).toEqual(['-8 / 24', '°'])

      press('All')
      // Only the first number changed, so there is no "/" behind its difference
      expect(readRow('Gun Depression / Elevation')).toEqual(['-1', '-9 / 24', '°'])
      expect(readRow('Gun Traverse Limits')).toEqual(['-5 /', '5', '-15 / 15', 'deg'])
      expect(screen.getByText('-5 /')).toHaveClass('text-green-600')
   })

   it('should not apply the mechanics', () => {
      renderPage(
         createUpgradeTree([
            {
               category: 'mechanics',
               modifiers: [{ operation: 'add', name: 'descrAttrs/hull/maxHealth', value: 500 }],
            },
         ]),
      )
      press('All')
      expect(readRow('Health')).toEqual(['3300', 'hp'])
   })
})

describe('Tier XI upgrades of a gun with a clip', () => {
   const AUTOLOADER = createVehicle({ clip: { count: 4, rate: 20 } })

   it('should change the clip and everything that is calculated from it', () => {
      renderPage(
         createUpgradeTree([
            { modifiers: [{ operation: 'add', name: 'descrAttrs/gun/reloadTime', value: -1 }] },
            { modifiers: [{ operation: 'add', name: 'descrAttrs/gun/clip/0', value: 1 }] },
            { modifiers: [{ operation: 'add', name: 'descrAttrs/gun/clip/1', value: -0.5 }] },
         ]),
         AUTOLOADER,
      )
      // 3 * 3 s between the shells + 13.8 s reload = 22.8 s for 4 shells
      expect(readRow('Rate of Fire')).toEqual(['10.53', 'rounds/min'])
      expect(readRow('Average Damage per Minute')).toEqual(['5368', 'HP/min'])

      press('All')
      expect(readRow('Gun Loading')).toEqual(['-1', '12.8', 's'])
      expect(readRow('Clip size')).toEqual(['1', '5', 'rounds'])
      expect(readRow('Reload between shells')).toEqual(['-0.5', '2.5', 's'])
      expect(readRow('Clip damage')).toEqual(['2550', 'HP'])
      // 4 * 2.5 s + 12.8 s = 22.8 s for 5 shells
      expect(readRow('Rate of Fire')).toEqual(['13.16', 'rounds/min'])
      expect(readRow('Average Damage per Minute')).toEqual(['6711', 'HP/min'])
   })

   it('should keep the numbers of an autoreloader when the page renders again', () => {
      const reloadTime = [15, 17, 20]
      renderPage(
         createUpgradeTree([{ modifiers: [{ operation: 'add', name: 'descrAttrs/hull/maxHealth', value: 50 }] }]),
         createVehicle({
            clip: { count: 3, rate: 20 },
            autoreload: { reloadTime, boostFraction: 1, boostResidueTime: 0, boostStartTime: 0 },
         }),
      )
      const readAutoreloaderRows = () =>
         ['Average Damage per Minute', 'Rate of Fire', 'Autoreloading One Shell', 'Continuous Autoreloader DPM'].map(readRow)

      // The first shell: 510 damage every 15 s, 4 shells per minute. The whole clip: 1530 damage in 52 s
      const expectedRows = [
         ['2040', 'HP/min'],
         ['4', 'rounds/min'],
         ['15 / 17 / 20', 's'],
         ['1765', 'HP/min'],
      ]
      expect(readAutoreloaderRows()).toEqual(expectedRows)

      // An upgrade that has nothing to do with the gun
      press('All')
      expect(readRow('Health')).toEqual(['50', '3350', 'hp'])
      expect(readAutoreloaderRows()).toEqual(expectedRows)
      expect(reloadTime).toEqual([15, 17, 20])
   })
})
