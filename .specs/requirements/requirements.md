# Requirements Index

## Overview

Requirements for the micro-frontend launcher — a micro-lc v2 shell that provides authentication, navigation, and micro-frontend composition for personal applications.

**The North Star:** A single, authenticated entry point that seamlessly aggregates all personal micro-frontend applications.

**Stakeholders:**
- **End Users:** Anyone with a valid Google account (access granted at auth level)
- **Developers:** Maintainer of the launcher and child apps

---

## Requirement Classifications

All specifications are categorized into three types:
- **User Journeys (UJ):** Narrative-driven scenarios describing an end-to-end goal from the user's perspective.
- **Functional Requirements (FR):** Specific features or behaviors the system MUST perform.
- **Non-Functional Requirements (NFR):** Quality attributes such as performance, security, and reliability.

---

## EARS Pattern

Requirements use the **EARS (Easy Approach to Requirements Syntax)** pattern:
- **Ubiquitous:** "The system shall..." (Always true)
- **Event-driven:** "When <trigger>, the system shall..."
- **Unwanted Behavior:** "If <condition>, then the system shall..."
- **State-driven:** "While <state>, the system shall..."
- **Optional:** "Where <feature exists>, the system shall..."
- **Complex:** Combinations of the above triggers.

[EARS Documentation](https://alistairmavin.com/ears/)

---

## 1. User Journeys

| ID | Journey | Description |
| :--- | :--- | :--- |
| [**UJ-1**](authentication.md#uj-1) | First Login | User authenticates via Google and lands on the launcher. |
| [**UJ-2**](authentication.md#uj-2) | Returning User | Session is restored and user sees their last visited app. |
| [**UJ-3**](navigation.md#uj-3) | Navigate Between Apps | User switches between micro-frontends via sidebar/menu. |

---

## 2. Authentication

| ID | Requirement | Description |
| :--- | :--- | :--- |
| [**FR-1**](authentication.md#fr-1) | Google OAuth Login via oauth2-proxy | Authenticate users via Google OAuth 2.0 using oauth2-proxy at ingress level. |
| [**FR-2**](authentication.md#fr-2) | Token Propagation | Inject Authorization and user identity headers into downstream requests. |
| [**FR-3**](authentication.md#fr-3) | Session Management | Cookie-based session with automatic token refresh. |
| [**NFR-1**](authentication.md#nfr-1) | Mandatory Authentication | All routes require valid authentication. |

---

## 3. Micro-Frontend Composition

| ID | Requirement | Description |
| :--- | :--- | :--- |
| [**FR-4**](composition.md#fr-4) | Application Registration via ConfigMap | Register child apps via micro-lc JSON config mounted as ConfigMap. |
| [**FR-5**](composition.md#fr-5) | Application Routing | Route to child apps based on URL path (parcel mode). |
| [**FR-6**](composition.md#fr-6) | Application Isolation | Child apps run in isolation via parcel sandboxing. |

---

## 4. Navigation & Layout

| ID | Requirement | Description |
| :--- | :--- | :--- |
| [**FR-7**](navigation.md#fr-7) | Sidebar Navigation | Display navigation sidebar with registered applications. |
| [**FR-8**](navigation.md#fr-8) | Active App Indicator | Highlight the currently active application in navigation. |
| [**FR-9**](navigation.md#fr-9) | User Profile Dropdown Menu | Avatar + name in top bar; dropdown with user details and logout. |

---

## 5. Deployment

| ID | Requirement | Description |
| :--- | :--- | :--- |
| [**NFR-2**](deployment.md#nfr-2) | K3s Deployment | Deploy on K3s at home.monteiro.net via Helm, Traefik, path-based routing. |
| [**NFR-3**](deployment.md#nfr-3) | Container Image | Provide a Docker image for the launcher. |

---

## 6. Assumptions

| # | Assumption | Detail |
|---|-----------|--------|
| [**AS-1**](authentication.md#as-1) | Google OAuth credentials exist | A Google Cloud project with OAuth 2.0 client credentials is already configured. |
| [**AS-2**](composition.md#as-2) | Child apps export parcel lifecycle hooks | Child applications export bootstrap/mount/unmount functions. |
| [**AS-3**](deployment.md#as-3) | K3s cluster is operational | The K3s cluster at 192.168.0.2 is running and accessible. |

---

## 7. Out of Scope

| # | Item | Detail |
|---|------|--------|
| [**OOS-1**](composition.md#oos-1) | Authorization / RBAC | Launcher allows any Google account; RBAC handled by child app backends. |
| [**OOS-2**](composition.md#oos-2) | Child app development | This project only covers the launcher shell, not the child apps themselves. |
| [**OOS-3**](authentication.md#oos-3) | Non-Google auth providers | Only Google OAuth 2.0 is supported. No other identity providers. |

---

## 8. Glossary

| Term | Definition |
| :--- | :--- |
| **micro-lc** | Open-source micro-frontend orchestrator by Mia-Platform. |
| **Launcher** | This project — the shell that hosts and composes child micro-frontends. |
| **Child App** | A micro-frontend application registered and rendered within the launcher. |
| **oauth2-proxy** | Reverse proxy that handles OAuth 2.0 authentication before requests reach the application. |
| **Parcel** | micro-lc integration mode where child apps are mounted directly in the DOM via lifecycle hooks (bootstrap/mount/unmount). |
| **K3s** | Lightweight Kubernetes distribution used for local deployment. |
