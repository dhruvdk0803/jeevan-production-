import { ImageResponse } from "next/og";

export const alt = "Jeevan Productions — Media, Marketing & Events";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#F5F2EC",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 340,
            color: "#22222208",
            fontWeight: 700,
          }}
        >
          JP
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 108,
            height: 108,
            borderRadius: 999,
            border: "2px solid #C26E4A",
            color: "#C26E4A",
            fontSize: 38,
            marginBottom: 40,
          }}
        >
          JP
        </div>
        <div
          style={{
            display: "flex",
            fontSize: 68,
            color: "#222222",
            letterSpacing: 2,
          }}
        >
          JEEVAN&nbsp;<span style={{ color: "#C26E4A" }}>PRODUCTIONS</span>
        </div>
        <div
          style={{
            display: "flex",
            marginTop: 22,
            fontSize: 26,
            color: "#22222299",
            letterSpacing: 4,
            textTransform: "uppercase",
          }}
        >
          Media &middot; Marketing &middot; Events
        </div>
      </div>
    ),
    { ...size }
  );
}
