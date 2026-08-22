# Deploying to a Hostinger VPS

This guide deploys the **AI Algo Virtual Department** app (React + Express + WebSockets)
to your own Hostinger VPS. The app is a **single Node.js process** that serves both the
dashboard and the API, so one VPS is all you need.

> Already have a VPS with Node installed? Skip to [Quick deploy](#quick-deploy).

---

## 1. What you need

| Item | Where to get it |
|---|---|
| Hostinger VPS (any KVM plan) | [hostinger.com](https://www.hostinger.com) |
| A domain name (recommended) | Hostinger hPanel → Domains |
| SSH access to the VPS | hPanel → VPS → **Browser terminal** (easiest) or your own SSH client |
| API keys (Twilio, OpenAI, Deepgram, ElevenLabs, Supabase) | See `.env.example` |

---

## 2. Prepare the VPS (one time)

Open the **Browser terminal** in Hostinger hPanel for your VPS and run:

```bash
# Update the system
sudo apt update && sudo apt upgrade -y

# Install Node.js 20 and git
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs git

# Install PM2 (keeps the app running 24/7 and restarts it on crash/reboot)
sudo npm i -g pm2

# Verify
node -v && npm -v && pm2 -v
```

---

## 3. Get the code onto the VPS

```bash
cd /var/www
sudo mkdir -p aialgo && sudo chown $(whoami) aialgo
cd aialgo
git clone https://github.com/anandindiakr/ai-algo-virtual-department.git .
```

> If cloning over HTTPS asks for a password, use a GitHub **Personal Access Token**
> (GitHub → Settings → Developer settings → Personal access tokens → Generate new token,
> scope `repo`). Username = your GitHub username, password = the token.

---

## 4. Create your `.env` file (the critical step)

```bash
cp .env.example .env
nano .env
```

Fill in **real values** for at least these keys (leave the rest commented out if unused):

| Key | Why it matters |
|---|---|
| `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_PHONE_NUMBER` | Incoming calls to your AI receptionist |
| `OPENAI_API_KEY` | The AI brains behind every department |
| `DEEPGRAM_API_KEY` | Speech-to-text (voice transcription) |
| `ELEVENLABS_API_KEY`, `ELEVENLABS_VOICE_ID` | Natural AI voice replies (optional — falls back to Amazon Polly) |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | Real database — without these the app uses in-memory storage and **all data resets on restart** |
| `AUTH_USERNAME`, `AUTH_PASSWORD` | **Security:** without these the app runs with default `admin/admin` login. Set strong values. |
| `PORT` | Leave as `3001` unless you change the proxy below |

Save with `Ctrl+O`, `Enter`, then `Ctrl+X`.

**Never commit `.env`** — it's already in `.gitignore`.

---

## 5. Quick deploy

```bash
bash scripts/deploy-hostinger.sh
```

That script: pulls latest code → installs deps → builds → starts the app with PM2.

**Verify it's running:**

```bash
pm2 status
curl http://localhost:3001/api/health
# → {"status":"ok", ...}
```

Make PM2 survive server reboots (run once):

```bash
pm2 startup   # follow the printed instructions
pm2 save
```

---

## 6. Point your domain at it (HTTPS)

1. **DNS:** In Hostinger hPanel → Domains → DNS settings, add an `A` record:
   - Host: `@` (and optionally `www`)
   - Value: your VPS **IP address**
2. **Reverse proxy:** Install nginx and proxy to the app. **WebSockets must be upgraded**
   or the live call monitor and department messaging won't work:

```bash
sudo apt-get install -y nginx
```

Create `/etc/nginx/sites-available/aialgo`:

```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    location / {
        proxy_pass http://127.0.0.1:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;      # ← required for WebSockets
        proxy_set_header Connection "upgrade";       # ← required for WebSockets
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/aialgo /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
```

3. **Free SSL:** In Hostinger hPanel → your domain → **SSL** → enable the free SSL
   (or `sudo certbot --nginx` if you prefer). Then visit `https://yourdomain.com`.

---

## 7. Update Twilio (so calls actually work)

In the Twilio Console → Phone Numbers → your number → Voice:

- **A call comes in** webhook: `https://yourdomain.com/api/twilio/voice` — method **POST**
- **Status callback** (optional): `https://yourdomain.com/api/twilio/status` — POST

The app validates Twilio requests with your auth token, so only Twilio can trigger the
voice flow. Also open the app's **Twilio Config** page and set your webhook URL there so
the dashboard shows the right links.

---

## 8. Update the app (future deploys)

```bash
cd /var/www/aialgo
bash scripts/deploy-hostinger.sh   # pulls, builds, restarts — nothing else to do
```

---

## Option B: Docker instead of PM2

If you prefer Docker on the VPS:

```bash
sudo apt-get install -y docker.io docker-compose-plugin
cd /var/www/aialgo
cp .env.example .env && nano .env        # fill keys
sudo docker compose up -d --build        # builds & runs on port 3001
sudo docker compose logs -f              # watch logs
```

Then follow steps 6–7 above (proxy to port 3001).

---

## Troubleshooting

| Symptom | Fix |
|---|---|
| `pm2 status` shows `errored` | `pm2 logs aialgo` and read the error; usually a missing `.env` key |
| Blank page on the domain | nginx not reaching the app — check `curl http://localhost:3001/api/health` on the VPS |
| Live dashboard / messaging not updating | nginx missing the `Upgrade`/`Connection` lines in step 6 |
| Calls answer but no voice | `TWILIO_ACCOUNT_SID`/`TWILIO_AUTH_TOKEN` wrong, or webhook URL not HTTPS |
| Data resets after restart | `SUPABASE_URL`/`SUPABASE_SERVICE_ROLE_KEY` not set — the app then uses in-memory storage |
| Login shows "default credentials" warning | Set `AUTH_USERNAME`/`AUTH_PASSWORD` in `.env` |
