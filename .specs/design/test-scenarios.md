# Test Scenarios

## Authentication

### TS-1: Unauthenticated User Redirected to Google

- **Given**: A user with no session cookie.
- **When**: The user navigates to `home.monteiro.net/`.
- **Then**: The system redirects to Google OAuth consent screen.

**Validates:**
- [FR-1: Google OAuth Login via oauth2-proxy](../requirements/authentication.md#fr-1)
- [NFR-1: Mandatory Authentication](../requirements/authentication.md#nfr-1)

---

### TS-2: Successful Login Sets Session Cookie

- **Given**: A user completing Google OAuth consent.
- **When**: Google redirects to `/oauth2/callback` with a valid code.
- **Then**: oauth2-proxy sets an encrypted httpOnly cookie and redirects to the original URL.

**Validates:**
- [FR-1: Google OAuth Login via oauth2-proxy](../requirements/authentication.md#fr-1)
- [FR-3: Session Management](../requirements/authentication.md#fr-3)

---

### TS-3: Authenticated User Passes Through

- **Given**: A user with a valid session cookie.
- **When**: The user navigates to any path.
- **Then**: The request reaches the downstream app with `Authorization` and `X-Forwarded-Email` headers.

**Validates:**
- [FR-2: Token Propagation](../requirements/authentication.md#fr-2)
- [UJ-2: Returning User](../requirements/authentication.md#uj-2)

---

### TS-4: Expired Session Triggers Re-authentication

- **Given**: A user with an expired session (refresh token invalid).
- **When**: The user makes a request.
- **Then**: The system redirects to Google OAuth login.

**Validates:**
- [FR-3: Session Management](../requirements/authentication.md#fr-3)

---

### TS-5: Logout Clears Session

- **Given**: An authenticated user.
- **When**: The user clicks logout (hitting `/oauth2/sign_out`).
- **Then**: The session cookie is cleared and the user is redirected to the login screen.

**Validates:**
- [FR-9: User Profile Dropdown Menu](../requirements/navigation.md#fr-9)

---

## Navigation & Layout

### TS-6: Sidebar Displays Registered Apps

- **Given**: A micro-lc configuration with 2 registered applications.
- **When**: The launcher loads.
- **Then**: The sidebar shows both applications with their labels and icons.

**Validates:**
- [FR-7: Sidebar Navigation](../requirements/navigation.md#fr-7)
- [FR-4: Application Registration via ConfigMap](../requirements/composition.md#fr-4)

---

### TS-7: Clicking Sidebar Entry Navigates to App

- **Given**: An authenticated user viewing the launcher.
- **When**: The user clicks "Finances" in the sidebar.
- **Then**: The finances parcel is mounted and the URL changes to `/finances/`.

**Validates:**
- [FR-5: Application Routing](../requirements/composition.md#fr-5)
- [UJ-3: Navigate Between Apps](../requirements/navigation.md#uj-3)

---

### TS-8: Active App Highlighted in Sidebar

- **Given**: A user viewing the finances application.
- **When**: The sidebar renders.
- **Then**: The "Finances" entry is visually highlighted as active.

**Validates:**
- [FR-8: Active App Indicator](../requirements/navigation.md#fr-8)

---

### TS-9: User Profile Dropdown Shows Details

- **Given**: An authenticated user.
- **When**: The user clicks their avatar/name in the top bar.
- **Then**: A dropdown displays their full name, email, profile photo, and a logout button.

**Validates:**
- [FR-9: User Profile Dropdown Menu](../requirements/navigation.md#fr-9)

---

## Micro-Frontend Composition

### TS-10: Parcel Mounts on Navigation

- **Given**: An authenticated user at `home.monteiro.net/`.
- **When**: The user navigates to `/finances/`.
- **Then**: The finances parcel's `mount` lifecycle hook is called and the app renders in the content area.

**Validates:**
- [FR-5: Application Routing](../requirements/composition.md#fr-5)
- [FR-6: Application Isolation](../requirements/composition.md#fr-6)

---

### TS-11: Unknown Route Shows 404

- **Given**: An authenticated user.
- **When**: The user navigates to `/nonexistent/`.
- **Then**: The system displays a 404 page.

**Validates:**
- [FR-5: Application Routing](../requirements/composition.md#fr-5)

---

### TS-12: Last Visited App Restored

- **Given**: A user who last visited `/finances/`.
- **When**: The user opens `home.monteiro.net/` in a new tab.
- **Then**: The system redirects to `/finances/`.

**Validates:**
- [UJ-2: Returning User](../requirements/authentication.md#uj-2)

---

### TS-13: Last Visited App Removed Falls Back to Default

- **Given**: A user whose last visited app has been removed from config.
- **When**: The user opens `home.monteiro.net/`.
- **Then**: The system redirects to the first registered app.

**Validates:**
- [UJ-2: Returning User](../requirements/authentication.md#uj-2)

---

## Summary & Environment

- **Test Framework:** Manual verification via browser + curl (infrastructure-level tests)
- **Future:** Playwright E2E once the launcher is running
- **Verification:** All scenarios pass against a running K3s deployment
