import { registerRoute, registerSidebarEntry } from '@kinvolk/headlamp-plugin/lib';
import { ApiProxy } from '@kinvolk/headlamp-plugin/lib';
import { SectionBox, SimpleTable } from '@kinvolk/headlamp-plugin/lib/CommonComponents';
import React from 'react';

// Helper function to extract requirement value
function getRequirementValue(requirements: any[], key: string): string {
  const req = requirements?.find((r: any) => r.key === key);
  if (req?.values && req.values.length > 0) {
    return req.values[0];
  }
  return '-';
}

// Helper function to format age
function formatAge(timestamp: string): string {
  const created = new Date(timestamp);
  const now = new Date();
  const diffMs = now.getTime() - created.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const diffHours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const diffMins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
  
  if (diffDays > 0) {
    return `${diffDays}d${diffHours}h`;
  } else if (diffHours > 0) {
    return `${diffHours}h${diffMins}m`;
  } else if (diffMins > 0) {
    return `${diffMins}m`;
  } else {
    return '<1m';
  }
}

// Workload Distribution Rules List Component
function WorkloadDistributionRuleList() {
  const [rules, setRules] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    ApiProxy.request('/apis/ccm.harness.io/v1/workloaddistributionrules')
      .then(data => {
        setRules(data.items || []);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message || 'Failed to load Workload Distribution Rules');
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <div style={{ padding: '20px' }}>Loading Workload Distribution Rules...</div>;
  }

  if (error) {
    return (
      <div style={{ padding: '20px', background: '#ffebee', border: '1px solid #f44336' }}>
        <h3>Error Loading Workload Distribution Rules</h3>
        <p>{error}</p>
      </div>
    );
  }

  const columns = [
    {
      label: 'Name',
      getter: (item: any) => item.metadata?.name || '-',
    },
    {
      label: 'Namespace',
      getter: (item: any) => item.spec?.namespace || 'All',
    },
    {
      label: 'Selector',
      getter: (item: any) => item.spec?.selector || '-',
    },
    {
      label: 'Spot %',
      getter: (item: any) => {
        const spot = item.spec?.distribution?.spot;
        return spot !== undefined ? `${spot}%` : '-';
      },
    },
    {
      label: 'On-Demand %',
      getter: (item: any) => {
        const ondemand = item.spec?.distribution?.ondemand;
        return ondemand !== undefined ? `${ondemand}%` : '-';
      },
    },
    {
      label: 'Base On-Demand',
      getter: (item: any) => {
        const base = item.spec?.distribution?.baseOndemandCapacity;
        return base !== undefined ? base.toString() : '-';
      },
    },
    {
      label: 'Age',
      getter: (item: any) => formatAge(item.metadata?.creationTimestamp),
    },
  ];

  return (
    <SectionBox title="Workload Distribution Rules">
      <SimpleTable
        data={rules}
        columns={columns}
        reflectInURL="workloaddistributionrules"
      />
    </SectionBox>
  );
}

// Workload Distribution Rule Checkpoints List Component
function WorkloadDistributionRuleCheckpointList() {
  const [checkpoints, setCheckpoints] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    ApiProxy.request('/apis/ccm.harness.io/v1/workloaddistributionrulecheckpoints')
      .then(data => {
        setCheckpoints(data.items || []);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message || 'Failed to load Workload Distribution Rule Checkpoints');
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <div style={{ padding: '20px' }}>Loading Workload Distribution Rule Checkpoints...</div>;
  }

  if (error) {
    return (
      <div style={{ padding: '20px', background: '#ffebee', border: '1px solid #f44336' }}>
        <h3>Error Loading Workload Distribution Rule Checkpoints</h3>
        <p>{error}</p>
      </div>
    );
  }

  const columns = [
    {
      label: 'Name',
      getter: (item: any) => item.metadata?.name || '-',
    },
    {
      label: 'Namespace',
      getter: (item: any) => item.metadata?.namespace || '-',
    },
    {
      label: 'Rule',
      getter: (item: any) => item.spec?.rule || '-',
    },
    {
      label: 'Workload Kind',
      getter: (item: any) => item.spec?.workload?.kind || '-',
    },
    {
      label: 'Workload Name',
      getter: (item: any) => item.spec?.workload?.name || '-',
    },
    {
      label: 'Spot Split %',
      getter: (item: any) => {
        const spot = item.status?.spot_split;
        return spot !== undefined ? `${spot}%` : '-';
      },
    },
    {
      label: 'Rule Generation',
      getter: (item: any) => {
        const gen = item.status?.rule_generation;
        return gen !== undefined ? gen.toString() : '-';
      },
    },
    {
      label: 'Age',
      getter: (item: any) => formatAge(item.metadata?.creationTimestamp),
    },
  ];

  return (
    <SectionBox title="Workload Distribution Rule Checkpoints">
      <SimpleTable
        data={checkpoints}
        columns={columns}
        reflectInURL="workloaddistributionrulecheckpoints"
      />
    </SectionBox>
  );
}

// EC2NodeClass List Component
function EC2NodeClassList() {
  const [nodeClasses, setNodeClasses] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    ApiProxy.request('/apis/karpenter.k8s.aws/v1/ec2nodeclasses')
      .then(data => {
        setNodeClasses(data.items || []);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message || 'Failed to load EC2NodeClasses');
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <div style={{ padding: '20px' }}>Loading EC2 Node Classes...</div>;
  }

  if (error) {
    return (
      <div style={{ padding: '20px', background: '#ffebee', border: '1px solid #f44336' }}>
        <h3>Error Loading EC2 Node Classes</h3>
        <p>{error}</p>
      </div>
    );
  }

  const columns = [
    {
      label: 'Name',
      getter: (item: any) => item.metadata?.name || '-',
    },
    {
      label: 'IAM Role',
      getter: (item: any) => {
        const role = item.spec?.role || '';
        if (role.includes('/')) {
          return role.split('/').pop() || role;
        }
        return role || '-';
      },
    },
    {
      label: 'Instance Profile',
      getter: (item: any) => item.status?.instanceProfile || '-',
    },
    {
      label: 'Status',
      getter: (item: any) => {
        const conditions = item.status?.conditions || [];
        const ready = conditions.find((c: any) => c.type === 'Ready');
        return ready?.status === 'True' ? '✓ Ready' : '✗ Not Ready';
      },
    },
    {
      label: 'Age',
      getter: (item: any) => formatAge(item.metadata?.creationTimestamp),
    },
  ];

  return (
    <SectionBox title="EC2 Node Classes">
      <SimpleTable
        data={nodeClasses}
        columns={columns}
        reflectInURL="ec2nodeclasses"
      />
    </SectionBox>
  );
}

// NodePool List Component
function NodePoolList() {
  const [nodePools, setNodePools] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    ApiProxy.request('/apis/karpenter.sh/v1/nodepools')
      .then(data => {
        setNodePools(data.items || []);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message || 'Failed to load NodePools');
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <div style={{ padding: '20px' }}>Loading Node Pools...</div>;
  }

  if (error) {
    return (
      <div style={{ padding: '20px', background: '#ffebee', border: '1px solid #f44336' }}>
        <h3>Error Loading Node Pools</h3>
        <p>{error}</p>
      </div>
    );
  }

  const columns = [
    {
      label: 'Name',
      getter: (item: any) => item.metadata?.name || '-',
    },
    {
      label: 'Node Class',
      getter: (item: any) => item.spec?.template?.spec?.nodeClassRef?.name || '-',
    },
    {
      label: 'Weight',
      getter: (item: any) => item.spec?.weight?.toString() || '-',
    },
    {
      label: 'CPU Limit',
      getter: (item: any) => item.spec?.limits?.cpu || '-',
    },
    {
      label: 'Memory Limit',
      getter: (item: any) => item.spec?.limits?.memory || '-',
    },
    {
      label: 'Age',
      getter: (item: any) => formatAge(item.metadata?.creationTimestamp),
    },
  ];

  return (
    <SectionBox title="Node Pools">
      <SimpleTable
        data={nodePools}
        columns={columns}
        reflectInURL="nodepools"
      />
    </SectionBox>
  );
}

// NodeClaim List Component
function NodeClaimList() {
  const [nodeClaims, setNodeClaims] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    ApiProxy.request('/apis/karpenter.sh/v1/nodeclaims')
      .then(data => {
        setNodeClaims(data.items || []);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message || 'Failed to load NodeClaims');
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <div style={{ padding: '20px' }}>Loading Node Claims...</div>;
  }

  if (error) {
    return (
      <div style={{ padding: '20px', background: '#ffebee', border: '1px solid #f44336' }}>
        <h3>Error Loading Node Claims</h3>
        <p>{error}</p>
      </div>
    );
  }

  const columns = [
    {
      label: 'Name',
      getter: (item: any) => item.metadata?.name || '-',
    },
    {
      label: 'Node Pool',
      getter: (item: any) => getRequirementValue(item.spec?.requirements, 'karpenter.sh/nodepool'),
    },
    {
      label: 'Node Name',
      getter: (item: any) => item.status?.nodeName || 'Pending',
    },
    {
      label: 'Instance Type',
      getter: (item: any) => getRequirementValue(item.spec?.requirements, 'node.kubernetes.io/instance-type'),
    },
    {
      label: 'Capacity Type',
      getter: (item: any) => {
        const capacityType = getRequirementValue(item.spec?.requirements, 'karpenter.sh/capacity-type');
        return capacityType === 'spot' ? '⚡ Spot' : capacityType === 'on-demand' ? '🔷 On-Demand' : capacityType;
      },
    },
    {
      label: 'Age',
      getter: (item: any) => formatAge(item.metadata?.creationTimestamp),
    },
  ];

  return (
    <SectionBox title="Node Claims">
      <SimpleTable
        data={nodeClaims}
        columns={columns}
        reflectInURL="nodeclaims"
      />
    </SectionBox>
  );
}

// Register sidebar and routes - Harness CCM
registerSidebarEntry({
  parent: null,
  name: 'harness-ccm',
  label: 'Harness CCM',
  url: '/harness-ccm/workloaddistributionrules',
  icon: '💵',
});

registerSidebarEntry({
  parent: 'harness-ccm',
  name: 'workloaddistributionrules',
  label: 'Workload Distribution Rules',
  url: '/harness-ccm/workloaddistributionrules',
});

registerRoute({
  path: '/harness-ccm/workloaddistributionrules',
  sidebar: 'workloaddistributionrules',
  component: WorkloadDistributionRuleList,
  name: 'Workload Distribution Rules',
});

registerSidebarEntry({
  parent: 'harness-ccm',
  name: 'workloaddistributionrulecheckpoints',
  label: 'WDR Checkpoints',
  url: '/harness-ccm/workloaddistributionrulecheckpoints',
});

registerRoute({
  path: '/harness-ccm/workloaddistributionrulecheckpoints',
  sidebar: 'workloaddistributionrulecheckpoints',
  component: WorkloadDistributionRuleCheckpointList,
  name: 'Workload Distribution Rule Checkpoints',
});

registerSidebarEntry({
  parent: 'harness-ccm',
  name: 'ec2nodeclasses',
  label: 'EC2 Node Classes',
  url: '/harness-ccm/ec2nodeclasses',
});

registerRoute({
  path: '/harness-ccm/ec2nodeclasses',
  sidebar: 'ec2nodeclasses',
  component: EC2NodeClassList,
  name: 'EC2 Node Classes',
});

registerSidebarEntry({
  parent: 'harness-ccm',
  name: 'nodepools',
  label: 'Node Pools',
  url: '/harness-ccm/nodepools',
});

registerRoute({
  path: '/harness-ccm/nodepools',
  sidebar: 'nodepools',
  component: NodePoolList,
  name: 'Node Pools',
});

registerSidebarEntry({
  parent: 'harness-ccm',
  name: 'nodeclaims',
  label: 'Node Claims',
  url: '/harness-ccm/nodeclaims',
});

registerRoute({
  path: '/harness-ccm/nodeclaims',
  sidebar: 'nodeclaims',
  component: NodeClaimList,
  name: 'Node Claims',
});
