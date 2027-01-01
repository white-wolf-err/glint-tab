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
        const PETAL_HUES = [332, 340, 346, 352];
        const BUBBLE_HUES = [180, 196, 212, 228, 244, 260, 276, 292];

        // Pre-rendered offscreen sprite cache eliminates hundreds of per-frame
        // createRadialGradient()/path allocations that crash Skia on Intel Iris Xe.
        const spriteCache = new Map<string, HTMLCanvasElement>();
        function makeSprite(key: string, size: number, paint: (sctx: CanvasRenderingContext2D, r: number) => void): HTMLCanvasElement {
            const cached = spriteCache.get(key);
            if (cached) return cached;
            const sc = document.createElement("canvas");
            sc.width = sc.height = size;
            const sctx = sc.getContext("2d");
            if (sctx) paint(sctx, size / 2);
            spriteCache.set(key, sc);
            return sc;
        }
        const getSnowSprite = (light: boolean) =>
            makeSprite(`snow:${light}`, 24, (sctx, r) => {
                const rgb = light ? "148, 163, 184" : "255, 255, 255";
                const g = sctx.createRadialGradient(r, r, 0, r, r, r);
                g.addColorStop(0, `rgba(${rgb}, 1)`);
                g.addColorStop(0.42, `rgba(${rgb}, 0.65)`);
                g.addColorStop(1, `rgba(${rgb}, 0)`);
                sctx.fillStyle = g;
                sctx.fillRect(0, 0, r * 2, r * 2);
            });
        const getCrystalSprite = (light: boolean) =>
            makeSprite(`crystal:${light}`, 48, (sctx, r) => {
                const rgb = light ? "148, 163, 184" : "255, 255, 255";
                sctx.translate(r, r);
                sctx.strokeStyle = `rgba(${rgb}, 1)`;
                sctx.lineWidth = 2.4;
                sctx.lineCap = "round";
                const arm = r * 0.86;
                for (let a = 0; a < 6; a++) {
                    sctx.rotate(Math.PI / 3);
                    sctx.beginPath();
                    sctx.moveTo(0, 0);
                    sctx.lineTo(0, -arm);
                    sctx.moveTo(0, -arm * 0.58);
                    sctx.lineTo(-arm * 0.28, -arm * 0.8);
                    sctx.moveTo(0, -arm * 0.58);
                    sctx.lineTo(arm * 0.28, -arm * 0.8);
                    sctx.stroke();
                }
            });
        const getDustSprite = (light: boolean) =>
            makeSprite(`dust:${light}`, 24, (sctx, r) => {
                const rgb = light ? "71, 85, 105" : "226, 232, 240";
                const g = sctx.createRadialGradient(r, r, 0, r, r, r);
                g.addColorStop(0, `rgba(${rgb}, 1)`);
                g.addColorStop(0.55, `rgba(${rgb}, 0.35)`);
                g.addColorStop(1, `rgba(${rgb}, 0)`);
                sctx.fillStyle = g;
                sctx.fillRect(0, 0, r * 2, r * 2);
            });
        const getBubbleSprite = (hue: number) =>
            makeSprite(`bubble:${hue}`, 96, (sctx, r) => {
                const rad = r * 0.9;
                const g = sctx.createRadialGradient(r - rad * 0.3, r - rad * 0.3, rad * 0.08, r, r, rad);
                g.addColorStop(0, `hsla(${hue}, 80%, 92%, 0.45)`);
                g.addColorStop(0.72, `hsla(${hue}, 75%, 78%, 0.14)`);
                g.addColorStop(1, `hsla(${hue}, 88%, 85%, 0.72)`);
                sctx.fillStyle = g;
                sctx.beginPath();
                sctx.arc(r, r, rad, 0, Math.PI * 2);
                sctx.fill();
                sctx.strokeStyle = `hsla(${hue}, 85%, 92%, 0.55)`;
                sctx.lineWidth = 2;
                sctx.stroke();
                sctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
                sctx.lineWidth = Math.max(2, rad * 0.09);
                sctx.lineCap = "round";
                sctx.beginPath();
                sctx.arc(r, r, rad * 0.68, Math.PI * 1.12, Math.PI * 1.52);
                sctx.stroke();
            });
        const getPetalSprite = (hue: number) =>
            makeSprite(`petal:${hue}`, 48, (sctx, r) => {
                const s = r * 0.85;
                sctx.translate(r, r);
                const g = sctx.createRadialGradient(-s * 0.2, -s * 0.2, 0, 0, 0, s);
                g.addColorStop(0, `hsla(${hue}, 100%, 96%, 1)`);
                g.addColorStop(1, `hsla(${hue}, 78%, 76%, 0.82)`);
                sctx.fillStyle = g;
                sctx.beginPath();
                sctx.moveTo(0, -s);
                sctx.bezierCurveTo(s * 0.95, -s * 0.45, s * 0.8, s * 0.85, 0, s);
                sctx.bezierCurveTo(-s * 0.8, s * 0.85, -s * 0.95, -s * 0.45, 0, -s);
                sctx.fill();
            });
        const getLeafSprite = (hue: number) =>
            makeSprite(`leaf:${hue}`, 48, (sctx, r) => {
                const s = r * 0.82;
                sctx.translate(r, r);
                const g = sctx.createLinearGradient(0, -s, 0, s);
                g.addColorStop(0, `hsla(${hue + 10}, 92%, 62%, 1)`);
                g.addColorStop(1, `hsla(${hue - 6}, 82%, 40%, 0.9)`);
                sctx.fillStyle = g;
                sctx.beginPath();
                sctx.moveTo(0, -s);
                sctx.quadraticCurveTo(s * 0.85, -s * 0.2, 0, s);
                sctx.quadraticCurveTo(-s * 0.85, -s * 0.2, 0, -s);
                sctx.fill();
                sctx.strokeStyle = `hsla(${hue - 10}, 70%, 28%, 0.45)`;
                sctx.lineWidth = 1.6;
                sctx.beginPath();
                sctx.moveTo(0, -s * 0.72);
                sctx.lineTo(0, s * 0.95);
                sctx.stroke();
            });
        const getStarSprite = (light: boolean) =>
            makeSprite(`star:${light}`, 16, (sctx, r) => {
                const rgb = light ? "71, 85, 105" : "241, 245, 249";
                sctx.fillStyle = `rgba(${rgb}, 1)`;
                sctx.beginPath();
                sctx.arc(r, r, r * 0.75, 0, Math.PI * 2);
                sctx.fill();
            });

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
                        hue: PETAL_HUES[i % PETAL_HUES.length],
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
                        hue: BUBBLE_HUES[i % BUBBLE_HUES.length],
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
            // Soft ambient particles need only 1× CSS resolution (4× fewer pixels on 2× HiDPI).
            w = Math.max(1, window.innerWidth);
            h = Math.max(1, window.innerHeight);
            canvas.width = w;
            canvas.height = h;
            ctx!.setTransform(1, 0, 0, 1, 0, 0);
            seed();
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

                const d = p.r * 2.22;
                const r = d * 0.5;
                ctx!.globalAlpha = p.alpha;
                ctx!.drawImage(getBubbleSprite(p.hue), p.x - r, p.y - r, d, d);
            }
            ctx!.globalAlpha = 1;
        }

        function drawSnow(dt: number) {
            t += dt;
            const gust = Math.sin(t * 0.26) * 22 + Math.sin(t * 0.61) * 10;
            const flakeSprite = getSnowSprite(isLight);
            const crystalSprite = getCrystalSprite(isLight);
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
                    const size = p.r * 3.35;
                    const half = size * 0.5;
                    const c = Math.cos(p.tilt);
                    const s = Math.sin(p.tilt);
                    ctx!.setTransform(c, s, -s, c, p.x, p.y);
                    ctx!.globalAlpha = p.alpha * 0.92;
                    ctx!.drawImage(crystalSprite, -half, -half, size, size);
                    ctx!.setTransform(1, 0, 0, 1, 0, 0);
                } else {
                    const r = p.r * 1.9;
                    const d = r * 2;
                    ctx!.globalAlpha = p.alpha;
                    ctx!.drawImage(flakeSprite, p.x - r, p.y - r, d, d);
                }
            }
            ctx!.globalAlpha = 1;
        }

        function drawDust(dt: number) {
            t += dt;
            const sprite = getDustSprite(isLight);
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

                const r = p.r * 2.4;
                const d = r * 2;
                ctx!.globalAlpha = p.alpha * (0.65 + 0.35 * Math.sin(p.phase));
                ctx!.drawImage(sprite, p.x - r, p.y - r, d, d);
            }
            ctx!.globalAlpha = 1;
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
                const ang = p.phase * 0.7 + p.tilt * 0.4;
                const c = Math.cos(ang);
                const s = Math.sin(ang);
                const size = p.r * 2.35;
                const half = size * 0.5;
                ctx!.setTransform(c * scaleX, s * scaleX, -s, c, p.x, p.y);
                ctx!.globalAlpha = p.alpha;
                ctx!.drawImage(getPetalSprite(p.hue), -half, -half, size, size);
            }
            ctx!.setTransform(1, 0, 0, 1, 0, 0);
            ctx!.globalAlpha = 1;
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
                const ang = Math.sin(p.phase * 0.9) * 0.85 + p.tilt * 0.35;
                const c = Math.cos(ang);
                const s = Math.sin(ang);
                const size = p.r * 2.45;
                const half = size * 0.5;
                ctx!.setTransform(c * scaleX, s * scaleX, -s, c, p.x, p.y);
                ctx!.globalAlpha = p.alpha;
                ctx!.drawImage(getLeafSprite(p.hue), -half, -half, size, size);
            }
            ctx!.setTransform(1, 0, 0, 1, 0, 0);
            ctx!.globalAlpha = 1;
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
            const starSprite = getStarSprite(isLight);
            for (const s of particles) {
                const tw = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * s.freq + s.phase));
                const d = s.r * 2.6;
                ctx!.globalAlpha = s.alpha * tw;
                ctx!.drawImage(starSprite, s.x - d * 0.5, s.y - d * 0.5, d, d);
            }
            ctx!.globalAlpha = 1;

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
                if (effect === "snow") drawSnow(dt);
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
