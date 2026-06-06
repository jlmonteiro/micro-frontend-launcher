# Micro-Frontend Launcher

[![CI](https://github.com/jlmonteiro/micro-frontend-launcher/actions/workflows/ci.yml/badge.svg)](https://github.com/jlmonteiro/micro-frontend-launcher/actions/workflows/ci.yml)
![Version](https://img.shields.io/github/v/release/jlmonteiro/micro-frontend-launcher?label=version&color=blue)
![micro-lc](https://img.shields.io/badge/micro--lc-v2-blue?logo=data:image/svg+xml;base64,)
![oauth2-proxy](https://img.shields.io/badge/oauth2--proxy-latest-green)
![License](https://img.shields.io/badge/license-Apache%202.0-green)

A micro-frontend launcher using [micro-lc v2](https://micro-lc.io/) to aggregate personal applications under a single authenticated entry point.

## Architecture

```
Browser → Traefik (home.monteiro.net)
             ├── /oauth2/        → oauth2-proxy (Google OAuth)
             ├── /               → nginx (micro-lc shell)
             ├── /finances/      → finances frontend
             └── /finances/api/  → finances backend
```

- **micro-lc v2** — micro-frontend orchestrator (layout, routing, parcel composition)
- **oauth2-proxy** — Google OAuth 2.0 authentication at ingress level
- **Traefik** — K3s ingress controller with ForwardAuth middleware
- **nginx** — serves micro-lc static assets and configuration

## Prerequisites

- Docker
- K3s cluster with Traefik (deployment target: `192.168.0.2`)
- Helm 3
- Google OAuth 2.0 credentials

## Quick Start

```bash
# Build image
docker build -t micro-frontend-launcher .

# Deploy to K3s
helm upgrade --install launcher ./helm-deployment \
  --set oauth2.clientId=YOUR_CLIENT_ID \
  --set oauth2.clientSecret=YOUR_CLIENT_SECRET \
  --set oauth2.cookieSecret=YOUR_COOKIE_SECRET
```

## Adding an Application

1. Deploy the child app's Helm chart
2. Update the micro-lc ConfigMap (via Helm values):
   ```yaml
   applications:
     my-app:
       route: /my-app/
       entry: /my-app/assets/index.js
       label: My App
       icon: settings
   ```
3. Restart the launcher pod or run `helm upgrade`

## Links

- [Requirements](.specs/requirements/requirements.md)
- [Design](.specs/design/design.md)
- [Tasks](.specs/tasks/tasks.md)
- [micro-lc Documentation](https://micro-lc.io/docs)
