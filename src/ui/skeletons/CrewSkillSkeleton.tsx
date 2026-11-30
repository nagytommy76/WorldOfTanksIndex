'use client'
import Skeleton from '@mui/material/Skeleton'

export default function CrewSkillSkeleton() {
   return (
      <section className='flex flex-col items-center gap-3 w-[330px] xl:w-[265px] p-2'>
         <Skeleton variant='text' width={200} sx={{ fontSize: '3rem', marginBottom: '1rem' }} />
         <div className='flex flex-row gap-2'>
            {/** COMMON SKILLS */}
            <div className='flex flex-col items-center gap-2'>
               <Skeleton variant='rounded' width={35} height={35} />
               <Skeleton variant='rounded' width={35} height={35} />
               <Skeleton variant='rounded' width={35} height={35} />
            </div>
            {/** COMMANDER SKILLS */}
            <div className='flex flex-col items-center gap-2'>
               <Skeleton variant='rounded' width={35} height={35} />
               <Skeleton variant='rounded' width={35} height={35} />
               <Skeleton variant='rounded' width={35} height={35} />
               <Skeleton variant='rounded' width={35} height={35} />
               <Skeleton variant='rounded' width={35} height={35} />
               <Skeleton variant='rounded' width={35} height={35} />
               <Skeleton variant='rounded' width={35} height={35} />
               <Skeleton variant='rounded' width={35} height={35} />
            </div>
            {/** LOADER SKILLS */}
            <div className='flex flex-col items-center gap-2'>
               <Skeleton variant='rounded' width={35} height={35} />
               <Skeleton variant='rounded' width={35} height={35} />
               <Skeleton variant='rounded' width={35} height={35} />
               <Skeleton variant='rounded' width={35} height={35} />
               <Skeleton variant='rounded' width={35} height={35} />
               <Skeleton variant='rounded' width={35} height={35} />
               <Skeleton variant='rounded' width={35} height={35} />
               <Skeleton variant='rounded' width={35} height={35} />
            </div>
            {/** DRIVER SKILLS */}
            <div className='flex flex-col items-center gap-2'>
               <Skeleton variant='rounded' width={35} height={35} />
               <Skeleton variant='rounded' width={35} height={35} />
               <Skeleton variant='rounded' width={35} height={35} />
               <Skeleton variant='rounded' width={35} height={35} />
               <Skeleton variant='rounded' width={35} height={35} />
               <Skeleton variant='rounded' width={35} height={35} />
               <Skeleton variant='rounded' width={35} height={35} />
               <Skeleton variant='rounded' width={35} height={35} />
            </div>
            {/** RADIOMAN SKILLS */}
            <div className='flex flex-col items-center gap-2'>
               <Skeleton variant='rounded' width={35} height={35} />
               <Skeleton variant='rounded' width={35} height={35} />
               <Skeleton variant='rounded' width={35} height={35} />
               <Skeleton variant='rounded' width={35} height={35} />
               <Skeleton variant='rounded' width={35} height={35} />
               <Skeleton variant='rounded' width={35} height={35} />
               <Skeleton variant='rounded' width={35} height={35} />
               <Skeleton variant='rounded' width={35} height={35} />
            </div>
            {/** GUNNER SKILLS */}
            <div className='flex flex-col items-center gap-2'>
               <Skeleton variant='rounded' width={35} height={35} />
               <Skeleton variant='rounded' width={35} height={35} />
               <Skeleton variant='rounded' width={35} height={35} />
               <Skeleton variant='rounded' width={35} height={35} />
               <Skeleton variant='rounded' width={35} height={35} />
               <Skeleton variant='rounded' width={35} height={35} />
               <Skeleton variant='rounded' width={35} height={35} />
               <Skeleton variant='rounded' width={35} height={35} />
            </div>
         </div>
         <Skeleton variant='text' width={200} sx={{ fontSize: '.7rem' }} />
         <Skeleton variant='text' width={200} sx={{ fontSize: '3rem', marginBottom: '2rem' }} />
         <section className='grid grid-cols-4 gap-3 mb-3'>
            <Skeleton variant='rounded' width={55} height={55} />
            <Skeleton variant='rounded' width={55} height={55} />
            <Skeleton variant='rounded' width={55} height={55} />
            <Skeleton variant='rounded' width={55} height={55} />
            <Skeleton variant='rounded' width={55} height={55} />
            <Skeleton variant='rounded' width={55} height={55} />
            <Skeleton variant='rounded' width={55} height={55} />
            <Skeleton variant='rounded' width={55} height={55} />
            <Skeleton variant='rounded' width={55} height={55} />
            <Skeleton variant='rounded' width={55} height={55} />
            <Skeleton variant='rounded' width={55} height={55} />
            <Skeleton variant='rounded' width={55} height={55} />
         </section>
      </section>
   )
}
