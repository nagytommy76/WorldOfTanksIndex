'use client'
import Skeleton from '@mui/material/Skeleton'

export default function DevicesSkeleton() {
   return (
      <section className='w-[330px] xl:w-[265px] p-2'>
         <Skeleton variant='text' sx={{ fontSize: '3rem' }} />
         <Skeleton variant='text' sx={{ fontSize: '3rem', marginBottom: '2rem' }} />
         <Skeleton variant='text' width={90} />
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
            <Skeleton variant='rounded' width={55} height={55} />
            <Skeleton variant='rounded' width={55} height={55} />
            <Skeleton variant='rounded' width={55} height={55} />
            <Skeleton variant='rounded' width={55} height={55} />
         </section>
         <Skeleton variant='text' sx={{ fontSize: '3rem', marginBottom: '2rem' }} />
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
