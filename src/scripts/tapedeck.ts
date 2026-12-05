/**
 * Tape-Deck-Logik (kein Framework, keine Fremd-Skripte).
 *
 * Audio: zwei <audio>-Elemente (Roh / Fertig), es spielt immer nur eins.
 * Beim Umschalten wird die Position übernommen → nahtloser Vergleich.
 * Die Datei wird einmal per fetch geladen und dient für beides:
 *   1. Blob-URL fürs <audio> (kein doppelter Download)
 *   2. Pegel-Analyse für die VU-Meter (OfflineAudioContext, gibt keinen Ton aus →
 *      funktioniert auch bei iPhone-Stummschalter)
 * iOS: Die Audio-Elemente werden beim ersten Tippen „entsperrt“ (stummes play()),
 * danach darf nach dem Laden ohne erneutes Tippen abgespielt werden.
 */

type Ver = 'roh' | 'fertig';
type Meta = { slug: string; title: string; genre: string; artist: string };
type Levels = { l: Float32Array; r: Float32Array; hop: number };
type Loaded = { url: string; levels: Levels | null };

const R_MIN = 19; // Radius leerer Wickel (SVG-Einheiten)
const R_MAX = 46; // Radius voller Wickel
const TAPE_SPEED = 55; // Bandgeschwindigkeit in SVG-Einheiten/s (nur Optik)
const VU_REF = -11; // dBFS RMS, das 0 VU entspricht
const VU_MIN = -20;
const VU_MAX = 3;
const NEEDLE_SPAN = 50;

const vuToAngle = (vu: number) => {
  const v = Math.max(VU_MIN - 2, Math.min(VU_MAX + 1.5, vu));
  const p = (10 ** (v / 20) - 10 ** (VU_MIN / 20)) / (10 ** (VU_MAX / 20) - 10 ** (VU_MIN / 20));
  return -NEEDLE_SPAN + 2 * NEEDLE_SPAN * p;
};

const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

async function decodeLevels(buf: ArrayBuffer): Promise<Levels | null> {
  try {
    const AC: typeof OfflineAudioContext | undefined =
      window.OfflineAudioContext || (window as unknown as { webkitOfflineAudioContext?: typeof OfflineAudioContext }).webkitOfflineAudioContext;
    if (!AC) return null;
    const rate = 11025; // reicht für Pegel, spart Speicher
    const ctx = new AC(2, rate, rate);
    const audio: AudioBuffer = await new Promise((res, rej) => {
      const p = ctx.decodeAudioData(buf, res, rej);
      if (p && typeof p.then === 'function') p.then(res, rej);
    });
    const hop = Math.round(audio.sampleRate * 0.05); // 50-ms-Fenster
    const calc = (data: Float32Array) => {
      const n = Math.ceil(data.length / hop);
      const out = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        let s = 0;
        const end = Math.min(data.length, (i + 1) * hop);
        for (let j = i * hop; j < end; j++) s += data[j] * data[j];
        out[i] = 10 * Math.log10(s / Math.max(1, end - i * hop) + 1e-10); // dBFS RMS
      }
      return out;
    };
    const l = calc(audio.getChannelData(0));
    const r = audio.numberOfChannels > 1 ? calc(audio.getChannelData(1)) : l;
    return { l, r, hop: hop / audio.sampleRate };
  } catch {
    return null;
  }
}

export function initTapeDeck(root: HTMLElement) {
  const samples: Meta[] = JSON.parse(root.dataset.samples || '[]');
  const silent = root.dataset.silent!;
  const deck = root.querySelector<HTMLElement>('[data-deck]')!;
  const bay = root.querySelector<HTMLElement>('[data-bay]')!;
  const bayCassettes = [...root.querySelectorAll<HTMLElement>('[data-bay-cassette]')];
  const loadingEl = root.querySelector<HTMLElement>('[data-loading]')!;
  const seek = root.querySelector<HTMLInputElement>('[data-seek]')!;
  const monitor = root.querySelector<HTMLButtonElement>('[data-monitor]')!;
  const playBtn = root.querySelector<HTMLButtonElement>('[data-action="play"]')!;
  const playLabel = root.querySelector<HTMLElement>('[data-play-label]')!;
  const iconPlay = root.querySelector<SVGElement>('[data-icon-play]')!;
  const iconPause = root.querySelector<SVGElement>('[data-icon-pause]')!;
  const digitStrips = [...root.querySelectorAll<HTMLElement>('[data-digit]')];
  const durationEl = root.querySelector<HTMLElement>('[data-duration]')!;
  const nowPlaying = root.querySelector<HTMLElement>('[data-nowplaying]')!;
  const rackBtns = [...root.querySelectorAll<HTMLButtonElement>('[data-rack]')];
  const needles = [...root.querySelectorAll<SVGGElement>('[data-needle]')];
  const peaks = [...root.querySelectorAll<SVGCircleElement>('[data-peak]')];

  const audios: Record<Ver, HTMLAudioElement> = { roh: new Audio(), fertig: new Audio() };
  Object.values(audios).forEach((a) => {
    a.preload = 'auto';
    a.setAttribute('playsinline', '');
  });

  let idx = 0;
  let ver: Ver = 'fertig';
  let playing = false;
  let unlocked = false;
  let seeking = false;
  let swapping = false;
  const cache = new Map<string, Promise<Loaded>>();
  const loadedFor: Record<Ver, string> = { roh: '', fertig: '' };

  // Spulen-Zustand für die sichtbare Kassette
  let angleL = 0;
  let angleR = 0;
  let windBoost = 0; // >0 = schnelles Spulen (FF/REW, Laden)
  const needleState = [VU_MIN - 2, VU_MIN - 2];
  let fakeSeed = 0;

  const active = () => audios[ver];
  const keyOf = (i: number, v: Ver) => `${samples[i].slug}-${v}`;
  const srcOf = (i: number, v: Ver) => `/audio/${samples[i].slug}-${v}.mp3`;

  function load(i: number, v: Ver): Promise<Loaded> {
    const key = keyOf(i, v);
    let p = cache.get(key);
    if (!p) {
      p = (async () => {
        try {
          const res = await fetch(srcOf(i, v));
          if (!res.ok) throw new Error(String(res.status));
          const buf = await res.arrayBuffer();
          const url = URL.createObjectURL(new Blob([buf], { type: 'audio/mpeg' }));
          const levels = await decodeLevels(buf);
          return { url, levels };
        } catch {
          return { url: srcOf(i, v), levels: null }; // Fallback: direkt streamen, Nadeln simuliert
        }
      })();
      cache.set(key, p);
    }
    return p;
  }

  async function attach(v: Ver) {
    const key = keyOf(idx, v);
    if (loadedFor[v] === key) return;
    const { url } = await load(idx, v);
    if (keyOf(idx, v) !== key) return; // inzwischen andere Kassette
    audios[v].src = url;
    loadedFor[v] = key;
    await new Promise<void>((res) => {
      if (audios[v].readyState >= 1) return res();
      audios[v].addEventListener('loadedmetadata', () => res(), { once: true });
      audios[v].addEventListener('error', () => res(), { once: true });
    });
  }

  function unlock() {
    if (unlocked) return;
    unlocked = true;
    Object.values(audios).forEach((a) => {
      if (a.src) return;
      a.src = silent;
      a.play().then(() => { if (a.src === silent) a.pause(); }).catch(() => {});
    });
  }

  // ── UI-Helfer ──
  const fmt = (t: number) => (isFinite(t) && t > 0 ? `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}` : '–:––');

  function setCounter(t: number) {
    const s = Math.max(0, Math.floor(t));
    const m = Math.min(99, Math.floor(s / 60));
    const d = [Math.floor(m / 10), m % 10, Math.floor((s % 60) / 10), s % 10];
    digitStrips.forEach((el, i) => (el.style.transform = `translateY(${-d[i] * 10}%)`));
  }

  function setPlayingUI() {
    playBtn.setAttribute('aria-pressed', String(playing));
    playLabel.textContent = playing ? 'Pause' : 'Play';
    iconPlay.classList.toggle('hidden', playing);
    iconPause.classList.toggle('hidden', !playing);
    root.classList.toggle('is-on', playing);
  }

  function setMonitorUI() {
    monitor.setAttribute('aria-checked', String(ver === 'fertig'));
    monitor.setAttribute('aria-label', ver === 'fertig' ? 'Version: Fertig. Tippen für Roh.' : 'Version: Roh. Tippen für Fertig.');
  }

  function setNowPlaying() {
    const s = samples[idx];
    nowPlaying.textContent = `${String(idx + 1).padStart(2, '0')} — ${s.title}${s.artist ? ` · ${s.artist}` : ''} · ${s.genre}`;
  }

  function progress() {
    const a = active();
    return a.duration && isFinite(a.duration) ? Math.min(1, a.currentTime / a.duration) : 0;
  }

  function cassetteEls() {
    const el = bayCassettes[idx];
    return {
      reelL: el.querySelector<SVGGElement>('[data-reel="l"]')!,
      reelR: el.querySelector<SVGGElement>('[data-reel="r"]')!,
      packL: el.querySelector<SVGCircleElement>('[data-pack="l"]')!,
      packR: el.querySelector<SVGCircleElement>('[data-pack="r"]')!,
    };
  }

  function drawReels(p: number) {
    const { reelL, reelR, packL, packR } = cassetteEls();
    const rl = Math.sqrt(R_MIN ** 2 + (1 - p) * (R_MAX ** 2 - R_MIN ** 2));
    const rr = Math.sqrt(R_MIN ** 2 + p * (R_MAX ** 2 - R_MIN ** 2));
    packL.setAttribute('r', rl.toFixed(1));
    packR.setAttribute('r', rr.toFixed(1));
    reelL.setAttribute('transform', `rotate(${angleL.toFixed(1)} 150 133)`);
    reelR.setAttribute('transform', `rotate(${angleR.toFixed(1)} 250 133)`);
    return [rl, rr];
  }

  function drawSeek() {
    if (seeking) return;
    const p = progress();
    seek.value = String(Math.round(p * 1000));
    seek.style.setProperty('--p', `${p * 100}%`);
  }

  // ── Animationsschleife (läuft nur, wenn etwas passiert) ──
  let raf = 0;
  let last = 0;
  function loop(now: number) {
    const dt = Math.min(0.1, (now - (last || now)) / 1000);
    last = now;
    const p = progress();
    const [rl, rr] = drawReels(p);
    const motion = !reduceMotion();

    // Spulen: konstante Bandgeschwindigkeit → kleine Wickel drehen schneller
    const speed = (playing ? TAPE_SPEED : 0) + windBoost * 900;
    if (motion && speed) {
      const dir = windBoost < 0 ? -1 : 1;
      const sp = Math.abs(speed);
      angleL += ((sp / rl) * dt * 180) / Math.PI * dir;
      angleR += ((sp / rr) * dt * 180) / Math.PI * dir;
    }
    if (windBoost !== 0) windBoost *= Math.pow(0.02, dt); // ausklingen
    if (Math.abs(windBoost) < 0.01) windBoost = 0;

    // VU-Nadeln
    const a = active();
    const loaded = cache.get(keyOf(idx, ver));
    let targets = [VU_MIN - 2, VU_MIN - 2];
    if (playing) {
      const lv = levelsNow.get(keyOf(idx, ver));
      if (lv) {
        const i = Math.min(lv.l.length - 1, Math.floor(a.currentTime / lv.hop));
        targets = [lv.l[i] - VU_REF, lv.r[i] - VU_REF];
      } else if (loaded) {
        // Fallback ohne Analyse: simulierte Bewegung (Fertig lauter als Roh)
        fakeSeed += dt * 7;
        const base = ver === 'fertig' ? -1 : -9;
        targets = [base + Math.sin(fakeSeed) * 2.5 + Math.sin(fakeSeed * 2.7) * 1.5, base + Math.cos(fakeSeed * 1.3) * 2.5 + Math.sin(fakeSeed * 3.1) * 1.5];
      }
    }
    let moving = false;
    targets.forEach((t, ch) => {
      const cur = needleState[ch];
      const tau = t > cur ? 0.09 : 0.22; // VU-Ballistik: schneller Anstieg, langsamer Rückfall
      const next = motion ? cur + (t - cur) * (1 - Math.exp(-dt / tau)) : t;
      needleState[ch] = next;
      if (Math.abs(next - t) > 0.05) moving = true;
      needles[ch].setAttribute('transform', `rotate(${vuToAngle(next).toFixed(2)} 100 142)`);
      peaks[ch].classList.toggle('on', playing && next > 1);
    });

    if (playing) setCounter(a.currentTime);
    drawSeek();

    if (playing || windBoost !== 0 || moving) raf = requestAnimationFrame(loop);
    else { raf = 0; last = 0; }
  }
  const levelsNow = new Map<string, Levels>();
  function kick() {
    if (!raf) raf = requestAnimationFrame(loop);
  }

  // ── Aktionen ──
  async function ensureLoaded() {
    const key = keyOf(idx, ver);
    if (loadedFor[ver] === key) return;
    loadingEl.hidden = false;
    windBoost = 0.25;
    kick();
    await attach(ver);
    const l = await load(idx, ver);
    if (l.levels) levelsNow.set(key, l.levels);
    loadingEl.hidden = true;
    // andere Version im Hintergrund vorbereiten
    const other: Ver = ver === 'fertig' ? 'roh' : 'fertig';
    const i = idx;
    attach(other).then(() => load(i, other)).then((o) => o.levels && levelsNow.set(keyOf(i, other), o.levels));
  }

  async function play() {
    unlock();
    playing = true;
    setPlayingUI();
    kick();
    const myIdx = idx;
    await ensureLoaded();
    if (!playing || myIdx !== idx) return;
    durationEl.textContent = `/ ${fmt(active().duration)}`;
    try {
      await active().play();
    } catch {
      playing = false;
      setPlayingUI();
    }
    kick();
  }

  function pause() {
    Object.values(audios).forEach((a) => a.pause());
    playing = false;
    setPlayingUI();
    kick();
  }

  function setTime(t: number) {
    Object.values(audios).forEach((a) => {
      if (a.readyState >= 1) {
        try { a.currentTime = Math.max(0, Math.min(t, (a.duration || t) - 0.05)); } catch { /* ignorieren */ }
      }
    });
    setCounter(t);
    kick();
  }

  async function switchVersion() {
    unlock();
    const from = active();
    const next: Ver = ver === 'fertig' ? 'roh' : 'fertig';
    ver = next;
    setMonitorUI();
    const to = audios[next];
    if (playing) {
      if (loadedFor[next] !== keyOf(idx, next)) {
        from.pause();
        const t = from.currentTime;
        await ensureLoaded();
        try { to.currentTime = t; } catch { /* */ }
      } else {
        try { to.currentTime = from.currentTime; } catch { /* */ }
      }
      try {
        await to.play();
        if (Math.abs(to.currentTime - from.currentTime) > 0.12) to.currentTime = from.currentTime;
      } catch { /* */ }
      if (from !== to) from.pause();
    } else if (loadedFor[next] === keyOf(idx, next)) {
      try { to.currentTime = from.currentTime; } catch { /* */ }
    }
    kick();
  }

  async function selectCassette(i: number) {
    if (i === idx || swapping) return;
    swapping = true;
    unlock();
    const wasPlaying = playing;
    pause();
    rackBtns.forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
    const out = bayCassettes[idx];
    const inn = bayCassettes[i];
    const motion = !reduceMotion();
    if (motion && out.animate) {
      await out.animate(
        [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-118%) rotateX(28deg)', opacity: 0.2 }],
        { duration: 320, easing: 'cubic-bezier(.5,0,.75,0)', fill: 'forwards' },
      ).finished.catch(() => {});
    }
    out.hidden = true;
    out.getAnimations?.().forEach((a) => a.cancel());
    idx = i;
    angleL = angleR = 0;
    inn.hidden = false;
    setTime(0);
    drawReels(0);
    setCounter(0);
    durationEl.textContent = '/ –:––';
    setNowPlaying();
    if (motion && inn.animate) {
      await inn.animate(
        [{ transform: 'translateY(-118%) rotateX(28deg)', opacity: 0.2 }, { transform: 'translateY(3%)', opacity: 1, offset: 0.75 }, { transform: 'none', opacity: 1 }],
        { duration: 520, easing: 'cubic-bezier(.2,.8,.3,1)' },
      ).finished.catch(() => {});
    }
    swapping = false;
    if (wasPlaying) play();
    else ensureLoaded();
  }

  // ── Events ──
  playBtn.addEventListener('click', () => (playing ? pause() : play()));
  root.querySelector('[data-action="stop"]')!.addEventListener('click', () => {
    pause();
    windBoost = -0.4; // kurz zurückspulen-Optik
    setTime(0);
  });
  root.querySelector('[data-action="rew"]')!.addEventListener('click', () => {
    windBoost = -0.6;
    setTime(active().currentTime - 10);
  });
  root.querySelector('[data-action="ff"]')!.addEventListener('click', () => {
    windBoost = 0.6;
    setTime(active().currentTime + 10);
  });
  monitor.addEventListener('click', switchVersion);
  rackBtns.forEach((b) =>
    b.addEventListener('click', () => {
      selectCassette(Number(b.dataset.rack));
      if (window.innerWidth < 768) deck.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'center' });
    }),
  );
  bay.addEventListener('click', () => (playing ? pause() : play()));

  seek.addEventListener('input', () => {
    seeking = true;
    const a = active();
    seek.style.setProperty('--p', `${Number(seek.value) / 10}%`);
    if (a.duration) setCounter((Number(seek.value) / 1000) * a.duration);
    windBoost = 0.15;
    kick();
  });
  seek.addEventListener('change', () => {
    const a = active();
    seeking = false;
    if (a.duration) setTime((Number(seek.value) / 1000) * a.duration);
  });

  Object.values(audios).forEach((a) =>
    a.addEventListener('ended', () => {
      if (a !== active()) return;
      pause();
      windBoost = -0.8;
      setTime(0);
    }),
  );

  // 3D-Neigung mit Maus (nur Desktop mit echtem Zeiger)
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && !reduceMotion()) {
    const stage = deck;
    stage.addEventListener('pointermove', (e) => {
      const r = stage.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      deck.classList.add('is-tilting');
      deck.style.setProperty('--ry', `${(x * 7).toFixed(2)}deg`);
      deck.style.setProperty('--rx', `${(-11 + y * 5).toFixed(2)}deg`);
    });
    stage.addEventListener('pointerleave', () => {
      deck.classList.remove('is-tilting');
      deck.style.removeProperty('--rx');
      deck.style.removeProperty('--ry');
    });
  }

  // Start
  setMonitorUI();
  setNowPlaying();
  setCounter(0);
  drawReels(0);
  needles.forEach((n) => n.setAttribute('transform', `rotate(${vuToAngle(VU_MIN - 2)} 100 142)`));
}
