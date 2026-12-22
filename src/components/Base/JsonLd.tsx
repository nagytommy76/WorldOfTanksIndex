/**
 * Structured data for search engines. `<` is escaped so a value can never close the script tag
 * (as recommended in the Next.js JSON-LD guide).
 */
export default function JsonLd({ data }: { data: Record<string, unknown> }) {
   return (
      <script
         type='application/ld+json'
         dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
      />
   )
}
