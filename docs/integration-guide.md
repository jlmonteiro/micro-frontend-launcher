# Integration Guide

How to integrate a micro-frontend application with the launcher.

## Prerequisites

- Application frontend built with a framework that supports lifecycle hooks (React, Vue, Angular)
- Application deployed on the same K3s cluster
- Helm chart for the application

## 1. Frontend: Export Parcel Lifecycle Hooks

Your frontend must export `bootstrap`, `mount`, and `unmount` functions. These are called by the launcher when navigating to/from your app.

### React Example

Create a `lifecycle.ts` file:

```ts
import { createRoot, Root } from 'react-dom/client'
import { App } from './App'

let root: Root | null = null

export const bootstrap = async () => {}

export const mount = async (props: { container: HTMLElement; basePath: string }) => {
  const container = props.container || document.getElementById('micro-lc-content')
  root = createRoot(container!)
  root.render(<App />)
}

export const unmount = async () => {
  root?.unmount()
  root = null
}
```

Update your Vite entry point to export these:

```ts
// main.tsx
export { bootstrap, mount, unmount } from './lifecycle'
```

### Vite Configuration

Set the `base` path and library mode:

```ts
// vite.config.ts
export default defineConfig({
  base: '/your-app/',
  build: {
    lib: {
      entry: 'src/main.tsx',
      formats: ['es'],
      fileName: 'index',
    },
  },
})
```

## 2. Helm Chart: IngressRoute with StripPrefix

Your app's Helm chart must define a Traefik IngressRoute for its path under `home.monteiro.net`.

### Frontend IngressRoute

```yaml
apiVersion: traefik.io/v1alpha1
kind: IngressRoute
metadata:
  name: my-app-frontend
spec:
  entryPoints:
    - websecure
  routes:
    - match: Host(`home.monteiro.net`) && PathPrefix(`/my-app/`)
      kind: Rule
      services:
        - name: my-app-frontend
          port: 80
```

### Backend IngressRoute (with StripPrefix)

```yaml
apiVersion: traefik.io/v1alpha1
kind: Middleware
metadata:
  name: my-app-strip
spec:
  stripPrefix:
    prefixes:
      - /my-app

---
apiVersion: traefik.io/v1alpha1
kind: IngressRoute
metadata:
  name: my-app-backend
spec:
  entryPoints:
    - websecure
  routes:
    - match: Host(`home.monteiro.net`) && PathPrefix(`/my-app/api`)
      kind: Rule
      middlewares:
        - name: my-app-strip
      services:
        - name: my-app-backend
          port: 8080
```

The StripPrefix middleware removes `/my-app` so your backend receives requests at `/api/...` as usual.

## 3. Authentication

Authentication is handled by oauth2-proxy at the launcher level. Your backend receives these headers automatically:

| Header | Content |
|--------|---------|
| `Authorization` | `Bearer <access_token>` |
| `X-Forwarded-Email` | User's email |
| `X-Forwarded-Preferred-Username` | User's full name |
| `X-Forwarded-Access-Token` | Google access token |

### Spring Boot Configuration

Configure as an OAuth2 Resource Server:

```yaml
spring:
  security:
    oauth2:
      resourceserver:
        jwt:
          issuer-uri: https://accounts.google.com
```

No additional auth code needed — Spring validates the JWT on every request.

## 4. Register in the Launcher

Update the launcher's `Sidebar.tsx` to add your app:

```ts
const apps = [
  { label: 'Home', icon: IconHome, href: '/' },
  { label: 'Finances', icon: IconWallet, href: '/finances/' },
  { label: 'My App', icon: IconSettings, href: '/my-app/' },  // Add this
]
```

Update `search-actions.ts` to add searchable pages:

```ts
export const searchActions: SpotlightActionData[] = [
  // ... existing entries
  { id: 'my-app', label: 'My App', description: 'Description', onClick: () => window.location.assign('/my-app/') },
]
```

## 5. Local Development

For local development, your app can still run standalone:

```ts
// main.tsx
import { bootstrap, mount, unmount } from './lifecycle'

// Standalone mode (npm run dev)
if (!window.__MICRO_LC__) {
  mount({ container: document.getElementById('root')!, basePath: '/' })
}

export { bootstrap, mount, unmount }
```

## Summary

| Step | What | Where |
|------|------|-------|
| 1 | Export lifecycle hooks | Your frontend |
| 2 | Set Vite `base` path | Your `vite.config.ts` |
| 3 | Add IngressRoute + StripPrefix | Your Helm chart |
| 4 | Add to sidebar + search | Launcher repo |
| 5 | (Optional) Standalone dev mode | Your frontend |

No code changes needed for authentication — it's handled transparently by the infrastructure.
