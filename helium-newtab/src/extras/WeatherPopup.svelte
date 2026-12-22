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

    const info = $derived(describe(weather.code));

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
            // graceful fallback showing current weather only
        } finally {
            loading = false;
        }
    }

    onMount(() => {
        void loadForecast();
        const onDown = (e: PointerEvent) => {
            if (!root?.contains(e.target as Node) && !(e.target as HTMLElement | null)?.closest(".weather-trigger")) {
                onclose();
            }
        };
        const onKey = (e: KeyboardEvent) => e.key === "Escape" && onclose();
        addEventListener("pointerdown", onDown, true);
        addEventListener("keydown", onKey, true);
        return () => {
            removeEventListener("pointerdown", onDown, true);
            removeEventListener("keydown", onKey, true);
        };
    });

    const tempMin = $derived(forecast?.daily.length ? Math.min(...forecast.daily.map((d) => d.low)) : 0);
    const tempMax = $derived(forecast?.daily.length ? Math.max(...forecast.daily.map((d) => d.high)) : 1);
    const tempSpan = $derived(Math.max(1, tempMax - tempMin));
</script>

<div bind:this={root} class="wx-pop" role="dialog" aria-label={info.label} transition:pop={{ from: 0.94, duration: 180 }}>
    <div class="wx-head">
        <div class="wx-left">
            <span class="wx-big">{weather.temp}°{weather.unit}</span>
            <span class="wx-cond">{info.label}</span>
            <span class="wx-place">{[weather.place, weather.country].filter(Boolean).join(", ")}</span>
        </div>
        <span class="wx-icon-lg">
            <WeatherIcon kind={info.kind} day={weather.day} />
        </span>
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

<style>
    .wx-pop {
        position: fixed;
        top: 56px;
        left: 50%;
        z-index: 40;
        width: min(344px, calc(100vw - 24px));
        overflow: hidden;
        border-radius: 18px;
        color: var(--primary);
        background: color-mix(in srgb, var(--background) 82%, transparent);
        backdrop-filter: var(--glass-filter, blur(18px));
        box-shadow: 0 0 0 1px var(--helium-elevated-15), 0 18px 48px rgb(0 0 0 / 0.32);
        transform: translateX(-50%);
    }

    .wx-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 18px 18px 14px;
    }
    .wx-left { display: flex; flex-direction: column; gap: 2px; }
    .wx-big { font-size: 40px; font-weight: 500; letter-spacing: -0.04em; line-height: 1; font-variant-numeric: tabular-nums; }
    .wx-cond { font-size: 14px; font-weight: 500; color: var(--primary); opacity: 0.9; }
    .wx-place { font-size: 12px; color: var(--secondary); }
    .wx-icon-lg :global(svg) { width: 40px; height: 40px; color: var(--primary); opacity: 0.9; }

    .wx-stats {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 9px 10px;
        padding: 11px 18px;
        border-top: 1px solid var(--helium-elevated-10);
        border-bottom: 1px solid var(--helium-elevated-10);
        font-size: 12px;
    }
    .wx-stats > div { display: flex; flex-direction: column; gap: 1px; }
    .wx-stats span { color: var(--tertiary); font-size: 11px; }
    .wx-stats b { font-weight: 500; font-variant-numeric: tabular-nums; }

    .wx-sun {
        display: flex;
        justify-content: space-between;
        padding: 8px 18px;
        border-bottom: 1px solid var(--helium-elevated-10);
        font-size: 11.5px;
        color: var(--secondary);
        font-variant-numeric: tabular-nums;
    }

    .wx-hourly {
        display: grid;
        grid-template-columns: repeat(6, 1fr);
        gap: 4px;
        padding: 11px 12px;
        border-bottom: 1px solid var(--helium-elevated-10);
    }
    .wx-hr { display: flex; flex-direction: column; align-items: center; gap: 4px; font-size: 11.5px; font-variant-numeric: tabular-nums; }
    .hr-lbl { color: var(--tertiary); font-size: 10.5px; }
    .hr-ico :global(svg) { width: 16px; height: 16px; }
    .wx-hr b { font-weight: 500; }

    .wx-daily { display: flex; flex-direction: column; gap: 7px; padding: 12px 18px 16px; }
    .wx-day { display: grid; grid-template-columns: 42px 20px 28px 1fr 28px; align-items: center; gap: 8px; font-size: 12px; font-variant-numeric: tabular-nums; }
    .d-lbl { color: var(--secondary); font-weight: 500; }
    .d-ico :global(svg) { width: 15px; height: 15px; }
    .d-low { color: var(--tertiary); text-align: right; }
    .d-high { text-align: right; font-weight: 500; }
    .d-bar { position: relative; height: 4px; border-radius: 999px; background: var(--helium-elevated-15); overflow: hidden; }
    .d-fill { position: absolute; top: 0; bottom: 0; border-radius: 999px; background: linear-gradient(90deg, #60a5fa, #fbbf24); }

    .wx-loading { margin: 0; padding: 12px 18px; font-size: 12px; color: var(--tertiary); text-align: center; }
</style>
