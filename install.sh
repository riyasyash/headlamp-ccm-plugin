#!/bin/bash
# Quick install script for Harness CCM Plugin
# Usage: curl -sSL https://raw.githubusercontent.com/riyasyash/headlamp-ccm-plugin/main/install.sh | bash

set -e

echo "🚀 Harness CCM Plugin Installer"
echo "========================================"
echo ""

# Check prerequisites
if ! command -v kubectl &> /dev/null; then
    echo "❌ Error: kubectl is required but not installed"
    exit 1
fi

# Get latest release
REPO="riyasyash/headlamp-ccm-plugin"
LATEST_RELEASE=$(curl -s "https://api.github.com/repos/$REPO/releases/latest" | grep '"tag_name":' | sed -E 's/.*"([^"]+)".*/\1/')

if [ -z "$LATEST_RELEASE" ]; then
    echo "❌ Error: Could not fetch latest release"
    exit 1
fi

echo "📦 Latest version: $LATEST_RELEASE"
echo ""

# Prompt for namespace
read -p "📂 Enter namespace for Headlamp [default: kube-system]: " NAMESPACE
NAMESPACE=${NAMESPACE:-kube-system}

# Download
echo "⬇️  Downloading plugin..."
DOWNLOAD_URL="https://github.com/$REPO/releases/download/$LATEST_RELEASE/harness-ccm-plugin-$LATEST_RELEASE.tar.gz"

if ! curl -sSL "$DOWNLOAD_URL" -o /tmp/harness-ccm-plugin.tar.gz; then
    echo "❌ Error: Failed to download plugin"
    exit 1
fi

# Extract
echo "📦 Extracting..."
mkdir -p /tmp/harness-ccm-plugin
tar -xzf /tmp/harness-ccm-plugin.tar.gz -C /tmp/harness-ccm-plugin

# Check if ConfigMap exists
if kubectl get configmap harness-ccm-plugin -n "$NAMESPACE" &> /dev/null; then
    echo "⚠️  ConfigMap already exists"
    read -p "   Do you want to update it? (y/N): " UPDATE
    if [[ "$UPDATE" =~ ^[Yy]$ ]]; then
        kubectl delete configmap harness-ccm-plugin -n "$NAMESPACE"
        echo "   🗑️  Old ConfigMap deleted"
    else
        echo "❌ Installation cancelled"
        exit 0
    fi
fi

# Create ConfigMap
echo "📝 Creating ConfigMap..."
kubectl create configmap harness-ccm-plugin \
    --from-file=main.js=/tmp/harness-ccm-plugin/dist/main.js \
    --from-file=package.json=/tmp/harness-ccm-plugin/package.json \
    -n "$NAMESPACE"

# Cleanup
rm -rf /tmp/harness-ccm-plugin /tmp/harness-ccm-plugin.tar.gz

echo ""
echo "✅ Plugin installed successfully!"
echo ""
echo "📋 Next Steps:"
echo ""
echo "1. Add plugin to your Headlamp deployment:"
echo ""
echo "   volumeMounts:"
echo "   - name: harness-ccm-plugin"
echo "     mountPath: /headlamp/plugins/harness-ccm"
echo "     readOnly: true"
echo ""
echo "   volumes:"
echo "   - name: harness-ccm-plugin"
echo "     configMap:"
echo "       name: harness-ccm-plugin"
echo ""
echo "2. Restart Headlamp:"
echo "   kubectl rollout restart deployment <headlamp-deployment> -n $NAMESPACE"
echo ""
echo "3. Access Headlamp and look for '💵 Harness CCM' in the sidebar!"
echo ""
