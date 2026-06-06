# Requirements: Navigation & Layout

## 1. User Journeys

### UJ-3: Navigate Between Apps

1. User is viewing a child application within the launcher.
2. User clicks a different application in the sidebar.
3. **The system SHALL** unmount the current child application.
4. **The system SHALL** load and render the selected child application.
5. **The system SHALL** update the URL to reflect the new application path.
6. **The system SHALL** highlight the selected application in the sidebar.

---

## 2. Functional Requirements

### FR-7: Sidebar Navigation

**Acceptance Criteria:**
1. The system shall display a sidebar with all registered applications.
2. Each sidebar entry shall show the application name and an icon.
3. When the user clicks a sidebar entry, the system shall navigate to that application.
4. The sidebar shall be collapsible.

**Rationale:** So that users can quickly switch between applications.

### FR-8: Active App Indicator

**Acceptance Criteria:**
1. The system shall visually distinguish the currently active application in the sidebar.
2. When the URL changes (via navigation or direct URL entry), the system shall update the active indicator.

**Rationale:** So that users always know which application they are viewing.

### FR-9: User Profile Dropdown Menu

**Acceptance Criteria:**
1. The system shall display the user's profile photo (avatar) followed by their full name in the top bar.
2. If the profile photo is unavailable, the system shall display a fallback avatar (e.g., initials).
3. When the user clicks the avatar/name area, the system shall display a dropdown menu.
4. The dropdown shall show user details: full name, email, and profile photo (larger).
5. The dropdown shall include a logout button at the bottom.
6. When the user clicks logout, the system shall redirect to `/oauth2/sign_out`, clearing the session cookie.
7. After logout, the system shall redirect the user to the Google OAuth login screen.

**Rationale:** So that the user has visual confirmation of their identity and quick access to account actions.
