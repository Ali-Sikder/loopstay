import { ImageResponse } from "next/og";

export const alt = "Loomstay — QR guest portal for independent hotels";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", padding: 72, color: "#fffefa", background: "#173d37", fontFamily: "Georgia, serif" }}>
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontFamily: "Arial, sans-serif", fontSize: 30, fontWeight: 700 }}>
          <div style={{ width: 52, height: 52, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "15px 15px 15px 5px", color: "#173d37", background: "#d8eee6" }}>L</div>
          Loomstay
        </div>
        <div style={{ display: "flex", flexDirection: "column", maxWidth: 900 }}>
          <span style={{ color: "#ed9a72", fontFamily: "Arial, sans-serif", fontSize: 24, letterSpacing: 3 }}>THE DIGITAL FRONT DESK</span>
          <div style={{ marginTop: 24, fontSize: 72, lineHeight: 1.02 }}>One QR card. Your whole hotel in their pocket.</div>
          <div style={{ marginTop: 28, color: "#bcd8ce", fontFamily: "Arial, sans-serif", fontSize: 26 }}>Guest guide, requests, feedback and ordering—with one shared staff inbox.</div>
        </div>
      </div>
    </div>,
    size,
  );
}
