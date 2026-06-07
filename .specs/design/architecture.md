# Architecture

## 🏗️ System Overview

The micro-frontend launcher is composed of four main components working together to provide a unified, authenticated, multi-application experience under a single domain.

```mermaid
%%{init: {'theme': 'base', 'themeVariables': { 'primaryColor': '#e3f2fd', 'primaryTextColor': '#1565c0', 'primaryBorderColor': '#90caf9', 'secondaryColor': '#e8f5e9', 'tertiaryColor': '#fff3e0', 'lineColor': '#78909c', 'noteTextColor': '#37474f', 'noteBkgColor': '#fffde7'}}}%%
graph TB
    subgraph Internet["🌐 Internet"]
        Browser["🖥️ Browser"]
    end

    subgraph K3s["☸️ K3s Cluster (192.168.0.2)"]
        subgraph Ingress["🚦 Ingress Layer"]
            Traefik["Traefik"]
        end

        subgraph Auth["🔐 Auth & Routing Layer"]
            OAuth2Proxy["oauth2-proxy"]
        end

        subgraph Launcher["🏠 Launcher"]
            LauncherNginx["nginx\n(React shell)"]
        end

        subgraph ChildApps["📦 Child Applications"]
            FinFE["Finances\nFrontend (nginx)"]
            FinBE["Finances\nBackend (Spring)"]
            FinDB[(PostgreSQL)]
        end
    end

    Browser -->|"https://home.monteiro.net/*"| Traefik
    Traefik -->|"All traffic"| OAuth2Proxy
    OAuth2Proxy -->|"/*"| LauncherNginx
    OAuth2Proxy -->|"/finances/assets/*"| FinFE
    OAuth2Proxy -->|"/finances/api/*"| FinBE
    FinBE --> FinDB
```

The diagram above shows the complete request flow. Every request from the browser passes through the same pipeline: **Traefik → oauth2-proxy → target service**. There is only one IngressRoute, one auth checkpoint, and one routing decision point. This simplicity is intentional — it eliminates CORS, simplifies TLS, and centralizes authentication.

---

## 🧩 Component Roles

### 🚦 Traefik (Ingress Controller)

Traefik is the K3s built-in ingress controller. Its only job is to accept incoming HTTPS traffic for `home.monteiro.net` and forward **everything** to oauth2-proxy. There is a single IngressRoute — no per-app ingress configuration needed.

```yaml
# The only IngressRoute in the entire system
spec:
  entryPoints: [websecure]
  routes:
    - match: Host(`home.monteiro.net`)
      services:
        - name: oauth2-proxy
          port: 4180
```

### 🔐 oauth2-proxy (Authentication + Reverse Proxy)

oauth2-proxy plays a dual role:

1. **Authentication gateway** — Validates the session cookie on every request. If no valid session exists, redirects to Google OAuth login.
2. **Reverse proxy with path-based routing** — Routes authenticated requests to the correct backend based on URL path prefixes.

```mermaid
%%{init: {'theme': 'base', 'themeVariables': { 'primaryColor': '#e3f2fd', 'primaryTextColor': '#1565c0', 'primaryBorderColor': '#90caf9', 'secondaryColor': '#e8f5e9', 'tertiaryColor': '#fff3e0', 'lineColor': '#78909c'}}}%%
flowchart LR
    subgraph oauth2-proxy["🔐 oauth2-proxy"]
        direction TB
        Auth{{"✅ Valid session?"}}
        Route{{"🔀 Path matching"}}
    end

    Request["📨 Incoming request"] --> Auth
    Auth -->|"❌ No"| Google["🔑 Google OAuth"]
    Auth -->|"✅ Yes"| Route
    Route -->|"/finances/api/*"| Backend["💾 Finances Backend"]
    Route -->|"/finances/assets/*"| FrontendAssets["📁 Finances Static"]
    Route -->|"/* (everything else)"| Launcher["🏠 Launcher nginx"]
```

**How upstream matching works:**

oauth2-proxy evaluates upstreams in order, picking the **most specific path prefix** that matches:

| Priority | Path Prefix | Target Service | What it serves |
|----------|-------------|----------------|----------------|
| 1 (most specific) | `/finances/api/` | `finances-backend:8080` | REST API calls |
| 2 | `/finances/assets/` | `finances-frontend:80` | JS/CSS bundles for parcel loading |
| 3 (catch-all) | `/` | `launcher-nginx:8080` | Launcher shell (HTML/JS/CSS) |

**Key behavior:** When a request matches `/finances/api/v1/configuration`, oauth2-proxy forwards the **full path** (`/finances/api/v1/configuration`) to the backend. The backend must accept this prefix (configured via `server.servlet.context-path=/finances` in Spring).

### 🏠 Launcher (nginx + React Shell)

The launcher is a React+Mantine single-page application served by nginx. It provides:

- **AppShell layout** — Header, sidebar, footer (always visible)
- **ParcelLoader** — Dynamically imports child app ES modules and mounts them
- **Client-side routing** — `history.pushState` for navigation without page reloads
- **App registry** — Reads `/apps.json` (mounted from ConfigMap) for sidebar, search, and routing

```mermaid
%%{init: {'theme': 'base', 'themeVariables': { 'primaryColor': '#e3f2fd', 'primaryTextColor': '#1565c0', 'primaryBorderColor': '#90caf9', 'secondaryColor': '#e8f5e9', 'tertiaryColor': '#fff3e0', 'lineColor': '#78909c'}}}%%
flowchart TB
    subgraph Shell["🏠 Launcher React Shell"]
        Header["📌 Header\n(branding, search, theme, profile)"]
        Sidebar["📋 Sidebar\n(dynamic from apps.json)"]
        Content["📄 Content Area"]
        Footer["📎 Footer\n(version, license)"]
    end

    subgraph Content
        Home["🏠 HomePage\n(dashboard)"]
        Parcel["📦 ParcelLoader\n(dynamic import)"]
    end

    AppsJSON["📝 apps.json\n(ConfigMap)"] -->|"fetch on load"| Sidebar
    AppsJSON -->|"entry URL"| Parcel
    Parcel -->|"import('/finances/assets/index.js')"| FinancesModule["💰 Finances ES Module"]
    FinancesModule -->|"mount(container)"| MountedApp["Finances UI\n(rendered in content area)"]
```

When a user clicks "Finances" in the sidebar:
1. The launcher calls `history.pushState({}, '', '/finances/')` — **no page reload**
2. React re-renders, finding `/finances/` matches the finances app config
3. `ParcelLoader` dynamically imports `/finances/assets/index.js` (served by finances nginx via oauth2-proxy)
4. The finances module's `mount(container)` function is called with a dedicated DOM element
5. The finances React app renders inside the launcher's content area

### 📦 Child Application (e.g., Finances)

Each child application consists of:

- **Frontend** — nginx serving static assets (JS/CSS) under `/<app>/assets/`
- **Backend** — API server with `server.servlet.context-path=/<app>`
- **Parcel entry** — ES module exporting `bootstrap`, `mount`, `unmount`

```mermaid
%%{init: {'theme': 'base', 'themeVariables': { 'primaryColor': '#e3f2fd', 'primaryTextColor': '#1565c0', 'primaryBorderColor': '#90caf9', 'secondaryColor': '#e8f5e9', 'tertiaryColor': '#fff3e0', 'lineColor': '#78909c'}}}%%
flowchart LR
    subgraph FinApp["📦 Finances Application"]
        subgraph FE["Frontend (nginx)"]
            IndexJS["assets/index.js\n(ES module)"]
            StyleCSS["assets/style.css"]
        end
        subgraph BE["Backend (Spring Boot)"]
            API["/finances/api/v1/*"]
            Health["/finances/actuator/health"]
        end
        DB[(PostgreSQL)]
    end

    Launcher["🏠 Launcher"] -->|"import()"| IndexJS
    Launcher -->|"<link>"| StyleCSS
    IndexJS -->|"fetch('/finances/api/v1/...')"| API
    API --> DB
```

The child frontend is built in **library mode** (Vite `lib` config) producing a single `index.js` ES module that exports lifecycle hooks. The launcher imports this module at runtime and calls `mount(container)` to render the app. The child app receives a DOM element and is responsible for rendering its own UI tree inside it.

---

## 🔄 Request Flow: Complete Lifecycle

### First Visit (Unauthenticated)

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
    G-->>O: access_token + id_token
    O-->>B: 302 → / (Set-Cookie: _oauth2_proxy=encrypted)
    B->>T: GET / (with cookie)
    T->>O: Forward request
    O->>L: Authenticated → forward to launcher
    L-->>B: index.html (React shell)
```

After the initial authentication, every subsequent request carries the encrypted session cookie. oauth2-proxy validates it instantly (no round-trip to Google) and forwards to the correct upstream.

### Loading a Child Application

```mermaid
%%{init: {'theme': 'base', 'themeVariables': { 'primaryColor': '#e3f2fd', 'primaryTextColor': '#1565c0', 'primaryBorderColor': '#90caf9', 'secondaryColor': '#e8f5e9', 'tertiaryColor': '#fff3e0', 'lineColor': '#78909c'}}}%%
sequenceDiagram
    participant B as 🖥️ Browser (Launcher Shell)
    participant O as 🔐 oauth2-proxy
    participant FF as 📁 Finances Frontend
    participant FB as 💾 Finances Backend

    Note over B: User clicks "Finances" in sidebar
    B->>B: pushState('/finances/') — no reload

    Note over B: ParcelLoader triggers
    B->>O: GET /finances/assets/index.js
    O->>FF: Forward (path matches /finances/assets/)
    FF-->>B: ES module (bootstrap, mount, unmount)

    B->>O: GET /finances/assets/style.css
    O->>FF: Forward
    FF-->>B: CSS file

    Note over B: mount(container) called
    B->>B: Finances React app renders inside shell

    Note over B: App fetches data
    B->>O: GET /finances/api/v1/configuration
    O->>FB: Forward (path matches /finances/api/)
    FB-->>B: JSON response
```

This flow is entirely client-side initiated. The launcher shell never unloads — it stays rendered while child apps mount and unmount inside its content area. Navigation between apps is instantaneous (no server round-trips for HTML).

---

## 🏗️ Deployment Topology

```mermaid
%%{init: {'theme': 'base', 'themeVariables': { 'primaryColor': '#e3f2fd', 'primaryTextColor': '#1565c0', 'primaryBorderColor': '#90caf9', 'secondaryColor': '#e8f5e9', 'tertiaryColor': '#fff3e0', 'lineColor': '#78909c'}}}%%
graph TB
    subgraph K3s["☸️ K3s Cluster — 192.168.0.2"]
        subgraph NS_Launcher["namespace: launcher"]
            Traefik["🚦 Traefik\n(kube-system)"]
            OAuth2["🔐 oauth2-proxy\nPod (20MB RAM)"]
            Nginx["🏠 Launcher nginx\nPod (32MB RAM)"]
            ConfigMap["📝 ConfigMap\n(apps.json)"]
            Secret["🔒 Secret\n(OAuth creds)"]
        end

        subgraph NS_Finances["namespace: finances"]
            FinFE["📁 Frontend nginx\nPod (64MB RAM)"]
            FinBE["💾 Backend Spring\nPod (384MB RAM)"]
            FinDB[(🗄️ PostgreSQL)]
        end
    end

    Traefik --> OAuth2
    OAuth2 --> Nginx
    OAuth2 --> FinFE
    OAuth2 --> FinBE
    FinBE --> FinDB
    ConfigMap -.->|"volume mount"| Nginx
    Secret -.->|"env vars"| OAuth2
```

Each child application lives in its own namespace with its own resources. The launcher namespace contains the shared infrastructure (oauth2-proxy, Traefik IngressRoute, app registry ConfigMap). Cross-namespace communication uses Kubernetes DNS (`<service>.<namespace>.svc.cluster.local`).

---

## ⚡ Why This Architecture?

| Concern | Solution | Benefit |
|---------|----------|---------|
| 🔐 Authentication | Single oauth2-proxy for all apps | One login, zero auth code in apps |
| 🌐 CORS | Single domain (`home.monteiro.net`) | No CORS configuration needed |
| 🔀 Routing | oauth2-proxy multi-upstream | Centralized, config-driven, no per-app ingress |
| 🧩 Composition | ES module dynamic import | Instant navigation, shared shell |
| 📋 Registration | Helm values → ConfigMap → apps.json | Add apps without code changes |
| 🎨 UI Consistency | Launcher provides header/sidebar/footer | Uniform look across all apps |
| 🔒 Isolation | Each app in its own namespace | Independent deployments, resource limits |
| 🚀 Performance | Client-side routing, no page reloads | Sub-second app switching |

---

## Architectural Decision Records

### ADR-1: Use oauth2-proxy as Auth + Reverse Proxy

**Status:** Accepted

**Problem:** The launcher needs authentication and routing to multiple backends. Should these be separate concerns (Traefik ForwardAuth + per-app IngressRoutes) or combined?

**Solution:** oauth2-proxy serves as both the authentication gateway and reverse proxy. A single IngressRoute sends all traffic to oauth2-proxy, which authenticates and then routes by path prefix.

**Alternatives Considered:**

| Alternative | Pros | Cons |
|-------------|------|------|
| Traefik ForwardAuth + per-app IngressRoutes | Standard K8s pattern, decoupled | Complex ForwardAuth error handling, per-app ingress management |
| nginx auth_request + upstream | Familiar | Custom auth code, no built-in OAuth flow |
| oauth2-proxy as reverse proxy (chosen) | Single component for auth+routing, zero auth code, built-in Google OAuth | All routing config in one place |

**Rationale:** Combining auth and routing in oauth2-proxy eliminates an entire class of problems (ForwardAuth 401 handling, cross-namespace middleware references, per-app ingress maintenance). The trade-off is that routing config lives in the launcher Helm values — acceptable since adding apps is infrequent and config-driven.

### ADR-2: Single Domain with Path-Based Routing

**Status:** Accepted

**Problem:** Should child applications live at subdomains (`finances.monteiro.net`) or under paths (`home.monteiro.net/finances/`)?

**Solution:** Single domain with path-based routing via oauth2-proxy upstreams.

**Rationale:** Eliminates CORS entirely. The browser sees all requests as same-origin — frontends can call any backend path without preflight requests. One TLS certificate, one DNS record, one cookie domain.

### ADR-4: Custom React Shell over micro-lc

**Status:** Accepted

**Problem:** micro-lc provides out-of-the-box micro-frontend composition but has its own UI components that don't match the project's Mantine design system.

**Solution:** Build a custom React+Mantine shell with a `ParcelLoader` component that dynamically imports child app ES modules.

**Alternatives Considered:**

| Alternative | Pros | Cons |
|-------------|------|------|
| micro-lc with built-in layout | Zero custom code for composition | Different look and feel, limited customization |
| micro-lc with custom layout element | Leverages micro-lc routing/mounting | Extra abstraction layer, still coupled to micro-lc internals |
| Custom shell with ParcelLoader (chosen) | Full control, pixel-perfect Mantine, simple mental model | Must handle lifecycle/errors ourselves |

**Rationale:** The custom shell is ~100 lines of code (`App.tsx` + `ParcelLoader.tsx`). It gives complete control over the UI, uses standard React patterns, and avoids an external dependency that was adding complexity without matching the design requirements.
