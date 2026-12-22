import { permanentRedirect } from 'next/navigation'
import type { Params } from '@/types/types'

// The vehicle page has no content of its own: send visitors and search engines to the first tab (308).
// Done here and not in next.config.ts, because a '/:tank_id/:tank_name' rule would also match /api/... and /vehicles/...
export default async function page({ params }: { params: Params }) {
   const { tank_id, tank_name } = await params
   permanentRedirect(`/${tank_id}/${tank_name}/modules`)
}
