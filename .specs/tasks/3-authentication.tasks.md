# Tasks: Authentication (oauth2-proxy)

## Epic

- **Epic ID**: EPIC-3
- **Status**: Draft

## References

| ID | Name |
|-----|------|
| [FR-1](../requirements/authentication.md#fr-1) | Google OAuth Login via oauth2-proxy |
| [FR-2](../requirements/authentication.md#fr-2) | Token Propagation |
| [FR-3](../requirements/authentication.md#fr-3) | Session Management |
| [NFR-1](../requirements/authentication.md#nfr-1) | Mandatory Authentication |
| [NFR-2](../requirements/deployment.md#nfr-2) | K3s Deployment |
| [ADR-1](../design/architecture.md#adr-1) | Use oauth2-proxy for Authentication |

## User Stories

### Story 1: Helm Chart for Launcher

- **Story ID**: STORY-3.1
- **Estimate**: 8h
- **Description**: Create Helm chart for the launcher including nginx deployment, oauth2-proxy deployment, ConfigMap, secrets, and Traefik IngressRoute with ForwardAuth middleware.
- **Dependencies**: STORY-1.2
- **Acceptance Criteria**:
  - [ ] Helm chart with values.yaml for all configurable parameters
  - [ ] nginx Deployment + Service serving micro-lc
  - [ ] oauth2-proxy Deployment + Service
  - [ ] ConfigMap for micro-lc config (templated from values)
  - [ ] Secret for OAuth credentials and cookie secret
  - [ ] Traefik Middleware (ForwardAuth) pointing to oauth2-proxy
  - [ ] IngressRoute for `home.monteiro.net` with middleware applied
  - [ ] Health check probes on both deployments

### Story 2: oauth2-proxy Configuration

- **Story ID**: STORY-3.2
- **Estimate**: 4h
- **Description**: Configure oauth2-proxy with Google OAuth provider, correct scopes, cookie settings, and header propagation.
- **Dependencies**: STORY-3.1
- **Acceptance Criteria**:
  - [ ] Google OAuth provider configured (client ID/secret from Secret)
  - [ ] Scopes: `openid email profile https://www.googleapis.com/auth/user.birthday.read`
  - [ ] Cookie: encrypted, httpOnly, secure, domain=home.monteiro.net
  - [ ] Pass Authorization header to downstream
  - [ ] Pass X-Forwarded-Email, X-Forwarded-User headers
  - [ ] `/oauth2/userinfo` endpoint accessible
  - [ ] Unauthenticated requests redirect to Google login

### Story 3: End-to-End Auth Verification

- **Story ID**: STORY-3.3
- **Estimate**: 4h
- **Description**: Deploy to K3s and verify the full authentication flow end-to-end.
- **Dependencies**: STORY-3.2, STORY-2.1
- **Acceptance Criteria**:
  - [ ] Unauthenticated access redirects to Google
  - [ ] After Google login, cookie is set and user reaches launcher
  - [ ] Subsequent requests pass through without re-auth
  - [ ] Logout clears session and redirects to login
  - [ ] Token refresh works silently (wait for token near expiry)
  - [ ] Verify headers arrive at downstream services (curl/logs)
