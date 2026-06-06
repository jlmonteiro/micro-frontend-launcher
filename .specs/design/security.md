# Security

## Overview

Authentication is fully delegated to oauth2-proxy. The launcher has no custom security code. Authorization is out of scope — handled by individual child app backends.

## Authentication Flow

```mermaid
sequenceDiagram
    participant B as Browser
    participant T as Traefik
    participant O as oauth2-proxy
    participant G as Google
    participant A as App

    B->>T: GET home.monteiro.net/
    T->>O: ForwardAuth check
    O-->>T: 401 (no session)
    T-->>B: 302 → /oauth2/start
    B->>O: GET /oauth2/start
    O-->>B: 302 → Google consent
    B->>G: Authenticate
    G-->>B: 302 → /oauth2/callback?code=xxx
    B->>O: GET /oauth2/callback?code=xxx
    O->>G: Exchange code for tokens
    G-->>O: access_token, id_token, refresh_token
    O-->>B: 302 → / (Set-Cookie: _oauth2_proxy=encrypted)
    B->>T: GET / (Cookie: _oauth2_proxy=...)
    T->>O: ForwardAuth check
    O-->>T: 200 + headers (Authorization, X-Forwarded-Email, etc.)
    T->>A: GET / + auth headers
    A-->>B: 200 (app content)
```

## Session Details

| Property | Value |
|----------|-------|
| Storage | Encrypted httpOnly cookie |
| Cookie name | `_oauth2_proxy` |
| Cookie domain | `home.monteiro.net` |
| Encryption | AES-256 (via cookie secret) |
| HttpOnly | Yes (not accessible to JavaScript) |
| Secure | Yes (HTTPS only) |
| SameSite | Lax |
| Token refresh | Automatic when access token near expiry |

## Headers Injected by oauth2-proxy

| Header | Content | Consumer |
|--------|---------|----------|
| `Authorization` | `Bearer <access_token>` | Child app backends (Spring Security Resource Server) |
| `X-Forwarded-Email` | User's email | Any service needing user identity |
| `X-Forwarded-User` | User's email | Any service needing user identity |
| `X-Forwarded-Preferred-Username` | User's full name | UI display |
| `X-Auth-Request-Access-Token` | Raw access token | Backends calling Google APIs (e.g., People API) |

## User Info Access

**Frontend (micro-lc shell):**
- Calls `/oauth2/userinfo` endpoint → returns JSON with `email`, `name`, `picture`
- Used for the profile dropdown menu (FR-9)

**Backend (Spring):**
- Receives `Authorization: Bearer <jwt>` header
- Validates JWT signature against Google JWKS
- Extracts claims: `sub`, `email`, `name`, `picture`
- For People API: uses access token from `X-Auth-Request-Access-Token` header

## Scopes Requested

| Scope | Purpose |
|-------|---------|
| `openid` | OIDC compliance, ID token |
| `email` | User email claim |
| `profile` | Name, picture claims |
| `https://www.googleapis.com/auth/user.birthday.read` | Future use by child app backends (People API) |

## Threat Considerations

| Threat | Mitigation |
|--------|-----------|
| Cookie theft (XSS) | httpOnly flag — JS cannot access cookie |
| Cookie replay | Short-lived access tokens, automatic refresh |
| CSRF | SameSite=Lax cookie attribute |
| Token leak in URL | Tokens never in URLs — only in cookies and headers |
| Unauthorized access | ForwardAuth on every IngressRoute — no bypass possible |
