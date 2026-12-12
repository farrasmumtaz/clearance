"use client";
import {useStory} from "../../motion/useStory";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Navigation, Brand } from "./Navigation";
import { LiveStage, type Stage } from "./LiveStage";
import type { Profile } from "../../data/profile";
import { calculate, mm, preset } from "../../domain/clearance";
import "./landing.css";

const views = [
  {
    name: "Casing",
    shot: "open",
    spec: "460 × 350 × 205 mm",
    model: "ASUS Prime AP201",
  },
  {
    name: "Pendingin CPU",
    shot: "cooler",
    spec: "152 × 150 × 168 mm",
    model: "Noctua NH-D15 G2",
  },
  {
    name: "Kipas depan",
    shot: "fan",
    spec: "140 × 25 mm",
    model: "Noctua NF-A14x25r G2",
  },
  {
    name: "Memori",
    shot: "ram",
    spec: "135 × 7 × 35 mm",
    model: "Corsair Vengeance DDR5 CMK",
  },
  {
    name: "Papan induk",
    shot: "board",
    spec: "Micro-ATX · ilustratif",
    model: "Papan induk",
  },
] as const;
function Poster({
  id,
  image,
  alt,
  priority = false,
}: {
  id: string;
  image: string;
  alt: string;
  priority?: boolean;
}) {
  return (
    <div className="product-stage" id={id} data-stage="">
      <Image
        src={"/hardware/" + image + ".webp"}
        fill
        unoptimized
        alt={alt}
        preload={priority}
        sizes="(max-width: 800px) 100vw, 60vw"
        style={{ objectFit: "contain" }}
      />
    </div>
  );
}
export default function Landing({ profile: p }: { profile: Profile }) {
  const root = useRef<HTMLElement>(null);
  const {motion,enabled}=useStory(root);
  useEffect(() => {
    performance.mark("clearance.hydration");
  }, []);
  const [anatomy, setAnatomy] = useState(0);
  const [ram, setRam] = useState<32 | 35>(32);
  const [source,setSource]=useState<"asus"|"noctua">("noctua");
  const [collision, setCollision] = useState<32 | 35>(35);
  const [last, setLast] = useState<32 | 35>();
  const [closed, setClosed] = useState(false);
  const a = calculate(preset(p, ram)),
    b = calculate(preset(p, collision));
  if (
    !("total" in a) ||
    a.total === undefined ||
    !("total" in b) ||
    b.total === undefined
  )
    return null;
  const asus = p["ap201.cooler_limit_asus"],
    noctua = p["ap201.cooler_limit_noctua"];
  const active = b[source];
  const boundary = source === "asus" ? asus.value : noctua.value;
  const sourceLabel = source === "asus" ? "ASUS" : "Noctua";
  const delta = Math.round((asus.value - noctua.value) * 10) / 10;
  const stages: Record<string, Stage> = {
    "hero-model": { shot: closed ? "case" : "open", height: 32, studio: true },
    "anatomy-model": {
      shot: enabled ? "open" : views[anatomy].shot,
      height: enabled ? ram : anatomy === 3 ? 35 : 32,
      studio: true,
    },
    "lift-model": {
      shot: "assembly",
      height: ram,
      guides: true,
      studio: false,
    },
    "final-model": {shot:last===35?"open":"case",height:last??32,studio:true},
    "collision-model": {
      shot: "assembly",
      height: collision,
      source,
      detail: true,
      guides: true,
      studio: false,
    },
  };
  return (
    <div className="landing">
      <a className="landing-skip" href="#hero">
        Lewati ke konten
      </a>
      <Navigation />
      <main ref={root} className="landing-main" data-cinematic={enabled}>
        <section id="hero" tabIndex={-1} className="editorial hero">
          <div className="hero-copy">
            <div className="technical hero-index">
              <span /> SIMULATOR KOMPATIBILITAS PC
            </div>
            <h1>
              <span className="hero-line"><span>EVERY</span></span>
              <span className="hero-line"><span>MILLIMETER</span></span>
              <span className="hero-line"><span>MATTERS<b>.</b></span></span>
            </h1>
            <p>
              Periksa ruang antarkomponen PC sebelum membeli. Jelajahi rakitan
              dalam 3D dan temukan potensi benturan hingga hitungan milimeter.
            </p>
            <div className="hero-actions">
              <a className="orange-link" href="/configurator">
                Mulai simulasi <span aria-hidden="true">↗</span>
              </a>
              <a className="text-link" href="#rakitan">
                Jelajahi rakitan <span aria-hidden="true">↓</span>
              </a>
            </div>
          </div>
          <div className="hero-product">
            <Poster
              id="hero-model"
              image={closed ? "case" : "open"}
              alt="Model 3D casing ASUS Prime AP201 dan pendingin Noctua"
              priority
            />
            <div className="figure-id technical">
              <span>FIG. 01 · ASUS PRIME AP201</span>
              <button
                className="case-toggle"
                onClick={() => setClosed((v) => !v)}
              >
                {closed ? "Buka panel" : "Tutup panel"}{" "}
                <span aria-hidden="true">↔</span>
              </button>
            </div>
          </div>
        </section>
        <section id="rakitan" tabIndex={-1} className="editorial anatomy">
          <div className="anatomy-heading">
            <div className="technical">ANATOMI RAKITAN</div>
            <h2>
              BUILT FROM
              <br />
              THE INSIDE<span>.</span>
            </h2>
            <p>
              Setiap komponen membutuhkan ruang. Perubahan pada satu bagian bisa
              menggeser susunan di sekitarnya.
            </p>
          </div>
          <div className="anatomy-diagram">
            <Poster
              id="anatomy-model"
              image={views[anatomy].shot}
              alt={views[anatomy].model}
            />
            {!enabled && anatomy === 0 &&
              [
                [76, 44],
                [43, 41],
                [52, 46],
                [57, 57],
                [32, 62],
              ].map(([left, top], i) => (
                <button
                  key={i}
                  className="pin"
                  style={{ left: left + "%", top: top + "%" }}
                  aria-label={views[i].name + " pada rakitan"}
                  onClick={() => setAnatomy(i)}
                >
                  <span>0{i + 1}</span>
                </button>
              ))}
            <div className="part-caption technical" aria-live="polite">
              {views[anatomy].model}
              <br />
              <strong>{views[anatomy].spec}</strong>
            </div>
          </div>
          <div
            className="parts-list"
            role="group"
            aria-label="Komponen rakitan"
          >
            {views.map((v, i) => (
              <button
                key={v.shot}
                aria-pressed={anatomy === i}
                onClick={() => setAnatomy(i)}
              >
                <span className="technical">0{i + 1}</span>
                {v.name}
                <span aria-hidden="true">↗</span>
              </button>
            ))}
          </div>
        </section>
        <section
          id="cara-kerja"
          tabIndex={-1}
          className="editorial displacement"
        >
          <div className="lift-visual">
            <Poster
              id="lift-model"
              image={ram === 32 ? "assembly" : "assembly35"}
              alt={`Rakitan dengan RAM ${ram} mm`}
            />
            <div className="lift-label technical">
              ↑ {mm(a.lift)} · KIPAS DEPAN
            </div>
          </div>
          <div className="lift-copy">
            <div className="technical">PERGESERAN KIPAS</div>
            <h2>
              <span>3 MM.</span>
              <br />
              THAT’S ALL
              <br />
              IT TAKES.
            </h2>
            <p>
              RAM yang lebih tinggi dapat memaksa kipas depan naik. Tambahan
              tiga milimeter saja bisa membuat panel casing tidak dapat ditutup.
            </p>
            <div
              className="ram-choice"
              role="group"
              aria-label="Tinggi RAM demonstrasi"
            >
              {([32, 35] as const).map((n) => (
                <button
                  key={n}
                  aria-pressed={n === ram}
                  onClick={() => {
                    setRam(n);
                    setLast(n);
                  }}
                >
                  {mm(n)}
                </button>
              ))}
            </div>
            <dl className="readout" aria-live="polite">
              <div>
                <dt>Tinggi RAM</dt>
                <dd>{mm(ram)}</dd>
              </div>
              <div>
                <dt>Kenaikan kipas</dt>
                <dd>{mm(a.lift, true)}</dd>
              </div>
              <div>
                <dt>Tinggi efektif</dt>
                <dd>{mm(a.total)}</dd>
              </div>
            </dl>
          </div>
        </section>
        <section id="data" tabIndex={-1} className="editorial evidence">
          <div className="technical">BUKTI PENGUKURAN</div>
          <h2>
            {asus.value.toLocaleString("id-ID")} <span>≠</span> {noctua.value.toLocaleString("id-ID")}
          </h2>
          <div className="evidence-body">
            <p>
              Dua sumber, dua batas ruang yang berbeda. ASUS mencantumkan
              spesifikasi model. Angka Noctua berasal dari satu unit yang mereka
              ukur.
            </p>
            <svg
              className="ruler"
              role="img"
              aria-label={`Selisih batas ${mm(delta)}, detail diperbesar`}
              viewBox="0 0 520 110"
            >
              <path d="M35 58H485" stroke="currentColor" opacity=".4" />
              {Array.from({ length: 21 }, (_, i) => (
                <path
                  key={i}
                  d={`M${35 + i * 22.5} 58v${i % 5 === 0 ? 17 : 8}`}
                  stroke="currentColor"
                  opacity=".4"
                />
              ))}
              <path
                d={`M${35 + (noctua.value - 168) * 225} 26V78 M${35 + (asus.value - 168) * 225} 26V78`}
                stroke="#a8360d"
                strokeWidth="2"
              />
              <text x="260" y="20" textAnchor="middle" fill="currentColor">
                {mm(delta)} · detail diperbesar
              </text>
              <text x="35" y="99" fill="currentColor">
                168 mm
              </text>
              <text x="485" y="99" textAnchor="end" fill="currentColor">
                170 mm
              </text>
            </svg>
          </div>
          <div className="source-pair">
            <a href={asus.url}>
              ASUS <strong>{mm(asus.value)}</strong>
              <small>Spesifikasi produsen ↗</small>
            </a>
            <a href={noctua.url}>
              NOCTUA <strong>{mm(noctua.value)}</strong>
              <small>Pengukuran unit uji ↗</small>
            </a>
          </div>
        </section>
        <section id="benturan" className="editorial collision">
          <div className="collision-copy">
            <div className="technical">
              SIMULASI PANEL SAMPING · RAM {mm(collision)}
            </div>
            <div className="ram-choice" role="group" aria-label="Sumber batas aktif">
              <button aria-pressed={source==="asus"} onClick={()=>setSource("asus")}>ASUS</button>
              <button aria-pressed={source==="noctua"} onClick={()=>setSource("noctua")}>Noctua</button>
            </div>
            <div aria-live="polite">
              <h2 className={active.gap < 0 ? "danger" : ""}>
                {mm(active.gap, true).toUpperCase()}
              </h2>
              <h3>{active.gap < 0 ? "TOO CLOSE." : "ADA CELAH."}</h3>
              <p>
                {active.gap < 0
                  ? `Dengan RAM ${mm(collision)}, tinggi efektif pendingin mencapai ${mm(b.total)}. Pada batas ${sourceLabel} ${mm(boundary)}, kipas melewati panel sebesar ${mm(-active.gap)}.`
                  : `Dengan RAM ${mm(collision)}, tinggi efektif turun ke ${mm(b.total)}. Celah terhadap batas ${sourceLabel} ${mm(boundary)} adalah ${mm(active.gap)}.`}
              </p>
              <dl className="readout">
                <div>
                  <dt>ASUS</dt>
                  <dd>{mm(b.asus.gap, true)}</dd>
                </div>
                <div>
                  <dt>Noctua</dt>
                  <dd>{mm(b.noctua.gap, true)}</dd>
                </div>
              </dl>
            </div>
            <button
              className="orange-link"
              onClick={() => {
                const next = collision === 35 ? 32 : 35;
                setCollision(next);
                setLast(next);
              }}
            >
              Coba RAM {collision === 35 ? 32 : 35} mm{" "}
              <span aria-hidden="true">↔</span>
            </button>
          </div>
          <div className="collision-visual">
            <div id="collision-model" className="product-stage" data-stage="">
              <svg className="collision-diagram" viewBox="0 0 420 320" role="img" aria-label={`Kipas ${mm(b.total)}. Batas ${sourceLabel} ${mm(boundary)}. ${active.status}, ${mm(active.gap,true)}.`}>
                <path fill="#55585a" d="M48 148h112v132H48z"/>
                <rect x="160" y={148-(b.total-168)*12} width="74" height={132+(b.total-168)*12} rx="5" fill="#343639" />
                <path stroke="#ff6a2a" d={`M28 ${148-(boundary-168)*12}H396`}/>
                {active.gap<0&&<rect x="160" y={148-(b.total-168)*12} width="74" height={-active.gap*12} fill="#ff4d50"/>}
                <text x="28" y="78" fill="#ececea">Batas {sourceLabel} · {mm(boundary)}</text>
                <text x="244" y="250" fill="#ececea">Kipas {mm(b.total)}</text>
              </svg>
            </div>
            <div className="technical detail-tag">
              PANEL SAMPING · DETAIL DIPERBESAR
            </div>
          </div>
        </section>
        <section id="simulator" className="editorial final-cta">
          <div className="final-visual">
            <Poster id="final-model" image={last===35?"open":"case"} alt="Rakitan pada akhir simulasi"/>
          </div>
          <div className="final-copy">
            <h2>
              WILL IT
              <br />
              FIT<span>?</span>
            </h2>
            <p>Periksa rakitanmu sebelum membeli komponen.</p>
            <a
              className="orange-link"
              href={last ? `/configurator?ram=${last}` : "/configurator"}
            >
              Buka simulator <span aria-hidden="true">↗</span>
            </a>
          </div>
        </section>
        <LiveStage root={root} stages={stages} profile={p} motion={motion} enabled={enabled} selected={anatomy} panelOpen={!closed}/>
      </main>
      <footer className="landing-footer">
        <Brand />
        <a href="#data">Sumber data ↑</a>
        <p>
          Simulasi ilustratif untuk celah pendingin CPU. Toleransi pemasangan
          belum dimodelkan.
        </p>
      </footer>
    </div>
  );
}
