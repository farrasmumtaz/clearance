import "@fontsource-variable/inter";
import "@fontsource-variable/space-grotesk";
import "./globals.css";
export const metadata = {
  title: "CLEARANCE — Simulasi celah pendingin CPU",
  description:
    "Bandingkan jarak kipas depan dengan panel samping ASUS Prime AP201.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
