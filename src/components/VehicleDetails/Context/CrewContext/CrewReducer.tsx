import type { ICrewReducerState, ICrewContextActions } from './Types'

export default function CrewReducer(
   state: ICrewReducerState,
   action: ICrewContextActions,
): ICrewReducerState {
   switch (action.type) {
      case 'ADD_CREW_BOOSTER':
         const { boosterName, crewSkillBoosterModifiers, crewSkillModifier, crewRoles } = action.payload
         switch (crewRoles) {
            case 'commander':
               state.commander.setAppliedCrewBattleBoosters(
                  boosterName,
                  crewSkillModifier,
                  crewSkillBoosterModifiers,
               )
               return { ...state }

            default:
               Object.values(state.crewMembers).forEach((member) => {
                  if (!member) return
                  if (member.primaryRole === crewRoles || member.secondaryRole.includes(crewRoles)) {
                     member.setAppliedCrewBattleBoosters(
                        boosterName,
                        crewSkillModifier,
                        crewSkillBoosterModifiers,
                     )
                  }
               })
               return { ...state }
         }
      case 'REMOVE_CREW_BOOSTER':
         const { boosterToRemove, currentCrewRole } = action.payload
         switch (currentCrewRole) {
            case 'commander':
               state.commander.removeAppliedSkillBooster(boosterToRemove)
               break
            default:
               if (state.crewMembers[currentCrewRole]) {
                  state.crewMembers[currentCrewRole].removeAppliedSkillBooster(boosterToRemove)
               }
               break
         }

         return { ...state }
      case 'TOGGLE_COMMANDER_BONUS':
         const newToggleCrewMembers = state.crewMembers
         const { checked, commanderEfficiency } = action.payload
         for (const member of Object.values(newToggleCrewMembers)) {
            if (!member) continue
            if (checked) {
               // The flag must be set first: applyCommanderBonus returns early while it is false
               member.setIsCommanderBonusApplied(true)
               member.applyCommanderBonus(commanderEfficiency)
            } else {
               member.removeCommanderBonus()
               member.setIsCommanderBonusApplied()
            }
         }

         return {
            ...state,
            crewMembers: { ...newToggleCrewMembers },
         }
      case 'SET_APPLIED_CREW_MODIFIER':
         const { name, value, situationalParam } = action.payload
         const newCrewMembers = state.crewMembers

         state.commander.setAppliedCrewModifier({
            name,
            paramName: name,
            value,
            situationalParam: situationalParam || false,
         })
         for (const member of Object.values(newCrewMembers)) {
            if (!member) continue
            member.setAppliedCrewModifier({
               name,
               paramName: name,
               value,
               situationalParam: situationalParam || false,
            })
            member.applyCommanderBonus(state.commander.efficiencyLevel)
         }
         return {
            ...state,
            crewMembers: { ...newCrewMembers },
         }
      case 'REMOVE_APPLIED_CREW_MODIFIER':
         const newRemoveCrewMembers = state.crewMembers
         state.commander.removeAppliedCrewModifier(action.payload)

         for (const member of Object.values(newRemoveCrewMembers)) {
            if (!member) continue
            member.removeAppliedCrewModifier(action.payload)
            member.applyCommanderBonus(state.commander.efficiencyLevel)
         }
         return {
            ...state,
            crewMembers: { ...newRemoveCrewMembers },
         }
      case 'SET_SITUATIONAL_ACTIVE':
         const newSituationalCrewMembers = state.crewMembers
         state.commander.setSituationalActive(action.payload)

         for (const member of Object.values(newSituationalCrewMembers)) {
            if (!member) continue
            member.setSituationalActive(action.payload)
            member.applyCommanderBonus(state.commander.efficiencyLevel)
         }
         return {
            ...state,
            crewMembers: { ...newSituationalCrewMembers },
         }
      case 'SET_APPLIED_CREW_SKILLS':
         const { crewSkillModifiers, role, appliedSkillName } = action.payload
         const crewMembers = state.crewMembers
         if (!role) {
            Object.values(crewMembers).forEach((member) => {
               if (!member) return
               member.setAppliedCrewSkill(appliedSkillName, crewSkillModifiers)
            })
            state.commander.setAppliedCrewSkill(appliedSkillName, crewSkillModifiers)
         } else {
            if (role === 'commander') {
               state.commander.setAppliedCrewSkill(appliedSkillName, crewSkillModifiers)
            } else {
               const newSkillCrewMember = crewMembers[role]
               if (!newSkillCrewMember) return state
               newSkillCrewMember.setAppliedCrewSkill(appliedSkillName, crewSkillModifiers)
               crewMembers[role] = newSkillCrewMember
            }
         }

         return {
            ...state,
            crewMembers: { ...crewMembers },
         }
      case 'REMOVE_APPLIED_CREW_SKILLS':
         const { skillName, crewRole } = action.payload
         const newRemoveSkillCrewMembers = state.crewMembers

         if (!crewRole) {
            Object.values(newRemoveSkillCrewMembers).forEach((member) => {
               if (!member) return
               member.removeAppliedCrewSkill(skillName)
            })
            state.commander.removeAppliedCrewSkill(skillName)
         } else {
            if (crewRole === 'commander') {
               state.commander.removeAppliedCrewSkill(skillName)
            } else {
               const newSkillCrewMember = newRemoveSkillCrewMembers[crewRole]
               if (!newSkillCrewMember) return state
               newSkillCrewMember.removeAppliedCrewSkill(skillName)
               newRemoveSkillCrewMembers[crewRole] = newSkillCrewMember
            }
         }
         return {
            ...state,
            crewMembers: { ...newRemoveSkillCrewMembers },
         }
      case 'RESET_APPLIED_CREW_SKILLS':
         state.commander.clearAppliedCrewSkills()

         Object.values(state.crewMembers).forEach((member) => {
            if (!member) return
            member.clearAppliedCrewSkills()
         })
         return {
            ...state,
            crewMembers: { ...state.crewMembers },
         }
      case 'ADD_INITIAL_CREW':
         return {
            ...state,
            crewMembers: action.payload,
         }
      case 'SET_COMMANDER':
         return {
            ...state,
            commander: action.payload,
         }
      default:
         return state
   }
}
