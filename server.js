import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(express.json());

const { DISCORD_CLIENT_ID, DISCORD_CLIENT_SECRET, PORT = 3000 } = process.env;

app.post("/api/token", async (req, res) => {
  const { code } = req.body ?? {};
  if (!code) return res.status(400).json({ error: "missing code" });

  try {
    const r = await fetch("https://discord.com/api/oauth2/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: DISCORD_CLIENT_ID,
        client_secret: DISCORD_CLIENT_SECRET,
        grant_type: "authorization_code",
        code,
      }),
    });

    const text = await r.text();
    let data;
    try { data = JSON.parse(text); } catch { data = { raw: text.slice(0, 300) }; }

    if (!r.ok) {
      console.error("Discord token error", r.status, text.slice(0, 500));
      return res.status(r.status).json({
        discord_status: r.status,
        retry_after: r.headers.get("retry-after"),
        discord: data,
      });
    }
    res.json({ access_token: data.access_token });
  } catch (err) {
    console.error("Token request failed", err);
    res.status(502).json({ error: String(err) });
  }
});

app.use(express.static(path.join(__dirname, "dist")));

app.listen(PORT, () => console.log(`Listening on :${PORT}`));
