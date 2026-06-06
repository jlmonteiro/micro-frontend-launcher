# Tasks: Finances App Integration

## Epic

- **Epic ID**: EPIC-4
- **Status**: Draft

## References

| ID | Name |
|-----|------|
| [FR-4](../requirements/composition.md#fr-4) | Application Registration via ConfigMap |
| [FR-5](../requirements/composition.md#fr-5) | Application Routing |
| [FR-6](../requirements/composition.md#fr-6) | Application Isolation |
| [UJ-3](../requirements/navigation.md#uj-3) | Navigate Between Apps |
| [ADR-2](../design/architecture.md#adr-2) | Single Domain with Path-Based Routing |

## User Stories

### Story 1: Finances Frontend Parcel Adapter

- **Story ID**: STORY-4.1
- **Estimate**: 8h
- **Description**: Adapt the personal-finances-tracker frontend to export parcel lifecycle hooks (bootstrap, mount, unmount) and configure Vite base path to `/finances/`.
- **Dependencies**: STORY-2.1
- **Acceptance Criteria**:
  - [ ] Frontend exports `bootstrap`, `mount`, `unmount` functions
  - [ ] Vite `base` set to `/finances/`
  - [ ] App renders correctly when mounted by micro-lc
  - [ ] App unmounts cleanly without memory leaks
  - [ ] Standalone mode still works for development (`npm run dev`)

### Story 2: Finances IngressRoute & StripPrefix

- **Story ID**: STORY-4.2
- **Estimate**: 4h
- **Description**: Add Traefik IngressRoute to the finances Helm chart for path-based routing under `home.monteiro.net/finances/` with StripPrefix for the backend.
- **Dependencies**: STORY-3.1
- **Acceptance Criteria**:
  - [ ] IngressRoute for `/finances/` → finances frontend service
  - [ ] IngressRoute for `/finances/api/` → finances backend service
  - [ ] StripPrefix middleware removes `/finances` from backend requests
  - [ ] ForwardAuth middleware applied (shared from launcher chart)
  - [ ] Backend receives requests at `/api/...` as before

### Story 3: End-to-End Integration Verification

- **Story ID**: STORY-4.3
- **Estimate**: 4h
- **Description**: Deploy both charts to K3s and verify the finances app loads within the launcher with full auth flow.
- **Dependencies**: STORY-4.1, STORY-4.2, STORY-3.3
- **Acceptance Criteria**:
  - [ ] Navigating to `home.monteiro.net/finances/` loads finances app inside micro-lc shell
  - [ ] Sidebar shows "Finances" as active
  - [ ] API calls from finances frontend reach backend with valid Authorization header
  - [ ] Switching away and back re-mounts the app correctly
  - [ ] 404 page shown for unregistered paths
