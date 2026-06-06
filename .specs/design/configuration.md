# Configuration

## Overview

The launcher is entirely configuration-driven. Adding or removing applications requires no code changes — only updating the micro-lc JSON configuration (deployed as a Kubernetes ConfigMap).

## micro-lc Configuration

The main configuration file defines layout, navigation, and registered applications.

### Structure

```json
{
  "version": 2,
  "layout": {
    "content": {
      "tag": "mlc-layout",
      "properties": {
        "menuItems": [
          {
            "id": "finances",
            "label": "Finances",
            "icon": "wallet",
            "url": "/finances/"
          }
        ],
        "userMenu": {
          "logout": {
            "url": "/oauth2/sign_out"
          }
        }
      }
    }
  },
  "applications": {
    "finances": {
      "integrationMode": "parcel",
      "route": "/finances/",
      "entry": "/finances/assets/index.js",
      "properties": {
        "basePath": "/finances/"
      }
    }
  }
}
```

### Fields per Application

| Field | Description | Required |
|-------|-------------|----------|
| `integrationMode` | `parcel` (lifecycle hooks) | Yes |
| `route` | URL path prefix for the app | Yes |
| `entry` | URL to the app's JS entry point | Yes |
| `properties` | Props passed to the parcel on mount | No |

## ConfigMap Deployment

### Kubernetes Resource

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: micro-lc-config
data:
  config.json: |
    {
      "version": 2,
      "layout": { ... },
      "applications": { ... }
    }
```

### Volume Mount in nginx Pod

```yaml
volumes:
  - name: micro-lc-config
    configMap:
      name: micro-lc-config
containers:
  - name: nginx
    volumeMounts:
      - name: micro-lc-config
        mountPath: /usr/share/nginx/html/config.json
        subPath: config.json
```

## Adding a New Application

1. Deploy the child app's Helm chart (creates its own pods, services, IngressRoute)
2. Update the `micro-lc-config` ConfigMap:
   - Add entry to `applications`
   - Add menu item to `layout.content.properties.menuItems`
3. Restart the launcher pod (or use a config reloader)

No code changes to the launcher. The Helm chart's `values.yaml` can template the ConfigMap for easy management.

## Last Visited App (localStorage)

A small plugin script persists the user's last visited route:

- **On route change:** Write current path to `localStorage.setItem('mlc-last-route', path)`
- **On load:** Read `localStorage.getItem('mlc-last-route')`, redirect if valid
- **Fallback:** If stored route is invalid (app removed), redirect to `/` (first app in menu)
- **First visit:** No stored value → default to first registered app

---

## Architectural Decision Records

### ADR-3: ConfigMap-Mounted micro-lc Configuration

**Status:** Accepted

**Problem:** How should the launcher know which micro-frontends to load and how to route them?

**Solution:** micro-lc JSON configuration stored in a Kubernetes ConfigMap, mounted as a file into the nginx container.

**Alternatives Considered:**

| Alternative | Pros | Cons |
|-------------|------|------|
| Baked into Docker image | Simple, immutable | Requires image rebuild for any app change |
| Backend API serving config | Dynamic, no restart needed | Requires a backend (contradicts no-backend decision) |
| ConfigMap (chosen) | K8s-native, no backend, Helm-templatable | Requires pod restart on change |

**Rationale:** ConfigMap aligns with the no-backend decision. Helm can template it from values, making app registration a `helm upgrade`. Pod restart is acceptable for a config change that happens infrequently.

**Consequences:** App registration requires a pod restart (or a config reloader sidecar). This is acceptable given the low frequency of app additions.
