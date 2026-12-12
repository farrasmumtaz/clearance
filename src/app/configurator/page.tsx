import { readFileSync } from "node:fs";
import { parse } from "../../data/profile";
import Workspace from "../../components/Workspace";
export const metadata = { title: "Simulator 3D ? CLEARANCE" };
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ ram?: string | string[] }>;
}) {
  const { ram } = await searchParams;
  let csv = "";
  try {
    csv = readFileSync("docs/dimensions.csv", "utf8");
  } catch {
    return <p>Data belum lengkap — dimensions.csv</p>;
  }
  const data = parse(csv);
  return "status" in data ? (
    <p>
      {data.status} — {data.field}
    </p>
  ) : (
    <Workspace
      key={ram === "35" ? "ram35" : "ram32"}
      data={data}
      initialRam={ram === "35" ? "ram35" : "ram32"}
    />
  );
}
