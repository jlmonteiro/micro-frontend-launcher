# Security

## Overview

Authentication is fully delegated to oauth2-proxy. The launcher has no custom security code. Authorization is out of scope — handled by individual child app backends.

## Authentication Flow

```mermaid
%%{init: {'theme': 'base', 'themeVariables': { 'primaryColor': '#e3f2fd', 'primaryTextColor': '#1565c0', 'primaryBorderColor': '#90caf9', 'secondaryColor': '#e8f5e9', 'tertiaryColor': '#fff3e0', 'lineColor': '#78909c'}}}%%
sequenceDiagram
    participant B as 🖥️ Browser
    participant T as 🚦 Traefik
    participant O as 🔐 oauth2-proxy
    participant G as 🔑 Google
    participant L as 🏠 Launcher

    B->>T: GET home.monteiro.net/
    T->>O: Forward request
    O-->>B: 302 → Google OAuth (no session cookie)
    B->>G: Authenticate with Google
    G-->>B: 302 → /oauth2/callback?code=xxx
    B->>T: GET /oauth2/callback?code=xxx
    T->>O: Forward callback
    O->>G: Exchange code for tokens
    G-->>O: access_token, id_token, refresh_token
    O-->>B: 302 → / (Set-Cookie: _oauth2_proxy=encrypted)
    B->>T: GET / (with cookie)
    T->>O: Forward (valid session)
    O->>L: Authenticated → forward + inject headers
    L-->>B: index.html (React shell)
```

## Session Details

| Property | Value |
|----------|-------|
| Storage | Encrypted httpOnly cookie |
| Cookie name | `_oauth2_proxy` |
| Cookie domain | `home.monteiro.net` |
| Encryption | AES-128 (via 16-byte cookie secret) |
| HttpOnly | Yes (not accessible to JavaScript) |
| Secure | Yes (HTTPS only) |
| SameSite | Lax |
| Token refresh | Automatic (cookie-refresh=55m) |

## Headers Injected by oauth2-proxy

oauth2-proxy injects these headers into **every authenticated request** forwarded to upstream services:

| Header | Content | Always present? |
|--------|---------|-----------------|
| `Authorization` | `Bearer <id_token>` | ✅ |
| `X-Forwarded-Email` | User's email | ✅ |
| `X-Forwarded-User` | User's email | ✅ |
| `X-Forwarded-Preferred-Username` | User's full name | ⚠️ Often empty |
| `X-Forwarded-Access-Token` | Google access token | ✅ |

> ⚠️ **Important:** `X-Forwarded-Preferred-Username` is often empty because Google's ID token does not always include the `name` claim (even with `profile` scope). Do not rely on it for display purposes.

---

## 👤 Accessing User Information

### What's available where?

| Data | ID Token (JWT) | Headers | Google Userinfo API |
|------|:-:|:-:|:-:|
| Email | ✅ `email` claim | ✅ `X-Forwarded-Email` | ✅ |
| User ID (sub) | ✅ `sub` claim | ❌ | ✅ |
| Full Name | ❌ Not included | ⚠️ Often empty | ✅ |
| Profile Picture | ❌ Not included | ❌ | ✅ |
| Birthday | ❌ | ❌ | ✅ (People API) |

**Key insight:** Google's ID token only contains `iss`, `azp`, `aud`, `sub`, `email`, `email_verified`, `at_hash`, `iat`, `exp`. It does **not** include `name` or `picture` even when the `profile` scope is requested. To get full profile data, you must call Google's userinfo API with the access token.

### Frontend (Launcher Shell)

The launcher gets the full profile via a two-step process:

```mermaid
%%{init: {'theme': 'base', 'themeVariables': { 'primaryColor': '#e3f2fd', 'primaryTextColor': '#1565c0', 'primaryBorderColor': '#90caf9', 'secondaryColor': '#e8f5e9', 'tertiaryColor': '#fff3e0', 'lineColor': '#78909c'}}}%%
sequenceDiagram
    participant R as 🖥️ React Shell
    participant N as 🏠 Launcher nginx
    participant G as 🔑 Google API

    R->>N: GET /api/userinfo
    Note over N: nginx returns X-Forwarded-Access-Token<br/>and X-Forwarded-Email from request headers
    N-->>R: { email, accessToken }
    R->>G: GET googleapis.com/oauth2/v3/userinfo<br/>Authorization: Bearer {accessToken}
    G-->>R: { name, email, picture, sub }
    Note over R: Displays name + picture in profile dropdown
```

1. Frontend calls `/api/userinfo` — a custom nginx location that returns the `X-Forwarded-Email` and `X-Forwarded-Access-Token` headers as JSON
2. Frontend calls Google's userinfo endpoint directly with the access token
3. Google returns the full profile: `name`, `email`, `picture`

### Backend (Spring Boot)

Backends have three options for identifying the user:

#### Option 1: Email from JWT (simplest, most common)

```java
@GetMapping("/example")
public Response example(JwtAuthenticationToken authentication) {
    String email = authentication.getToken().getClaim("email");
    // Use email to identify the user
}
```

Configuration:
```yaml
spring:
  security:
    oauth2:
      resourceserver:
        jwt:
          issuer-uri: https://accounts.google.com
```

#### Option 2: Email from header (no JWT parsing needed)

```java
@GetMapping("/example")
public Response example(@RequestHeader("X-Forwarded-Email") String email) {
    // Use email directly
}
```

#### Option 3: Full profile via Google API (when you need name/picture)

```java
@GetMapping("/profile")
public UserProfile profile(@RequestHeader("X-Forwarded-Access-Token") String accessToken) {
    GoogleUserInfo response = restClient.get()
        .uri("https://www.googleapis.com/oauth2/v3/userinfo")
        .header("Authorization", "Bearer " + accessToken)
        .retrieve()
        .body(GoogleUserInfo.class);

    return new UserProfile(response.name(), response.email(), response.picture());
}

record GoogleUserInfo(String sub, String name, String email, String picture) {}
```

#### Summary: Which to use?

| Need | Use | Header/Claim |
|------|-----|-------------|
| Just identify the user | Option 1 or 2 | `email` (JWT or header) |
| Display user's name | Option 3 | Call Google userinfo API |
| Display profile picture | Option 3 | Call Google userinfo API |
| Fetch birthday | Option 3 + People API | `X-Forwarded-Access-Token` |

> 💡 **Tip:** Cache the Google userinfo response (it doesn't change often). A 5-minute TTL keyed by email is sufficient.

---

## Scopes Requested

| Scope | Purpose |
|-------|---------|
| `openid` | OIDC compliance, ID token |
| `email` | User email claim in ID token |
| `profile` | Enables userinfo API to return name/picture |
| `https://www.googleapis.com/auth/user.birthday.read` | Enables People API birthday access for backends |

## Threat Considerations

| Threat | Mitigation |
|--------|-----------|
| Cookie theft (XSS) | httpOnly flag — JS cannot access cookie |
| Cookie replay | Short-lived access tokens, automatic refresh |
| CSRF | SameSite=Lax cookie attribute |
| Token leak in URL | Tokens never in URLs — only in cookies and headers |
| Unauthorized access | All traffic passes through oauth2-proxy — no bypass possible |
| Access token in frontend | Token only used for Google API call, not stored, not in localStorage |
