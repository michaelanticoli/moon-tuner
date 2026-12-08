import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Download, Pause, Play, RotateCcw } from "lucide-react";
import { SEOHead } from "@/components/SEOHead";
import { EdPage, Breadcrumbs, ED_CONTAINER } from "@/components/site/EdPage";
import { Reveal } from "@/components/editorial/Reveal";
import { readSharedBirth, writeSharedBirth } from "@/hooks/useSharedBirth";
import { birthInstant, computeChart, formatPosition, resolvePlace, type NatalChart, type Place } from "@/lib/chartSong";
import { chartToScore, PLANET_SYNTH, type Score } from "@/utils/chartToScore";

/**
 * /sound/compose — Chart Song Studio.
 * Birth moment → chart (in the browser) → score (chartToScore) → WAV (Tone.Offline).
 * Free, no account. Details are remembered locally and shared with the other tools.
 */

type Stage = "form" | "working" | "ready";

const ROLE_LABEL: Record<string, string> = {
  lead: "Melody",
  pad: "Pad",
  arp: "Arpeggio",
  drone: "Drone",
  bass: "Bass",
};

const RENDER_TIMEOUT_MS = 90_000;

function withTimeout<T>(p: Promise<T>, ms: number, message: string): Promise<T> {
  return new Promise((resolve, reject) => {
    const t = window.setTimeout(() => reject(new Error(message)), ms);
    p.then(
      (v) => {
        window.clearTimeout(t);
        resolve(v);
      },
      (e) => {
        window.clearTimeout(t);
        reject(e);
      },
    );
  });
}

/** Rescale a score to a new tempo and drop muted voices. */
function arrange(base: Score, bpm: number, muted: Set<string>): Score {
  const k = base.bpm / bpm;
  return {
    ...base,
    bpm,
    totalDuration: base.totalDuration * k,
    sections: base.sections.map((s) => ({ ...s, startTime: s.startTime * k, duration: s.duration * k })),
    tracks: base.tracks
      .filter((t) => !muted.has(t.planet))
      .map((t) => ({ ...t, notes: t.notes.map((n) => ({ ...n, time: n.time * k, duration: n.duration * k })) })),
  };
}

function fmtTime(s: number) {
  if (!Number.isFinite(s) || s < 0) s = 0;
  const m = Math.floor(s / 60);
  return `${m}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
}

function slug(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "you";
}

export default function ChartSong() {
  const initial = useMemo(() => readSharedBirth(), []);
  const [name, setName] = useState(initial.name);
  const [date, setDate] = useState(initial.date);
  const [time, setTime] = useState(initial.time);
  const [noTime, setNoTime] = useState(false);
  const [location, setLocation] = useState(initial.location);

  const [stage, setStage] = useState<Stage>("form");
  const [status, setStatus] = useState("");
  const [error, setError] = useState<string | null>(null);

  const [place, setPlace] = useState<Place | null>(null);
  const [approxTz, setApproxTz] = useState(false);
  const [chart, setChart] = useState<NatalChart | null>(null);
  const [base, setBase] = useState<Score | null>(null);
  const [bpm, setBpm] = useState(90);
  const [muted, setMuted] = useState<Set<string>>(new Set());
  const [rendered, setRendered] = useState<{ bpm: number; muted: string } | null>(null);
  const [rendering, setRendering] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  const [url, setUrl] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [pos, setPos] = useState(0);
  const [dur, setDur] = useState(0);
  const abortRef = useRef<AbortController | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  // Free the previous WAV when a new one replaces it, and on leave.
  useEffect(() => () => void (url && URL.revokeObjectURL(url)), [url]);
  useEffect(() => () => abortRef.current?.abort(), []);

  // Seconds counter while a render runs, so a slow device still shows progress.
  useEffect(() => {
    if (!rendering) return;
    setElapsed(0);
    const started = Date.now();
    const id = window.setInterval(() => setElapsed(Math.floor((Date.now() - started) / 1000)), 1000);
    return () => window.clearInterval(id);
  }, [rendering]);

  const mutedKey = [...muted].sort().join(",");
  const dirty = !!rendered && (rendered.bpm !== bpm || rendered.muted !== mutedKey);

  /** Renders the arrangement; resolves true on success, false (with an error shown) on failure. */
  async function render(score: Score, nextBpm: number, nextMuted: Set<string>): Promise<boolean> {
    setRendering(true);
    setError(null);
    audioRef.current?.pause();
    try {
      const out = await withTimeout(
        (await import("@/utils/tonePlayer")).renderScoreLean(arrange(score, nextBpm, nextMuted)),
        RENDER_TIMEOUT_MS,
        "Rendering took too long on this device. Try muting a few voices or raising the tempo, then apply again.",
      );
      setUrl(out);
      setPos(0);
      setRendered({ bpm: nextBpm, muted: [...nextMuted].sort().join(",") });
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong while rendering the song.");
      return false;
    } finally {
      setRendering(false);
    }
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!date) return setError("Please enter your date of birth.");
    if (!noTime && !time) return setError("Please enter your birth time, or tick “I don't know my birth time”.");
    if (!location.trim()) return setError("Please enter the place you were born.");

    abortRef.current?.abort();
    const ac = new AbortController();
    abortRef.current = ac;
    setStage("working");
    try {
      setStatus("Finding your birthplace…");
      const p = await resolvePlace(location.trim(), ac.signal);
      setStatus("Calculating your chart…");
      const { utc, approximate } = birthInstant(date, noTime ? "12:00" : time, p);
      const c = computeChart(utc, p, !noTime);
      const s = chartToScore(c);
      writeSharedBirth({ name: name.trim(), date, time: noTime ? "" : time, location: location.trim() });

      setPlace(p);
      setApproxTz(approximate);
      setChart(c);
      setBase(s);
      setBpm(s.bpm);
      setMuted(new Set());
      setStatus("Composing and rendering your song…");
      if (!(await render(s, s.bpm, new Set()))) {
        setStage("form");
        return;
      }
      setStage("ready");
      window.setTimeout(() => resultRef.current?.focus(), 50);
    } catch (err) {
      if ((err as Error)?.name === "AbortError") return;
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setStage("form");
    }
  }

  function toggle() {
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) void a.play();
    else a.pause();
  }

  function reset() {
    audioRef.current?.pause();
    setStage("form");
    setChart(null);
    setBase(null);
    setUrl(null);
    setRendered(null);
  }

  const title = name.trim() ? `${name.trim()}'s chart song` : "Your chart song";
  const voices = base?.tracks.map((t) => t.planet) ?? [];
  const inputCls =
    "mt-2 w-full border-0 border-b border-black/30 bg-transparent px-0 py-2.5 text-[1.0625rem] text-black placeholder:text-black/30 focus:border-black focus:outline-none focus:ring-0";

  return (
    <EdPage>
      <SEOHead
        title="Chart Song Studio — Make a song from your birth chart | Moontuner"
        description="Enter your birth date, time and place and hear your natal chart as music: one voice per planet, key and mode from your Sun, tempo from your Sun and Moon. Free, in your browser."
        canonical="/sound/compose"
        keywords={["birth chart song", "natal chart music", "astrology music generator", "Quantumelodic"]}
      />
      <div className={ED_CONTAINER}>
        <div className="pt-8">
          <Breadcrumbs trail={[{ label: "Sound", href: "/sound" }, { label: "Chart Song Studio" }]} />
        </div>

        <header className="grid gap-8 border-b border-black pb-12 pt-10 md:grid-cols-12 md:pb-16 md:pt-14">
          <div className="md:col-span-7">
            <p className="ed-label text-black/45">02 — Sound · Free</p>
            <h1 className="ed-display mt-5 text-[clamp(2.5rem,7vw,5.5rem)] tracking-[-0.02em]">Chart Song Studio</h1>
          </div>
          <p className="max-w-[44ch] self-end text-[1.0625rem] font-light leading-relaxed text-black/65 md:col-span-5">
            Your birth chart, played. Each planet becomes a voice; your Sun sets the key and mode, your Sun and Moon set the
            tempo, and the song moves through five sections. It's composed in your browser, and you can download it.
          </p>
        </header>

        {error && (
          <div role="alert" className="mt-8 border border-black px-5 py-4 text-[0.9375rem]">
            {error}
          </div>
        )}

        {stage !== "ready" && (
          <form onSubmit={onSubmit} noValidate className="grid gap-12 py-14 md:grid-cols-12 md:py-20" aria-busy={stage === "working"}>
            <fieldset disabled={stage === "working"} className="grid gap-8 sm:grid-cols-2 md:col-span-7">
              <legend className="sr-only">Birth details</legend>
              <label className="block sm:col-span-2">
                <span className="ed-label text-black/50">Name (optional)</span>
                <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} autoComplete="given-name" placeholder="For the song title" />
              </label>
              <label className="block">
                <span className="ed-label text-black/50">Date of birth</span>
                <input type="date" required className={inputCls} value={date} onChange={(e) => setDate(e.target.value)} max="2100-12-31" min="1800-01-01" />
              </label>
              <div>
                <label className="block">
                  <span className="ed-label text-black/50">Time of birth</span>
                  <input type="time" className={`${inputCls} disabled:opacity-30`} value={noTime ? "" : time} onChange={(e) => setTime(e.target.value)} disabled={noTime} required={!noTime} />
                </label>
                <label className="mt-3 flex cursor-pointer items-center gap-2.5 text-[0.875rem] text-black/65">
                  <input type="checkbox" checked={noTime} onChange={(e) => setNoTime(e.target.checked)} className="h-4 w-4 rounded-none border-black accent-black" />
                  I don't know my birth time
                </label>
              </div>
              <label className="block sm:col-span-2">
                <span className="ed-label text-black/50">Place of birth</span>
                <input className={inputCls} value={location} onChange={(e) => setLocation(e.target.value)} placeholder="City, Country" autoComplete="off" required />
              </label>
              <div className="flex flex-wrap items-center gap-6 sm:col-span-2">
                <button
                  type="submit"
                  className="ed-label inline-flex items-center gap-2 border border-black bg-black px-7 py-4 text-white transition-colors hover:bg-white hover:text-black disabled:cursor-wait disabled:opacity-60"
                >
                  {stage === "working" ? "Composing…" : "Compose my song"}
                </button>
                <p aria-live="polite" className="text-[0.875rem] text-black/55">
                  {stage === "working" ? status : ""}
                  {stage === "working" && rendering && elapsed > 2 && <span aria-hidden="true"> {elapsed}s</span>}
                </p>
              </div>
            </fieldset>

            <aside className="md:col-span-4 md:col-start-9">
              <h2 className="ed-label border-b border-black pb-3 text-[0.6875rem] tracking-[0.24em]">How it's made</h2>
              <ol className="text-[0.9375rem] font-light leading-relaxed text-black/70">
                {[
                  "We place each planet at the moment you were born, from the date, time and place you give.",
                  "Your Sun sign chooses the key and mode. The tempo blends your Sun and your Moon.",
                  "Each planet plays its own instrument, in the register of its sign.",
                  "Change the tempo, mute voices, re-render, and download the WAV.",
                ].map((s, i) => (
                  <li key={i} className="grid grid-cols-[2rem_1fr] border-b border-black/15 py-4">
                    <span className="ed-label text-black/35">{String(i + 1).padStart(2, "0")}</span>
                    {s}
                  </li>
                ))}
              </ol>
              <p className="mt-5 text-[0.8125rem] leading-relaxed text-black/45">
                Your details stay in this browser. The place name is looked up on OpenStreetMap to find its coordinates and time zone.
              </p>
            </aside>
          </form>
        )}

        {stage === "ready" && chart && base && (
          <div ref={resultRef} tabIndex={-1} className="py-14 focus:outline-none md:py-20">
            <Reveal immediate className="grid gap-10 border-b border-black pb-12 md:grid-cols-12">
              <div className="md:col-span-8">
                <p className="ed-label text-black/45">Composed for</p>
                <h2 className="ed-display mt-4 text-[clamp(2rem,5vw,3.75rem)] tracking-[-0.02em]">{title}</h2>
                <p className="mt-5 text-[0.9375rem] text-black/55">
                  {chart.sunSign} Sun · {chart.moonSign} Moon
                  {chart.timeKnown ? ` · ${chart.ascendant} Rising` : " · Rising unknown"}
                  {place ? ` · ${place.name.split(",").slice(0, 2).join(",")}` : ""}
                </p>
              </div>
              <dl className="grid grid-cols-3 gap-6 self-end md:col-span-4">
                {[
                  ["Key", `${base.rootNote} ${base.mode}`],
                  ["Tempo", `${bpm} BPM`],
                  ["Length", fmtTime(dur || base.totalDuration * (base.bpm / bpm))],
                ].map(([k, v]) => (
                  <div key={k}>
                    <dt className="ed-label text-black/40">{k}</dt>
                    <dd className="mt-1.5 text-[1rem]">{v}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>

            {(approxTz || !chart.timeKnown) && (
              <p className="mt-6 border-l-2 border-black pl-4 text-[0.875rem] leading-relaxed text-black/65">
                {!chart.timeKnown && "Without a birth time we used noon, so the Moon may be a few degrees out and there is no Rising voice. "}
                {approxTz && "We couldn't confirm the time zone for this place, so local time was estimated from its longitude."}
              </p>
            )}

            {/* Player */}
            <div className="mt-10 bg-black p-6 text-white md:p-8">
              {url && (
                <audio
                  ref={audioRef}
                  src={url}
                  preload="auto"
                  onPlay={() => setPlaying(true)}
                  onPause={() => setPlaying(false)}
                  onEnded={() => setPlaying(false)}
                  onTimeUpdate={(e) => setPos(e.currentTarget.currentTime)}
                  onLoadedMetadata={(e) => setDur(e.currentTarget.duration)}
                />
              )}
              <div className="flex flex-wrap items-center gap-5">
                <button
                  type="button"
                  onClick={toggle}
                  disabled={!url || rendering}
                  aria-label={playing ? "Pause" : "Play"}
                  className="flex h-14 w-14 items-center justify-center border border-white transition-colors hover:bg-white hover:text-black disabled:opacity-40"
                >
                  {playing ? <Pause className="h-5 w-5" strokeWidth={1.25} /> : <Play className="h-5 w-5 translate-x-px" strokeWidth={1.25} />}
                </button>
                <div className="min-w-[12rem] flex-1">
                  <input
                    type="range"
                    min={0}
                    max={dur || 0}
                    step={0.1}
                    value={pos}
                    onChange={(e) => {
                      const a = audioRef.current;
                      if (a) a.currentTime = Number(e.target.value);
                    }}
                    aria-label="Seek"
                    className="w-full accent-white"
                    disabled={!url || rendering}
                  />
                  <div className="ed-label mt-1 flex justify-between text-white/50">
                    <span>{fmtTime(pos)}</span>
                    <span>{fmtTime(dur)}</span>
                  </div>
                </div>
                {url && (
                  <a
                    href={url}
                    download={`moontuner-chart-song-${slug(name)}.wav`}
                    className="ed-label inline-flex items-center gap-2 border border-white px-5 py-3.5 transition-colors hover:bg-white hover:text-black"
                  >
                    <Download className="h-3.5 w-3.5" strokeWidth={1.25} aria-hidden="true" /> Download WAV
                  </a>
                )}
              </div>

              {/* Arrangement controls */}
              <div className="mt-8 grid gap-8 border-t border-white/20 pt-6 md:grid-cols-12">
                <label className="block md:col-span-4">
                  <span className="ed-label flex justify-between text-white/60">
                    Tempo <span className="text-white">{bpm} BPM</span>
                  </span>
                  <input
                    type="range"
                    min={Math.max(40, Math.round(base.bpm * 0.6))}
                    max={Math.min(180, Math.round(base.bpm * 1.5))}
                    value={bpm}
                    onChange={(e) => setBpm(Number(e.target.value))}
                    className="mt-3 w-full accent-white"
                    disabled={rendering}
                  />
                </label>
                <div className="md:col-span-8" role="group" aria-label="Voices">
                  <span className="ed-label text-white/60">Voices — tap to mute</span>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {voices.map((v) => {
                      const off = muted.has(v);
                      return (
                        <button
                          key={v}
                          type="button"
                          aria-pressed={!off}
                          disabled={rendering || (!off && muted.size >= voices.length - 1)}
                          onClick={() =>
                            setMuted((m) => {
                              const n = new Set(m);
                              if (n.has(v)) n.delete(v);
                              else n.add(v);
                              return n;
                            })
                          }
                          className={[
                            "ed-label border px-3 py-2 transition-colors disabled:cursor-not-allowed",
                            off ? "border-white/25 text-white/35 line-through" : "border-white text-white hover:bg-white hover:text-black",
                          ].join(" ")}
                        >
                          {v}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => render(base, bpm, muted)}
                  disabled={!dirty || rendering}
                  className="ed-label inline-flex items-center gap-2 border border-white bg-white px-5 py-3.5 text-black transition-colors hover:bg-black hover:text-white disabled:opacity-30"
                >
                  {rendering ? "Rendering…" : "Apply changes"}
                </button>
                <p aria-live="polite" className="text-[0.8125rem] text-white/50">
                  {rendering ? "Rendering your new arrangement…" : dirty ? "Changes not yet applied." : ""}
                  {rendering && elapsed > 2 && <span aria-hidden="true"> {elapsed}s</span>}
                </p>
              </div>
            </div>

            {/* Legend */}
            <section aria-labelledby="legend" className="mt-16">
              <h3 id="legend" className="ed-label border-b border-black pb-4 text-[0.6875rem] tracking-[0.24em]">
                Your chart, as an ensemble
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[34rem] text-left text-[0.9375rem]">
                  <thead>
                    <tr className="ed-label text-black/40">
                      <th className="py-3 pr-4 font-medium">Planet</th>
                      <th className="py-3 pr-4 font-medium">Position</th>
                      <th className="py-3 pr-4 font-medium">Plays</th>
                      <th className="py-3 font-medium">Tone</th>
                    </tr>
                  </thead>
                  <tbody>
                    {chart.planets.map((p) => {
                      const synth = PLANET_SYNTH[p.name];
                      return (
                        <tr key={p.name} className={`border-t border-black/15 ${muted.has(p.name) ? "text-black/35" : ""}`}>
                          <td className="py-3.5 pr-4">
                            <span aria-hidden="true" className="mr-2 inline-block w-5 text-center">{p.symbol}</span>
                            {p.name}
                            {p.isRetrograde && <span className="ml-1.5 text-black/45" title="Retrograde">℞</span>}
                          </td>
                          <td className="py-3.5 pr-4 tabular-nums">{formatPosition(p)}</td>
                          <td className="py-3.5 pr-4">{synth ? ROLE_LABEL[synth.role] : "Shapes the variations"}</td>
                          <td className="py-3.5 capitalize text-black/55">{synth ? String(synth.oscillatorType).replace(/^(fm|am)/, "$1 ") : "—"}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>

            <div className="mt-14 flex flex-wrap items-center gap-6">
              <button type="button" onClick={reset} className="ed-label ed-link inline-flex items-center gap-2">
                <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.25} aria-hidden="true" /> Compose for someone else
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Upsell */}
      <section className="border-t border-black bg-black text-white">
        <div className={`${ED_CONTAINER} grid gap-8 py-16 md:grid-cols-12 md:items-end md:py-20`}>
          <div className="md:col-span-8">
            <p className="ed-label text-white/50">Go further</p>
            <p className="ed-display mt-4 text-[clamp(1.75rem,3.6vw,2.75rem)] tracking-[-0.02em]">
              Commission a full Quantumelodic symphony of your chart.
            </p>
            <p className="mt-5 max-w-[52ch] text-[0.9375rem] font-light leading-relaxed text-white/60">
              The Studio makes a sketch. The Quantumelodic engine goes further, with a commissioned composition and a written harmonic reading of your chart.
            </p>
          </div>
          <div className="flex flex-wrap gap-4 md:col-span-4 md:justify-end">
            <Link
              to="/quantumelodic"
              className="ed-label inline-flex items-center gap-2 border border-white bg-white px-6 py-4 text-black transition-colors hover:bg-black hover:text-white"
            >
              Quantumelodic <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.25} aria-hidden="true" />
            </Link>
            <Link to="/sound" className="ed-label inline-flex items-center gap-2 border border-white/40 px-6 py-4 transition-colors hover:border-white">
              All of Sound
            </Link>
          </div>
        </div>
      </section>
    </EdPage>
  );
}
