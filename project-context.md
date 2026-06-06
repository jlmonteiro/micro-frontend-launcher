# Project Context

## Overview

Micro-Frontend Launcher — a micro-lc v2 based shell that aggregates multiple micro-frontend applications under a single entry point with shared authentication and navigation.

## Strategy

- Central launcher for all personal micro-frontend applications
- Uses [micro-lc v2](https://micro-lc.io/) (Mia-Platform) as the orchestrator
- Open source on GitHub (https://github.com/jlmonteiro/micro-frontend-launcher)
- Deployed on a local K3s cluster at `192.168.0.2`

## Technology Stack

| Layer | Technology |
|-------|-----------|
| Orchestrator | micro-lc v2 |
| Authentication | oauth2-proxy + Google OAuth 2.0 (OIDC) |
| Scopes | `openid email profile https://www.googleapis.com/auth/user.birthday.read` |
| Session | Cookie-based (encrypted, httpOnly) |
| Web Server | nginx (serves micro-lc static assets + config) |
| Integration Mode | Parcel (JS bundle lifecycle hooks) |
| App Registration | ConfigMap-mounted micro-lc JSON config |
| Deployment | Kubernetes (K3s), Helm |
| Infrastructure | Docker |

## Integrated Applications

| Application | Technology | Repository |
|-------------|-----------|-----------|
| Personal Finances Tracker | React 19, Kotlin/Spring Boot 4.x | [personal-finances-tracker](https://github.com/jlmonteiro/personal-finances-tracker) |

## Architecture

- **No custom backend** — the launcher is purely static (nginx + micro-lc config)
- **oauth2-proxy** at ingress level handles Google OAuth 2.0 (OIDC), stores session in encrypted httpOnly cookies
- **nginx** serves micro-lc static assets and the application configuration JSON
- **micro-lc** handles routing, layout (sidebar, top bar), and micro-frontend composition
- **Parcel integration** — child apps export lifecycle hooks (mount/unmount), rendered directly in the DOM
- **App registration via ConfigMap** — micro-lc JSON config mounted as a K8s ConfigMap; adding an app = update ConfigMap + restart
- **Token propagation** — oauth2-proxy injects `Authorization` header; child app backends receive it transparently
- **Single domain** — all apps served under `home.monteiro.net` with path-based routing
- **Traefik** (K3s default) as ingress controller; ForwardAuth middleware for shared auth
- **Each child chart owns its IngressRoute** — no centralized ingress management

```
Browser → Traefik (home.monteiro.net)
             ├── /oauth2/        → oauth2-proxy
             ├── /               → nginx (micro-lc static + config)
             ├── /finances/      → finances frontend (parcel)
             ├── /finances/api/  → finances backend (StripPrefix → /api/)
             └── /other-app/     → other app
```

## Key Conventions

- No custom backend for the launcher — configuration + static files only
- Authentication handled by oauth2-proxy — zero auth code in the project
- App registration is a ConfigMap update — no code changes to add/remove apps
- Child apps use parcel integration (export mount/unmount lifecycle hooks)
- Navigation and layout owned by micro-lc configuration
- Each child app is independently deployable

## Git Workflow

- Never commit without explicit user request
- Always use the git skills (commit, push, create-branch, create-pr) — never run git commands directly
- The user decides when to commit, what message to use, and when to push

## Specifications

All specs live in `.specs/`:
- `requirements/` — Functional requirements (EARS pattern)
- `design/` — ADRs, architecture, configuration
- `tasks/` — Epic/story breakdown

## Running Locally

```bash
# TBD — will be defined after design phase
```

## Links

- [Requirements Index](.specs/requirements/requirements.md)
- [Design Index](.specs/design/design.md)
- [Tasks Index](.specs/tasks/tasks.md)
- [micro-lc Documentation](https://micro-lc.io/docs)
