import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const OG_SIZE = { width: 1200, height: 630 };

export async function ogFonts() {
  const dir = join(process.cwd(), "assets");
  const [regular, bold] = await Promise.all([
    readFile(join(dir, "Inter-400.ttf")),
    readFile(join(dir, "Inter-700.ttf")),
  ]);
  return [
    { name: "Inter", data: regular, weight: 400 as const, style: "normal" as const },
    { name: "Inter", data: bold, weight: 700 as const, style: "normal" as const },
  ];
}

export function OgFrame({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 64,
        background: "linear-gradient(135deg, #F1F5F6 0%, #F4F2FF 100%)",
        fontFamily: "Inter",
        color: "#252829",
      }}
    >
      {children}
      <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 26 }}>
        <div
          style={{
            width: 40,
            height: 40,
            borderRadius: 10,
            background: "linear-gradient(135deg, #BA8CEE, #5C1FD0)",
            color: "white",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontWeight: 700,
          }}
        >
          B
        </div>
        <span style={{ fontWeight: 700 }}>Buildemics</span>
        <span style={{ color: "#25282999" }}>Student Directory</span>
      </div>
    </div>
  );
}
