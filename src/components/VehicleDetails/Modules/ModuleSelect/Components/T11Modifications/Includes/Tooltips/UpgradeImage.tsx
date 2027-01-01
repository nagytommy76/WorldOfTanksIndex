import Image from 'next/image'

export default function UpgradeImage({ imageName }: { imageName: string }) {
   return <Image src={`/Upgrades/${imageName}.png`} alt='' width={280} height={160} className='my-2' />
}
