import { NextResponse, type NextRequest } from 'next/server'
import { getVehicleList } from '@/lib/queries/vehicles'

export async function GET(request: NextRequest) {
   const nation = request.nextUrl.searchParams.get('nation')
   if (!nation) return NextResponse.json({ error: 'Nation parameter is required' }, { status: 404 })
   try {
      const vehicles = await getVehicleList('collectors', nation)
      return NextResponse.json({ vehicles })
   } catch (error) {
      return NextResponse.json(
         { error: 'Failed to fetch tech tree vehicles', errorType: error },
         { status: 500 },
      )
   }
}
