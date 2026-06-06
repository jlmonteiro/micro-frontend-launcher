# Tasks: Project Setup & CI/CD

## Epic

- **Epic ID**: EPIC-1
- **Status**: Draft

## References

| ID | Name |
|-----|------|
| [NFR-3](../requirements/deployment.md#nfr-3) | Container Image |

## User Stories

### Story 1: Repository Foundation

- **Story ID**: STORY-1.1
- **Estimate**: 2h
- **Description**: Set up the repository with base files: README, LICENSE, .gitignore, .editorconfig, CHANGELOG.
- **Dependencies**: None
- **Acceptance Criteria**:
  - [ ] README.md with project overview, badges (CI status, version, license, tech stack), and quick start instructions
  - [ ] LICENSE file (Apache 2.0, matching other projects)
  - [ ] .gitignore for node_modules, dist, .env, IDE files
  - [ ] .editorconfig with consistent formatting rules
  - [ ] CHANGELOG.md initialized with Keep a Changelog format

### Story 2: Dockerfile

- **Story ID**: STORY-1.2
- **Estimate**: 4h
- **Description**: Create a multi-stage Dockerfile that serves micro-lc static files via nginx as non-root.
- **Dependencies**: STORY-1.1
- **Acceptance Criteria**:
  - [ ] Multi-stage build (copy static assets into nginx image)
  - [ ] Runs as non-root user
  - [ ] Health check endpoint configured
  - [ ] Config file mountable at runtime (not baked in)
  - [ ] Image builds successfully locally

### Story 3: GitHub Actions CI

- **Story ID**: STORY-1.3
- **Estimate**: 4h
- **Description**: Set up GitHub Actions pipeline to build and push Docker image on main branch.
- **Dependencies**: STORY-1.2
- **Acceptance Criteria**:
  - [ ] Build triggers on push to main and PRs
  - [ ] Builds Docker image
  - [ ] Pushes image to GitHub Container Registry (ghcr.io)
  - [ ] Tags with commit SHA and `latest`
