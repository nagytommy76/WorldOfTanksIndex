import { fireEvent, render, screen } from '@testing-library/react'
import { useParams } from 'next/navigation'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

import ModuleSelect from '@/VehicleDetails/Modules/ModuleSelect/ModuleSelect'
import VehicleContextProvider from '@/VehicleContext/VehicleContext'
import T11ModificationContextProvider from '@/VehicleContext/T11ModificationContext/T11ModificationContext'
import type { T11ModificationTree } from '@/types/Modifications/T11Modification.types'

import MockTaschenratte from '@/__tests__/mocks/Taschenratte'
import { MockExecutorTree } from '@/__tests__/mocks/ExecutorUpgradeTree'

jest.mock('next/navigation', () => ({
   useParams: jest.fn(),
}))

/**
 * @description The module tabs of a tier XI vehicle
 * @param tree What the page found in the database for the vehicle
 */
function renderTabs(tree: T11ModificationTree | null) {
   jest.mocked(useParams).mockReturnValue({ tank_name: MockTaschenratte.xmlId, tank_id: 'null' })

   render(
      <QueryClientProvider client={new QueryClient()}>
         <VehicleContextProvider tankDetails={MockTaschenratte}>
            <T11ModificationContextProvider tree={tree}>
               <ModuleSelect />
            </T11ModificationContextProvider>
         </VehicleContextProvider>
      </QueryClientProvider>,
   )
}

describe('Upgrades tab', () => {
   it('should replace the field modifications when the vehicle has an upgrade tree', () => {
      renderTabs(MockExecutorTree)
      expect(screen.queryByTitle('Field Modifications')).not.toBeInTheDocument()

      fireEvent.click(screen.getByAltText('upgrades-image'))
      expect(screen.getByRole('button', { name: 'Open upgrade tree' })).toBeInTheDocument()
   })

   it('should keep the field modifications for every other vehicle', () => {
      renderTabs(null)
      expect(screen.queryByTitle('Upgrades')).not.toBeInTheDocument()

      fireEvent.click(screen.getByAltText('field_modifications-image'))
      expect(screen.getByRole('heading', { name: 'Field Modifications' })).toBeInTheDocument()
   })

   it('should keep the choices when another tab was open in the meantime', () => {
      renderTabs(MockExecutorTree)
      fireEvent.click(screen.getByAltText('upgrades-image'))
      fireEvent.click(screen.getByRole('button', { name: 'Engine Power' }))
      fireEvent.click(screen.getByAltText('shells-image'))
      expect(screen.queryByText('8 / 25 unlocked')).not.toBeInTheDocument()

      fireEvent.click(screen.getByAltText('upgrades-image'))
      expect(screen.getByText('8 / 25 unlocked')).toBeInTheDocument()
   })
})
