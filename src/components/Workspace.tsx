"use client";
import Link from "next/link";
import { useState, useRef } from "react";
import type { Profile } from "../data/profile";
import { calculate, mm, preset } from "../domain/clearance";
import { Icon } from "./Icon";
import Viewer from "./Viewer";

export default function Workspace({
  data: p,
  initialRam = "ram32",
}: {
  data: Profile;
  initialRam?: "ram32" | "ram35";
}) {
  const [ram, setRam] = useState<"ram32" | "ram35">(initialRam);
  const [detail, setDetail] = useState(false);
  const [guides, setGuides] = useState(true);
  const [source, setSource] = useState<"asus" | "noctua" | "both">("both");
  const [reset, setReset] = useState(0);
  const first = useRef<HTMLButtonElement>(null);
  const height = p[`${ram}.height`].value;
  const r = calculate(preset(p, height));
  if (!("total" in r) || r.total === undefined)
    return (
      <p>
        {r.status} {"field" in r && r.field}
      </p>
    );
  const hit = r.status === "Benturan";
  const date = p["ap201.cooler_limit_asus"].checked_on;
  function restart() {
    setRam("ram32");
    setReset((n) => n + 1);
    setGuides(true);
    setDetail(false);
    setSource("both");
    first.current?.focus({ preventScroll: true });
  }
  return (
    <>
      <header className="flex items-center">
        <h1>
          <Link
            href="/"
            className="workspace-brand flex items-center"
            aria-label="CLEARANCE, beranda"
          >
            <svg width="36" height="32" viewBox="0 0 36 32" aria-hidden="true">
              <path
                fill="var(--accent)"
                d="M0 29 11 3h7L7 29zm10 0L21 3h7L17 29zm10 0L31 3h5L25 29z"
              />
            </svg>
            CLEARANCE
          </Link>
        </h1>
        <span className="tag">Technical Prototype</span>
        <button className="ml-auto outlineBtn" onClick={restart}>
          <Icon name="reset" />
          Ulangi
        </button>
      </header>
      <main>
        <Viewer
          {...{
            p,
            r,
            height,
            detail,
            setDetail,
            guides,
            setGuides,
            source,
            setSource,
            reset,
          }}
        />
        <aside>
          <h2>Konfigurasi</h2>
          <div className="part">
            <Icon name="case" />
            <span>Casing</span>
            <strong>{p["ap201.outer_width"].model}</strong>
          </div>
          <div className="part">
            <Icon name="fan" />
            <span>Pendingin CPU</span>
            <strong>Noctua NH-D15 G2</strong>
          </div>
          <fieldset>
            <legend>
              <Icon name="ram" /> Tinggi RAM
            </legend>
            <div className="grid grid-cols-2 gap-2">
              {(["ram32", "ram35"] as const).map((id) => (
                <button
                  ref={id === "ram32" ? first : null}
                  key={id}
                  aria-pressed={ram === id}
                  onClick={() => setRam(id)}
                >
                  <i />
                  {mm(p[`${id}.height`].value)}
                </button>
              ))}
            </div>
            <small>
              {ram === "ram32"
                ? "RAM acuan generik"
                : "Corsair Vengeance DDR5 CMK"}
            </small>
          </fieldset>
          <div aria-live="polite" aria-atomic="true">
            <div className="metric">
              Kenaikan kipas depan<b>{mm(r.lift, true)}</b>
            </div>
            <div className="metric">
              Tinggi efektif pendingin<b>{mm(r.total)}</b>
            </div>
            <section className={hit ? "hit" : ""}>
              <div className="eyebrow">Celah panel samping</div>
              <h3>
                <Icon name={hit ? "bad" : "good"} />
                {r.status}
              </h3>
              <p>
                {hit
                  ? `Kipas naik ${mm(r.lift)}. Tinggi menjadi ${mm(r.total)}.`
                  : "Kipas tetap di posisi awal. Tinggi pendingin di bawah kedua batas panel."}
              </p>
              <table>
                <tbody>
                  {(["asus", "noctua"] as const).map((key) => (
                    <tr key={key}>
                      <th>
                        {key === "asus" ? "ASUS" : "Noctua"}{" "}
                        <span>{mm(p[`ap201.cooler_limit_${key}`].value)}</span>
                      </th>
                      <td>{r[key].status}</td>
                      <td className={r[key].gap < 0 ? "negative" : ""}>
                        {mm(r[key].gap, true)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {hit && (
                <button
                  className="cta"
                  onClick={() => {
                    setRam("ram32");
                    first.current?.focus({ preventScroll: true });
                  }}
                >
                  Coba 32 mm
                </button>
              )}
            </section>
          </div>
          <details>
            <summary>
              <Icon name="book" />
              Sumber dan batas simulasi
              <Icon name="down" />
            </summary>
            <p>
              ASUS mencantumkan batas resmi. Noctua mengukur satu unit casing.
              Setiap celah dihitung terpisah dengan mengurangi batas tersebut
              dengan tinggi efektif pendingin.
            </p>
            <p>
              Kipas depan naik sebesar kelebihan tinggi RAM dari profil acuan.
              Hanya berlaku untuk dua kipas standar di atas slot RAM. Posisi
              soket dan bentuk komponen bersifat ilustratif.
            </p>
            {(
              [
                "ap201.cooler_limit_asus",
                "ap201.cooler_limit_noctua",
                "d15g2.height",
                "ram32.height",
                "ram35.height",
              ] as const
            ).map((key, i) => (
              <a key={key} href={p[key].url} target="_blank" rel="noreferrer">
                {
                  [
                    "Spesifikasi ASUS",
                    "Pengukuran Noctua",
                    "Spesifikasi NH-D15 G2",
                    "Acuan tinggi RAM",
                    "Dimensi Corsair",
                  ][i]
                }{" "}
                · {mm(p[key].value)}
                <Icon name="arrow" />
              </a>
            ))}
          </details>
        </aside>
      </main>
      <footer>
        <span>
          Satuan <b>mm</b>
        </span>
        <span>
          <Icon name="info" />
          Hanya celah pendingin CPU. Toleransi pemasangan belum dimodelkan.
        </span>
        <span>
          Data diperiksa{" "}
          {new Date(date).toLocaleDateString("id-ID", {
            day: "numeric",
            month: "short",
            year: "numeric",
            timeZone: "UTC",
          })}
        </span>
      </footer>
    </>
  );
}
