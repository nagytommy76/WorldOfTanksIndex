import Typography from '@mui/material/Typography'

/** Shown instead of the Marks of Excellence / Mastery chart when Poliroid has no data for the vehicle */
export default function NoChartData({ children }: { children: React.ReactNode }) {
   return (
      <section
         className='py-12 px-6'
         style={{
            borderRadius: 5,
            background: 'radial-gradient(1200px 400px at 50% 0%, #1a253f 0%, #0b1220 45%, #050813 100%)',
         }}
      >
         <header style={{ textAlign: 'center', marginBottom: 12 }} className='relative'>
            <Typography gutterBottom variant='h5' component='h2' fontWeight={700}>
               {children}
            </Typography>
         </header>
      </section>
   )
}
