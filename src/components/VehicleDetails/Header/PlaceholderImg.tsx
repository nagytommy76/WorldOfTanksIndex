'use client'
import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'

import mechanicUrls from '@/helpers/mechanicVideoUrls'

// import hangar from '@/Imageshangar-bg.webp'
import hangar from '@/Imageshangar-bg-winter.jpeg'

import YouTubeIcon from '@mui/icons-material/YouTube'
import Typography from '@mui/material/Typography'

export default function PlaceholderImg({ tank_name }: { tank_name: string }) {
   const [imageError, setImageError] = useState(false)
   return (
      <>
         {/* The hangar and the vehicle renders share one 1920x900 canvas, so both fill the same box.
             The vehicle is scaled around the point where it stands on the hangar tracks (42% 60%),
             which keeps it on the tracks at every screen size. Change scale-[...] to resize it. */}
         <div
            className='
         absolute bottom-0 lg:bottom-auto lg:top-0 left-0 -z-1 w-full xl:w-[min(1650px,115vw)] aspect-[1920/900] overflow-hidden
         '
         >
            <Image
               className='object-cover'
               src={hangar}
               alt='Hangar background'
               fill
               sizes='(min-width: 1280px) 1650px, 100vw'
            />
            {/**
             * Size: change scale-[1.18], for example to scale-[1.25]
             * Position: if a tank looks slightly off-centre on the tracks,
             * nudge origin-[42%_60%] by 1–2%. The tank moves only a few pixels per percent.
             */}
            <Image
               className='object-contain scale-[1.18] origin-[38%_55%]'
               src={
                  imageError
                     ? '/placeholder-vehicle.png'
                     : `https://eu-wotp.wgcdn.co/dcont/tankopedia_images/${tank_name.toLocaleLowerCase()}/${tank_name.toLocaleLowerCase()}_image.png`
               }
               alt={tank_name}
               title={tank_name}
               fill
               sizes='(min-width: 1280px) 1950px, 118vw'
               onError={() => setImageError(true)}
            />
         </div>
         {mechanicUrls[tank_name] && (
            <div className='absolute bottom-2 left-3 flex flex-col items-center justify-center'>
               <Link target='_blank' href={mechanicUrls[tank_name]} className='cursor-pointer'>
                  <YouTubeIcon
                     className='transition-all hover:translate-y-2 hover:text-red-700'
                     sx={{ fontSize: 70 }}
                  />
               </Link>
               <Typography variant='caption' className='uppercase'>
                  View Mechanic
               </Typography>
            </div>
         )}
      </>
   )
}
