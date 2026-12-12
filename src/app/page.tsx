import { readFileSync } from "node:fs";
import type { Metadata } from "next";
import { parse } from "../data/profile";
import Landing from "../components/landing/Landing";
const title = "CLEARANCE — Every Millimeter Matters";
const description =
  "Simulator kompatibilitas fisik komponen PC dalam 3D. Periksa ruang antara RAM, pendingin CPU, dan panel casing.";
export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, type: "website" },
};
export default function Page() {
  const profile = parse(readFileSync("docs/dimensions.csv", "utf8"));
  if ("status" in profile)
    return (
      <main>
        <h1>CLEARANCE</h1>
        <p>
          {profile.status} · {profile.field}
        </p>
      </main>
    );
  return <Landing profile={profile} />;
}
