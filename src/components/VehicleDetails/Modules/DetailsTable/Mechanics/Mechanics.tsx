'use client'
import { useParams } from 'next/navigation'
import type {
   BorkenkaferMechanics,
   HirschkaferMechanics,
   Leo120Mechanics,
   TaschenratteMechanics,
   Kr1Mechanics,
   Obj432UMechanics,
   T803Mechanics,
   HackerMechanics,
   BreakerMechanics,
   Bz79Mechanics,
   SzakalMechanics,
   Strv107Mechanics,
   AresLineMechanics,
   Ptz78Mechanics,
   STK2Mechanics,
   ImbattableMechanics,
   Asx40TMechanics,
   BlackRockMechanics,
   ExecutorMechanics,
   GorillaMechanics,
   FauteurMechanics,
   NeuLineMechanics,
   Wz219Mechanics,
   HoriShugoMechanics,
   Vz63PMechanics,
   Bv111Mechanics,
   CavMod71Mechanics,
   VictoriousMechanics,
} from './Types'
import TIER_XI_VEHICLES from '@/src/helpers/tierXITanks'

import Hirschkafer from './Includes/germany/Hirschkafer'
import Borkenkafer from './Includes/germany/Borkenkafer'
import Taschenratte from './Includes/germany/Taschenratte'
import Leo120 from './Includes/germany/Leo120'
import Neu from './Includes/germany/Neu'
// USSR-----------
import Kr1 from './Includes/ussr/Kr1'
import Obj432u from './Includes/ussr/obj432u'
// USA --------------
import T803 from './Includes/usa/T803'
import Hacker from './Includes/usa/Hacker'
import AresLine from './Includes/usa/AresLine'
import BlackRock from './Includes/usa/BlackRock'
import Gorilla from './Includes/usa/Gorilla'
// France --------------
import Imbattable from './Includes/france/Imbattable'
import Asx40t from './Includes/france/Asx40t'
import Fauteur from './Includes/france/Fauteur'
// UK --------------
import Breaker from './Includes/uk/Breaker'
import Executor from './Includes/uk/Executor'
import Victorious from './Includes/uk/Victorious'
// China --------------
import Bz79 from './Includes/china/Bz79'
import PTZ78 from './Includes/china/PTZ78'
import WZ219 from './Includes/china/WZ219'
// Poland --------------
import Szakal from './Includes/poland/Szakal'
// Sweden --------------
import Strv107 from './Includes/sweden/Strv107'
import BV111 from './Includes/sweden/BV111'
// Japan --------------
import STK2 from './Includes/japan/STK2'
import HoriShugo from './Includes/japan/HoRiShugo'
// Checz -----------------------
import Vz63P from './Includes/czech/Vz63P'
// Italy --------------------------------
import CAVmod71 from './Includes/italy/CAVmod71'

export default function Mechanics({ mechanics }: { mechanics: Record<string, unknown> }) {
   const { tank_name } = useParams<{ tank_name: (typeof TIER_XI_VEHICLES)[number] }>()

   switch (tank_name) {
      case 'G189_Hirschkafer':
         return <Hirschkafer mechanics={mechanics as HirschkaferMechanics} />
      case 'G188_LeKpz_Borkenkafer':
         return <Borkenkafer mechanics={mechanics as BorkenkaferMechanics} />
      case 'G187_Taschenratte':
         return <Taschenratte mechanics={mechanics as TaschenratteMechanics} />
      case 'G193_Pz_Kpfw_55':
      case 'G195_HWK_40':
      case 'G196_Versuchspanzer_57':
      case 'G197_Pz_Kpfw_Neu':
      case 'G198_Kampfpanzer_67':
         return <Neu mechanics={mechanics as NeuLineMechanics} />
      case 'G185_Leopard_120_Verbessert':
         return <Leo120 mechanics={mechanics as Leo120Mechanics} />
      case 'R228_KR_1':
         return <Kr1 mechanics={mechanics as Kr1Mechanics} />
      case 'R230_Object_432U':
         return <Obj432u mechanics={mechanics as Obj432UMechanics} />
      case 'A182_T803':
         return <T803 mechanics={mechanics as T803Mechanics} />
      case 'A183_XM69_Hacker':
         return <Hacker mechanics={mechanics as HackerMechanics} />
      case 'A179_Black_Rock':
         return <BlackRock mechanics={mechanics as BlackRockMechanics} />
      case 'A195_Gorilla':
         return <Gorilla mechanics={mechanics as GorillaMechanics} />
      case 'F136_AMX_67_Imbattable':
         return <Imbattable mechanics={mechanics as ImbattableMechanics} />
      case 'F135_AS_XX_40_t':
         return <Asx40t mechanics={mechanics as Asx40TMechanics} />
      case 'F143_Fauteur':
         return <Fauteur mechanics={mechanics as FauteurMechanics} />
      case 'GB152_AT_FV230_Breaker':
         return <Breaker mechanics={mechanics as BreakerMechanics} />
      case 'GB158_Executor':
         return <Executor mechanics={mechanics as ExecutorMechanics} />
      case 'GB159_FV4602_Victorious':
         return <Victorious mechanics={mechanics as VictoriousMechanics} />
      case 'Ch67_BZ_79':
         return <Bz79 mechanics={mechanics as Bz79Mechanics} />
      case 'Ch70_PTZ_78':
         return <PTZ78 mechanics={mechanics as Ptz78Mechanics} />
      case 'Ch71_WZ_219':
         return <WZ219 mechanics={mechanics as Wz219Mechanics} />
      case 'Pl37_CS_67_Szakal':
         return <Szakal mechanics={mechanics as SzakalMechanics} />
      case 'S36_Strv_107_12':
         return <Strv107 mechanics={mechanics as Strv107Mechanics} />
      case 'S41_BV_111':
         return <BV111 mechanics={mechanics as Bv111Mechanics} />
      case 'J52_STK_2':
         return <STK2 mechanics={mechanics as STK2Mechanics} />
      case 'J53_Ho_Ri_Shugo':
         return <HoriShugo mechanics={mechanics as HoriShugoMechanics} />
      case 'Cz46_Vz_63P':
         return <Vz63P mechanics={mechanics as Vz63PMechanics} />
      case 'It43_CAV_mod_71':
         return <CAVmod71 mechanics={mechanics as CavMod71Mechanics} />
      case 'A191_Ares_90_C':
      case 'A190_Ares_85':
      case 'A189_Ares_90':
      case 'A188_Ares_MTB':
      case 'A187_Ares_75':
         return <AresLine mechanics={mechanics as AresLineMechanics} />
      default:
         return null
   }
}
