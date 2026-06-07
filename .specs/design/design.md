# Design Index

## Architecture Overview

The micro-frontend launcher is a custom React+Mantine shell that aggregates multiple applications under a single authenticated domain (`home.monteiro.net`). It uses oauth2-proxy as both authentication layer and reverse proxy, dynamically loading child applications as ES module parcels.

## Pages

| Page | Description |
|------|-------------|
| [architecture.md](architecture.md) | System architecture, reverse proxy strategy, component roles |
| [security.md](security.md) | Authentication flow, token propagation, session management |
| [app-registration.md](app-registration.md) | Step-by-step guide to register a new application |
| [test-scenarios.md](test-scenarios.md) | Test scenarios validating requirements |

## Key Design Decisions

| Decision | Rationale | Date |
|----------|-----------|------|
| Custom React shell over micro-lc | Full control over UI, pixel-perfect Mantine consistency | 2026-06-06 |
| oauth2-proxy as reverse proxy (not ForwardAuth) | Handles auth + routing in one component, simpler Traefik config | 2026-06-06 |
| Cookie-based sessions (no Redis) | Low session volume, stateless replicas, minimal infrastructure | 2026-06-06 |
| Parcel integration via ES module import | Better UX, shared shell, no iframe isolation issues | 2026-06-06 |
| Single domain with path-based routing | No CORS, simple cookie scope, single TLS cert | 2026-06-06 |
| Config-driven app registry (Helm values → ConfigMap → apps.json) | Zero code changes to add apps | 2026-06-06 |
| oauth2-proxy multi-upstream routing | All routing centralized, per-app upstreams from Helm values | 2026-06-06 |

## Architectural Decision Records (ADRs)

| ID | Decision | Status | Page |
|----|----------|--------|------|
| [**ADR-1**](architecture.md#adr-1) | Use oauth2-proxy as auth + reverse proxy | Accepted | [architecture.md](architecture.md) |
| [**ADR-2**](architecture.md#adr-2) | Single domain with path-based routing | Accepted | [architecture.md](architecture.md) |
| [**ADR-3**](app-registration.md#adr-3) | Config-driven app registry via Helm values | Accepted | [app-registration.md](app-registration.md) |
| [**ADR-4**](architecture.md#adr-4) | Custom shell over micro-lc | Accepted | [architecture.md](architecture.md) |
