import { ImageResponse } from "next/og";
import { getPostBySlug } from "@/lib/cms/queries";

export const alt = "Jeevan Productions Journal";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  const title = post?.title ?? "Jeevan Productions Journal";
  const tag = post?.tags?.[0];

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#222222",
          padding: 80,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            fontSize: 24,
            color: "#F5F2EC99",
            letterSpacing: 3,
            textTransform: "uppercase",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 44,
              height: 44,
              borderRadius: 999,
              border: "1.5px solid #C26E4A",
              color: "#C26E4A",
              fontSize: 16,
            }}
          >
            JP
          </div>
          Jeevan Productions Journal
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
          }}
        >
          {tag && (
            <div
              style={{
                display: "flex",
                fontSize: 26,
                color: "#C26E4A",
                textTransform: "uppercase",
                letterSpacing: 3,
                marginBottom: 20,
              }}
            >
              {tag}
            </div>
          )}
          <div
            style={{
              display: "flex",
              fontSize: 58,
              lineHeight: 1.15,
              color: "#F5F2EC",
              maxWidth: 980,
            }}
          >
            {title}
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
