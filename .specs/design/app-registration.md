# App Registration Guide

## 📋 Overview

This guide explains how to register a new micro-frontend application in the launcher. The process is entirely **configuration-driven** — no launcher code changes are needed.

```mermaid
%%{init: {'theme': 'base', 'themeVariables': { 'primaryColor': '#e3f2fd', 'primaryTextColor': '#1565c0', 'primaryBorderColor': '#90caf9', 'secondaryColor': '#e8f5e9', 'tertiaryColor': '#fff3e0', 'lineColor': '#78909c'}}}%%
flowchart LR
    subgraph Steps["📋 Registration Steps"]
        direction TB
        S1["1️⃣ Prepare Frontend\n(lifecycle hooks)"]
        S2["2️⃣ Configure Backend\n(context path)"]
        S3["3️⃣ Build & Deploy\n(Helm chart)"]
        S4["4️⃣ Register in Launcher\n(values.yaml)"]
        S5["5️⃣ Helm Upgrade\n(done!)"]
    end

    S1 --> S2 --> S3 --> S4 --> S5
```

The result: your application appears in the launcher sidebar, is searchable via ⌘K, and renders inside the launcher shell with authentication handled automatically.

---

## 1️⃣ Prepare the Frontend

Your frontend must export **lifecycle hooks** as an ES module. The launcher dynamically imports your bundle and calls these functions to mount/unmount your app.

### Required Exports

```ts
// Your app must export these three functions:
export const bootstrap = async () => {}
export const mount = async (container: HTMLElement) => { /* render your app into container */ }
export const unmount = async () => { /* cleanup */ }
```

### React Example

Create `src/lifecycle.tsx`:

```tsx
import { StrictMode } from 'react'
import { createRoot, Root } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { MantineProvider } from '@mantine/core'
import '@mantine/core/styles.css'
import { App } from './App'

let root: Root | null = null

export const bootstrap = async () => {}

export const mount = async (container: HTMLElement) => {
  root = createRoot(container)
  root.render(
    <StrictMode>
      <MantineProvider>
        <BrowserRouter basename="/your-app">
          <App embedded />
        </BrowserRouter>
      </MantineProvider>
    </StrictMode>,
  )
}

export const unmount = async () => {
  root?.unmount()
  root = null
}
```

Create `src/parcel.tsx` (the build entry point):

```ts
export { bootstrap, mount, unmount } from './lifecycle'
```

### Key Points

| Concern | Solution |
|---------|----------|
| `BrowserRouter basename` | Must match your app's path prefix (e.g., `/your-app`) |
| `embedded` prop | Your `App` component should render without `AppShell` when embedded (no competing layouts) |
| CSS imports | Import styles in `lifecycle.tsx` so they're bundled into the output CSS |
| Cleanup | `unmount` must call `root.unmount()` to prevent memory leaks |

### Embedded Mode in Your App Component

When running inside the launcher, your app should **not** use Mantine's `AppShell` (which takes over the full viewport). Instead, render your navigation inline:

```tsx
interface AppProps {
  embedded?: boolean
}

export const App = ({ embedded = false }: AppProps) => {
  // ... your app logic ...

  if (embedded) {
    return (
      <Group align="flex-start" gap={0} wrap="nowrap">
        <Stack gap={0} p="xs" style={{ width: 220 }}>
          {/* Your app-specific navigation */}
        </Stack>
        <div style={{ flex: 1, padding: 'var(--mantine-spacing-md)' }}>
          {/* Your routes */}
        </div>
      </Group>
    )
  }

  // Standalone mode with AppShell
  return <AppShell>...</AppShell>
}
```

### Vite Configuration

Configure Vite to produce an ES module with a predictable filename:

```ts
// vite.config.ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: '/your-app/',
  plugins: [react()],
  build: {
    outDir: 'dist',
    lib: {
      entry: 'src/parcel.tsx',
      formats: ['es'],
      fileName: () => 'assets/index.js',
    },
    rollupOptions: {
      output: {
        assetFileNames: 'assets/style[extname]',
      },
    },
  },
  define: {
    'process.env.NODE_ENV': JSON.stringify('production'),
  },
})
```

**Output:**
```
dist/
├── assets/
│   ├── index.js    ← ES module with lifecycle exports
│   └── style.css   ← All CSS bundled
```

---

## 2️⃣ Configure the Backend

Your backend must accept requests with the app path prefix. For Spring Boot:

```yaml
# application.yml or environment variable
server:
  servlet:
    context-path: /your-app
```

This makes Spring map all endpoints under `/your-app/`:
- `/your-app/api/v1/...` → your controllers
- `/your-app/actuator/health` → health probes

**Important:** Update health probe paths in your Helm chart:

```yaml
probes:
  liveness:
    path: /your-app/actuator/health/liveness
  readiness:
    path: /your-app/actuator/health/readiness
```

### API Calls from Frontend

Your frontend API client should use the base URL with the app prefix:

```ts
const BASE_URL = `${import.meta.env.BASE_URL}api/v1`
// In production: /your-app/api/v1
// In dev: /api/v1 (with Vite proxy)
```

---

## 3️⃣ Build & Deploy the Application

### Dockerfile (Frontend)

Serve built assets under the app path:

```dockerfile
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
# Note: files go into /<app-name>/ subdirectory
COPY --from=build /app/dist /usr/share/nginx/html/your-app
USER nginx
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### nginx.conf (Frontend)

```nginx
server {
    listen 80;
    root /usr/share/nginx/html;
    index index.html;

    location / {
        try_files $uri $uri/ /your-app/index.html;
    }

    location /health {
        access_log off;
        return 200 'ok';
        add_header Content-Type text/plain;
    }
}
```

### Helm Chart

Your app's Helm chart only needs:
- Deployments + Services for frontend and backend
- **No IngressRoute** — routing is handled by the launcher's oauth2-proxy

---

## 4️⃣ Register in the Launcher

Add your app to the launcher's `helm-deployment/values.yaml`:

```yaml
apps:
  # ... existing apps ...
  - id: your-app
    label: Your App
    icon: settings          # Icon name from the launcher's icon map
    href: /your-app/
    entry: /your-app/assets/index.js
    upstreams:
      - path: /your-app/api/
        service: your-app-backend.your-namespace.svc.cluster.local:8080
      - path: /your-app/assets/
        service: your-app-frontend.your-namespace.svc.cluster.local:80
    search:
      - label: Dashboard
        description: "Your App > Dashboard"
        href: /your-app/
      - label: Settings
        description: "Your App > Settings"
        href: /your-app/settings
```

### Field Reference

| Field | Required | Description |
|-------|----------|-------------|
| `id` | ✅ | Unique identifier (lowercase, no spaces) |
| `label` | ✅ | Display name in sidebar and search |
| `icon` | ✅ | Icon key (see available icons below) |
| `href` | ✅ | URL path prefix (must end with `/`) |
| `entry` | ✅ | Path to the ES module JS bundle |
| `upstreams` | ✅ | List of path→service mappings for oauth2-proxy |
| `upstreams[].path` | ✅ | URL path prefix to match (must end with `/`) |
| `upstreams[].service` | ✅ | Full Kubernetes DNS: `<svc>.<ns>.svc.cluster.local:<port>` |
| `search` | ❌ | Searchable pages (appear in ⌘K spotlight) |
| `search[].label` | ✅ | Search result title |
| `search[].description` | ✅ | Search result subtitle |
| `search[].href` | ✅ | Navigation target when selected |

### Available Icons

| Key | Icon |
|-----|------|
| `home` | 🏠 House |
| `wallet` | 💰 Wallet |
| `settings` | ⚙️ Gear |
| `users` | 👥 People |
| `calendar` | 📅 Calendar |
| `bank` | 🏦 Bank |

To add more icons, update `src/components/Sidebar.tsx` in the launcher (the `iconMap` object).

---

## 5️⃣ Deploy

```bash
# Deploy your app first (frontend + backend)
cd ~/projects/your-app && ./scripts/sync-and-deploy.sh

# Then upgrade the launcher with the new app registered
cd ~/projects/micro-frontend-launcher && ./scripts/sync-and-deploy.sh
```

After `helm upgrade`, the launcher pod restarts and picks up the new `apps.json` ConfigMap. Your app appears in the sidebar and search immediately.

---

## 🔍 What Happens Under the Hood

```mermaid
%%{init: {'theme': 'base', 'themeVariables': { 'primaryColor': '#e3f2fd', 'primaryTextColor': '#1565c0', 'primaryBorderColor': '#90caf9', 'secondaryColor': '#e8f5e9', 'tertiaryColor': '#fff3e0', 'lineColor': '#78909c'}}}%%
flowchart TB
    subgraph HelmUpgrade["🔄 helm upgrade launcher"]
        Values["values.yaml\n(apps list)"] --> Template["Helm template engine"]
        Template --> CM["ConfigMap\n(apps.json)"]
        Template --> Deploy["Deployment\n(oauth2-proxy args)"]
    end

    subgraph Runtime["⚡ At Runtime"]
        CM -->|"volume mount"| Nginx["Launcher nginx\n(/apps.json)"]
        Deploy -->|"--upstream flags"| OAuth2["oauth2-proxy\n(routing rules)"]
        Nginx -->|"fetch('/apps.json')"| React["React shell\n(sidebar, search, router)"]
    end
```

When you run `helm upgrade`:

1. **Helm** reads `values.yaml` and templates two resources:
   - **ConfigMap** containing `apps.json` — drives the sidebar, search, and parcel loading
   - **oauth2-proxy Deployment** with `--upstream` args — drives the reverse proxy routing

2. **At runtime**, the launcher React app fetches `/apps.json` on page load to discover what apps exist, their paths, and their entry points.

3. **oauth2-proxy** uses its `--upstream` args to route requests by path. No request reaches a backend that isn't explicitly configured.

---

## 🔐 Authentication (Automatic)

Your app gets authentication **for free**. oauth2-proxy authenticates every request before routing. Your backend receives these headers:

| Header | Content | Example |
|--------|---------|---------|
| `Authorization` | Bearer access token | `Bearer ya29.a0AT3o...` |
| `X-Forwarded-Email` | User's email | `jorge@gmail.com` |
| `X-Forwarded-Preferred-Username` | User's name | `Jorge Monteiro` |
| `X-Forwarded-Access-Token` | Raw access token | `ya29.a0AT3o...` |

### Spring Boot Security Configuration

```yaml
spring:
  security:
    oauth2:
      resourceserver:
        jwt:
          issuer-uri: https://accounts.google.com
```

That's it. Spring validates the JWT signature against Google's public keys on every request. No auth code in your application.

---

## 🧪 Local Development

Your app can still run **standalone** for development (without the launcher):

```tsx
// main.tsx
export { bootstrap, mount, unmount } from './lifecycle'

// Standalone mode
const rootEl = document.getElementById('root')
if (rootEl) {
  createRoot(rootEl).render(
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '')}>
      <App />
    </BrowserRouter>
  )
}
```

Run `npm run dev` — the app renders at `localhost:5173` with its own `index.html`, full `AppShell`, and Vite proxy to the backend. No launcher dependency for development.

---

## ✅ Checklist

Before registering your app, verify:

- [ ] Frontend exports `bootstrap`, `mount`, `unmount` from parcel entry
- [ ] Vite builds in lib mode → `dist/assets/index.js` + `dist/assets/style.css`
- [ ] `App` component supports `embedded` prop (no AppShell in embedded mode)
- [ ] `BrowserRouter basename` set to `/<your-app>`
- [ ] Backend `context-path` set to `/<your-app>`
- [ ] Health probes use prefixed paths
- [ ] API client uses `import.meta.env.BASE_URL` for path prefix
- [ ] Dockerfile copies dist into `/<your-app>/` subdirectory
- [ ] App deployed to K3s (services accessible via cluster DNS)
- [ ] Entry added to launcher `values.yaml` (upstreams, search, metadata)
- [ ] Launcher upgraded with `helm upgrade`

---

## ADR-3: Config-Driven App Registry via Helm Values

**Status:** Accepted

**Problem:** Adding a new micro-frontend should not require code changes to the launcher.

**Solution:** The app registry is stored in `values.yaml`, templated into a ConfigMap (`apps.json`) for the frontend and `--upstream` args for oauth2-proxy. A single `helm upgrade` registers a new app.

**Alternatives Considered:**

| Alternative | Pros | Cons |
|-------------|------|------|
| Hardcoded in launcher source | Simple | Requires code change + rebuild + deploy |
| Backend API serving registry | Dynamic, no restart needed | Requires a backend (contradicts no-backend design) |
| Helm values → ConfigMap + upstream args (chosen) | Zero code changes, K8s-native, single source of truth | Requires pod restart (acceptable for infrequent changes) |

**Rationale:** App registration happens infrequently (when you build a new app). A `helm upgrade` is an acceptable ceremony for this. The alternative (custom backend) adds permanent infrastructure cost for a rare operation.
