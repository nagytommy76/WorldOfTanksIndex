import Typography from '@mui/material/Typography'
import { fillDescription } from '../../Helpers/fillDescription'
import type { IModifierOp } from '@Models/FieldModifications/FieldModificationTypes'

/**
 * @description The in-game text of an upgrade. Its numbers are brighter than the rest of the text.
 * @param kpis The numbers for the placeholders of the description
 */
export default function Description({ description, kpis }: { description: string; kpis: IModifierOp[] }) {
   return (
      <Typography variant='body2' className='mt-2 text-white/70'>
         {fillDescription(description, kpis).map(({ text, isValue }, index) =>
            isValue ? (
               <span key={index} className='font-bold text-white'>
                  {text}
               </span>
            ) : (
               text
            ),
         )}
      </Typography>
   )
}
