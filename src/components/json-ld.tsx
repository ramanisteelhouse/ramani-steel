/**
 * Emits a single structured-data script tag.
 *
 * `json` must already be a serialized string from `jsonLdGraph`, which is what keeps
 * the JSON.stringify in one place and stops a raw object being interpolated here.
 */
export function JsonLd({ json }: { json: string }) {
  return (
    <script
      type="application/ld+json"
      // The payload is built server-side from our own data, never from user input.
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
}
