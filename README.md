# Micro-Frontend Launcher

[![CI](https://github.com/jlmonteiro/micro-frontend-launcher/actions/workflows/ci.yml/badge.svg)](https://github.com/jlmonteiro/micro-frontend-launcher/actions/workflows/ci.yml)
![Version](https://img.shields.io/github/v/release/jlmonteiro/micro-frontend-launcher?label=version&color=blue)
![React](https://img.shields.io/badge/React-19-blue?logo=react)
![Mantine](https://img.shields.io/badge/Mantine-7-blue)
![License](https://img.shields.io/badge/license-Apache%202.0-green)

A micro-frontend launcher that aggregates multiple applications under a single authenticated entry point with shared navigation, theming, and search.

## Architecture

```
Browser → Traefik → oauth2-proxy (auth + routing)
                        ├── /finances/api/*     → finances backend
                        ├── /finances/assets/*  → finances frontend
                        └── /* (catch-all)      → launcher nginx (React shell)
```

- **React + Mantine** — Custom AppShell (header, sidebar, footer, spotlight search, dark mode)
- **oauth2-proxy** — Google OAuth 2.0 authentication + reverse proxy routing
- **ParcelLoader** — Dynamically imports child app ES modules and mounts them inside the shell
- **Config-driven** — Add apps via Helm values, zero code changes

## Prerequisites

- Docker
- K3s cluster with Traefik (deployment target: `192.168.0.2`)
- Helm 3
- Google OAuth 2.0 credentials

## Quick Start

```bash
# Local development
npm install
npm run dev

# Build
npm run build

# Deploy to K3s
./scripts/sync-and-deploy.sh
```

## Adding an Application

Update `helm-deployment/values.yaml`:

```yaml
apps:
  - id: my-app
    label: My App
    icon: settings
    href: /my-app/
    entry: /my-app/assets/index.js
    upstreams:
      - path: /my-app/api/
        service: my-app-backend.my-namespace.svc.cluster.local:8080
      - path: /my-app/assets/
        service: my-app-frontend.my-namespace.svc.cluster.local:80
    search:
      - label: Overview
        description: "My App > Overview"
        href: /my-app/
```

Then `helm upgrade` — sidebar, search, and routing update automatically.

See [App Registration Guide](.specs/design/app-registration.md) for the full step-by-step process.

## Links

- [Architecture](.specs/design/architecture.md)
- [App Registration Guide](.specs/design/app-registration.md)
- [Requirements](.specs/requirements/requirements.md)
- [Design](.specs/design/design.md)
