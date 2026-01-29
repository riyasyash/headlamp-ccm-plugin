# Harness CCM Plugin for Headlamp

A Headlamp plugin for Harness Cloud Cost Management - View and manage workload distribution policies, Karpenter resources, and optimize your Kubernetes cluster costs.

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![Headlamp](https://img.shields.io/badge/headlamp-0.39.0-green.svg)
![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)

## 🎯 Why Use This Plugin?

This plugin brings Harness CCM capabilities directly into your Headlamp UI, allowing you to:

- **Optimize Costs** - View and manage Spot vs On-Demand distribution policies
- **Monitor Autoscaling** - Track Karpenter NodePools and NodeClaims in real-time
- **Understand Spending** - See which nodes are Spot (💰 cheap) vs On-Demand (💸 expensive)
- **Manage Resources** - View EC2 Node Classes, Node Pools, and provisioned nodes in one place

Perfect for Platform Engineers, DevOps teams, and FinOps practitioners using Harness CCM and Karpenter.

## 📸 What You'll See

### Sidebar
```
💵 Harness CCM
  ├─ Workload Distribution Rules
  ├─ WDR Checkpoints
  ├─ EC2 Node Classes
  ├─ Node Pools
  └─ Node Claims
```


## ⚡ Installation

### Prerequisites
- Headlamp v0.39.0 or later
- Kubernetes cluster v1.19+
- (Optional) Harness CCM with Workload Distribution Rules
- (Optional) Karpenter for autoscaling

### Quick Install for Kubernetes

```bash
# 1. Download the plugin files
wget https://github.com/riyasyash/headlamp-ccm-plugin/releases/latest/download/harness-ccm-plugin-v1.0.0.tar.gz
tar -xzf harness-ccm-plugin-v1.0.0.tar.gz

# 2. Create ConfigMap
kubectl create configmap harness-ccm-plugin \
  --from-file=main.js=dist/main.js \
  --from-file=package.json=package.json \
  -n kube-system

# 3. Add to your Headlamp deployment
kubectl edit deployment headlamp -n kube-system
```

Add these volumes and volumeMounts:

```yaml
spec:
  template:
    spec:
      containers:
      - name: headlamp
        volumeMounts:
        - name: harness-ccm-plugin
          mountPath: /headlamp/plugins/harness-ccm
          readOnly: true
      volumes:
      - name: harness-ccm-plugin
        configMap:
          name: harness-ccm-plugin
```

```bash
# 4. Restart Headlamp
kubectl rollout restart deployment headlamp -n kube-system
```

### Using Helm

If you use Helm to deploy Headlamp, add to your `values.yaml`:

```yaml
volumeMounts:
  - name: harness-ccm-plugin
    mountPath: /headlamp/plugins/harness-ccm
    readOnly: true

volumes:
  - name: harness-ccm-plugin
    configMap:
      name: harness-ccm-plugin
```

Then:

```bash
kubectl create configmap harness-ccm-plugin \
  --from-file=main.js=dist/main.js \
  --from-file=package.json=package.json \
  -n kube-system

helm upgrade headlamp headlamp/headlamp -f values.yaml -n kube-system
```

### Desktop Headlamp

For Headlamp Desktop application:

```bash
# Extract plugin to Headlamp plugins directory
tar -xzf harness-ccm-plugin-v1.0.0.tar.gz -C ~/.headlamp/plugins/

# Restart Headlamp Desktop
```

**macOS Users:** Headlamp Desktop uses a different plugins directory:

```bash
# macOS: Extract and setup for Desktop Headlamp
mkdir -p ~/Library/Application\ Support/Headlamp/user-plugins/harness-ccm-plugin
tar -xzf harness-ccm-plugin-v1.0.0.tar.gz -C /tmp/
cp /tmp/dist/main.js ~/Library/Application\ Support/Headlamp/user-plugins/harness-ccm-plugin/
cp /tmp/package.json ~/Library/Application\ Support/Headlamp/user-plugins/harness-ccm-plugin/
sed -i '' 's|"main": "dist/main.js"|"main": "main.js"|' ~/Library/Application\ Support/Headlamp/user-plugins/harness-ccm-plugin/package.json
```

## 🚀 Usage

1. **Open Headlamp** - Access your Headlamp UI (e.g., http://localhost:8080)
2. **Find Plugin** - Look for "💵 Harness CCM" in the left sidebar
3. **Explore Resources**:
   - **Workload Distribution Rules** - See your cost optimization policies
   - **WDR Checkpoints** - Track workload-specific distribution checkpoints
   - **EC2 Node Classes** - View node configurations and IAM roles
   - **Node Pools** - Monitor autoscaling pool settings and limits
   - **Node Claims** - Track provisioned nodes with instance types and costs

### Common Use Cases

#### 1. Cost Optimization Review
**Scenario**: You want to increase Spot usage to save costs.

1. Go to **Workload Distribution Rules**
2. See current Spot/On-Demand split (e.g., 50%/50%)
3. Click **Node Claims** to verify nodes are being created according to the policy
4. Look for ⚡ (Spot) vs 🔷 (On-Demand) indicators

#### 2. Troubleshooting Autoscaling
**Scenario**: Pods are pending but nodes aren't being created.

1. Go to **Node Pools** - Check if pools have capacity
2. Go to **Node Claims** - See if claims are pending or failing
3. Go to **EC2 Node Classes** - Verify IAM roles are configured (✓ Ready)

#### 3. Capacity Planning
**Scenario**: You need to understand your current node fleet.

1. Go to **Node Claims** - See all provisioned nodes
2. Group by **Node Pool** to see distribution
3. Check **Instance Type** column to understand sizing
4. Check **Capacity Type** to see Spot vs On-Demand split


## 🔧 Configuration

No configuration needed! The plugin automatically discovers:
- Harness CCM APIs (`ccm.harness.io/v1`)
- Karpenter APIs (`karpenter.sh/v1`, `karpenter.k8s.aws/v1`)

If you don't have Harness CCM or Karpenter installed, the respective views will be empty (no errors).

## 🐛 Troubleshooting

### Plugin Not Showing in Sidebar

**Check plugin is installed:**
```bash
kubectl get cm harness-ccm-plugin -n kube-system
kubectl describe deployment headlamp -n kube-system | grep -A5 volumes
```

**Check Headlamp logs:**
```bash
kubectl logs -n kube-system -l app.kubernetes.io/name=headlamp --tail=50
```

**Hard refresh browser:** `Ctrl+Shift+R` (Windows/Linux) or `Cmd+Shift+R` (Mac)

### Empty Views / No Data

**For Workload Distribution Rules:**
```bash
# Check if CRD exists
kubectl get crd workloaddistributionrules.ccm.harness.io

# Check if you have rules
kubectl get workloaddistributionrules --all-namespaces

# Check permissions
kubectl auth can-i get workloaddistributionrules.ccm.harness.io
```

**For Karpenter Resources:**
```bash
# Check if Karpenter is installed
kubectl get crd nodepools.karpenter.sh

# Check if you have resources
kubectl get nodepools
kubectl get nodeclaims
kubectl get ec2nodeclasses

# Check permissions
kubectl auth can-i get nodepools.karpenter.sh
```

### Plugin Shows as "Incompatible"

- Ensure Headlamp version is **v0.39.0 or later**
- Verify both `main.js` and `package.json` are in the ConfigMap
- Hard refresh your browser


## 🏗️ Building from Source

```bash
# Clone repository
git clone https://github.com/riyasyash/headlamp-ccm-plugin.git
cd headlamp-ccm-plugin

# Install dependencies
npm install

# Build plugin
npm run build

# Output is in dist/main.js
```

## 📦 What's Included

- **Plugin Bundle**: 7.6 KB (gzipped: 1.77 KB)
- **5 Views**: Workload Distribution Rules, WDR Checkpoints, EC2 Node Classes, Node Pools, Node Claims
- **APIs Supported**: Harness CCM v1, Karpenter v1, Karpenter AWS v1
- **Zero Configuration**: Works out of the box

## 🤝 Contributing

Contributions welcome! Please:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

For bugs or feature requests, open an issue on GitHub.

## 📄 License

Apache License 2.0

## 🔗 Links

- [Headlamp Documentation](https://headlamp.dev/docs/)
- [Karpenter Documentation](https://karpenter.sh/)
- [Harness CCM Documentation](https://developer.harness.io/docs/cloud-cost-management/)
- [GitHub Repository](https://github.com/riyasyash/headlamp-ccm-plugin)

## 📊 FAQ

**Q: Do I need Harness CCM to use this plugin?**  
A: No, it works with just Karpenter. The Workload Distribution Rules view will be empty without Harness CCM.

**Q: Can I modify resources from this plugin?**  
A: No, this is a read-only view. Use kubectl or Harness UI to modify resources.

**Q: Does this work with other autoscalers?**  
A: Currently supports Karpenter only. Support for Cluster Autoscaler may be added in future.

**Q: What permissions does Headlamp need?**  
A: Read access to Karpenter and Harness CCM resources. Headlamp typically runs with cluster-admin by default.

**Q: Will this slow down Headlamp?**  
A: No, the plugin is only 7.6 KB and loads data on-demand when you click the views.

---

**Built with ❤️ for the Kubernetes community**

**Version**: 1.0.0  
**Last Updated**: 2026-01-29
