# Design Index

## Architecture Overview

The micro-frontend launcher is a static application (no custom backend) composed of:
- **nginx** serving micro-lc v2 static assets and configuration
- **oauth2-proxy** handling Google OAuth 2.0 authentication at the ingress level
- **Traefik** routing requests by path to the launcher and child applications

All applications are served under a single domain (`home.monteiro.net`) with path-based routing. Each child application owns its own Helm chart and IngressRoute.

## Pages

| Page | Description |
|------|-------------|
| [architecture.md](architecture.md) | System architecture, components, and interactions |
| [security.md](security.md) | Authentication flow, token propagation, session management |
| [configuration.md](configuration.md) | micro-lc config, ConfigMap, app registration |
| [test-scenarios.md](test-scenarios.md) | Test scenarios validating requirements |

## Component Interaction

```mermaid
graph TB
    Browser[Browser] --> Traefik[Traefik Ingress]
    Traefik -->|ForwardAuth| OAuth2Proxy[oauth2-proxy]
    Traefik -->|/| Nginx[nginx + micro-lc]
    Traefik -->|/finances/| FinancesFE[Finances Frontend]
    Traefik -->|/finances/api/| FinancesBE[Finances Backend]
    OAuth2Proxy -->|Cookie + Headers| Traefik
    Nginx -->|Parcel mount| FinancesFE
```

## Key Design Decisions

| Decision | Rationale | Date |
|----------|-----------|------|
| oauth2-proxy over micro-lc auth plugin | Secure httpOnly cookies, no auth code in frontend, decoupled from micro-lc internals | 2026-06-06 |
| Cookie-based sessions (no Redis) | Low session volume, stateless replicas, minimal infrastructure | 2026-06-06 |
| Parcel over iframe integration | Better UX, shared auth context, no double scrollbars | 2026-06-06 |
| Single domain with path-based routing | No CORS, simple cookie scope, Traefik path routing per chart | 2026-06-06 |
| ConfigMap for app registration | No backend needed, config-driven, simple K8s-native approach | 2026-06-06 |

## Architectural Decision Records (ADRs)

| ID | Decision | Status | Page |
|----|----------|--------|------|
| [**ADR-1**](architecture.md#adr-1) | Use oauth2-proxy for authentication | Accepted | [architecture.md](architecture.md) |
| [**ADR-2**](architecture.md#adr-2) | Single domain with path-based routing | Accepted | [architecture.md](architecture.md) |
| [**ADR-3**](configuration.md#adr-3) | ConfigMap-mounted micro-lc configuration | Accepted | [configuration.md](configuration.md) |
