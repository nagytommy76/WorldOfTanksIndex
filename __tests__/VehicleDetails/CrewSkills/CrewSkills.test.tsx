import { render, screen, fireEvent, within } from '@testing-library/react'

import CrewContextProvider from '@/CrewContext/CrewContext'
import CrewSkills from '@/src/components/VehicleDetails/Modules/ModuleSelect/Components/CrewSkills/CrewSkills'
import type CrewSkillsClass from '@/Classes/CrewSkills'
import type { CrewSkillRoles } from '@/Classes/CrewSkills'
import type { ICrewMembers } from '@/types/VehicleDetails/Crew'

function createSkill(xmlName: string, role: CrewSkillRoles, paramName = 'testParam'): CrewSkillsClass {
   return {
      xmlName,
      role,
      typeName: undefined,
      name: xmlName,
      description: '',
      modifiers: [{ measureType: 'percents', situationalParam: false, paramName, value: 1.05 }],
   }
}

function createRoleSkills(role: CrewSkillRoles, count: number) {
   return Array.from({ length: count }, (_, index) => createSkill(`${role}_skill${index}`, role))
}

const mockCrewSkills: { [Roles in CrewSkillRoles]?: CrewSkillsClass[] } = {
   common: [
      createSkill('repair', 'common'),
      createSkill('brotherhood', 'common', 'crewLevelIncrease'),
      createSkill('camouflage', 'common'),
   ],
   commander: createRoleSkills('commander', 8),
   gunner: createRoleSkills('gunner', 8),
   driver: createRoleSkills('driver', 8),
   radioman: createRoleSkills('radioman', 8),
   loader: createRoleSkills('loader', 8),
}

jest.mock(
   '../../../src/components/VehicleDetails/Modules/ModuleSelect/Components/CrewSkills/Hooks/useGetCrewSkills',
   () => () => ({ crewSkills: mockCrewSkills, isLoading: false }),
)
jest.mock(
   '../../../src/components/VehicleDetails/Modules/ModuleSelect/Components/CrewSkills/CrewBattleBooster/CrewBattleBoosters',
   () => () => null,
)

/**
 * T100LT crew: Commander (radioman), Driver, Gunner (loader)
 */
const T100LT_CREW: ICrewMembers[] = [
   { primary: 'commander', secondary: ['radioman'] },
   { primary: 'driver', secondary: [] },
   { primary: 'gunner', secondary: ['loader'] },
]

function renderCrewSkills() {
   render(
      <CrewContextProvider crewMembers={T100LT_CREW}>
         <CrewSkills />
      </CrewContextProvider>,
   )
}

async function getSkillButtons(role: CrewSkillRoles) {
   const group = await screen.findByRole('group', { name: new RegExp(`${role} crew skill list`) })
   return within(group).findAllByRole('button')
}

async function clickSkills(role: CrewSkillRoles, count: number) {
   const skillBtns = await getSkillButtons(role)
   for (let index = 0; index < count; index++) fireEvent.click(skillBtns[index])
}

async function countDisabled(role: CrewSkillRoles) {
   const skillRoleBtns = await getSkillButtons(role)
   return skillRoleBtns.filter((button) => (button as HTMLButtonElement).disabled).length
}

describe('Crew skill selection limits', () => {
   it('should disable a primary role after 6 skills including the common skills', async () => {
      renderCrewSkills()
      await clickSkills('common', 2)
      await clickSkills('gunner', 4)

      expect(await countDisabled('gunner')).toBe(4)
      expect(await countDisabled('driver')).toBe(0)
   })

   it('should disable a secondary role after 3 skills excluding the common skills', async () => {
      renderCrewSkills()
      await clickSkills('common', 3)
      await clickSkills('loader', 2)
      expect(await countDisabled('loader')).toBe(0)

      const skillRoleBtns = await getSkillButtons('loader')
      fireEvent.click(skillRoleBtns[2])
      expect(await countDisabled('loader')).toBe(5)
   })

   it('should block the remaining common skills when a primary role is full', async () => {
      renderCrewSkills()
      await clickSkills('common', 1)
      await clickSkills('driver', 5)

      expect(await countDisabled('common')).toBe(2)
      expect(await countDisabled('gunner')).toBe(0)
   })

   it('should enable the role again after unselecting a skill', async () => {
      renderCrewSkills()
      await clickSkills('commander', 6)
      expect(await countDisabled('commander')).toBe(2)

      const skillRoleBtns = await getSkillButtons('commander')
      fireEvent.click(skillRoleBtns[0])
      expect(await countDisabled('commander')).toBe(0)
   })
})
