import { permanentRedirect } from 'next/navigation'
import type { Params } from '@/types/types'

// @next-codemod-ignore Cache Components adoption: this segment temporarily allows blocking.
// Remove this opt-out after verifying the segment passes validation without it.
// See: https://nextjs.org/docs/app/guides/migrating-to-cache-components
export const instant = false;

// The vehicle page has no content of its own: send visitors and search engines to the first tab (308).
// Done here and not in next.config.ts, because a '/:tank_id/:tank_name' rule would also match /api/... and /vehicles/...
export default async function page({ params }: { params: Params }) {
   const { tank_id, tank_name } = await params
   permanentRedirect(`/${tank_id}/${tank_name}/modules`)
}
