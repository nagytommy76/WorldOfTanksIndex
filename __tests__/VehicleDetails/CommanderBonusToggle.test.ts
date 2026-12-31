import CrewReducer from '@/CrewContext/CrewReducer'
import Commander from '@/CrewContext/Classes/Commander'
import CrewMember from '@/CrewContext/Classes/Crew'
import { initialCrewMembers, type ICrewReducerState } from '@/CrewContext/Types'

/**
 * @description Creates a crew with a commander and a driver, with the commander bonus applied (initial state of the page)
 * @returns ICrewReducerState
 */
function createCrewState(): ICrewReducerState {
   const commander = new Commander({ primaryRole: 'commander', secondaryRole: [] })
   const driver = new CrewMember({ primaryRole: 'driver', secondaryRole: [] })
   driver.applyCommanderBonus()

   return { commander, crewMembers: { ...initialCrewMembers, driver } }
}

/**
 * @description Runs the reducer exactly once per toggle, like production does.
 * In dev, Strict Mode runs it twice, which can hide order dependent bugs.
 * @param state ICrewReducerState
 * @param checked boolean
 * @returns ICrewReducerState
 */
function toggleCommanderBonus(state: ICrewReducerState, checked: boolean) {
   return CrewReducer(state, {
      type: 'TOGGLE_COMMANDER_BONUS',
      payload: { checked, commanderEfficiency: state.commander.efficiencyLevel },
   })
}

describe('Commander bonus switch (TOGGLE_COMMANDER_BONUS)', () => {
   it('should remove the bonus when switched off and apply it again when switched on', () => {
      let state = createCrewState()
      expect(state.crewMembers.driver?.efficiencyLevel).toBeCloseTo(110)

      state = toggleCommanderBonus(state, false)
      expect(state.crewMembers.driver?.efficiencyLevel).toBeCloseTo(100)
      expect(state.crewMembers.driver?.isCommanderBonusApplied).toBe(false)

      state = toggleCommanderBonus(state, true)
      expect(state.crewMembers.driver?.efficiencyLevel).toBeCloseTo(110)
      expect(state.crewMembers.driver?.isCommanderBonusApplied).toBe(true)
   })
})
