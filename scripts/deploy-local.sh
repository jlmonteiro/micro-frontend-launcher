#!/bin/bash
set -e

# Colors and icons
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

info()  { echo -e "${BLUE}ℹ️  $1${NC}"; }
ok()    { echo -e "${GREEN}✅ $1${NC}"; }
warn()  { echo -e "${YELLOW}⚠️  $1${NC}"; }
err()   { echo -e "${RED}❌ $1${NC}"; exit 1; }
step()  { echo -e "\n${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"; echo -e "${BLUE}🔧 $1${NC}"; echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"; }

# Configuration
PROJECT_DIR="$HOME/micro-frontend-launcher"
NAMESPACE="launcher"
RELEASE_NAME="launcher"
INGRESS_HOST="home.monteiro.net"
IMAGE="ghcr.io/jlmonteiro/micro-frontend-launcher"
VERSION=$(grep "^appVersion:" "$PROJECT_DIR/helm-deployment/Chart.yaml" | tr -d '"' | awk '{print $2}')

# OAuth credentials — sourced from .env file
ENV_FILE="$PROJECT_DIR/.env"
if [ -f "$ENV_FILE" ]; then
  source "$ENV_FILE"
fi

OAUTH2_CLIENT_ID="${OAUTH2_CLIENT_ID:-}"
OAUTH2_CLIENT_SECRET="${OAUTH2_CLIENT_SECRET:-}"
OAUTH2_COOKIE_SECRET="${OAUTH2_COOKIE_SECRET:-}"

export KUBECONFIG="$HOME/.kube/config"

echo -e "\n${GREEN}🚀 Micro-Frontend Launcher — Local Deploy${NC}"
echo -e "${GREEN}   Version: ${VERSION}${NC}\n"

# Validate OAuth credentials
if [ -z "$OAUTH2_CLIENT_ID" ] || [ -z "$OAUTH2_CLIENT_SECRET" ] || [ -z "$OAUTH2_COOKIE_SECRET" ]; then
  warn "OAuth credentials not set. Set OAUTH2_CLIENT_ID, OAUTH2_CLIENT_SECRET, OAUTH2_COOKIE_SECRET env vars."
  warn "Deploying without auth (oauth2-proxy will fail to start)."
fi

# Step 1: Build image
step "Building launcher image"
docker build -t "$IMAGE:$VERSION" "$PROJECT_DIR" || err "Build failed"
ok "Image built: $IMAGE:$VERSION"

# Step 2: Import image into k3s
step "Importing image into k3s"
docker save "$IMAGE:$VERSION" | sudo k3s ctr images import - || err "Failed to import image"
ok "Image imported"

# Step 3: Create namespace
step "Preparing namespace"
kubectl create namespace "$NAMESPACE" --dry-run=client -o yaml | kubectl apply -f -
ok "Namespace '$NAMESPACE' ready"

# Step 4: Install or upgrade chart
step "Deploying Helm chart"
HELM_ARGS=(
  --namespace "$NAMESPACE"
  --set image.pullPolicy=Never
  --set ingress.host="$INGRESS_HOST"
)

if [ -n "$OAUTH2_CLIENT_ID" ]; then
  HELM_ARGS+=(
    --set oauth2Proxy.clientId="$OAUTH2_CLIENT_ID"
    --set oauth2Proxy.clientSecret="$OAUTH2_CLIENT_SECRET"
    --set oauth2Proxy.cookieSecret="$OAUTH2_COOKIE_SECRET"
  )
fi

if helm status "$RELEASE_NAME" -n "$NAMESPACE" &>/dev/null; then
  info "Existing release found — upgrading..."
  helm upgrade "$RELEASE_NAME" "$PROJECT_DIR/helm-deployment" "${HELM_ARGS[@]}"
  kubectl rollout restart deployment/"$RELEASE_NAME-micro-frontend-launcher" -n "$NAMESPACE"
  kubectl rollout restart deployment/"$RELEASE_NAME-oauth2-proxy" -n "$NAMESPACE"
  ok "Chart upgraded"
else
  info "No existing release — installing..."
  helm install "$RELEASE_NAME" "$PROJECT_DIR/helm-deployment" "${HELM_ARGS[@]}"
  ok "Chart installed"
fi

# Step 5: Wait for rollout
step "Waiting for pods to be ready"
kubectl rollout status deployment/"$RELEASE_NAME-micro-frontend-launcher" -n "$NAMESPACE" --timeout=60s || warn "Launcher not ready within timeout"
kubectl rollout status deployment/"$RELEASE_NAME-oauth2-proxy" -n "$NAMESPACE" --timeout=60s || warn "oauth2-proxy not ready within timeout"

# Step 6: Show status
step "Deployment status"
kubectl get pods -n "$NAMESPACE" -o wide
echo ""
kubectl get svc -n "$NAMESPACE"

echo -e "\n${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${GREEN}🎉 Deploy complete!${NC}"
echo -e "${GREEN}   Access: https://${INGRESS_HOST}/${NC}"
echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}\n"
