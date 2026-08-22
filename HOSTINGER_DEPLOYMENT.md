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

### Set your admin login (AUTH_USERNAME / AUTH_PASSWORD) — do not skip

The app's login screen uses these two environment variables. **If you don't set them,
anyone can log in with the default `admin` / `admin`.**

1. Open the file again: `nano .env`
2. Add these three lines at the bottom (choose your own strong values):

   ```
   AUTH_USERNAME=yourname
   AUTH_PASSWORD=use-a-long-random-password
   AUTH_SECRET=any-long-random-string-of-letters-and-numbers
   ```

   - `AUTH_USERNAME` — the login name you'll type on the login screen.
   - `AUTH_PASSWORD` — the password. Use something long, e.g. generate one with
     `openssl rand -base64 18` on the VPS.
   - `AUTH_SECRET` — signs your login sessions. Set it so users stay logged in across
     restarts. Without it, a new secret is generated on every restart and everyone is
     logged out.

3. Save with `Ctrl+O`, `Enter`, then `Ctrl+X`.
4. Restart so the changes take effect:

   ```bash
   pm2 restart aialgo --update-env
   ```

5. Open your site and log in with your new username/password. The server log line
   `AUTH_USERNAME/AUTH_PASSWORD not set — using default credentials` should be gone
   (`pm2 logs aialgo`).

> Tip: never reuse your GitHub or email password for this.

**Never commit `.env`** — it's already in `.gitignore`.

### Create the Supabase tables (one time)

If the app works but data disappears after a restart (or the log shows
`Could not find the table 'public....'`), the tables from `supabase/schema.sql`
haven't been created in your Supabase project yet. Fix it in ~2 minutes:

1. Go to [supabase.com](https://supabase.com) → **Dashboard** → open the project
   whose URL is in your `.env` (`SUPABASE_URL` must match this project!).
2. On the left, click **SQL Editor**.
3. Click **New query**.
4. Open the file `supabase/schema.sql` from this repo on your computer and copy the
   entire contents. (If you don't have the repo locally, open it on GitHub:
   `https://github.com/anandindiakr/ai-algo-virtual-department/blob/main/supabase/schema.sql`
   → **Raw** → copy all.)
5. Paste it into the SQL Editor and click **Run** (or press `Ctrl+Enter`).
6. You should see a green **Success** message. The script is safe to re-run — it uses
   `create table if not exists`.
7. Verify: click **Table Editor** on the left. You should now see these tables:
   `call_logs`, `tickets`, `leads`, `messages`, `tasks`, `leave_applications`,
   `reimbursements`, `interviews`, `candidates`, `documents`, `prompts`,
   `accounting_state`, `meetings`, `audit_log`, `escalations`.
8. Restart the app so it picks up the tables: `pm2 restart aialgo --update-env`.

That's it — uploaded documents, calls, tickets, accounting, meetings and audit logs
will now persist across restarts.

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

## 9. Auto-deploy on every push (GitHub Actions) — optional but recommended

This wires the GitHub repo to your VPS so **every `git push` to `main` automatically
pulls, builds, and restarts the app on the VPS**. No more SSH-ing in to update.

The workflow file is already in the repo (`.github/workflows/deploy.yml`). You just
need to give GitHub a way to SSH into your VPS:

### 9.1 Create an SSH key pair on your computer (one time)

```bash
ssh-keygen -t ed25519 -C "aialgo-deploy" -f ~/.ssh/aialgo_deploy
```

This creates two files:

- `~/.ssh/aialgo_deploy` — the **private key** (stays with you / goes into GitHub)
- `~/.ssh/aialgo_deploy.pub` — the **public key** (goes onto the VPS)

### 9.2 Add the public key to the VPS (one time)

SSH into your VPS and run:

```bash
mkdir -p ~/.ssh && chmod 700 ~/.ssh
echo "PASTE-THE-CONTENTS-OF-aialgo_deploy.pub-HERE" >> ~/.ssh/authorized_keys
chmod 600 ~/.ssh/authorized_keys
```

### 9.3 Add the private key and server details as GitHub secrets (one time)

1. On GitHub, open this repo → **Settings → Secrets and variables → Actions**.
2. Click **New repository secret** and add these four (one at a time):

   | Secret name | Value |
   |---|---|
   | `VPS_HOST` | Your VPS IP address (e.g. `123.123.123.123`) — or its hostname |
   | `VPS_USER` | The SSH user, usually `root` (Hostinger VPS default) |
   | `VPS_PORT` | `22` (or your custom SSH port if you changed it) |
   | `VPS_SSH_KEY` | The **entire** contents of your private key file `~/.ssh/aialgo_deploy` (including the `-----BEGIN OPENSSH PRIVATE KEY-----` and `-----END...` lines) |

   To copy the private key on your computer:
   ```bash
   cat ~/.ssh/aialgo_deploy
   ```
   then copy everything it prints.

### 9.4 First run

1. Make sure the app is already running on the VPS at `/var/www/aialgo` (steps 1–5).
2. Push anything to `main` (or go to **Actions** tab → **Deploy to Hostinger VPS** →
   **Run workflow** → **Run workflow**).
3. Watch the run: GitHub → **Actions** tab → the run — you should see it SSH in, pull,
   build, and restart.
4. Future deploys: just `git push` and it happens automatically.

### Troubleshooting the auto-deploy

| Symptom | Fix |
|---|---|
| Action fails with `Permission denied (publickey)` | The public key wasn't added to the VPS (9.2) or the private key secret doesn't end with a newline — paste the full key |
| Action fails with `Could not resolve hostname` | `VPS_HOST` wrong or DNS not propagated — use the raw IP |
| `git pull` asks for a password on the VPS | Make the repo **public**, or configure a PAT for the VPS clone (`git remote set-url origin https://USER:TOKEN@github.com/anandindiakr/ai-algo-virtual-department.git` — keep it out of the repo) |
| Build succeeds but site is old | Check `pm2 status` on the VPS — the process may have crashed; `pm2 logs aialgo` |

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
