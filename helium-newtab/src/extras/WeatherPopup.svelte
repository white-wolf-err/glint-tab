<script lang="ts">
    import { onMount } from "svelte";
    import { t } from "../i18n";
    import { pop } from "../motion";
    import { describe, type Weather } from "../weather";
    import WeatherIcon from "../WeatherIcon.svelte";

    type Props = {
        weather: Weather;
        city: string;
        fahrenheit: boolean;
        onclose: () => void;
    };
    let { weather, city, fahrenheit, onclose }: Props = $props();

    type HourPoint = { label: string; temp: number; code: number; day: boolean; rain: number };
    type DayPoint = { label: string; high: number; low: number; code: number; rain: number };
    type Forecast = {
        hourly: HourPoint[];
        daily: DayPoint[];
        sunrise?: string;
        sunset?: string;
        uv?: number;
    };

    const CACHE_KEY = "weather-ext-v1";
    const TTL = 15 * 60 * 1000;

    let forecast = $state<Forecast | null>(null);
    let loading = $state(false);
    let root: HTMLElement | undefined = $state();
    let fxCanvas: HTMLCanvasElement | undefined = $state();
    let cardSize = $state({ w: 376, h: 480 });

    const info = $derived(describe(weather.code));
    const localHour = $derived(
        typeof weather.hour === "number" ? weather.hour : weather.day ? 13.5 : 22,
    );
    const isGolden = $derived(weather.day && ((localHour >= 5.3 && localHour <= 7.8) || (localHour >= 16.5 && localHour <= 19.2)));

    type Scene = "clear-day" | "clear-night" | "partly" | "overcast" | "fog" | "rain" | "storm" | "snow";
    const scene = $derived.by<Scene>(() => {
        const c = weather.code;
        if (c === 0 || c === 1) return weather.day ? "clear-day" : "clear-night";
        if (c === 2) return "partly";
        if (c === 3) return "overcast";
        if (c <= 48) return "fog";
        if ((c >= 71 && c <= 77) || c === 85 || c === 86) return "snow";
        if (c >= 95) return "storm";
        return "rain";
    });

    const fmtClock = (iso: unknown) => {
        if (typeof iso !== "string") return undefined;
        const m = /T(\d\d:\d\d)/.exec(iso);
        return m ? m[1] : undefined;
    };

    async function loadForecast() {
        const key = `${city.trim().toLowerCase()}|${fahrenheit}`;
        try {
            const cached = JSON.parse(localStorage.getItem(CACHE_KEY) ?? "null");
            if (cached?.key === key && Date.now() - cached.at < TTL && cached.data) {
                forecast = cached.data;
                return;
            }
        } catch {}
        if (!city.trim()) return;
        loading = true;
        try {
            const geo = new URL("https://geocoding-api.open-meteo.com/v1/search");
            geo.searchParams.set("name", city.trim());
            geo.searchParams.set("count", "1");
            const geoRes = await (await fetch(geo, { signal: AbortSignal.timeout(7000) })).json();
            const place = geoRes?.results?.[0];
            if (!place) return;

            const url = new URL("https://api.open-meteo.com/v1/forecast");
            url.searchParams.set("latitude", String(place.latitude));
            url.searchParams.set("longitude", String(place.longitude));
            url.searchParams.set("hourly", "temperature_2m,weather_code,is_day,precipitation_probability");
            url.searchParams.set("daily", "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset,uv_index_max");
            url.searchParams.set("forecast_days", "5");
            url.searchParams.set("timezone", "auto");
            if (fahrenheit) url.searchParams.set("temperature_unit", "fahrenheit");

            const data = await (await fetch(url, { signal: AbortSignal.timeout(8000) })).json();
            const nowHour = Math.floor(weather.hour ?? new Date().getHours());
            const hourly: HourPoint[] = [];
            const times: string[] = data?.hourly?.time ?? [];
            let startIdx = times.findIndex((ts) => {
                const m = /T(\d\d):/.exec(ts);
                return m ? Number(m[1]) >= nowHour : false;
            });
            if (startIdx < 0) startIdx = 0;
            for (let i = startIdx; i < Math.min(startIdx + 6, times.length); i++) {
                const hh = /T(\d\d):/.exec(times[i])?.[1] ?? "00";
                hourly.push({
                    label: i === startIdx ? t("wx_now") : `${hh}:00`,
                    temp: Math.round(data.hourly.temperature_2m[i] ?? 0),
                    code: Number(data.hourly.weather_code[i] ?? 0),
                    day: data.hourly.is_day[i] === 1,
                    rain: Math.round(data.hourly.precipitation_probability?.[i] ?? 0),
                });
            }

            const daily: DayPoint[] = [];
            const dTimes: string[] = data?.daily?.time ?? [];
            for (let i = 0; i < Math.min(5, dTimes.length); i++) {
                const dt = new Date(dTimes[i] + "T12:00:00");
                daily.push({
                    label: i === 0 ? t("wx_today") : dt.toLocaleDateString([], { weekday: "short" }),
                    high: Math.round(data.daily.temperature_2m_max[i] ?? 0),
                    low: Math.round(data.daily.temperature_2m_min[i] ?? 0),
                    code: Number(data.daily.weather_code[i] ?? 0),
                    rain: Math.round(data.daily.precipitation_probability_max?.[i] ?? 0),
                });
            }

            const built: Forecast = {
                hourly,
                daily,
                sunrise: fmtClock(data?.daily?.sunrise?.[0]),
                sunset: fmtClock(data?.daily?.sunset?.[0]),
                uv: typeof data?.daily?.uv_index_max?.[0] === "number" ? Math.round(data.daily.uv_index_max[0]) : undefined,
            };
            forecast = built;
            try {
                localStorage.setItem(CACHE_KEY, JSON.stringify({ key, at: Date.now(), data: built }));
            } catch {}
        } catch {
            // graceful fallback to current weather only
        } finally {
            loading = false;
        }
    }

    // Build reusable soft multi-lobe volumetric cloud sprites once per scene tone
    type CloudLobe = { ox: number; oy: number; r: number };
    type CloudSprite = { x: number; y: number; scale: number; speed: number; alpha: number; layer: number; lobes: CloudLobe[] };

    function makeCloudLobes(seed: number): CloudLobe[] {
        let s = seed * 9301 + 49297;
        const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
        const lobes: CloudLobe[] = [];
        // Flat soft base + billowing sunlit top puffs (realistic cumulus silhouette)
        const count = 9 + Math.floor(rnd() * 5);
        for (let i = 0; i < count; i++) {
            const tPos = (i / (count - 1)) * 2 - 1; // -1..1
            const arch = 1 - tPos * tPos * 0.72;
            lobes.push({
                ox: tPos * 76 + (rnd() - 0.5) * 18,
                oy: (rnd() - 0.5) * 16 - arch * 18,
                r: (26 + rnd() * 24) * (0.65 + arch * 0.5),
            });
        }
        return lobes;
    }

    function drawVolumetricCloud(
        ctx: CanvasRenderingContext2D,
        x: number,
        y: number,
        scale: number,
        alpha: number,
        lobes: CloudLobe[],
        topRgb: [number, number, number],
        midRgb: [number, number, number],
        baseRgb: [number, number, number],
        glow = 0,
    ) {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(scale, scale * 0.82);

        // Pass 1: shadowed underside (depth)
        for (const l of lobes) {
            const r = l.r * 1.12;
            const g = ctx.createRadialGradient(l.ox, l.oy + r * 0.28, r * 0.08, l.ox, l.oy + r * 0.14, r);
            g.addColorStop(0, `rgba(${baseRgb[0]},${baseRgb[1]},${baseRgb[2]},${alpha * 0.62})`);
            g.addColorStop(0.65, `rgba(${baseRgb[0]},${baseRgb[1]},${baseRgb[2]},${alpha * 0.22})`);
            g.addColorStop(1, `rgba(${baseRgb[0]},${baseRgb[1]},${baseRgb[2]},0)`);
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(l.ox, l.oy + r * 0.14, r, 0, Math.PI * 2);
            ctx.fill();
        }

        // Pass 2: soft mid body
        for (const l of lobes) {
            const g = ctx.createRadialGradient(l.ox, l.oy - l.r * 0.12, l.r * 0.05, l.ox, l.oy, l.r);
            g.addColorStop(0, `rgba(${midRgb[0]},${midRgb[1]},${midRgb[2]},${alpha * 0.72})`);
            g.addColorStop(0.6, `rgba(${midRgb[0]},${midRgb[1]},${midRgb[2]},${alpha * 0.28})`);
            g.addColorStop(1, `rgba(${midRgb[0]},${midRgb[1]},${midRgb[2]},0)`);
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(l.ox, l.oy, l.r, 0, Math.PI * 2);
            ctx.fill();
        }

        // Pass 3: sunlit upper rim highlight (or lightning under-illumination)
        const hr = Math.min(255, topRgb[0] + Math.round(glow * 120));
        const hg = Math.min(255, topRgb[1] + Math.round(glow * 125));
        const hb = Math.min(255, topRgb[2] + Math.round(glow * 135));
        for (const l of lobes) {
            const r = l.r * 0.85;
            const g = ctx.createRadialGradient(l.ox - r * 0.16, l.oy - r * 0.34, r * 0.04, l.ox, l.oy - r * 0.18, r);
            g.addColorStop(0, `rgba(${hr},${hg},${hb},${Math.min(1, alpha * (0.68 + glow * 0.45))})`);
            g.addColorStop(0.55, `rgba(${hr},${hg},${hb},${alpha * 0.2})`);
            g.addColorStop(1, `rgba(${hr},${hg},${hb},0)`);
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(l.ox, l.oy - r * 0.18, r, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }

    function drawBolt(ctx: CanvasRenderingContext2D, w: number, h: number, startX: number, strength: number, seed: number) {
        let s = seed;
        const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
        const pts: [number, number][] = [[startX * w, 0]];
        let cx = startX * w;
        let cy = 0;
        while (cy < h * 0.72) {
            cy += 24 + rnd() * 34;
            cx += (rnd() - 0.5) * 44;
            pts.push([cx, cy]);
        }
        ctx.save();
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        // Outer electric bloom
        ctx.strokeStyle = `rgba(170, 210, 255, ${strength * 0.5})`;
        ctx.lineWidth = 7;
        ctx.beginPath();
        pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
        ctx.stroke();
        // Crisp hot core
        ctx.strokeStyle = `rgba(245, 250, 255, ${strength})`;
        ctx.lineWidth = 2;
        ctx.stroke();
        // Secondary fork
        const branchAt = Math.min(pts.length - 2, 2 + Math.floor(rnd() * 3));
        const [bx0, by0] = pts[branchAt];
        ctx.lineWidth = 1.1;
        ctx.strokeStyle = `rgba(220, 238, 255, ${strength * 0.75})`;
        ctx.beginPath();
        ctx.moveTo(bx0, by0);
        let bx = bx0;
        let by = by0;
        for (let k = 0; k < 4; k++) {
            bx += (rnd() > 0.3 ? 1 : -1) * (12 + rnd() * 20);
            by += 18 + rnd() * 22;
            ctx.lineTo(bx, by);
        }
        ctx.stroke();
        ctx.restore();
    }

    onMount(() => {
        void loadForecast();

        const ro = root
            ? new ResizeObserver((entries) => {
                  const r = entries[0]?.contentRect;
                  if (r && r.width > 0 && r.height > 0) {
                      cardSize = { w: Math.ceil(r.width), h: Math.ceil(r.height) };
                  }
              })
            : null;
        if (root && ro) ro.observe(root);

        const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
        const ctx = fxCanvas?.getContext("2d");
        let gone = false;
        let raf = 0;

        // Pre-seed deterministic multi-layer cloud banks filling the entire card height (0..1)
        const clouds: CloudSprite[] = Array.from({ length: 11 }, (_, i) => {
            const layer = i < 4 ? 0 : i < 8 ? 1 : 2;
            return {
                x: (i / 10) * 1.45 - 0.22,
                y: 0.08 + ((i * 0.27) % 0.86),
                scale: layer === 0 ? 1.55 : layer === 1 ? 1.15 : 0.88,
                speed: layer === 0 ? 0.011 : layer === 1 ? 0.019 : 0.028,
                alpha: layer === 0 ? 0.42 : layer === 1 ? 0.56 : 0.64,
                layer,
                lobes: makeCloudLobes(i + 17),
            };
        });

        const stars = Array.from({ length: 72 }, (_, i) => ({
            x: Math.random(),
            y: Math.random() * 0.92,
            r: 0.55 + Math.random() * 1.45,
            speed: 1.2 + Math.random() * 2.6,
            phase: i * 0.9,
            warm: Math.random() < 0.22,
        }));

        const drops = Array.from({ length: 110 }, (_, i) => ({
            x: Math.random() * 1.25,
            y: Math.random(),
            z: 0.35 + Math.random() * 0.65,
            phase: i * 1.3,
        }));

        const flakes = Array.from({ length: 90 }, (_, i) => ({
            x: Math.random(),
            y: Math.random(),
            z: 0.3 + Math.random() * 0.7,
            phase: i * 0.77,
        }));

        const motes = Array.from({ length: 28 }, (_, i) => ({
            x: Math.random(),
            y: Math.random(),
            r: 1 + Math.random() * 2.2,
            vy: 0.008 + Math.random() * 0.014,
            phase: i * 1.1,
        }));

        const splashes: { x: number; age: number; maxR: number }[] = [];
        const moonCanvas = document.createElement("canvas");
        moonCanvas.width = 64;
        moonCanvas.height = 64;
        const mctx = moonCanvas.getContext("2d");
        if (mctx) {
            mctx.fillStyle = "rgba(235, 242, 255, 0.92)";
            mctx.beginPath();
            mctx.arc(32, 32, 16, 0, Math.PI * 2);
            mctx.fill();
            mctx.globalCompositeOperation = "destination-out";
            mctx.beginPath();
            mctx.arc(39, 28, 14.5, 0, Math.PI * 2);
            mctx.fill();
        }
        let lastTs = performance.now();
        let time = 0;
        let boltAlpha = 0;
        let boltX = 0.62;
        let boltSeed = 42;
        let nextBolt = 2.6;
        let meteorT = -1;
        let nextMeteor = 4.5;

        const render = (ts: number) => {
            if (gone || !ctx || !fxCanvas) return;
            const dt = Math.min(0.05, (ts - lastTs) / 1000);
            lastTs = ts;
            if (!reduced) time += dt;

            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            const w = cardSize.w;
            const h = cardSize.h;
            const pw = Math.round(w * dpr);
            const ph = Math.round(h * dpr);
            if (fxCanvas.width !== pw || fxCanvas.height !== ph) {
                fxCanvas.width = pw;
                fxCanvas.height = ph;
            }
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            const s = scene;
            const night = !weather.day;
            const golden = isGolden;

            // 1. Full-window living atmospheric sky gradient
            const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
            if (s === "clear-day") {
                if (golden) {
                    skyGrad.addColorStop(0, "#1d3b72");
                    skyGrad.addColorStop(0.55, "#486ba3");
                    skyGrad.addColorStop(1, "#c97c4c");
                } else {
                    skyGrad.addColorStop(0, "#124b94");
                    skyGrad.addColorStop(0.52, "#2474c4");
                    skyGrad.addColorStop(1, "#4c98d8");
                }
            } else if (s === "clear-night") {
                skyGrad.addColorStop(0, "#050a1e");
                skyGrad.addColorStop(0.55, "#0d183d");
                skyGrad.addColorStop(1, "#1c2d62");
            } else if (s === "partly") {
                if (night) {
                    skyGrad.addColorStop(0, "#0b1430");
                    skyGrad.addColorStop(0.55, "#192954");
                    skyGrad.addColorStop(1, "#253a6e");
                } else if (golden) {
                    skyGrad.addColorStop(0, "#243b6b");
                    skyGrad.addColorStop(0.55, "#5c668f");
                    skyGrad.addColorStop(1, "#b87a58");
                } else {
                    skyGrad.addColorStop(0, "#1a4d8f");
                    skyGrad.addColorStop(0.48, "#2c6fb3");
                    skyGrad.addColorStop(1, "#477fb4");
                }
            } else if (s === "overcast") {
                skyGrad.addColorStop(0, night ? "#121a2d" : "#2f4059");
                skyGrad.addColorStop(0.55, night ? "#1c2740" : "#445773");
                skyGrad.addColorStop(1, night ? "#131b2e" : "#2d3c52");
            } else if (s === "fog") {
                skyGrad.addColorStop(0, night ? "#1a2436" : "#425268");
                skyGrad.addColorStop(0.5, night ? "#29354a" : "#5e7087");
                skyGrad.addColorStop(1, night ? "#1a2230" : "#3a495c");
            } else if (s === "rain") {
                skyGrad.addColorStop(0, night ? "#0e192e" : "#243952");
                skyGrad.addColorStop(0.5, night ? "#182842" : "#314c6b");
                skyGrad.addColorStop(1, night ? "#0c1424" : "#1d2f45");
            } else if (s === "storm") {
                skyGrad.addColorStop(0, "#0b1121");
                skyGrad.addColorStop(0.48, "#16213b");
                skyGrad.addColorStop(1, "#0d1529");
            } else {
                // snow
                skyGrad.addColorStop(0, night ? "#172642" : "#3b567a");
                skyGrad.addColorStop(0.55, night ? "#2a3e61" : "#5f7ea3");
                skyGrad.addColorStop(1, night ? "#1c2d4a" : "#3d5778");
            }
            ctx.fillStyle = skyGrad;
            ctx.fillRect(0, 0, w, h);

            // 2. Celestial glow (Sun + crepuscular rays OR Moon + twinkling stars)
            if (s === "clear-day" || (s === "partly" && !night)) {
                const sx = w * 0.84;
                const sy = h * 0.14;
                const corona = ctx.createRadialGradient(sx, sy, 8, sx, sy, w * 0.92);
                corona.addColorStop(0, golden ? "rgba(255, 224, 150, 0.72)" : "rgba(255, 245, 200, 0.56)");
                corona.addColorStop(0.22, golden ? "rgba(255, 175, 95, 0.28)" : "rgba(255, 228, 150, 0.18)");
                corona.addColorStop(1, "rgba(255, 220, 140, 0)");
                ctx.fillStyle = corona;
                ctx.fillRect(0, 0, w, h);

                // Subtle rotating diagonal sun rays spanning full window
                ctx.save();
                ctx.translate(sx, sy);
                for (let r = 0; r < 5; r++) {
                    const ang = 2.0 + r * 0.23 + Math.sin(time * 0.25 + r) * 0.04;
                    ctx.save();
                    ctx.rotate(ang);
                    const rayGrad = ctx.createLinearGradient(0, 0, h * 1.15, 0);
                    rayGrad.addColorStop(0, "rgba(255, 246, 210, 0.12)");
                    rayGrad.addColorStop(1, "rgba(255, 246, 210, 0)");
                    ctx.fillStyle = rayGrad;
                    ctx.beginPath();
                    ctx.moveTo(0, -14);
                    ctx.lineTo(h * 1.15, -62);
                    ctx.lineTo(h * 1.15, 62);
                    ctx.lineTo(0, 14);
                    ctx.closePath();
                    ctx.fill();
                    ctx.restore();
                }
                ctx.restore();

                // Sun disc
                if (s === "clear-day") {
                    const disc = ctx.createRadialGradient(sx, sy, 2, sx, sy, 34);
                    disc.addColorStop(0, "rgba(255, 252, 232, 0.96)");
                    disc.addColorStop(0.55, "rgba(255, 224, 130, 0.72)");
                    disc.addColorStop(1, "rgba(255, 200, 90, 0)");
                    ctx.fillStyle = disc;
                    ctx.beginPath();
                    ctx.arc(sx, sy, 34, 0, Math.PI * 2);
                    ctx.fill();
                }
            }

            if (s === "clear-night" || (s === "partly" && night)) {
                for (const st of stars) {
                    const tw = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(time * st.speed + st.phase));
                    ctx.fillStyle = st.warm
                        ? `rgba(255, 235, 195, ${tw * 0.9})`
                        : `rgba(220, 235, 255, ${tw * 0.9})`;
                    ctx.beginPath();
                    ctx.arc(st.x * w, st.y * h, st.r, 0, Math.PI * 2);
                    ctx.fill();
                }
                // Soft moonlight halo (placed in open sky between temperature and weather icon)
                const mx = w * 0.58;
                const my = h * 0.11;
                const mg = ctx.createRadialGradient(mx, my, 4, mx, my, 125);
                mg.addColorStop(0, "rgba(210, 226, 255, 0.30)");
                mg.addColorStop(1, "rgba(180, 205, 255, 0)");
                ctx.fillStyle = mg;
                ctx.beginPath();
                ctx.arc(mx, my, 125, 0, Math.PI * 2);
                ctx.fill();
                // Crescent moon drawn from cached offscreen canvas so sky gradient is untouched
                if (s === "clear-night") {
                    ctx.drawImage(moonCanvas, mx - 32, my - 32);
                }
                // Occasional shooting star across night sky
                if (!reduced && s === "clear-night") {
                    nextMeteor -= dt;
                    if (nextMeteor <= 0 && meteorT < 0) {
                        meteorT = 0;
                        nextMeteor = 6 + Math.random() * 6;
                    }
                    if (meteorT >= 0) {
                        meteorT += dt * 1.9;
                        const mx0 = w * (0.15 + meteorT * 0.55);
                        const my0 = h * (0.06 + meteorT * 0.28);
                        const sg = ctx.createLinearGradient(mx0, my0, mx0 - 54, my0 - 28);
                        sg.addColorStop(0, `rgba(255,255,255,${Math.max(0, 1 - meteorT)})`);
                        sg.addColorStop(1, "rgba(255,255,255,0)");
                        ctx.strokeStyle = sg;
                        ctx.lineWidth = 1.6;
                        ctx.beginPath();
                        ctx.moveTo(mx0, my0);
                        ctx.lineTo(mx0 - 54, my0 - 28);
                        ctx.stroke();
                        if (meteorT >= 1) meteorT = -1;
                    }
                }
            }

            // 3. Thunderstorm bolt & cloud glow timing
            if (s === "storm" && !reduced) {
                nextBolt -= dt;
                if (nextBolt <= 0) {
                    boltAlpha = 1;
                    boltX = 0.2 + Math.random() * 0.62;
                    boltSeed = Math.floor(Math.random() * 99999) + 1;
                    nextBolt = 2.8 + Math.random() * 4.2;
                }
                boltAlpha = Math.max(0, boltAlpha - dt * 2.8);
            }

            // 4. Full-card drifting multi-layer volumetric clouds (top to bottom!)
            if (s !== "clear-day" && s !== "clear-night") {
                const pal: { top: [number, number, number]; mid: [number, number, number]; base: [number, number, number]; alphaMul: number; count: number } =
                    s === "partly"
                        ? night
                            ? { top: [125, 148, 198], mid: [58, 76, 118], base: [24, 34, 62], alphaMul: 0.72, count: 7 }
                            : golden
                              ? { top: [255, 224, 185], mid: [204, 172, 168], base: [92, 92, 128], alphaMul: 0.9, count: 8 }
                              : { top: [255, 255, 255], mid: [222, 234, 248], base: [122, 148, 184], alphaMul: 0.92, count: 8 }
                        : s === "overcast"
                          ? night
                              ? { top: [92, 108, 138], mid: [54, 66, 92], base: [24, 32, 48], alphaMul: 0.95, count: 11 }
                              : { top: [206, 218, 232], mid: [148, 164, 184], base: [82, 98, 120], alphaMul: 0.95, count: 11 }
                          : s === "fog"
                            ? { top: [215, 226, 238], mid: [172, 188, 206], base: [110, 126, 148], alphaMul: 0.58, count: 11 }
                            : s === "storm"
                              ? { top: [96, 114, 146], mid: [48, 60, 86], base: [18, 24, 42], alphaMul: 0.96, count: 11 }
                              : s === "snow"
                                ? { top: [232, 240, 250], mid: [176, 196, 220], base: [108, 128, 158], alphaMul: 0.65, count: 9 }
                                : { top: [130, 152, 182], mid: [72, 92, 122], base: [30, 44, 68], alphaMul: 0.9, count: 10 };

                for (let i = 0; i < pal.count; i++) {
                    const c = clouds[i];
                    if (!reduced) {
                        c.x += c.speed * dt;
                        if (c.x > 1.48) c.x = -0.48;
                    }
                    const driftY = Math.sin(time * 0.25 + i) * 6;
                    drawVolumetricCloud(
                        ctx,
                        c.x * w,
                        c.y * h + driftY,
                        c.scale * (w / 340),
                        c.alpha * pal.alphaMul,
                        c.lobes,
                        pal.top,
                        pal.mid,
                        pal.base,
                        s === "storm" ? boltAlpha * 0.9 : 0,
                    );
                }
            }

            // Soft sunlit floating atmospheric motes on clear day
            if (s === "clear-day") {
                for (const m of motes) {
                    if (!reduced) {
                        m.y -= m.vy * dt;
                        if (m.y < -0.05) { m.y = 1.05; m.x = Math.random(); }
                    }
                    const op = 0.14 + 0.16 * Math.sin(time * 1.4 + m.phase);
                    ctx.fillStyle = `rgba(255, 246, 210, ${op})`;
                    ctx.beginPath();
                    ctx.arc((m.x + Math.sin(time * 0.4 + m.phase) * 0.015) * w, m.y * h, m.r, 0, Math.PI * 2);
                    ctx.fill();
                }
            }

            // 5. Full-window lightning bolt & ambient flash
            if (s === "storm" && boltAlpha > 0.04) {
                ctx.fillStyle = `rgba(215, 232, 255, ${boltAlpha * 0.22})`;
                ctx.fillRect(0, 0, w, h);
                drawBolt(ctx, w, h, boltX, boltAlpha, boltSeed);
            }

            // 6. Full-window depth-parallax Rain & bottom splash ripples
            if (s === "rain" || s === "storm") {
                const count = s === "storm" ? 110 : 78;
                const speed = s === "storm" ? 1.85 : 1.3;
                const tilt = s === "storm" ? 0.24 : 0.16;
                ctx.lineCap = "round";
                for (let i = 0; i < count; i++) {
                    const p = drops[i];
                    if (!reduced) {
                        p.y += dt * speed * p.z;
                        p.x -= dt * tilt * speed * p.z;
                        if (p.y > 1.04) {
                            if (p.z > 0.7 && splashes.length < 18) {
                                splashes.push({ x: Math.max(0.04, Math.min(0.96, p.x)), age: 0, maxR: 6 + p.z * 8 });
                            }
                            p.y = -0.06;
                            p.x = Math.random() * 1.25;
                        }
                    }
                    const px = p.x * w;
                    const py = p.y * h;
                    const len = 14 + p.z * 26;
                    ctx.strokeStyle = `rgba(205, 228, 255, ${0.18 + p.z * 0.42})`;
                    ctx.lineWidth = 0.7 + p.z * 1.0;
                    ctx.beginPath();
                    ctx.moveTo(px, py);
                    ctx.lineTo(px - len * tilt, py + len);
                    ctx.stroke();
                }
                for (let i = splashes.length - 1; i >= 0; i--) {
                    const sp = splashes[i];
                    sp.age += dt * 2.8;
                    if (sp.age >= 1) { splashes.splice(i, 1); continue; }
                    ctx.strokeStyle = `rgba(210, 232, 255, ${(1 - sp.age) * 0.35})`;
                    ctx.lineWidth = 1;
                    ctx.beginPath();
                    ctx.ellipse(sp.x * w, h - 5, sp.maxR * sp.age, sp.maxR * sp.age * 0.32, 0, 0, Math.PI * 2);
                    ctx.stroke();
                }
            }

            // 7. Full-window bokeh Snowflakes
            if (s === "snow") {
                for (const p of flakes) {
                    if (!reduced) {
                        p.y += dt * (0.08 + p.z * 0.16);
                        p.x += Math.sin(time * 0.9 + p.phase) * dt * 0.042;
                        if (p.y > 1.04) { p.y = -0.04; p.x = Math.random(); }
                        if (p.x < -0.04) p.x = 1.04;
                        if (p.x > 1.04) p.x = -0.04;
                    }
                    const px = p.x * w;
                    const py = p.y * h;
                    const r = 1.2 + p.z * 3.0;
                    const g = ctx.createRadialGradient(px, py, 0, px, py, r);
                    g.addColorStop(0, `rgba(255, 255, 255, ${0.42 + p.z * 0.52})`);
                    g.addColorStop(1, "rgba(235, 245, 255, 0)");
                    ctx.fillStyle = g;
                    ctx.beginPath();
                    ctx.arc(px, py, r, 0, Math.PI * 2);
                    ctx.fill();
                }
            }

            // 8. Drifting horizontal Fog bands across entire height
            if (s === "fog") {
                for (let b = 0; b < 5; b++) {
                    const bx = ((time * (14 + b * 4) + b * 110) % (w + 280)) - 140;
                    const by = h * (0.14 + b * 0.18);
                    const g = ctx.createRadialGradient(bx, by, 10, bx, by, w * 0.72);
                    g.addColorStop(0, "rgba(225, 236, 248, 0.2)");
                    g.addColorStop(1, "rgba(225, 236, 248, 0)");
                    ctx.fillStyle = g;
                    ctx.fillRect(0, by - 90, w, 180);
                }
            }

            if (!reduced) raf = requestAnimationFrame(render);
        };
        raf = requestAnimationFrame(render);

        const onDown = (e: PointerEvent) => {
            if (!root?.contains(e.target as Node) && !(e.target as HTMLElement | null)?.closest(".weather-trigger")) {
                onclose();
            }
        };
        const onKey = (e: KeyboardEvent) => e.key === "Escape" && onclose();
        addEventListener("pointerdown", onDown, true);
        addEventListener("keydown", onKey, true);
        return () => {
            gone = true;
            cancelAnimationFrame(raf);
            ro?.disconnect();
            removeEventListener("pointerdown", onDown, true);
            removeEventListener("keydown", onKey, true);
        };
    });

    const tempMin = $derived(forecast?.daily.length ? Math.min(...forecast.daily.map((d) => d.low)) : 0);
    const tempMax = $derived(forecast?.daily.length ? Math.max(...forecast.daily.map((d) => d.high)) : 1);
    const tempSpan = $derived(Math.max(1, tempMax - tempMin));
</script>

<div
    bind:this={root}
    class={["wx-pop", scene]}
    role="dialog"
    aria-label={info.label}
    transition:pop={{ from: 0.94, duration: 180 }}
>
    <div class="wx-bg" aria-hidden="true">
        <canvas bind:this={fxCanvas} class="wx-fx-canvas"></canvas>
        <div class="wx-scrim"></div>
    </div>

    <div class="wx-content">
        <div class="wx-main">
            <div class="wx-left">
                <span class="wx-big">{weather.temp}°{weather.unit}</span>
                <span class="wx-cond">{info.label}</span>
                <span class="wx-place">{[weather.place, weather.country].filter(Boolean).join(", ")}</span>
            </div>
            <div class="wx-icon-lg">
                <WeatherIcon kind={info.kind} day={weather.day} />
            </div>
        </div>

        <div class="wx-stats">
            {#if weather.feels !== undefined}<div><span>{t("feels_like")}</span><b>{weather.feels}°{weather.unit}</b></div>{/if}
            {#if weather.high !== undefined && weather.low !== undefined}<div><span>{t("high_low")}</span><b>{weather.high}° / {weather.low}°</b></div>{/if}
            {#if weather.rain !== undefined}<div><span>{t("precipitation")}</span><b>{weather.rain}%</b></div>{/if}
            {#if weather.humidity !== undefined}<div><span>{t("humidity")}</span><b>{weather.humidity}%</b></div>{/if}
            {#if weather.wind !== undefined}<div><span>{t("wind")}</span><b>{weather.wind} {weather.unit === "F" ? "mph" : "km/h"}</b></div>{/if}
            {#if forecast?.uv !== undefined}<div><span>UV</span><b>{forecast.uv}</b></div>{/if}
        </div>

        {#if forecast?.sunrise && forecast?.sunset}
            <div class="wx-sun">
                <span>↑ {t("wx_sunrise")} {forecast.sunrise}</span>
                <span>↓ {t("wx_sunset")} {forecast.sunset}</span>
            </div>
        {/if}

        {#if forecast?.hourly.length}
            <div class="wx-hourly">
                {#each forecast.hourly as h}
                    <div class="wx-hr">
                        <span class="hr-lbl">{h.label}</span>
                        <span class="hr-ico"><WeatherIcon kind={describe(h.code).kind} day={h.day} /></span>
                        <b>{h.temp}°</b>
                    </div>
                {/each}
            </div>
        {/if}

        {#if forecast?.daily.length}
            <div class="wx-daily">
                {#each forecast.daily as d}
                    <div class="wx-day">
                        <span class="d-lbl">{d.label}</span>
                        <span class="d-ico"><WeatherIcon kind={describe(d.code).kind} day={true} /></span>
                        <span class="d-low">{d.low}°</span>
                        <span class="d-bar">
                            <span
                                class="d-fill"
                                style:left="{((d.low - tempMin) / tempSpan) * 100}%"
                                style:width="{Math.max(10, ((d.high - d.low) / tempSpan) * 100)}%"
                            ></span>
                        </span>
                        <span class="d-high">{d.high}°</span>
                    </div>
                {/each}
            </div>
        {:else if loading}
            <p class="wx-loading">{t("wx_loading")}</p>
        {/if}
    </div>
</div>

<style>
    .wx-pop {
        position: fixed;
        top: 56px;
        left: 50%;
        z-index: 40;
        width: min(376px, calc(100vw - 24px));
        overflow: hidden;
        border-radius: 22px;
        color: #fff;
        background: #142a4f;
        box-shadow:
            0 0 0 1px rgb(255 255 255 / 0.18),
            0 24px 64px rgb(0 0 0 / 0.48);
        transform: translateX(-50%);
    }

    .wx-bg {
        position: absolute;
        inset: 0;
        z-index: 0;
        overflow: hidden;
        pointer-events: none;
    }

    .wx-fx-canvas {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        display: block;
    }

    /* Gentle atmospheric vignette so live clouds/rain/snow/stars stay vivid everywhere and text stays razor sharp */
    .wx-scrim {
        position: absolute;
        inset: 0;
        background: linear-gradient(
            180deg,
            rgb(8 14 28 / 0.08) 0%,
            rgb(8 14 28 / 0.24) 42%,
            rgb(8 14 28 / 0.5) 100%
        );
    }

    .wx-content {
        position: relative;
        z-index: 1;
        text-shadow: 0 1px 6px rgb(0 0 0 / 0.48);
    }

    .wx-main {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 20px 20px 18px;
    }
    .wx-left { display: flex; flex-direction: column; gap: 3px; }
    .wx-big { font-size: 46px; font-weight: 500; letter-spacing: -0.04em; line-height: 1; font-variant-numeric: tabular-nums; }
    .wx-cond { font-size: 15px; font-weight: 500; color: rgb(255 255 255 / 0.96); }
    .wx-place { font-size: 12.5px; color: rgb(255 255 255 / 0.8); }
    .wx-icon-lg :global(svg) { width: 48px; height: 48px; filter: drop-shadow(0 2px 10px rgb(0 0 0 / 0.35)); }

    .wx-stats {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 10px 12px;
        padding: 13px 20px;
        border-top: 1px solid rgb(255 255 255 / 0.16);
        border-bottom: 1px solid rgb(255 255 255 / 0.16);
        font-size: 12.5px;
        background: rgb(8 14 28 / 0.12);
    }
    .wx-stats > div { display: flex; flex-direction: column; gap: 2px; }
    .wx-stats span { color: rgb(255 255 255 / 0.72); font-size: 11px; }
    .wx-stats b { font-weight: 600; font-variant-numeric: tabular-nums; }

    .wx-sun {
        display: flex;
        justify-content: space-between;
        padding: 9px 20px;
        border-bottom: 1px solid rgb(255 255 255 / 0.16);
        font-size: 12px;
        color: rgb(255 255 255 / 0.88);
        font-variant-numeric: tabular-nums;
    }

    .wx-hourly {
        display: grid;
        grid-template-columns: repeat(6, 1fr);
        gap: 4px;
        padding: 12px 14px;
        border-bottom: 1px solid rgb(255 255 255 / 0.16);
    }
    .wx-hr { display: flex; flex-direction: column; align-items: center; gap: 5px; font-size: 12px; font-variant-numeric: tabular-nums; }
    .hr-lbl { color: rgb(255 255 255 / 0.76); font-size: 11px; }
    .hr-ico :global(svg) { width: 17px; height: 17px; }
    .wx-hr b { font-weight: 600; }

    .wx-daily { display: flex; flex-direction: column; gap: 8px; padding: 13px 20px 16px; }
    .wx-day { display: grid; grid-template-columns: 44px 20px 30px 1fr 30px; align-items: center; gap: 8px; font-size: 12.5px; font-variant-numeric: tabular-nums; }
    .d-lbl { color: rgb(255 255 255 / 0.94); font-weight: 500; }
    .d-ico :global(svg) { width: 16px; height: 16px; }
    .d-low { color: rgb(255 255 255 / 0.72); text-align: right; }
    .d-high { text-align: right; font-weight: 600; }
    .d-bar { position: relative; height: 4px; border-radius: 999px; background: rgb(255 255 255 / 0.22); overflow: hidden; }
    .d-fill { position: absolute; top: 0; bottom: 0; border-radius: 999px; background: linear-gradient(90deg, #7dd3fc, #fbbf24); }

    .wx-loading { margin: 0; padding: 14px 20px; font-size: 12px; color: rgb(255 255 255 / 0.75); text-align: center; }
</style>
