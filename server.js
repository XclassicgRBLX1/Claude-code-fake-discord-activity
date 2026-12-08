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

  const data = await r.json();
  if (!r.ok) return res.status(r.status).json(data);
  res.json({ access_token: data.access_token });
});

app.use(express.static(path.join(__dirname, "dist")));

app.listen(PORT, () => console.log(`Listening on :${PORT}`));
