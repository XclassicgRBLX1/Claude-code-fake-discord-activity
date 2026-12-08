import { DiscordSDK } from "@discord/embedded-app-sdk";

const CLIENT_ID = import.meta.env.VITE_DISCORD_CLIENT_ID;

const MODELS = ["Opus 5.5", "Fable 5.2", "Sonnet 5.5", "Haiku 5.5"];
const EFFORTS = ["Low", "Medium", "High", "xHigh", "Max"];

// Must match the Art Asset key you upload in the Developer Portal
// (Rich Presence > Art Assets).
const LARGE_IMAGE_KEY = "10358";
const APP_TITLE = "Claude Code";

const $ = (id) => document.getElementById(id);

const state = load() ?? { model: MODELS[0], effort: "High", hours: 274 };

function load() {
  try { return JSON.parse(localStorage.getItem("status") || "null"); } catch { return null; }
}
function save() {
  try { localStorage.setItem("status", JSON.stringify(state)); } catch {}
}

// ---------- UI ----------
function pills(containerId, items, key) {
  const el = $(containerId);
  el.innerHTML = "";
  for (const item of items) {
    const b = document.createElement("button");
    b.className = "pill" + (state[key] === item ? " active" : "");
    b.textContent = item;
    b.onclick = () => { state[key] = item; save(); render(); };
    el.appendChild(b);
  }
}

function fmt(totalSeconds) {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  const p = (n) => String(n).padStart(2, "0");
  return `${h}:${p(m)}:${p(s)}`;
}

let startedAt = Date.now();
function startFromHours() {
  startedAt = Date.now() - Number(state.hours || 0) * 3600 * 1000;
}

function render() {
  pills("models", MODELS, "model");
  pills("efforts", EFFORTS, "effort");
  $("hours").value = state.hours;
  $("pv-title").textContent = APP_TITLE;
  $("pv-sub").textContent = `Coding with ${state.model} · ${state.effort}`;
}

setInterval(() => {
  $("pv-timer").textContent = "🎮 " + fmt(Math.floor((Date.now() - startedAt) / 1000));
}, 1000);

$("hours").addEventListener("input", (e) => {
  state.hours = Math.max(0, Number(e.target.value) || 0);
  save();
  startFromHours();
});

// ---------- Discord ----------
let sdk;
let authed = false;

async function connect() {
  if (!sdk) sdk = new DiscordSDK(CLIENT_ID);
  await sdk.ready();

  const { code } = await sdk.commands.authorize({
    client_id: CLIENT_ID,
    response_type: "code",
    state: "",
    prompt: "none",
    scope: ["identify", "rpc.activities.write"],
  });

  const res = await fetch("/api/token", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code }),
  });
  if (!res.ok) {
    let detail = "";
    try { detail = JSON.stringify(await res.json()).slice(0, 300); } catch {}
    throw new Error("Token exchange failed (" + res.status + ") " + detail);
  }
  const { access_token } = await res.json();

  await sdk.commands.authenticate({ access_token });
  authed = true;
}

async function applyStatus() {
  if (!authed) return;
  $("status").textContent = "Updating…";
  try {
    await sdk.commands.setActivity({
      activity: {
        type: 0,
        details: `Coding with ${state.model} · ${state.effort}`,
        timestamps: { start: startedAt },
        assets: {
          large_image: LARGE_IMAGE_KEY,
          large_text: APP_TITLE,
        },
      },
    });
    $("status").textContent = "Status updated. Keep this Activity open.";
  } catch (err) {
    $("status").textContent = "setActivity failed: " + (err?.message || err);
  }
}

$("apply").addEventListener("click", () => (authed ? applyStatus() : tryConnect()));

render();
startFromHours();

async function tryConnect() {
  $("apply").disabled = true;
  $("apply").textContent = "Connecting to Discord…";
  try {
    await connect();
    $("apply").disabled = false;
    $("apply").textContent = "Apply status";
    await applyStatus();
  } catch (err) {
    $("apply").disabled = false;
    $("apply").textContent = "Not connected - tap to retry";
    $("status").textContent =
      "Open this from inside Discord (voice channel > Activities). " + (err?.message || "");
  }
}

tryConnect();
