import { getVehicleDetails } from '@/lib/queries/vehicles'

export async function GET(
   req: Request,
   { params }: { params: Promise<{ tank_id: string; tank_name: string }> },
) {
   const { tank_id, tank_name } = await params
   try {
      const vehicleStats = await getVehicleDetails(tank_id, tank_name)

      // Lookups by xmlId only (tank_id === 'null') have always answered 200, even when empty
      if (!vehicleStats && tank_id !== 'null') {
         return Response.json({ error: 'Vehicle not found' }, { status: 404 })
      }

      return Response.json({ vehicleStats }, { status: 200 })
   } catch (err) {
      return Response.json({ error: err, details: (err as Error).message }, { status: 500 })
   }
}
