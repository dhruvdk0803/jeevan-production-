/**
 * Renders a JSON-LD <script> tag. Escapes `<` so the payload can never break
 * out of the script tag or be used for XSS injection, per the Next.js
 * JSON-LD guide (docs/app/guides/json-ld.md).
 */
export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
