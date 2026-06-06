# Tasks: Launcher Shell (micro-lc + nginx)

## Epic

- **Epic ID**: EPIC-2
- **Status**: Draft

## References

| ID | Name |
|-----|------|
| [FR-4](../requirements/composition.md#fr-4) | Application Registration via ConfigMap |
| [FR-5](../requirements/composition.md#fr-5) | Application Routing |
| [FR-6](../requirements/composition.md#fr-6) | Application Isolation |
| [FR-7](../requirements/navigation.md#fr-7) | Sidebar Navigation |
| [FR-8](../requirements/navigation.md#fr-8) | Active App Indicator |
| [FR-9](../requirements/navigation.md#fr-9) | User Profile Dropdown Menu |
| [UJ-2](../requirements/authentication.md#uj-2) | Returning User |
| [ADR-3](../design/configuration.md#adr-3) | ConfigMap-Mounted micro-lc Configuration |

## User Stories

### Story 1: micro-lc Static Shell

- **Story ID**: STORY-2.1
- **Estimate**: 4h
- **Description**: Set up the micro-lc v2 HTML shell with index.html loading the micro-lc web component.
- **Dependencies**: STORY-1.1
- **Acceptance Criteria**:
  - [ ] index.html loads micro-lc v2 from CDN or bundled
  - [ ] micro-lc reads configuration from `/config.json`
  - [ ] Shell renders with empty content area when no apps configured
  - [ ] nginx.conf serves static files with SPA fallback

### Story 2: Layout & Navigation Configuration

- **Story ID**: STORY-2.2
- **Estimate**: 4h
- **Description**: Configure micro-lc layout with sidebar navigation, top bar, and CSS variables matching Mantine look.
- **Dependencies**: STORY-2.1
- **Acceptance Criteria**:
  - [ ] Sidebar displays menu items from configuration
  - [ ] Active app highlighted in sidebar
  - [ ] Top bar renders with branding area
  - [ ] CSS variables customized (colors, fonts) to approximate Mantine theme
  - [ ] Sidebar is collapsible

### Story 3: User Profile Dropdown

- **Story ID**: STORY-2.3
- **Estimate**: 8h
- **Description**: Implement user profile dropdown in top bar showing avatar, name, email, and logout button. Fetches user info from `/oauth2/userinfo`.
- **Dependencies**: STORY-2.2, STORY-3.2
- **Acceptance Criteria**:
  - [ ] Top bar shows user avatar + full name
  - [ ] Clicking opens dropdown with name, email, larger photo
  - [ ] Logout button at bottom of dropdown hits `/oauth2/sign_out`
  - [ ] Fallback avatar (initials) when photo unavailable
  - [ ] User info fetched from `/oauth2/userinfo` endpoint

### Story 4: Last Visited App Plugin

- **Story ID**: STORY-2.4
- **Estimate**: 4h
- **Description**: Implement a small JS plugin that persists last visited route to localStorage and restores on load.
- **Dependencies**: STORY-2.2
- **Acceptance Criteria**:
  - [ ] On route change, current path saved to localStorage
  - [ ] On fresh load, redirect to last saved path
  - [ ] If saved path not in config, fall back to first registered app
  - [ ] First-ever visit (no stored value) goes to first app
