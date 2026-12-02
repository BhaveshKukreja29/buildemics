import { ImageResponse } from "next/og";
import { initials } from "@/components/Avatar";
import { OG_SIZE, OgFrame, ogFonts } from "@/lib/og";
import { getProfile } from "@/lib/server";

export const alt = "Student profile on the Buildemics Student Directory";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await getProfile(slug);
  const name = p?.name ?? "Buildemics student";
  const meta = [p?.grade, p?.school].filter(Boolean).join(" · ");

  return new ImageResponse(
    (
      <OgFrame>
        <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 32 }}>
            <div
              style={{
                width: 132,
                height: 132,
                borderRadius: 32,
                background: "linear-gradient(135deg, #5C1FD0, #2F1AA3)",
                color: "white",
                fontSize: 56,
                fontWeight: 700,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {initials(name)}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {p?.is_featured && (
                <div
                  style={{
                    display: "flex",
                    alignSelf: "flex-start",
                    padding: "6px 16px",
                    borderRadius: 999,
                    background: "linear-gradient(90deg, #5C1FD0, #2F1AA3)",
                    color: "white",
                    fontSize: 22,
                  }}
                >
                  Buildemics Researcher
                </div>
              )}
              <div style={{ fontSize: 64, fontWeight: 700, letterSpacing: -1.5 }}>{name}</div>
              {meta && <div style={{ fontSize: 26, color: "#25282999" }}>{meta}</div>}
            </div>
          </div>
          {p?.headline && <div style={{ fontSize: 36, lineHeight: 1.3, maxWidth: 1000 }}>{p.headline}</div>}
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            {(p?.skills ?? []).slice(0, 5).map((s) => (
              <div
                key={s}
                style={{
                  padding: "8px 18px",
                  borderRadius: 999,
                  background: "white",
                  border: "1px solid #5C1FD033",
                  color: "#2F1AA3",
                  fontSize: 22,
                }}
              >
                {s}
              </div>
            ))}
          </div>
        </div>
      </OgFrame>
    ),
    { ...size, fonts: await ogFonts() },
  );
}
