'use client'
import { useContext } from 'react'
import { DeviceContext } from '@/VehicleDetails/Context/DevicesContext/DeviceContext'
import type { DeviceModifierKeys } from '@/VehicleContext/DevicesContext/Types'

import useGetDevices from './Hooks/useGetDevices'
import useGetBattleBoosters from './Hooks/useGetBattleBoosters'

import Typography from '@mui/material/Typography'

import ReturnTypography from '../../Includes/ModuleType'
import DeviceGroup from './DeviceGroup/DeviceGroup'
import BattleBoosters from '../BattleBoosters/BattleBoosters'
import DevicesSkeleton from '@/Skeletons/DevicesSkeleton'

export default function Devices() {
   const { groupedDevices, isLoading } = useGetDevices()
   const battleBoosters = useGetBattleBoosters()
   const { selectedDevices, selectedCount, maxDevices } = useContext(DeviceContext)

   if (isLoading) return <DevicesSkeleton />

   if (!groupedDevices || !battleBoosters) return null

   return (
      <section className='w-[330px] xl:w-[265px] p-2'>
         <ReturnTypography text='Compatible Devices' variant='h4' />
         <Typography
            variant='caption'
            color='text.secondary'
            className={`text-center mb-2
            ${selectedCount >= maxDevices ? 'text-red-400' : 'text-green-400'}
            `}
         >
            {selectedCount} / {maxDevices} devices selected
         </Typography>
         <section className='grid grid-cols-4 gap-1 mb-3'>
            {Object.entries(groupedDevices).map(([deviceArcheType, devices]) => (
               <DeviceGroup
                  key={deviceArcheType}
                  archeType={deviceArcheType as DeviceModifierKeys}
                  devices={devices}
                  isBlocked={
                     selectedCount >= maxDevices && selectedDevices
                        ? !(deviceArcheType in selectedDevices)
                        : false
                  }
               />
            ))}
         </section>
         <BattleBoosters battleBoosters={battleBoosters} />
      </section>
   )
}
