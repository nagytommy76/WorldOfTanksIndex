import { useId } from 'react'
import Image from 'next/image'

import Dialog from '@mui/material/Dialog'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import CloseIcon from '@mui/icons-material/Close'

import type { T11ModificationTree } from '@/types/Modifications/T11Modification.types'
import { BOARD } from '../Helpers/constants'

import UpgradeActions from './UpgradeActions'
import UpgradeSummary from './UpgradeSummary'
import UpgradeTree from './UpgradeTree'

interface IUpgradeTreeDialogProps {
   tree: T11ModificationTree
   isOpen: boolean
   onClose: () => void
}

/**
 * @description The full upgrade tree above the page. It is as large as the screen allows,
 * small screens scroll the tree inside the dialog.
 */
export default function UpgradeTreeDialog({ tree, isOpen, onClose }: IUpgradeTreeDialogProps) {
   const titleId = useId()

   return (
      <Dialog
         open={isOpen}
         onClose={onClose}
         aria-labelledby={titleId}
         maxWidth={false}
         slotProps={{
            paper: {
               sx: {
                  m: 2,
                  // The width where the whole tree fits below the header (9rem: header + margins)
                  // width: `max(1000px, (100dvh - 9rem) * ${BOARD.width / BOARD.height})`,
                  width: `max(1500px, (80dvh - 9rem) * ${BOARD.width / BOARD.height})`,
                  maxWidth: 'calc(100% - 2rem)',
                  maxHeight: 'calc(100% - 2rem)',
               },
            },
         }}
      >
         <header className='flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-white/10 px-4 py-3'>
            <Typography id={titleId} variant='h6' component='h2'>
               Tier XI upgrade tree
            </Typography>
            <UpgradeSummary tree={tree} />
            <div className='ml-auto flex items-center gap-2'>
               <UpgradeActions tree={tree} />
               <IconButton aria-label='Close' onClick={onClose}>
                  <CloseIcon />
               </IconButton>
            </div>
         </header>
         <div className='relative flex min-h-0 flex-col'>
            <Image src='/Upgrades/background.png' alt='' fill sizes='100vw' className='object-cover' />
            {/* The picture is bright in the top right corner, the lines would disappear there */}
            <div className='absolute inset-0 bg-black/65' />
            <div className='relative min-h-0 overflow-auto'>
               <UpgradeTree tree={tree} />
            </div>
         </div>
      </Dialog>
   )
}
