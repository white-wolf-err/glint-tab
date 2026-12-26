<script lang="ts">
    import { onMount } from "svelte";
    import type { AmbientEffect, EffectIntensity } from "./extrasState.svelte";

    type Props = {
        effect: Exclude<AmbientEffect, "none">;
        intensity?: EffectIntensity;
        fps?: number;
        speed?: number;
    };

    let { effect, intensity = "normal", fps = 30, speed = 1 }: Props = $props();
    let canvas: HTMLCanvasElement | undefined = $state();

    const SCALE: Record<EffectIntensity, number> = {
        subtle: 0.7,
        normal: 1.25,
        rich: 2.1,
        extra: 3.3,
    };

    onMount(() => {
        if (!canvas) return;
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (reduced || fps <= 0) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        let w = 0;
        let h = 0;
        let raf = 0;
        let resizeRaf = 0;
        let lastFrame = 0;
        let t = 0;
        let isLight = document.documentElement.hasAttribute("data-light") && !document.documentElement.hasAttribute("data-over");
        let disposed = false;

        const rand = (min: number, max: number) => min + Math.random() * (max - min);
        const factor = () => SCALE[intensity] ?? 1.25;

        type Particle = {
            x: number;
            y: number;
            vx: number;
            vy: number;
            r: number;
            phase: number;
            freq: number;
            alpha: number;
            tilt: number;
            spin: number;
            len: number;
            depth: number;
            hue: number;
        };
        type Meteor = { x: number; y: number; vx: number; vy: number; life: number; maxLife: number; len: number };
        type Ripple = { x: number; y: number; r: number; maxR: number; alpha: number };

        let particles: Particle[] = [];
        let meteors: Meteor[] = [];
        let ripples: Ripple[] = [];
        let nextMeteor = rand(0.25, 0.85);

        const LEAF_HUES = [18, 28, 38, 8, 44]; // crimson, burnt orange, amber, maple red, gold
        const BOKEH_HUES = [195, 222, 265, 330, 38]; // cool cyan, indigo, violet, rose, warm gold

        function seed() {
            particles = [];
            meteors = [];
            ripples = [];
            const k = factor();
            const area = Math.max(1, (w * h) / (1280 * 720));

            if (effect === "snow") {
                const count = Math.round(Math.min(260, 72 * area * k));
                for (let i = 0; i < count; i++) {
                    const roll = Math.random();
                    const plane = roll < 0.55 ? 0 : roll < 0.88 ? 1 : 2;
                    const depth = plane === 0 ? rand(0.35, 0.58) : plane === 1 ? rand(0.68, 0.95) : rand(1.15, 1.65);
                    const r = plane === 0 ? rand(1.0, 1.9) : plane === 1 ? rand(2.0, 3.4) : rand(3.6, 6.2);
                    const crystal = plane === 2 && Math.random() < 0.35 ? 1 : 0;
                    particles.push({
                        x: rand(-40, w + 40),
                        y: rand(-40, h),
                        vx: rand(-8, 12) * depth,
                        vy: rand(26, 52) * depth,
                        r,
                        phase: rand(0, Math.PI * 2),
                        freq: rand(0.45, 1.15),
                        alpha: plane === 0 ? rand(0.28, 0.52) : plane === 1 ? rand(0.52, 0.82) : rand(0.42, 0.78),
                        tilt: rand(0, Math.PI * 2),
                        spin: rand(0.25, 0.85) * (Math.random() < 0.5 ? -1 : 1),
                        len: crystal,
                        depth,
                        hue: 0,
                    });
                }
            } else if (effect === "fog") {
                const count = Math.round(Math.min(26, 7 * k));
                for (let i = 0; i < count; i++) {
                    particles.push({
                        x: rand(-w * 0.3, w * 1.2),
                        y: rand(h * 0.42, h * 0.96),
                        vx: rand(6, 18) * (Math.random() < 0.35 ? -1 : 1),
                        vy: rand(-2, 2),
                        r: rand(220, 460),
                        phase: rand(0, Math.PI * 2),
                        freq: rand(0.15, 0.35),
                        alpha: rand(0.06, 0.14) * Math.min(1.6, 0.65 + k * 0.25),
                        tilt: rand(0.26, 0.46), // vertical squash
                        spin: 0,
                        len: 0,
                        depth: rand(0.5, 1.1),
                        hue: 0,
                    });
                }
            } else if (effect === "bokeh") {
                const count = Math.round(Math.min(48, 12 * area * k));
                for (let i = 0; i < count; i++) {
                    const depth = rand(0.4, 1.15);
                    particles.push({
                        x: rand(-40, w + 40),
                        y: rand(-40, h + 40),
                        vx: rand(-10, 12) * depth,
                        vy: rand(-12, -3) * depth,
                        r: rand(22, 68) * depth,
                        phase: rand(0, Math.PI * 2),
                        freq: rand(0.25, 0.65),
                        alpha: rand(0.06, 0.16) * Math.min(1.5, 0.7 + k * 0.22),
                        tilt: 0,
                        spin: 0,
                        len: 0,
                        depth,
                        hue: BOKEH_HUES[i % BOKEH_HUES.length],
                    });
                }
            } else if (effect === "dust") {
                const count = Math.round(Math.min(220, 62 * area * k));
                for (let i = 0; i < count; i++) {
                    const depth = rand(0.35, 1.1);
                    particles.push({
                        x: rand(0, w),
                        y: rand(0, h),
                        vx: rand(-7, 12) * depth,
                        vy: rand(-15, -4) * depth,
                        r: rand(1.3, 4.6) * depth,
                        phase: rand(0, Math.PI * 2),
                        freq: rand(0.3, 0.85),
                        alpha: rand(0.24, 0.58) * (0.55 + depth * 0.45),
                        tilt: 0,
                        spin: 0,
                        len: 0,
                        depth,
                        hue: 0,
                    });
                }
            } else if (effect === "petals") {
                const count = Math.round(Math.min(130, 32 * area * k));
                for (let i = 0; i < count; i++) {
                    const depth = rand(0.6, 1.25);
                    particles.push({
                        x: rand(-60, w + 60),
                        y: rand(-60, h),
                        vx: rand(16, 38) * depth,
                        vy: rand(22, 46) * depth,
                        r: rand(5.2, 10.2) * depth,
                        phase: rand(0, Math.PI * 2),
                        freq: rand(0.65, 1.5),
                        alpha: rand(0.55, 0.92),
                        tilt: rand(0, Math.PI * 2),
                        spin: rand(0.75, 2.1) * (Math.random() < 0.5 ? -1 : 1),
                        len: 0,
                        depth,
                        hue: 340 + rand(-10, 12),
                    });
                }
            } else if (effect === "leaves") {
                const count = Math.round(Math.min(95, 24 * area * k));
                for (let i = 0; i < count; i++) {
                    const depth = rand(0.55, 1.25);
                    particles.push({
                        x: rand(-60, w + 60),
                        y: rand(-60, h),
                        vx: rand(14, 34) * depth,
                        vy: rand(28, 56) * depth,
                        r: rand(7, 13.5) * depth,
                        phase: rand(0, Math.PI * 2),
                        freq: rand(0.7, 1.5),
                        alpha: rand(0.62, 0.94),
                        tilt: rand(0, Math.PI * 2),
                        spin: rand(0.65, 1.8) * (Math.random() < 0.5 ? -1 : 1),
                        len: 0,
                        depth,
                        hue: LEAF_HUES[i % LEAF_HUES.length],
                    });
                }
            } else if (effect === "bubbles") {
                const count = Math.round(Math.min(72, 18 * area * k));
                for (let i = 0; i < count; i++) {
                    const depth = rand(0.5, 1.25);
                    particles.push({
                        x: rand(0, w),
                        y: rand(0, h),
                        vx: rand(-6, 6) * depth,
                        vy: rand(-34, -14) * depth,
                        r: rand(6, 22) * depth,
                        phase: rand(0, Math.PI * 2),
                        freq: rand(0.4, 1.0),
                        alpha: rand(0.24, 0.54),
                        tilt: 0,
                        spin: 0,
                        len: 0,
                        depth,
                        hue: rand(175, 295),
                    });
                }
            } else if (effect === "rain") {
                const count = Math.round(Math.min(340, 96 * area * k));
                for (let i = 0; i < count; i++) {
                    const depth = rand(0.45, 1.05);
                    particles.push({
                        x: rand(-140, w + 160),
                        y: rand(-h, h),
                        vx: -90 * depth,
                        vy: rand(480, 760) * depth,
                        r: rand(0.75, 1.45) * depth,
                        phase: 0,
                        freq: 0,
                        alpha: rand(0.14, 0.36) * depth * Math.min(1.35, 0.75 + k * 0.2),
                        tilt: 0,
                        spin: 0,
                        len: rand(22, 54) * depth,
                        depth,
                        hue: 0,
                    });
                }
            } else if (effect === "meteor") {
                nextMeteor = rand(0.25, 0.85);
                const count = Math.round(Math.min(140, 42 * area * k));
                for (let i = 0; i < count; i++) {
                    particles.push({
                        x: rand(0, w),
                        y: rand(0, h * 0.72),
                        vx: 0,
                        vy: 0,
                        r: rand(0.7, 1.8),
                        phase: rand(0, Math.PI * 2),
                        freq: rand(0.6, 1.8),
                        alpha: rand(0.28, 0.78),
                        tilt: 0,
                        spin: 0,
                        len: 0,
                        depth: 1,
                        hue: 0,
                    });
                }
            }
        }

        function resize() {
            if (!canvas || disposed) return;
            const dpr = Math.min(2, window.devicePixelRatio || 1);
            w = window.innerWidth;
            h = window.innerHeight;
            canvas.width = Math.round(w * dpr);
            canvas.height = Math.round(h * dpr);
            ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
            seed();
        }

        function drawAurora(dt: number) {
            t += dt * 0.28;
            const boost = Math.min(2.0, 0.72 + factor() * 0.38);
            const ribbons = [
                { yBase: 0.14, amp: 52, freq: 0.0022, speed: 1.0, h: 205, c1: isLight ? "rgba(56,189,248," : "rgba(45,212,191,", c2: isLight ? "rgba(99,102,241," : "rgba(56,189,248,", a: (isLight ? 0.16 : 0.24) * boost },
                { yBase: 0.24, amp: 64, freq: 0.0018, speed: -0.78, h: 245, c1: isLight ? "rgba(129,140,248," : "rgba(99,102,241,", c2: isLight ? "rgba(192,132,252," : "rgba(168,85,247,", a: (isLight ? 0.12 : 0.2) * boost },
                { yBase: 0.1, amp: 38, freq: 0.0031, speed: 1.28, h: 160, c1: isLight ? "rgba(45,212,191," : "rgba(52,211,153,", c2: isLight ? "rgba(56,189,248," : "rgba(14,165,233,", a: (isLight ? 0.11 : 0.17) * boost },
            ];
            ctx!.save();
            ctx!.globalCompositeOperation = isLight ? "source-over" : "screen";
            for (const rb of ribbons) {
                const steps = 20;
                ctx!.beginPath();
                ctx!.moveTo(-20, h * rb.yBase);
                for (let i = 0; i <= steps; i++) {
                    const x = (w + 40) * (i / steps) - 20;
                    const wave =
                        Math.sin(x * rb.freq + t * rb.speed) * rb.amp +
                        Math.sin(x * rb.freq * 2.1 - t * rb.speed * 0.65) * (rb.amp * 0.42);
                    ctx!.lineTo(x, h * rb.yBase + wave);
                }
                for (let i = steps; i >= 0; i--) {
                    const x = (w + 40) * (i / steps) - 20;
                    const wave =
                        Math.sin(x * rb.freq + t * rb.speed) * rb.amp +
                        Math.sin(x * rb.freq * 2.1 - t * rb.speed * 0.65) * (rb.amp * 0.42);
                    const drift = Math.sin(x * 0.003 + t * 0.8) * 28;
                    ctx!.lineTo(x, h * rb.yBase + wave + rb.h + drift);
                }
                ctx!.closePath();
                const grad = ctx!.createLinearGradient(0, h * rb.yBase - rb.amp, 0, h * rb.yBase + rb.h + rb.amp);
                grad.addColorStop(0, `${rb.c1}0)`);
                grad.addColorStop(0.32, `${rb.c1}${rb.a.toFixed(3)})`);
                grad.addColorStop(0.68, `${rb.c2}${(rb.a * 0.65).toFixed(3)})`);
                grad.addColorStop(1, `${rb.c2}0)`);
                ctx!.fillStyle = grad;
                ctx!.fill();
            }
            ctx!.restore();
        }

        function drawWaves(dt: number) {
            t += dt * 0.42;
            const boost = Math.min(2.0, 0.72 + factor() * 0.36);
            const layers = [
                { y: 0.72, amp: 32, freq: 0.0024, spd: 0.85, c: isLight ? "59, 130, 246" : "96, 165, 250", a: 0.1 * boost },
                { y: 0.79, amp: 26, freq: 0.0032, spd: -1.1, c: isLight ? "99, 102, 241" : "129, 140, 248", a: 0.13 * boost },
                { y: 0.86, amp: 20, freq: 0.0041, spd: 1.35, c: isLight ? "14, 165, 233" : "45, 212, 191", a: 0.16 * boost },
            ];
            for (const ly of layers) {
                const steps = 28;
                ctx!.beginPath();
                ctx!.moveTo(-10, h + 10);
                for (let i = 0; i <= steps; i++) {
                    const x = (w + 20) * (i / steps) - 10;
                    const y =
                        h * ly.y +
                        Math.sin(x * ly.freq + t * ly.spd) * ly.amp +
                        Math.cos(x * ly.freq * 1.9 - t * ly.spd * 0.7) * (ly.amp * 0.38);
                    ctx!.lineTo(x, y);
                }
                ctx!.lineTo(w + 10, h + 10);
                ctx!.closePath();
                const grad = ctx!.createLinearGradient(0, h * (ly.y - 0.1), 0, h);
                grad.addColorStop(0, `rgba(${ly.c}, ${ly.a.toFixed(3)})`);
                grad.addColorStop(1, `rgba(${ly.c}, ${(ly.a * 0.18).toFixed(3)})`);
                ctx!.fillStyle = grad;
                ctx!.fill();
                ctx!.strokeStyle = `rgba(${ly.c}, ${Math.min(0.45, ly.a * 1.55).toFixed(3)})`;
                ctx!.lineWidth = 1.25;
                ctx!.stroke();
            }
        }

        function drawPrism(dt: number) {
            t += dt * 0.22;
            const boost = Math.min(2.1, 0.7 + factor() * 0.4);
            const rays = isLight
                ? [
                      { x: 0.08, w: 190, a: 0.14 * boost, c: "251, 191, 36", spd: 0.7 },
                      { x: 0.32, w: 260, a: 0.12 * boost, c: "255, 255, 255", spd: -0.55 },
                      { x: 0.56, w: 160, a: 0.1 * boost, c: "125, 211, 252", spd: 0.9 },
                      { x: 0.78, w: 220, a: 0.09 * boost, c: "244, 114, 182", spd: -0.65 },
                  ]
                : [
                      { x: 0.06, w: 220, a: 0.09 * boost, c: "125, 211, 252", spd: 0.75 },
                      { x: 0.28, w: 280, a: 0.08 * boost, c: "192, 132, 252", spd: -0.52 },
                      { x: 0.52, w: 190, a: 0.07 * boost, c: "94, 234, 212", spd: 0.88 },
                      { x: 0.76, w: 240, a: 0.06 * boost, c: "251, 191, 36", spd: -0.68 },
                  ];
            ctx!.save();
            ctx!.globalCompositeOperation = isLight ? "source-over" : "screen";
            for (const r of rays) {
                const sway = Math.sin(t * r.spd + r.x * 12) * w * 0.08;
                const x0 = w * r.x + sway - h * 0.22;
                const x1 = x0 + h * 0.48;
                ctx!.beginPath();
                ctx!.moveTo(x0, -20);
                ctx!.lineTo(x0 + r.w, -20);
                ctx!.lineTo(x1 + r.w * 1.4, h + 20);
                ctx!.lineTo(x1, h + 20);
                ctx!.closePath();
                const grad = ctx!.createLinearGradient(x0, 0, x1 + r.w * 0.5, h);
                grad.addColorStop(0, `rgba(${r.c}, ${r.a.toFixed(3)})`);
                grad.addColorStop(0.55, `rgba(${r.c}, ${(r.a * 0.55).toFixed(3)})`);
                grad.addColorStop(1, `rgba(${r.c}, 0)`);
                ctx!.fillStyle = grad;
                ctx!.fill();
            }
            ctx!.restore();
        }

        function drawFog(dt: number) {
            t += dt;
            const rgb = isLight ? "255, 255, 255" : "203, 213, 225";
            for (const p of particles) {
                p.phase += dt * p.freq;
                p.x += p.vx * dt;
                p.y += Math.sin(p.phase) * 6 * dt;
                if (p.x - p.r > w + 80) p.x = -p.r - 60;
                if (p.x + p.r < -80) p.x = w + p.r + 60;

                ctx!.save();
                ctx!.translate(p.x, p.y);
                ctx!.scale(1, p.tilt);
                const grad = ctx!.createRadialGradient(0, 0, 0, 0, 0, p.r);
                grad.addColorStop(0, `rgba(${rgb}, ${p.alpha.toFixed(3)})`);
                grad.addColorStop(0.5, `rgba(${rgb}, ${(p.alpha * 0.5).toFixed(3)})`);
                grad.addColorStop(1, `rgba(${rgb}, 0)`);
                ctx!.fillStyle = grad;
                ctx!.beginPath();
                ctx!.arc(0, 0, p.r, 0, Math.PI * 2);
                ctx!.fill();
                ctx!.restore();
            }
        }

        function drawBokeh(dt: number) {
            ctx!.save();
            ctx!.globalCompositeOperation = isLight ? "source-over" : "screen";
            for (const p of particles) {
                p.phase += dt * p.freq;
                p.x += (p.vx + Math.sin(p.phase) * 8) * dt;
                p.y += p.vy * dt;
                if (p.y + p.r < -30) {
                    p.y = h + p.r + 20;
                    p.x = rand(-40, w + 40);
                }
                if (p.x < -p.r - 40) p.x = w + p.r + 20;
                if (p.x > w + p.r + 40) p.x = -p.r - 20;
                const pulse = 0.72 + 0.28 * Math.sin(p.phase);
                const a = p.alpha * pulse;
                const grad = ctx!.createRadialGradient(p.x, p.y, p.r * 0.1, p.x, p.y, p.r);
                grad.addColorStop(0, `hsla(${p.hue}, 82%, ${isLight ? 60 : 72}%, ${(a * 0.55).toFixed(3)})`);
                grad.addColorStop(0.75, `hsla(${p.hue}, 82%, ${isLight ? 56 : 68}%, ${(a * 0.9).toFixed(3)})`);
                grad.addColorStop(0.92, `hsla(${p.hue}, 85%, ${isLight ? 68 : 84}%, ${(a * 0.35).toFixed(3)})`);
                grad.addColorStop(1, `hsla(${p.hue}, 85%, 72%, 0)`);
                ctx!.fillStyle = grad;
                ctx!.beginPath();
                ctx!.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx!.fill();
            }
            ctx!.restore();
        }

        function drawBubbles(dt: number) {
            for (const p of particles) {
                p.phase += dt * p.freq;
                p.x += (p.vx + Math.sin(p.phase) * 14 * p.depth) * dt;
                p.y += p.vy * dt;
                if (p.y + p.r < -20) {
                    p.y = h + p.r + 12;
                    p.x = rand(0, w);
                }
                if (p.x < -p.r - 20) p.x = w + p.r;
                if (p.x > w + p.r + 20) p.x = -p.r;

                const grad = ctx!.createRadialGradient(p.x - p.r * 0.3, p.y - p.r * 0.3, p.r * 0.08, p.x, p.y, p.r);
                grad.addColorStop(0, `hsla(${p.hue}, 80%, 92%, ${(p.alpha * 0.45).toFixed(3)})`);
                grad.addColorStop(0.72, `hsla(${p.hue}, 75%, 78%, ${(p.alpha * 0.14).toFixed(3)})`);
                grad.addColorStop(1, `hsla(${p.hue}, 88%, 85%, ${(p.alpha * 0.72).toFixed(3)})`);
                ctx!.fillStyle = grad;
                ctx!.beginPath();
                ctx!.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx!.fill();
                ctx!.strokeStyle = `hsla(${p.hue}, 85%, 92%, ${(p.alpha * 0.55).toFixed(3)})`;
                ctx!.lineWidth = 0.9;
                ctx!.stroke();
                // Specular highlight arc
                ctx!.strokeStyle = `rgba(255, 255, 255, ${(p.alpha * 0.85).toFixed(3)})`;
                ctx!.lineWidth = Math.max(1, p.r * 0.09);
                ctx!.lineCap = "round";
                ctx!.beginPath();
                ctx!.arc(p.x, p.y, p.r * 0.68, Math.PI * 1.12, Math.PI * 1.52);
                ctx!.stroke();
            }
        }

        function drawSnow(dt: number) {
            t += dt;
            const gust = Math.sin(t * 0.26) * 22 + Math.sin(t * 0.61) * 10;
            const rgb = isLight ? "148, 163, 184" : "255, 255, 255";
            for (const p of particles) {
                p.phase += dt * p.freq;
                p.tilt += dt * p.spin;
                p.x += (p.vx + gust * p.depth * 0.7 + Math.sin(p.phase) * 16 * p.depth) * dt;
                p.y += p.vy * dt;
                if (p.y > h + 24) {
                    p.y = rand(-28, -8);
                    p.x = rand(-40, w + 40);
                }
                if (p.x < -50) p.x = w + 40;
                if (p.x > w + 50) p.x = -40;

                if (p.len === 1) {
                    ctx!.save();
                    ctx!.translate(p.x, p.y);
                    ctx!.rotate(p.tilt);
                    ctx!.strokeStyle = `rgba(${rgb}, ${(p.alpha * 0.92).toFixed(3)})`;
                    ctx!.lineWidth = 1.05;
                    ctx!.lineCap = "round";
                    const arm = p.r * 1.45;
                    for (let a = 0; a < 6; a++) {
                        ctx!.rotate(Math.PI / 3);
                        ctx!.beginPath();
                        ctx!.moveTo(0, 0);
                        ctx!.lineTo(0, -arm);
                        ctx!.moveTo(0, -arm * 0.58);
                        ctx!.lineTo(-arm * 0.28, -arm * 0.8);
                        ctx!.moveTo(0, -arm * 0.58);
                        ctx!.lineTo(arm * 0.28, -arm * 0.8);
                        ctx!.stroke();
                    }
                    ctx!.restore();
                } else {
                    const grad = ctx!.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 1.9);
                    grad.addColorStop(0, `rgba(${rgb}, ${p.alpha.toFixed(3)})`);
                    grad.addColorStop(0.42, `rgba(${rgb}, ${(p.alpha * 0.65).toFixed(3)})`);
                    grad.addColorStop(1, `rgba(${rgb}, 0)`);
                    ctx!.fillStyle = grad;
                    ctx!.beginPath();
                    ctx!.arc(p.x, p.y, p.r * 1.9, 0, Math.PI * 2);
                    ctx!.fill();
                }
            }
        }

        function drawDust(dt: number) {
            t += dt;
            for (const p of particles) {
                p.phase += dt * p.freq;
                p.x += (p.vx + Math.sin(p.phase) * 7) * dt;
                p.y += p.vy * dt;
                if (p.y < -20) {
                    p.y = h + 16;
                    p.x = rand(0, w);
                }
                if (p.x < -20) p.x = w + 16;
                if (p.x > w + 20) p.x = -16;

                const a = p.alpha * (0.65 + 0.35 * Math.sin(p.phase));
                const r = p.r * 2.4;
                const grad = ctx!.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
                const rgb = isLight ? "71, 85, 105" : "226, 232, 240";
                grad.addColorStop(0, `rgba(${rgb}, ${a.toFixed(3)})`);
                grad.addColorStop(0.55, `rgba(${rgb}, ${(a * 0.35).toFixed(3)})`);
                grad.addColorStop(1, `rgba(${rgb}, 0)`);
                ctx!.fillStyle = grad;
                ctx!.beginPath();
                ctx!.arc(p.x, p.y, r, 0, Math.PI * 2);
                ctx!.fill();
            }
        }

        function drawPetals(dt: number) {
            for (const p of particles) {
                p.phase += dt * p.freq;
                p.tilt += dt * p.spin;
                p.x += (p.vx + Math.sin(p.phase) * 18) * dt;
                p.y += (p.vy + Math.cos(p.phase * 0.8) * 6) * dt;
                if (p.y > h + 24 || p.x > w + 40) {
                    p.x = Math.random() < 0.6 ? rand(-40, w * 0.85) : -24;
                    p.y = Math.random() < 0.6 ? -18 : rand(-20, h * 0.6);
                }

                const scaleX = 0.3 + 0.7 * Math.abs(Math.cos(p.tilt));
                ctx!.save();
                ctx!.translate(p.x, p.y);
                ctx!.rotate(p.phase * 0.7 + p.tilt * 0.4);
                ctx!.scale(scaleX, 1);
                const grad = ctx!.createRadialGradient(-p.r * 0.2, -p.r * 0.2, 0, 0, 0, p.r);
                grad.addColorStop(0, `hsla(${p.hue}, 100%, 96%, ${p.alpha.toFixed(3)})`);
                grad.addColorStop(1, `hsla(${p.hue}, 78%, 76%, ${(p.alpha * 0.82).toFixed(3)})`);
                ctx!.fillStyle = grad;
                ctx!.beginPath();
                ctx!.moveTo(0, -p.r);
                ctx!.bezierCurveTo(p.r * 0.95, -p.r * 0.45, p.r * 0.8, p.r * 0.85, 0, p.r);
                ctx!.bezierCurveTo(-p.r * 0.8, p.r * 0.85, -p.r * 0.95, -p.r * 0.45, 0, -p.r);
                ctx!.fill();
                ctx!.restore();
            }
        }

        function drawLeaves(dt: number) {
            for (const p of particles) {
                p.phase += dt * p.freq;
                p.tilt += dt * p.spin;
                p.x += (p.vx + Math.sin(p.phase) * 28) * dt;
                p.y += (p.vy + Math.cos(p.phase * 1.1) * 10) * dt;
                if (p.y > h + 28 || p.x > w + 48) {
                    p.x = Math.random() < 0.6 ? rand(-40, w * 0.85) : -28;
                    p.y = Math.random() < 0.6 ? -22 : rand(-20, h * 0.6);
                }

                const scaleX = 0.28 + 0.72 * Math.abs(Math.cos(p.tilt));
                ctx!.save();
                ctx!.translate(p.x, p.y);
                ctx!.rotate(Math.sin(p.phase * 0.9) * 0.85 + p.tilt * 0.35);
                ctx!.scale(scaleX, 1);
                const grad = ctx!.createLinearGradient(0, -p.r, 0, p.r);
                grad.addColorStop(0, `hsla(${p.hue + 10}, 92%, 62%, ${p.alpha.toFixed(3)})`);
                grad.addColorStop(1, `hsla(${p.hue - 6}, 82%, 40%, ${(p.alpha * 0.9).toFixed(3)})`);
                ctx!.fillStyle = grad;
                ctx!.beginPath();
                ctx!.moveTo(0, -p.r);
                ctx!.quadraticCurveTo(p.r * 0.85, -p.r * 0.2, 0, p.r);
                ctx!.quadraticCurveTo(-p.r * 0.85, -p.r * 0.2, 0, -p.r);
                ctx!.fill();
                // Center leaf vein
                ctx!.strokeStyle = `hsla(${p.hue - 10}, 70%, 28%, ${(p.alpha * 0.45).toFixed(3)})`;
                ctx!.lineWidth = 0.9;
                ctx!.beginPath();
                ctx!.moveTo(0, -p.r * 0.72);
                ctx!.lineTo(0, p.r * 0.95);
                ctx!.stroke();
                ctx!.restore();
            }
        }

        function drawRain(dt: number) {
            const rgb = isLight ? "51, 65, 85" : "203, 213, 225";
            ctx!.lineCap = "round";
            for (const p of particles) {
                p.x += p.vx * dt;
                p.y += p.vy * dt;
                if (p.y > h + 20 || p.x < -60) {
                    if (p.depth > 0.78 && Math.random() < 0.22 && ripples.length < 18) {
                        ripples.push({ x: rand(w * 0.05, w * 0.95), y: rand(h * 0.82, h * 0.98), r: 1, maxR: rand(12, 26), alpha: 0.24 });
                    }
                    p.x = rand(-40, w + 140);
                    p.y = rand(-120, -20);
                }
                const dx = (p.vx / p.vy) * p.len;
                ctx!.strokeStyle = `rgba(${rgb}, ${p.alpha.toFixed(3)})`;
                ctx!.lineWidth = p.r;
                ctx!.beginPath();
                ctx!.moveTo(p.x, p.y);
                ctx!.lineTo(p.x + dx, p.y + p.len);
                ctx!.stroke();
            }
            for (let i = ripples.length - 1; i >= 0; i--) {
                const rp = ripples[i];
                rp.r += dt * 36;
                rp.alpha -= dt * 0.32;
                if (rp.alpha <= 0 || rp.r >= rp.maxR) {
                    ripples.splice(i, 1);
                    continue;
                }
                ctx!.strokeStyle = `rgba(${rgb}, ${rp.alpha.toFixed(3)})`;
                ctx!.lineWidth = 0.85;
                ctx!.beginPath();
                ctx!.ellipse(rp.x, rp.y, rp.r, rp.r * 0.28, 0, 0, Math.PI * 2);
                ctx!.stroke();
            }
        }

        function spawnMeteor() {
            const startX = rand(w * 0.2, w * 1.05);
            const startY = rand(-20, h * 0.35);
            const angle = rand(2.38, 2.66);
            const spd = rand(520, 820);
            meteors.push({
                x: startX,
                y: startY,
                vx: Math.cos(angle) * spd,
                vy: Math.sin(angle) * spd,
                life: 0,
                maxLife: rand(0.65, 1.15),
                len: rand(110, 210),
            });
        }

        function drawMeteors(dt: number) {
            t += dt;
            const rgb = isLight ? "71, 85, 105" : "241, 245, 249";
            for (const s of particles) {
                const tw = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * s.freq + s.phase));
                ctx!.fillStyle = `rgba(${rgb}, ${(s.alpha * tw).toFixed(3)})`;
                ctx!.beginPath();
                ctx!.arc(s.x, s.y, s.r, 0, Math.PI * 2);
                ctx!.fill();
            }

            nextMeteor -= dt * Math.min(2.8, factor());
            if (nextMeteor <= 0 && meteors.length < Math.round(3 + factor() * 1.5)) {
                spawnMeteor();
                nextMeteor = rand(1.1, 2.8);
            }

            for (let i = meteors.length - 1; i >= 0; i--) {
                const m = meteors[i];
                m.life += dt;
                m.x += m.vx * dt;
                m.y += m.vy * dt;
                const progress = m.life / m.maxLife;
                if (progress >= 1) {
                    meteors.splice(i, 1);
                    continue;
                }
                const fade = Math.sin(progress * Math.PI);
                const spd = Math.hypot(m.vx, m.vy) || 1;
                const tx = m.x - (m.vx / spd) * m.len;
                const ty = m.y - (m.vy / spd) * m.len;
                const grad = ctx!.createLinearGradient(m.x, m.y, tx, ty);
                grad.addColorStop(0, `rgba(255, 255, 255, ${(0.9 * fade).toFixed(3)})`);
                grad.addColorStop(0.25, `rgba(186, 230, 253, ${(0.55 * fade).toFixed(3)})`);
                grad.addColorStop(1, "rgba(186, 230, 253, 0)");
                ctx!.strokeStyle = grad;
                ctx!.lineWidth = 1.6;
                ctx!.lineCap = "round";
                ctx!.beginPath();
                ctx!.moveTo(m.x, m.y);
                ctx!.lineTo(tx, ty);
                ctx!.stroke();
                ctx!.fillStyle = `rgba(255, 255, 255, ${(0.95 * fade).toFixed(3)})`;
                ctx!.beginPath();
                ctx!.arc(m.x, m.y, 1.8, 0, Math.PI * 2);
                ctx!.fill();
            }
        }

        function tick(now: number) {
            if (disposed || document.hidden) {
                raf = 0;
                return;
            }
            const minGap = 1000 / Math.max(12, fps);
            if (!lastFrame) lastFrame = now;
            const elapsed = now - lastFrame;
            if (elapsed >= minGap) {
                const dt = Math.min(0.06, elapsed / 1000) * Math.max(0.25, speed);
                lastFrame = now;
                ctx!.clearRect(0, 0, w, h);
                if (effect === "aurora") drawAurora(dt);
                else if (effect === "snow") drawSnow(dt);
                else if (effect === "fog") drawFog(dt);
                else if (effect === "waves") drawWaves(dt);
                else if (effect === "prism") drawPrism(dt);
                else if (effect === "bokeh") drawBokeh(dt);
                else if (effect === "dust") drawDust(dt);
                else if (effect === "petals") drawPetals(dt);
                else if (effect === "leaves") drawLeaves(dt);
                else if (effect === "bubbles") drawBubbles(dt);
                else if (effect === "rain") drawRain(dt);
                else if (effect === "meteor") drawMeteors(dt);
            }
            raf = requestAnimationFrame(tick);
        }

        const onVis = () => {
            if (document.hidden) {
                cancelAnimationFrame(raf);
                raf = 0;
            } else if (!raf && !disposed) {
                lastFrame = 0;
                raf = requestAnimationFrame(tick);
            }
        };

        const ro = new ResizeObserver(() => {
            if (!resizeRaf) resizeRaf = requestAnimationFrame(() => { resizeRaf = 0; resize(); });
        });
        ro.observe(document.documentElement);

        const mo = new MutationObserver(() => {
            isLight = document.documentElement.hasAttribute("data-light") && !document.documentElement.hasAttribute("data-over");
        });
        mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-light", "data-dark", "data-over"] });

        resize();
        document.addEventListener("visibilitychange", onVis);
        raf = requestAnimationFrame(tick);

        return () => {
            disposed = true;
            cancelAnimationFrame(raf);
            cancelAnimationFrame(resizeRaf);
            ro.disconnect();
            mo.disconnect();
            document.removeEventListener("visibilitychange", onVis);
        };
    });
</script>

<canvas bind:this={canvas} class="ambient-fx" aria-hidden="true"></canvas>

<style>
    .ambient-fx {
        position: fixed;
        inset: 0;
        z-index: 1;
        width: 100%;
        height: 100%;
        pointer-events: none;
    }
</style>
