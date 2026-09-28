"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { projects, site, type Project } from "../site";
import { Signal, type SignalMood } from "./Signal";

const ICONS = {
  linkedin: (
    <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4v11H3v-11Zm6.5 0h3.8v1.5h.06c.53-1 1.83-2.06 3.77-2.06 4.03 0 4.77 2.65 4.77 6.1v5.46h-4v-4.84c0-1.16-.02-2.64-1.61-2.64-1.61 0-1.86 1.26-1.86 2.56v4.92h-4v-11Z" />
  ),
  github: (
    <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.46-1.16-1.11-1.47-1.11-1.47-.9-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.08.63-1.33-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02a9.56 9.56 0 0 1 5 0c1.91-1.3 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" />
  ),
  email: <path d="M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm1.4 2L12 12.1 19.6 7H4.4ZM20 8.4l-7.44 4.99a1 1 0 0 1-1.12 0L4 8.4V17h16V8.4Z" />,
  resume: <path d="M6 2h8l6 6v13a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1Zm7 1.5V9h5.5L13 3.5ZM8 13h8v1.5H8V13Zm0 3.5h8V18H8v-1.5Z" />,
};

// In the order people reach for them: email first.
const LABELS = { email: "Email", linkedin: "LinkedIn", github: "GitHub", resume: "Résumé" };

function links() {
  const l = site.links;
  return (Object.keys(LABELS) as (keyof typeof LABELS)[])
    .filter((k) => l[k])
    .map((k) => ({ key: k, label: LABELS[k], href: k === "email" ? `mailto:${l.email}` : l[k] }));
}

function Icon({ name }: { name: keyof typeof ICONS }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
      {ICONS[name]}
    </svg>
  );
}

// Checks the demo is up, and wakes it if the host put it to sleep.
function LiveDot({ url }: { url: string }) {
  const [state, setState] = useState<"checking" | "live" | "waking" | "down">("checking");
  useEffect(() => {
    const controller = new AbortController();
    const slow = setTimeout(() => setState((s) => (s === "checking" ? "waking" : s)), 2500);
    fetch(url, { mode: "no-cors", cache: "no-store", signal: controller.signal })
      .then(() => setState("live"))
      .catch(() => !controller.signal.aborted && setState("down"))
      .finally(() => clearTimeout(slow));
    return () => {
      controller.abort();
      clearTimeout(slow);
    };
  }, [url]);
  const text = { checking: "Checking", live: "Live now", waking: "Waking up", down: "Unavailable" }[state];
  return (
    <span className={`live live-${state}`}>
      <i aria-hidden="true" />
      {text}
    </span>
  );
}

// Counts up once, the first time the number scrolls into view.
function CountUp({ from, to, suffix }: { from: number; to: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [value, setValue] = useState(to);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setValue(from);
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      const tick = (now: number) => {
        const p = Math.min(1, (now - start) / 1400);
        const eased = 1 - Math.pow(1 - p, 3);
        setValue(Math.round(from + (to - from) * eased));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, { threshold: 0.6 });
    observer.observe(el);
    return () => observer.disconnect();
  }, [from, to]);
  return (
    <span ref={ref} className="stat-number">
      {value}
      <small>{suffix}</small>
    </span>
  );
}

// The screenshot drifts a little slower than the page as you scroll past it.
function Shot({ project }: { project: Project }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const update = () => {
      const r = el.getBoundingClientRect();
      const progress = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight;
      el.style.setProperty("--drift", `${(progress * -36).toFixed(1)}px`);
      el.style.setProperty("--tilt", `${(progress * 4).toFixed(2)}deg`);
    };
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <div className="shot" ref={ref}>
      <div className="shot-bar" aria-hidden="true"><i /><i /><i /></div>
      <Image src={project.shot} alt={project.shotAlt} width={2560} height={1720} sizes="(max-width: 900px) 100vw, 560px" />
    </div>
  );
}

export function Portfolio() {
  const [mood, setMood] = useState<SignalMood>("hero");

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setMood(entry.target.getAttribute("data-mood") as SignalMood);
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    // Every part of the page marked with data-mood sets the signal's shape when it's centered.
    document.querySelectorAll("[data-mood]").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const contact = links();

  return (
    <>
      <header className="top">
        <a href="#" className="name">{site.name}</a>
        <nav aria-label="Links">
          {contact.map((l) => (
            <a key={l.key} href={l.href} className="icon-link" target={l.key === "email" ? undefined : "_blank"} rel="noreferrer" aria-label={l.label} title={l.label}>
              <Icon name={l.key} />
            </a>
          ))}
        </nav>
      </header>

      <main>
        <section className="hero" data-mood="hero">
          <div className={site.photo ? "hero-top with-photo" : "hero-top"}>
            <h1>
              I take AI from demo <span className="line">to deployed.</span>
            </h1>
            {site.photo && (
              <figure className="portrait">
                <Image src={site.photo} alt={`${site.name}`} width={640} height={640} priority />
              </figure>
            )}
          </div>
          <Signal mood={mood === "hero" ? "hero" : mood} className="hero-signal" />
          <p className="whoami">
            <b>{site.location}.</b> {site.background}
          </p>
          <p className="intro">
            Three live systems, each built the way I&rsquo;d ship it to a customer: connected to
            the tools people already use, measured on data it has never seen, and safe to put in
            front of real users. Wherever violet appears in them, that&rsquo;s Claude at work.
          </p>
          <div className="hero-links" aria-label="Contact">
            {contact.map((l) => (
              <a key={l.key} href={l.href} className={l.key === "email" ? "pill pill-email" : "pill"}
                 target={l.key === "email" ? undefined : "_blank"} rel="noreferrer">
                <Icon name={l.key} />
                <span>{l.key === "email" ? site.links.email : l.label}</span>
              </a>
            ))}
          </div>
          <a href="#work" className="scroll-cue">See the work</a>
        </section>

        <section id="work" className="work">
          <div className="spine" aria-hidden="true">
            <Signal mood={mood} vertical className="spine-signal" />
          </div>
          <div className="projects">
            {projects.map((p) => (
              <article key={p.id} className="project" data-mood={p.id} aria-labelledby={`${p.id}-name`}>
                <div className="project-text">
                  <div className="project-head">
                    <span className="number">{p.number}</span>
                    <LiveDot url={p.live} />
                  </div>
                  <h2 id={`${p.id}-name`}>{p.name}</h2>
                  <p className="lede">{p.lede}</p>
                  <div className="stat">
                    <CountUp from={p.stat.from} to={p.stat.to} suffix={p.stat.suffix} />
                    <span className="stat-caption">{p.stat.caption}</span>
                  </div>
                  <ul className="facts">
                    {p.facts.map((f) => <li key={f}>{f}</li>)}
                  </ul>
                  <div className="actions">
                    <a className="primary" href={p.live} target="_blank" rel="noreferrer">Open the live demo</a>
                    {p.code ? (
                      <a className="secondary" href={p.code} target="_blank" rel="noreferrer">Read the code</a>
                    ) : (
                      <span className="private">Code available on request</span>
                    )}
                  </div>
                </div>
                <Shot project={p} />
              </article>
            ))}
          </div>
        </section>

        <section className="contact" data-mood="contact">
          <h2>Let&rsquo;s talk.</h2>
          <p>I&rsquo;m looking for forward deployed engineering roles where AI meets real customers.</p>
          <div className="contact-links">
            {contact.map((l) => (
              <a key={l.key} href={l.href} className={l.key === "email" ? "primary" : "secondary"} target={l.key === "email" ? undefined : "_blank"} rel="noreferrer">
                <Icon name={l.key} />
                {l.key === "email" ? site.links.email : l.label}
              </a>
            ))}
          </div>
        </section>
      </main>

      <footer className="foot">
        <span>{site.name}</span>
        <span>The companies, people and data in the demos are fictional.</span>
      </footer>
    </>
  );
}
