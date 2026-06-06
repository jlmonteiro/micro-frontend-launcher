# Architecture

## Overview

The launcher is a static application with no custom backend. It relies on infrastructure components (oauth2-proxy, Traefik, nginx) to provide authentication, routing, and micro-frontend composition.

## Components

### nginx + micro-lc

**Purpose:** Serve micro-lc v2 static assets and the application configuration JSON.

**Technology:** nginx (Alpine-based image), micro-lc v2

**Interfaces:**
- Serves `/` — micro-lc shell (HTML + JS)
- Serves `/config.json` — micro-lc application configuration (mounted from ConfigMap)

**Configuration:**
- ConfigMap: micro-lc JSON configuration (app registry, layout, routes)
- nginx.conf: static file serving, SPA fallback

### oauth2-proxy

**Purpose:** Handle Google OAuth 2.0 authentication before any request reaches the application.

**Technology:** oauth2-proxy (latest stable)

**Interfaces:**
- `/oauth2/auth` — ForwardAuth endpoint (used by Traefik middleware)
- `/oauth2/start` — Initiates OAuth flow
- `/oauth2/callback` — Google OAuth callback
- `/oauth2/sign_out` — Session logout
- `/oauth2/userinfo` — Returns user claims from session

**Configuration:**
- `OAUTH2_PROXY_CLIENT_ID` — Google OAuth client ID
- `OAUTH2_PROXY_CLIENT_SECRET` — Google OAuth client secret
- `OAUTH2_PROXY_COOKIE_SECRET` — Encryption key for session cookie
- `OAUTH2_PROXY_COOKIE_DOMAIN` — `home.monteiro.net`
- `OAUTH2_PROXY_SCOPE` — `openid email profile https://www.googleapis.com/auth/user.birthday.read`
- `OAUTH2_PROXY_PASS_AUTHORIZATION_HEADER` — `true`
- `OAUTH2_PROXY_SET_XAUTHREQUEST` — `true`

### Traefik (K3s built-in)

**Purpose:** Ingress controller routing requests by path and enforcing authentication via ForwardAuth.

**Technology:** Traefik (K3s default)

**Interfaces:**
- `Host(home.monteiro.net)` with path-based routing
- ForwardAuth middleware referencing oauth2-proxy

**Resources:**
- `Middleware` (ForwardAuth) — shared across all IngressRoutes
- `IngressRoute` — one per application (owned by each Helm chart)

## Deployment Topology

```mermaid
graph LR
    subgraph K3s Cluster - 192.168.0.2
        subgraph Launcher Namespace
            Traefik[Traefik Ingress]
            OAuth2[oauth2-proxy Pod]
            Nginx[nginx + micro-lc Pod]
        end
        subgraph Finances Namespace
            FE[Finances Frontend Pod]
            BE[Finances Backend Pod]
            DB[(PostgreSQL)]
        end
    end
    
    Browser[Browser] --> Traefik
    Traefik --> OAuth2
    Traefik --> Nginx
    Traefik --> FE
    Traefik --> BE
    BE --> DB
```

## Request Flow

### Authenticated Request (happy path)

1. Browser sends request to `home.monteiro.net/finances/`
2. Traefik matches IngressRoute, triggers ForwardAuth middleware
3. oauth2-proxy validates session cookie → returns 200 + injects headers
4. Traefik forwards request to finances frontend with `Authorization`, `X-Forwarded-Email`, `X-Forwarded-User` headers
5. micro-lc mounts the finances parcel in the content area

### Unauthenticated Request

1. Browser sends request to `home.monteiro.net/`
2. Traefik triggers ForwardAuth middleware
3. oauth2-proxy finds no valid cookie → returns 401
4. Traefik redirects to `home.monteiro.net/oauth2/start?rd=/`
5. oauth2-proxy redirects to Google consent screen
6. User authenticates → Google redirects to `/oauth2/callback`
7. oauth2-proxy sets encrypted session cookie → redirects to original URL

### Token Refresh

1. oauth2-proxy detects access token near expiry on incoming request
2. Uses refresh token to get new access token from Google
3. Updates session cookie with new tokens
4. Forwards request with fresh `Authorization` header

## Failure Modes

| Failure | Impact | Recovery |
|---------|--------|----------|
| oauth2-proxy pod down | All requests fail auth (401) | K8s restarts pod; user retries |
| Google OIDC unreachable | New logins fail; existing sessions still work (cookie validation is local) | Wait for Google recovery |
| nginx pod down | Launcher shell unavailable; child apps with own IngressRoutes still accessible | K8s restarts pod |
| Expired refresh token | Silent refresh fails | User redirected to re-authenticate |

---

## Architectural Decision Records

### ADR-1: Use oauth2-proxy for Authentication

**Status:** Accepted

**Problem:** The launcher needs Google OAuth 2.0 authentication. Should auth logic live in the browser (micro-lc plugin) or at the infrastructure level?

**Solution:** Use oauth2-proxy as a sidecar/pod with Traefik ForwardAuth middleware. All auth is handled before requests reach any application.

**Alternatives Considered:**

| Alternative | Pros | Cons |
|-------------|------|------|
| micro-lc auth plugin (browser-based) | Fewer components, tighter UX | Tokens in JS memory, coupled to micro-lc internals, less secure |
| Custom backend auth service | Full control | Unnecessary custom code for a solved problem |
| oauth2-proxy (chosen) | Secure httpOnly cookies, battle-tested, zero auth code | Extra pod (~20MB RAM), full-page redirect on first login |

**Rationale:** Security KB mandates "never trust client-side state" and "validate tokens on every request". oauth2-proxy satisfies both with httpOnly cookies and server-side token validation. The extra pod is negligible on K3s.

**Consequences:** No auth logic in the project codebase. Adding new identity providers requires oauth2-proxy reconfiguration only.

### ADR-2: Single Domain with Path-Based Routing

**Status:** Accepted

**Problem:** Should child applications live at subdomains (`finances.monteiro.net`) or under paths (`home.monteiro.net/finances/`)?

**Solution:** Single domain with path-based routing. Each child Helm chart owns its IngressRoute for its subpath.

**Alternatives Considered:**

| Alternative | Pros | Cons |
|-------------|------|------|
| Subdomains per app | Clean separation, apps at root path | CORS required, cookie domain config, more DNS/TLS, cross-origin auth relay |
| Single domain + paths (chosen) | No CORS, simple cookie, one TLS cert, one DNS record | Child apps need base path config, StripPrefix for backends |

**Rationale:** Single domain eliminates CORS entirely — frontends can call any backend path without preflight. Cookie scope is automatic. The only cost is setting Vite's `base` path and a Traefik StripPrefix middleware per backend.

**Consequences:** Child apps must support configurable base paths. Backends use StripPrefix middleware to remain unaware of the path prefix.
