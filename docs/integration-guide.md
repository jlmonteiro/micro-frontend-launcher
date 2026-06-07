# Integration Guide

> 📖 **Detailed documentation:** See [.specs/design/app-registration.md](../.specs/design/app-registration.md) for the complete step-by-step guide with diagrams and examples.

## Quick Reference

### What you need to do (your app)

1. **Frontend:** Export `bootstrap`, `mount(container)`, `unmount` as ES module
2. **Frontend:** Build with Vite lib mode → `dist/assets/index.js` + `dist/assets/style.css`
3. **Frontend:** Support `embedded` prop (render without AppShell)
4. **Backend:** Set `server.servlet.context-path=/<your-app>`
5. **Dockerfile:** Copy dist into `/<your-app>/` subdirectory in nginx

### What you add to the launcher (values.yaml)

```yaml
apps:
  - id: your-app
    label: Your App
    icon: settings
    href: /your-app/
    entry: /your-app/assets/index.js
    upstreams:
      - path: /your-app/api/
        service: your-app-backend.your-namespace.svc.cluster.local:8080
      - path: /your-app/assets/
        service: your-app-frontend.your-namespace.svc.cluster.local:80
    search:
      - label: Dashboard
        description: "Your App > Dashboard"
        href: /your-app/
```

### Deploy

```bash
# 1. Deploy your app
cd ~/projects/your-app && ./scripts/sync-and-deploy.sh

# 2. Upgrade launcher
cd ~/projects/micro-frontend-launcher && ./scripts/sync-and-deploy.sh
```

### What you get for free

- ✅ Google OAuth authentication (no auth code)
- ✅ Sidebar navigation entry
- ✅ Spotlight search (⌘K)
- ✅ Consistent header/footer/theme
- ✅ Dark mode support
- ✅ Reverse proxy routing
