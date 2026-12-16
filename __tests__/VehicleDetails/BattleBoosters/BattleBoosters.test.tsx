import { useContext } from 'react'
import { render, screen, fireEvent } from '@testing-library/react'

import DeviceContextProvider, { DeviceContext } from '@/DevicesContext/DeviceContext'
import CrewContextProvider from '@/CrewContext/CrewContext'
import BattleBoosters from '@/src/components/VehicleDetails/Modules/ModuleSelect/Components/BattleBoosters/BattleBoosters'
import BaseBooster from '@/BattleBoosters/BaseBooster'
import SingleCrewBooster from '@/src/components/VehicleDetails/Modules/ModuleSelect/Components/CrewSkills/CrewBattleBooster/SingleCrewBooster'
import CrewSkillContextProvider, {
   type GrouppedCrewRolesType,
} from '@/src/components/VehicleDetails/Modules/ModuleSelect/Components/CrewSkills/CrewBattleBooster/Context/CrewSkillContext'
import type { IDevice, IModifier } from '@/types/Devices/Devices'
import type { ICrewMembers } from '@/types/VehicleDetails/Crew'

function createBooster(id: number, icon: string, name: string, modifier: IModifier): IDevice {
   return {
      id,
      icon,
      name,
      displayName: name,
      modifiers: [modifier],
      aggregateModifiers: null,
      price: { credits: 1 },
      vehicleLevel: { min: 1, max: null },
      vehicleIncludeFilterTags: null,
      vehicleExcludeFilterTags: null,
      incompatibleTags: null,
      tags: ['battleBooster', 'equipmentBattleBooster'],
      deviceType: 'boost',
      archeType: 'battleBoosters',
   }
}

/**
 * icon / name pairs match the documents stored in the Devices collection
 */
const BATTLE_BOOSTERS: IDevice[] = [
   createBooster(1, 'additionalInvisibilityDevice', 'additInvisibilityDeviceBattleBooster', {
      name: 'vehicleCamouflage',
      value: 1.05,
      specValue: null,
   }),
   createBooster(2, 'coatedOptics', 'coatedOpticsBattleBooster', {
      name: 'vehicleCircularVisionRadius',
      value: 1.025,
      specValue: null,
   }),
   createBooster(3, 'improvedVentilation', 'improvedVentilationBattleBooster', {
      name: 'crewLevel',
      value: 2,
      specValue: null,
   }),
]

/**
 * @description Crew skill directive: no device needed, it trains the crew skill to 100%
 * @param {number} id Booster id
 * @param {string} icon naturalCover (commander) | <role>_<skill> (e.g: driver_virtuoso)
 * @param {string} name XML name, used as the image alt (button accessible name)
 * @returns {IDevice} The crew directive fixture
 */
function createCrewBooster(id: number, icon: string, name: string): IDevice {
   return {
      ...createBooster(id, icon, name, { name: 'crewSkill', value: 1, specValue: null }),
      tags: ['battleBooster', 'crewSkillBattleBooster'],
      crewSkillModifier: {
         boostSkill: { name: 'boostSkill', value: 1 },
         mul: { name: 'mul', value: 1 },
      },
   }
}

const CREW_BOOSTERS: IDevice[] = [
   createCrewBooster(10, 'naturalCover', 'naturalCoverBattleBooster'),
   createCrewBooster(11, 'driver_virtuoso', 'virtuosoBattleBooster'),
]

const EMPTY_CREW_SKILLS: GrouppedCrewRolesType = {
   common: [],
   commander: [],
   driver: [],
   gunner: [],
   loader: [],
   radioman: [],
}

/**
 * archeType -> incompatibleTags of the matching device
 */
const DEVICES = {
   additionalInvisibilityDevice: ['additInvisibilityDevice'],
   coatedOptics: ['coatedOptics'],
   improvedVentilation: ['ventilation'],
}

type DeviceArcheType = keyof typeof DEVICES

const CREW: ICrewMembers[] = [
   { primary: 'commander', secondary: [] },
   { primary: 'driver', secondary: [] },
   { primary: 'gunner', secondary: [] },
]

/**
 * Select: same context calls as useSelectAndClose (addSelectedDevice + SET_INCOMPATIBLE_DEVICES)
 * Deselect: same context calls as useSetCloseNone (addSelectedDevice(0) + REMOVE_INCOMPATIBLE_DEVICE)
 */
function DeviceControls({ archeType }: { archeType: DeviceArcheType }) {
   const { addSelectedDevice, deviceDispatch } = useContext(DeviceContext)
   return (
      <>
         <button
            data-testid={`select-device-${archeType}`}
            onClick={() => {
               addSelectedDevice(archeType, 100)
               deviceDispatch({ type: 'SET_INCOMPATIBLE_DEVICES', payload: DEVICES[archeType] })
            }}
         />
         <button
            data-testid={`deselect-device-${archeType}`}
            onClick={() => {
               addSelectedDevice(archeType, 0)
               deviceDispatch({ type: 'REMOVE_DEVICE_MODIFIER', payload: { archeType } })
               deviceDispatch({ type: 'REMOVE_INCOMPATIBLE_DEVICE', payload: DEVICES[archeType][0] })
            }}
         />
      </>
   )
}

function AppliedBoostersProbe() {
   const {
      deviceReducer: { appliedBattleBoosterModifiers },
   } = useContext(DeviceContext)
   return <span data-testid='applied-boosters'>{Object.keys(appliedBattleBoosterModifiers ?? {}).join(',')}</span>
}

function renderBattleBoosters() {
   render(
      <DeviceContextProvider>
         <CrewContextProvider crewMembers={CREW}>
            {(Object.keys(DEVICES) as DeviceArcheType[]).map((archeType) => (
               <DeviceControls key={archeType} archeType={archeType} />
            ))}
            <AppliedBoostersProbe />
            <BattleBoosters battleBoosters={BATTLE_BOOSTERS} />
         </CrewContextProvider>
      </DeviceContextProvider>,
   )
}

/**
 * @description Renders the device directives and the crew directives under the same providers,
 * like the modules page does (Devices.tsx + CrewSkills.tsx).
 * SingleCrewBooster is rendered directly to skip the crew booster fetch of CrewBattleBoosters.
 */
function renderAllDirectives() {
   render(
      <DeviceContextProvider>
         <CrewContextProvider crewMembers={CREW}>
            {(Object.keys(DEVICES) as DeviceArcheType[]).map((archeType) => (
               <DeviceControls key={archeType} archeType={archeType} />
            ))}
            <AppliedBoostersProbe />
            <BattleBoosters battleBoosters={BATTLE_BOOSTERS} />
            <CrewSkillContextProvider crewSkills={EMPTY_CREW_SKILLS}>
               <BaseBooster boosters={CREW_BOOSTERS} SingleBoosterComponent={SingleCrewBooster} />
            </CrewSkillContextProvider>
         </CrewContextProvider>
      </DeviceContextProvider>,
   )
}

function selectDevice(archeType: DeviceArcheType) {
   fireEvent.click(screen.getByTestId(`select-device-${archeType}`))
}

function deselectDevice(archeType: DeviceArcheType) {
   fireEvent.click(screen.getByTestId(`deselect-device-${archeType}`))
}

function getAppliedBoosters() {
   return screen.getByTestId('applied-boosters').textContent
}

function getBoosterButton(boosterName: string) {
   return screen.getByRole('button', { name: boosterName }) as HTMLButtonElement
}

function isCheckVisible(boosterName: string) {
   const badge = getBoosterButton(boosterName).querySelector('.MuiBadge-badge')
   return badge !== null && !badge.classList.contains('MuiBadge-invisible')
}

describe('Battle boosters', () => {
   it('should block every booster until its device is selected', () => {
      renderBattleBoosters()
      BATTLE_BOOSTERS.forEach((booster) => expect(getBoosterButton(booster.name)).toBeDisabled())
   })

   it('should unblock only the booster with the same archeType as the selected device', () => {
      renderBattleBoosters()
      selectDevice('additionalInvisibilityDevice')

      expect(getBoosterButton('additInvisibilityDeviceBattleBooster')).toBeEnabled()
      expect(getBoosterButton('coatedOpticsBattleBooster')).toBeDisabled()
      expect(getBoosterButton('improvedVentilationBattleBooster')).toBeDisabled()
   })

   it('should display the check icon on Low noise exhaust booster and block the others', () => {
      renderBattleBoosters()
      selectDevice('additionalInvisibilityDevice')
      selectDevice('coatedOptics')

      fireEvent.click(getBoosterButton('additInvisibilityDeviceBattleBooster'))

      expect(isCheckVisible('additInvisibilityDeviceBattleBooster')).toBe(true)
      expect(getBoosterButton('additInvisibilityDeviceBattleBooster')).toBeEnabled()
      expect(getBoosterButton('coatedOpticsBattleBooster')).toBeDisabled()
   })

   it('should display the check icon on Improved ventilation booster and keep it clickable', () => {
      renderBattleBoosters()
      selectDevice('improvedVentilation')
      selectDevice('coatedOptics')

      fireEvent.click(getBoosterButton('improvedVentilationBattleBooster'))

      expect(isCheckVisible('improvedVentilationBattleBooster')).toBe(true)
      expect(getBoosterButton('improvedVentilationBattleBooster')).toBeEnabled()
      expect(getBoosterButton('coatedOpticsBattleBooster')).toBeDisabled()
   })

   it('should remove the check icon when Improved ventilation booster is clicked again', () => {
      renderBattleBoosters()
      selectDevice('improvedVentilation')
      selectDevice('coatedOptics')

      fireEvent.click(getBoosterButton('improvedVentilationBattleBooster'))
      fireEvent.click(getBoosterButton('improvedVentilationBattleBooster'))

      expect(isCheckVisible('improvedVentilationBattleBooster')).toBe(false)
      expect(getBoosterButton('improvedVentilationBattleBooster')).toBeEnabled()
      expect(getBoosterButton('coatedOpticsBattleBooster')).toBeEnabled()
   })
})

describe('Battle boosters - device removal', () => {
   it('should remove the applied Low noise exhaust booster when its device is deselected', () => {
      renderBattleBoosters()
      selectDevice('additionalInvisibilityDevice')
      selectDevice('coatedOptics')
      fireEvent.click(getBoosterButton('additInvisibilityDeviceBattleBooster'))
      expect(getAppliedBoosters()).toBe('additionalInvisibilityDevice')

      deselectDevice('additionalInvisibilityDevice')

      expect(getAppliedBoosters()).toBe('')
      expect(isCheckVisible('additInvisibilityDeviceBattleBooster')).toBe(false)
      expect(getBoosterButton('additInvisibilityDeviceBattleBooster')).toBeDisabled()
      expect(getBoosterButton('coatedOpticsBattleBooster')).toBeEnabled()
   })

   it('should remove the applied Improved ventilation booster when its device is deselected', () => {
      renderBattleBoosters()
      selectDevice('improvedVentilation')
      fireEvent.click(getBoosterButton('improvedVentilationBattleBooster'))
      expect(getAppliedBoosters()).toBe('improvedVentilationBattleBooster')

      deselectDevice('improvedVentilation')

      expect(getAppliedBoosters()).toBe('')
      expect(isCheckVisible('improvedVentilationBattleBooster')).toBe(false)
      expect(getBoosterButton('improvedVentilationBattleBooster')).toBeDisabled()
   })

   it('should keep the applied booster when another device is deselected', () => {
      renderBattleBoosters()
      selectDevice('additionalInvisibilityDevice')
      selectDevice('coatedOptics')
      fireEvent.click(getBoosterButton('additInvisibilityDeviceBattleBooster'))

      deselectDevice('coatedOptics')

      expect(getAppliedBoosters()).toBe('additionalInvisibilityDevice')
      expect(isCheckVisible('additInvisibilityDeviceBattleBooster')).toBe(true)
      expect(getBoosterButton('additInvisibilityDeviceBattleBooster')).toBeEnabled()
   })

   it('should keep the applied booster when its device is swapped to another variant', () => {
      renderBattleBoosters()
      selectDevice('additionalInvisibilityDevice')
      fireEvent.click(getBoosterButton('additInvisibilityDeviceBattleBooster'))

      selectDevice('additionalInvisibilityDevice')

      expect(getAppliedBoosters()).toBe('additionalInvisibilityDevice')
      expect(isCheckVisible('additInvisibilityDeviceBattleBooster')).toBe(true)
   })
})

describe('Directives - device and crew are mutually exclusive', () => {
   const LOW_NOISE_EXHAUST_BOOSTER = 'additInvisibilityDeviceBattleBooster'

   function expectCrewDirectivesDisabled() {
      CREW_BOOSTERS.forEach((booster) => expect(getBoosterButton(booster.name)).toBeDisabled())
   }

   function expectCrewDirectivesEnabled() {
      CREW_BOOSTERS.forEach((booster) => expect(getBoosterButton(booster.name)).toBeEnabled())
   }

   it('should block every crew directive while a device directive is applied', () => {
      renderAllDirectives()
      selectDevice('additionalInvisibilityDevice')
      expectCrewDirectivesEnabled()

      fireEvent.click(getBoosterButton(LOW_NOISE_EXHAUST_BOOSTER))

      expect(isCheckVisible(LOW_NOISE_EXHAUST_BOOSTER)).toBe(true)
      expectCrewDirectivesDisabled()
   })

   it('should unblock the crew directives when the device directive is removed', () => {
      renderAllDirectives()
      selectDevice('additionalInvisibilityDevice')

      fireEvent.click(getBoosterButton(LOW_NOISE_EXHAUST_BOOSTER))
      fireEvent.click(getBoosterButton(LOW_NOISE_EXHAUST_BOOSTER))

      expect(getAppliedBoosters()).toBe('')
      expectCrewDirectivesEnabled()
   })

   it('should block the device directive while a crew directive is applied, even with its device equipped', () => {
      renderAllDirectives()
      fireEvent.click(getBoosterButton('naturalCoverBattleBooster'))

      selectDevice('additionalInvisibilityDevice')

      expect(isCheckVisible('naturalCoverBattleBooster')).toBe(true)
      expect(getBoosterButton('naturalCoverBattleBooster')).toBeEnabled()
      expect(getBoosterButton(LOW_NOISE_EXHAUST_BOOSTER)).toBeDisabled()
   })

   it('should block the device directive while a crew role directive is applied', () => {
      renderAllDirectives()
      selectDevice('additionalInvisibilityDevice')

      fireEvent.click(getBoosterButton('virtuosoBattleBooster'))

      expect(isCheckVisible('virtuosoBattleBooster')).toBe(true)
      expect(getBoosterButton(LOW_NOISE_EXHAUST_BOOSTER)).toBeDisabled()
   })

   it('should unblock the device directive when the crew directive is removed', () => {
      renderAllDirectives()
      selectDevice('additionalInvisibilityDevice')
      fireEvent.click(getBoosterButton('naturalCoverBattleBooster'))
      expect(getBoosterButton(LOW_NOISE_EXHAUST_BOOSTER)).toBeDisabled()

      fireEvent.click(getBoosterButton('naturalCoverBattleBooster'))

      expect(isCheckVisible('naturalCoverBattleBooster')).toBe(false)
      expect(getBoosterButton(LOW_NOISE_EXHAUST_BOOSTER)).toBeEnabled()
   })

   it('should unblock the crew directives when the device of the applied directive is removed', () => {
      renderAllDirectives()
      selectDevice('additionalInvisibilityDevice')
      fireEvent.click(getBoosterButton(LOW_NOISE_EXHAUST_BOOSTER))
      expectCrewDirectivesDisabled()

      deselectDevice('additionalInvisibilityDevice')

      expect(getAppliedBoosters()).toBe('')
      expectCrewDirectivesEnabled()
   })
})
