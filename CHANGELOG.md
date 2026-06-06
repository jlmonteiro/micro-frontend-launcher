# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-06-06

### Added

- React + Mantine AppShell layout (header, sidebar, footer, content area)
- Google OAuth 2.0 authentication via oauth2-proxy
- Custom branded sign-in page
- User profile dropdown with photo, name, email, and logout
- Spotlight search (⌘K) for apps and modules
- Dark/light mode toggle
- Sidebar navigation with Home and Finances entries
- Last visited route persistence (localStorage)
- Dashboard home page placeholder
- Helm chart with oauth2-proxy, nginx, Traefik IngressRoute
- Multi-stage Dockerfile (node build → nginx serve, non-root)
- GitHub Actions CI (build + push to ghcr.io)
- Local deployment scripts (sync-and-deploy to K3s)
- SDD specifications (requirements, design, tasks)
