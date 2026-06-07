# Project Context

## Overview

Micro-Frontend Launcher — a custom React+Mantine shell that aggregates multiple micro-frontend applications under a single authenticated entry point with shared navigation and theming.

## Strategy

- Central launcher for all personal micro-frontend applications
- Custom shell for full UI control (no third-party orchestrator)
- Open source on GitHub (https://github.com/jlmonteiro/micro-frontend-launcher)
- Deployed on a local K3s cluster at `192.168.0.2`

## Technology Stack

| Layer | Technology |
|-------|-----------|
| Shell | React 19, Mantine 7, TypeScript, Vite |
| Authentication | oauth2-proxy + Google OAuth 2.0 (OIDC) |
| Scopes | `openid email profile https://www.googleapis.com/auth/user.birthday.read` |
| Session | Cookie-based (encrypted, httpOnly) |
| Web Server | nginx (serves launcher SPA + app registry) |
| Integration Mode | ES module parcel (dynamic import + lifecycle hooks) |
| App Registration | Helm values → ConfigMap (`apps.json`) + oauth2-proxy upstreams |
| Routing | oauth2-proxy multi-upstream (path-based) |
| Deployment | Kubernetes (K3s), Helm, Docker |

## Integrated Applications

| Application | Technology | Repository |
|-------------|-----------|-----------|
| Personal Finances Tracker | React 19, Kotlin/Spring Boot 4.x | [personal-finances-tracker](https://github.com/jlmonteiro/personal-finances-tracker) |

## Architecture

- **Custom React+Mantine shell** — AppShell with header, sidebar, footer, spotlight search
- **oauth2-proxy** as both auth gateway AND reverse proxy (dual role)
- **Single IngressRoute** — Traefik sends all traffic to oauth2-proxy
- **oauth2-proxy multi-upstream routing** — routes by path prefix to child apps
- **ParcelLoader component** — dynamically imports child app ES modules and mounts them
- **Client-side navigation** — `pushState` for instant app switching without page reloads
- **Config-driven registry** — `apps.json` (from ConfigMap) drives sidebar, search, and routing
- **Single domain** — all apps under `home.monteiro.net`, no CORS

```
Browser → Traefik → oauth2-proxy (auth + routing)
                        ├── /finances/api/*     → finances backend
                        ├── /finances/assets/*  → finances frontend (static)
                        └── /* (catch-all)      → launcher nginx (React shell)
```

## Key Conventions

- No custom backend for the launcher — static SPA + configuration only
- Authentication handled by oauth2-proxy — zero auth code anywhere
- App registration is a Helm values update — no code changes to add/remove apps
- Child apps export `bootstrap`, `mount`, `unmount` lifecycle hooks
- Child apps support `embedded` mode (no competing AppShell)
- Child backends use `server.servlet.context-path=/<app>` for path-prefixed APIs
- Launcher shell always stays visible (header, sidebar, footer)

## Git Workflow

- Never commit without explicit user request
- The user decides when to commit, what message to use, and when to push

## Specifications

All specs live in `.specs/`:
- `requirements/` — Functional requirements (EARS pattern)
- `design/` — ADRs, architecture, app registration guide
- `tasks/` — Epic/story breakdown

## Running Locally

```bash
# Launcher dev server
cd micro-frontend-launcher && npm run dev

# Serve finances assets (for parcel testing)
cd personal-finances-tracker/frontend && npm run build && npx serve dist -p 4000 --cors
```

## Links

- [Requirements Index](.specs/requirements/requirements.md)
- [Design Index](.specs/design/design.md)
- [Tasks Index](.specs/tasks/tasks.md)
- [App Registration Guide](.specs/design/app-registration.md)
- [Integration Quick Reference](docs/integration-guide.md)
