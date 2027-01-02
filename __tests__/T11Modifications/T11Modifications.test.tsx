import { Activity } from 'react'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'

import T11ModificationContextProvider from '@/VehicleContext/T11ModificationContext/T11ModificationContext'
import T11Modifications from '@/VehicleDetails/Modules/ModuleSelect/Components/T11Modifications/T11Modifications'
import { MockExecutorTree } from '@/__tests__/mocks/ExecutorUpgradeTree'

const UPGRADE_COUNT = MockExecutorTree.steps.length

function UpgradesPage() {
   return (
      <T11ModificationContextProvider tree={MockExecutorTree}>
         <T11Modifications tree={MockExecutorTree} />
      </T11ModificationContextProvider>
   )
}

// The dialog hides the page behind it from the screen readers, and from getByRole
const getList = () => screen.getByRole('group', { name: 'Upgrade list', hidden: true })
const getTree = () => screen.getByRole('group', { name: 'Upgrade tree' })
const getUpgrade = (container: HTMLElement, name: string) =>
   within(container).getByRole('button', { name, hidden: true })
const getUpgrades = (container: HTMLElement, state: 'locked' | 'available' | 'researched') =>
   within(container)
      .getAllByRole('button', { hidden: true })
      .filter((button) => button.dataset.state === state)

const openTree = () => fireEvent.click(screen.getByRole('button', { name: 'Open upgrade tree' }))

describe('T11Modifications list', () => {
   it('should show every upgrade, and only the first one is available', () => {
      render(<UpgradesPage />)

      expect(getUpgrades(getList(), 'locked')).toHaveLength(UPGRADE_COUNT - 1)
      expect(getUpgrade(getList(), 'Standard Shell Velocity')).toHaveAttribute('data-state', 'available')
      expect(screen.getByText('0 / 25 unlocked')).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Clear all' })).toBeDisabled()
   })

   it('should start with the mechanics', () => {
      render(<UpgradesPage />)

      const [firstCategory] = Array.from(getList().children)
      expect(within(firstCategory as HTMLElement).getByText('mechanics')).toBeInTheDocument()
      expect(within(firstCategory as HTMLElement).getAllByRole('button')).toHaveLength(4)
   })

   it('should research the way to a locked upgrade, and remove it with the next click', () => {
      render(<UpgradesPage />)
      const hitPoints = getUpgrade(getList(), 'Hit Points (HP)')

      fireEvent.click(hitPoints)
      expect(hitPoints).toHaveAttribute('aria-pressed', 'true')
      expect(screen.getByText('8 / 25 unlocked')).toBeInTheDocument()
      expect(screen.getByText('80,000')).toBeInTheDocument()

      fireEvent.click(hitPoints)
      expect(hitPoints).toHaveAttribute('data-state', 'available')
      expect(screen.getByText('7 / 25 unlocked')).toBeInTheDocument()
   })

   it('should research everything with the final upgrade, and clear it', () => {
      render(<UpgradesPage />)

      fireEvent.click(getUpgrade(getList(), 'High-Efficiency Air Compressor'))
      expect(getUpgrades(getList(), 'researched')).toHaveLength(UPGRADE_COUNT)
      expect(screen.getByText('25 / 25 unlocked')).toBeInTheDocument()
      expect(screen.getByText('325,000')).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'All' })).toBeDisabled()

      fireEvent.click(screen.getByRole('button', { name: 'Clear all' }))
      expect(getUpgrades(getList(), 'researched')).toHaveLength(0)

      fireEvent.click(screen.getByRole('button', { name: 'All' }))
      expect(getUpgrades(getList(), 'researched')).toHaveLength(UPGRADE_COUNT)
   })
})

describe('T11Modifications tooltip', () => {
   it('should show the stats of an upgrade with their units and icons', async () => {
      render(<UpgradesPage />)
      fireEvent.mouseOver(getUpgrade(getList(), 'Engine Power'))

      const tooltip = await screen.findByRole('tooltip')
      expect(tooltip).toHaveTextContent('+50 hp to engine power')
      expect(tooltip).toHaveTextContent(/Cost:\s*20,000/)
      const images = Array.from(tooltip.querySelectorAll('img')).map((image) => image.getAttribute('src'))
      expect(images.join()).toContain(encodeURIComponent('/icons/mobility/enginePower.png'))
   })

   it('should show the picture of a mechanic and fill in its description', async () => {
      render(<UpgradesPage />)
      fireEvent.mouseOver(getUpgrade(getList(), 'Adjusted Pressure Regulator'))

      const tooltip = await screen.findByRole('tooltip')
      expect(tooltip).toHaveTextContent(/engine power granted by Turbocharger Assist by 10%\./)
      expect(tooltip).not.toHaveTextContent(/value/)
      const images = Array.from(tooltip.querySelectorAll('img')).map((image) => image.getAttribute('src'))
      expect(images.join()).toContain(encodeURIComponent('/Upgrades/tankImage/GB158_Executor.png'))
   })
})

describe('T11Modifications tree dialog', () => {
   it('should show the choices of the list', () => {
      render(<UpgradesPage />)
      fireEvent.click(getUpgrade(getList(), 'Adjusted Pressure Regulator'))
      openTree()

      expect(screen.getByRole('dialog', { name: 'Tier XI upgrade tree' })).toBeInTheDocument()
      expect(getUpgrades(getTree(), 'researched').map((button) => button.ariaLabel)).toEqual([
         'Standard Shell Velocity',
         'Additional Ammo Capacity',
         'Adjusted Pressure Regulator',
      ])
   })

   it('should change the list behind it', () => {
      render(<UpgradesPage />)
      openTree()
      fireEvent.click(getUpgrade(getTree(), 'Hit Points (HP)'))

      expect(getUpgrade(getList(), 'Hit Points (HP)')).toHaveAttribute('data-state', 'researched')
      expect(screen.getAllByText('8 / 25 unlocked')).toHaveLength(2)
   })

   it('should hide the price of the researched upgrades', () => {
      render(<UpgradesPage />)
      openTree()
      expect(within(getTree()).getAllByText('20,000')).toHaveLength(5)

      fireEvent.click(getUpgrade(getTree(), 'Adjusted Pressure Regulator'))
      expect(within(getTree()).getAllByText('20,000')).toHaveLength(4)
   })

   it('should draw every connection', () => {
      render(<UpgradesPage />)
      openTree()

      const lines = getTree().querySelectorAll(':scope > svg > path')
      expect(lines).toHaveLength(MockExecutorTree.connections.length)
   })

   it('should close with the close button', async () => {
      render(<UpgradesPage />)
      openTree()
      fireEvent.click(screen.getByRole('button', { name: 'Close' }))

      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
   })

   it('should not be open again when Next.js shows the hidden page again', () => {
      const { rerender } = render(
         <Activity mode='visible'>
            <UpgradesPage />
         </Activity>,
      )
      fireEvent.click(getUpgrade(getList(), 'Adjusted Pressure Regulator'))
      openTree()

      rerender(
         <Activity mode='hidden'>
            <UpgradesPage />
         </Activity>,
      )
      rerender(
         <Activity mode='visible'>
            <UpgradesPage />
         </Activity>,
      )

      // Right away, without waiting: a fade-out would flash the old dialog
      expect(screen.queryByRole('dialog', { hidden: true })).not.toBeInTheDocument()
      expect(screen.getByText('3 / 25 unlocked')).toBeInTheDocument()
   })
})
