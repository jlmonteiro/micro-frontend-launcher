# Requirements: Authentication

## 1. User Journeys

### UJ-1: First Login

1. User navigates to the launcher URL.
2. oauth2-proxy detects no valid session cookie.
3. **The system SHALL** redirect the user to Google OAuth 2.0 consent screen (scopes: `openid email profile https://www.googleapis.com/auth/user.birthday.read`).
4. User authenticates with Google.
5. **The system SHALL** receive the OAuth callback, create an encrypted session cookie, and redirect the user to the launcher home page.

### UJ-2: Returning User

1. User navigates to the launcher URL.
2. oauth2-proxy detects a valid session cookie.
3. **The system SHALL** render the launcher without prompting for re-authentication.
4. **The system SHALL** inject user identity headers (`X-Forwarded-Email`, `X-Forwarded-User`) and the `Authorization` header into downstream requests.

---

## 2. Functional Requirements

### FR-1: Google OAuth Login via oauth2-proxy

**Acceptance Criteria:**
1. When the user accesses any launcher route without a valid session cookie, the system shall redirect to Google OAuth 2.0 authorization endpoint.
2. When the OAuth callback is received with a valid authorization code, oauth2-proxy shall exchange it for access and ID tokens and set an encrypted httpOnly cookie.
3. If the OAuth callback contains an error, then the system shall display an error page with a retry option.

**Rationale:** So that only authenticated users can access the launcher and child applications, without any custom auth code.

### FR-2: Token Propagation

**Acceptance Criteria:**
1. When a request passes through oauth2-proxy, the system shall inject the `Authorization: Bearer <access_token>` header into the downstream request.
2. The system shall inject `X-Forwarded-Email` and `X-Forwarded-Preferred-Username` headers.
3. Child app backends shall receive these headers transparently without additional configuration.

**Rationale:** So that child application backends can authorize API calls using the standard `Authorization` header.

### FR-3: Session Management

**Acceptance Criteria:**
1. The system shall store the session in an encrypted httpOnly cookie (cookie-based, no external store).
2. When the access token is near expiration, oauth2-proxy shall silently refresh it using the refresh token.
3. If the refresh token is invalid or expired, then the system shall redirect the user to re-authenticate.
4. When the user accesses the `/oauth2/sign_out` endpoint, the system shall clear the session cookie and redirect to the login page.

**Rationale:** So that users have uninterrupted sessions without tokens exposed to JavaScript.

---

## 3. Non-Functional Requirements

### NFR-1: Mandatory Authentication

**Acceptance Criteria:**
1. The system shall require valid authentication for all routes except `/oauth2/callback`, `/oauth2/sign_out`, and the health check endpoint.
2. If an unauthenticated request is received, then the system shall respond with a redirect to the OAuth login flow.

**Rationale:** So that no unauthorized access to the launcher or child applications is possible.

---

## 4. Assumptions

### AS-1: Google OAuth Credentials Exist

**Statement:** A Google Cloud project with OAuth 2.0 client credentials (client ID and client secret) is already configured and available.

**Impact if Wrong:** Cannot implement authentication. Must set up Google Cloud project first.

---

## 5. Out of Scope

### OOS-3: Non-Google Auth Providers

**Description:** Support for identity providers other than Google (e.g., GitHub, Microsoft, SAML).

**Rationale:** Single-user system with a known identity provider. Adding more providers adds complexity without value.
