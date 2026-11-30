import Link from 'next/link'

import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward'
import Button from '@mui/material/Button'

export default function ExploreTanksLink() {
   return (
      <Link href='/#popularTanks'>
         <Button variant='outlined' color='success' size='large' endIcon={<ArrowDownwardIcon />}>
            Explore Popular Tanks!
         </Button>
      </Link>
   )
}
