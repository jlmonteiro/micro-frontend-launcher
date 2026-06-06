# Requirements: Micro-Frontend Composition

## 1. Functional Requirements

### FR-4: Application Registration via ConfigMap

**Acceptance Criteria:**
1. The system shall load micro-frontend applications from a micro-lc JSON configuration file mounted as a Kubernetes ConfigMap.
2. When a new application entry is added to the ConfigMap, the system shall render it in navigation and route to it after a pod restart.
3. The configuration shall specify for each app: route, JS entry point URL, label, and icon.

**Rationale:** So that adding a new micro-frontend is a configuration change (ConfigMap update + restart), not a code change.

### FR-5: Application Routing

**Acceptance Criteria:**
1. When the user navigates to a registered application path, the system shall load and mount the corresponding micro-frontend parcel.
2. The system shall support client-side routing within child applications without interfering with the launcher's router.
3. If the user navigates to an unregistered path, then the system shall display a 404 page.

**Rationale:** So that each application has a stable URL and deep linking works.

### FR-6: Application Isolation

**Acceptance Criteria:**
1. The system shall ensure child applications do not share global state or CSS with each other (parcel sandboxing).
2. If a child application throws an unhandled error, then the system shall contain the error and not crash other applications or the launcher.
3. The system shall display a loading indicator while a child application parcel is being fetched and mounted.

**Rationale:** So that child applications can be developed and deployed independently without side effects.

---

## 2. Assumptions

### AS-2: Child Apps Export Parcel Lifecycle Hooks

**Statement:** Child applications export `bootstrap`, `mount`, and `unmount` lifecycle functions compatible with micro-lc's parcel integration mode.

**Impact if Wrong:** Child apps must be adapted to export these hooks (typically a small wrapper around the framework's render function).

---

## 3. Out of Scope

### OOS-1: Authorization / RBAC

**Description:** Role-based access control or per-user restrictions at the launcher level.

**Rationale:** The launcher authenticates any valid Google account. Authorization and RBAC, when needed, are handled by individual child app backends.

### OOS-2: Child App Development

**Description:** Development, testing, or deployment of the child micro-frontend applications themselves.

**Rationale:** Each child app has its own repository and lifecycle. This project only covers the launcher shell.
