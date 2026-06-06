# Requirements: Deployment

## 1. Non-Functional Requirements

### NFR-2: K3s Deployment

**Acceptance Criteria:**
1. The system shall be deployable to a K3s cluster via Helm chart.
2. The Helm chart shall support configuration of OAuth credentials, application list, and ingress via values.
3. The system shall expose an ingress at `home.monteiro.net` using Traefik (K3s default ingress controller).
4. All applications shall be served under a single domain (`home.monteiro.net`) with path-based routing (e.g., `/finances/`, `/users/`).
5. Each child application Helm chart shall own its own IngressRoute for its subpath.
6. The launcher chart shall define a shared ForwardAuth middleware for oauth2-proxy, referenced by all child IngressRoutes.

**Rationale:** So that the launcher runs alongside other services on the existing K3s infrastructure with simple single-domain auth.

### NFR-3: Container Image

**Acceptance Criteria:**
1. The system shall provide a Docker image based on a lightweight web server (nginx or similar).
2. The Docker image shall serve the micro-lc configuration and static assets.
3. The image shall support runtime configuration injection via environment variables or mounted config files.
4. The image shall run as a non-root user.

**Rationale:** So that the launcher can be deployed as a standard container workload.

---

## 2. Assumptions

### AS-3: K3s Cluster Is Operational

**Statement:** The K3s cluster at 192.168.0.2 is running, accessible from the developer's machine, and has Traefik configured as the ingress controller.

**Impact if Wrong:** Must set up K3s cluster and verify Traefik is running before deployment.
