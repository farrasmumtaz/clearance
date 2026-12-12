import Link from "next/link";
import { useEffect, useRef, useState } from "react";
export function Brand() {
  return (
    <Link className="landing-brand" href="/" aria-label="CLEARANCE, beranda">
      <svg width="36" height="32" viewBox="0 0 36 32" aria-hidden="true">
        <path
          fill="currentColor"
          d="M0 29 11 3h7L7 29zm10 0L21 3h7L17 29zm10 0L31 3h5L25 29z"
        />
      </svg>
      <span>CLEARANCE</span>
    </Link>
  );
}
const links = [
  ["#rakitan", "Rakitan"],
  ["#cara-kerja", "Cara kerja"],
  ["#data", "Data"],
];
export function Navigation() {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const first = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    if (open) first.current?.focus();
  }, [open]);
  return (
    <header
      className="landing-nav"
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          setOpen(false);
          toggle.current?.focus();
        }
      }}
    >
      <Brand />
      <nav id="landing-links" aria-label="Navigasi utama" data-open={open}>
        {links.map(([href, label], i) => (
          <a
            key={href}
            ref={i === 0 ? first : null}
            href={href}
            onClick={() => {
              setOpen(false);
              requestAnimationFrame(() =>
                document
                  .querySelector<HTMLElement>(href)
                  ?.focus({ preventScroll: true }),
              );
            }}
          >
            {label}
          </a>
        ))}
      </nav>
      <a className="nav-launch" href="/configurator">
        Buka simulator <span aria-hidden="true">↗</span>
      </a>
      <button
        ref={toggle}
        className="nav-toggle"
        aria-expanded={open}
        aria-controls="landing-links"
        onClick={() => setOpen((v) => !v)}
      >
        {open ? "Tutup" : "Menu"}
      </button>
    </header>
  );
}
