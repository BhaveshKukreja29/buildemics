import { ImageResponse } from "next/og";
import { OG_SIZE, OgFrame, ogFonts } from "@/lib/og";

export const alt = "Buildemics Student Directory";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <OgFrame>
        <div style={{ display: "flex", flexDirection: "column", gap: 24, marginTop: 40 }}>
          <div style={{ fontSize: 76, fontWeight: 700, letterSpacing: -2, lineHeight: 1.1, display: "flex", flexWrap: "wrap" }}>
            <span>School students doing&nbsp;</span>
            <span style={{ color: "#5C1FD0" }}>real research.</span>
          </div>
          <div style={{ fontSize: 32, color: "#252829aa", maxWidth: 900 }}>
            Browse the research, projects and skills of students mentored by PhD researchers.
          </div>
        </div>
      </OgFrame>
    ),
    { ...size, fonts: await ogFonts() },
  );
}
