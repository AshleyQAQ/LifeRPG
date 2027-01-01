# LifeRPG Deployment Guide

LifeRPG is built with a **100% static export architecture** (`output: "export"` in Next.js). There is zero server runtime, zero remote database, and no server-side secrets required. The application compiles down to clean, static HTML, JavaScript, and CSS in the `out/` directory.

---

## Static Build Command

To generate the production bundle:

```bash
npm run build
```

This populates the `out/` directory with all static assets, ready to be hosted on any web server, CDN, or object storage bucket.

---

## Deployment Options

### 1. Vercel

LifeRPG works out of the box with Vercel:

1. Import your GitHub / GitLab / Bitbucket repository into Vercel.
2. Vercel automatically detects Next.js.
3. In Build & Output Settings:
   - **Build Command**: `npm run build`
   - **Output Directory**: `out`
4. Click **Deploy**.

Alternatively, deploy directly from the CLI:

```bash
npx vercel --prod
```

---

### 2. Cloudflare Pages

Cloudflare Pages provides global edge distribution with fast load times:

1. In the Cloudflare Dashboard, navigate to **Workers & Pages** → **Create application** → **Pages** → **Connect to Git**.
2. Select your repository.
3. Configure build settings:
   - **Framework preset**: `Next.js (Static HTML Export)`
   - **Build command**: `npm run build`
   - **Build output directory**: `out`
   - **Node.js version**: `20` or `22` (set environment variable `NODE_VERSION = 22` if required).
4. Click **Save and Deploy**.

Using Wrangler CLI:

```bash
npm run build
npx wrangler pages deploy out --project-name=liferpg
```

---

### 3. GitHub Pages

The repository includes a ready-to-use GitHub Actions workflow in `.github/workflows/deploy.yml`.

To enable:
1. Push your repository to GitHub.
2. In your repository on GitHub, navigate to **Settings** → **Pages**.
3. Under **Build and deployment** → **Source**, select **GitHub Actions**.
4. Every push to the `main` branch will automatically run tests, typecheck, lint, build the project, and deploy it to GitHub Pages.

---

### 4. Netlify

Deploy with the Netlify CLI:

```bash
npm run build
npx netlify deploy --prod --dir=out
```

Or connect the Git repository in Netlify's web console:
- **Build command**: `npm run build`
- **Publish directory**: `out`

---

### 5. Self-Hosted Docker / Nginx

To serve LifeRPG with Docker and Nginx:

#### Dockerfile

```dockerfile
# Stage 1: Build static assets
FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Stage 2: Serve with lightweight Nginx
FROM nginx:alpine
COPY --from=builder /app/out /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

#### nginx.conf

```nginx
server {
    listen 80;
    server_name localhost;
    root /usr/share/nginx/html;
    index index.html;

    # Support static routing with clean URLs
    location / {
        try_files $uri $uri/ $uri.html /index.html;
    }

    # Cache immutable Next.js chunks for 1 year
    location /_next/static/ {
        expires 1y;
        add_header Cache-Control "public, max-age=31536000, immutable";
    }

    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript image/svg+xml;
}
```

Run container:

```bash
docker build -t liferpg:latest .
docker run -p 8080:80 liferpg:latest
```

Open [http://localhost:8080](http://localhost:8080).

---

## Environment Variables & Security

**No environment variables are required.**

- **Zero-Cloud Guarantee**: All data (profile, goals, skills, quests, XP history) lives exclusively within the user's browser via IndexedDB (`dexie`).
- **Bring Your Own Key (BYOK)**: If users configure an AI Provider (OpenAI, Gemini, DeepSeek, or Custom Ollama endpoints), their API keys are stored locally within the browser sandbox and are excluded from backup JSON exports.
- **Never commit `.env` or API credentials** to source control.

---

## Post-Deployment Verification Checklist

1. [ ] **Landing Page**: Navigate to root `/` and verify hero section, demo preview, and Start Journey button render.
2. [ ] **Onboarding Flow**: Complete `/onboarding` steps 1-4 and verify seamless transition to `/dashboard`.
3. [ ] **IndexedDB Persistence**: Refresh the browser on `/dashboard` and verify all profile, goal, and skill data persists.
4. [ ] **Interactive Skill Tree**: Open `/skills` and verify graph nodes render, drag, zoom, and boost progress.
5. [ ] **Quests & Leveling**: Open `/quests`, complete a quest, and verify XP toast and level progression.
6. [ ] **Data Export & Import**: Open `/settings`, click **Download Backup**, and verify valid JSON output.
7. [ ] **AI Engine**: Open `/settings`, select **Offline Simulator**, and verify **Test Connection** returns instant success.
