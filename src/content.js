// All copy comes from "Atlas Product Overview - Revised Brochure.pdf". Edit text here.
// The order of `parts` matches the order of parts in src/scene/stages.js.
export const INTRO = {
  title: ['The platform for', 'cloud, applications,', 'data and AI'],
  statement: 'Build and operate the services your organisation depends on, on infrastructure you control.',
};

export const LAYERS = [
  { tag: 'Atlas Infrastructure', short: 'Physical infrastructure', title: 'Physical infrastructure and fabric',
    text: 'Atlas turns a physical estate into capacity that teams can request and operators can support.',
    parts: [
      ['Atlas Fleet', 'Register and provision servers and GPU nodes. Track hardware inventory, firmware, topology and health.'],
      ['Atlas Fabric', 'Connect racks and accelerated clusters over Ethernet or InfiniBand, and track link health and congestion.'],
      ['Atlas Storage Infrastructure', 'Build disk and flash pools with replication or erasure coding across independent failure domains.'],
      ['Atlas Protected Infrastructure', 'Verify host integrity with hardware-backed boot checks and attestation.'],
    ] },
  { tag: 'Atlas Cloud', short: 'Cloud infrastructure', title: 'Cloud infrastructure',
    text: 'Physical capacity becomes self-service compute, networking and storage.',
    parts: [
      ['Atlas Bare Metal', 'Request a dedicated CPU or GPU server, or reserve a set of hosts for a cluster.'],
      ['Atlas Cloud Network', 'Create private cloud networks with subnets, routes, floating IPs and firewall rules.'],
      ['Atlas Virtual Machines', 'Launch VMs from versioned images and published sizes, with autoscaling to match demand.'],
      ['Atlas Block Storage', 'Attach persistent volumes. Create snapshots or clones to protect a point in time.'],
      ['Atlas File and Object Storage', 'Use shared files over NFS or SMB, or access objects through S3-compatible interfaces.'],
      ['Atlas Parallel File', 'Bring high-throughput shared file access to training, simulation and HPC jobs.'],
    ] },
  { tag: 'Atlas Runtime', short: 'Workload runtime', title: 'Workload runtime and scheduling',
    text: 'Run long-lived services in managed clusters and queue larger jobs for shared capacity.',
    parts: [
      ['Atlas Container Runtime', 'Use managed Kubernetes on bare metal, VMs or GPU-enabled nodes, and scale node pools.'],
      ['Atlas Accelerator Scheduling', 'Assign whole, partitioned or virtual GPUs by project, priority and quota.'],
      ['Atlas Batch and HPC', 'Run queued jobs for simulations, data processing and distributed training.'],
      ['Atlas Release Artifacts', 'Store, version and distribute container images. Check, sign and record every release.'],
    ] },
  { tag: 'Atlas App Services', short: 'Application services', title: 'Shared application services',
    text: 'One common set of services for sign-in, traffic, state and background work.',
    parts: [
      ['Atlas App Identity', 'Connect application sign-in to your identity provider through OIDC or SAML.'],
      ['Atlas Databases', 'Use relational, NoSQL and in-memory stores for transactions, application state and caching.'],
      ['Atlas Application Delivery', 'Publish to private or public endpoints with routing, load balancing, DNS and HTTPS.'],
      ['Atlas Notifications', 'Send alerts, push notifications, transactional email and webhooks.'],
      ['Atlas Scheduled Jobs', 'Run recurring tasks and maintenance jobs, with timeouts, retries and logs.'],
      ['Atlas Messaging', 'Pass background work through queues and publish retained event streams.'],
    ] },
  { tag: 'Atlas Data Foundation', short: 'Data Foundation', title: 'Data Foundation',
    text: 'Records, files, documents and events come together in one shared environment.',
    parts: [
      ['Atlas Ingest', 'Bring in batch files, object data, API feeds, streams and database changes.'],
      ['Atlas Lakehouse', 'Organise raw, prepared and published data in open formats, with versioned tables and snapshots.'],
      ['Atlas Data Prep', 'Validate, join, deduplicate and enrich source data before it is used.'],
      ['Atlas Data Catalog', 'Find a dataset by owner, definition or freshness, and trace how it was produced.'],
      ['Atlas Data Access', 'Publish SQL views, APIs, dashboards and search indexes with the right permissions.'],
      ['Atlas ML Datasets', 'Publish versioned datasets for training, fine-tuning and evaluation.'],
    ] },
  { tag: 'Atlas AI Foundry', short: 'AI Foundry', title: 'AI Foundry and model lifecycle',
    text: 'The data, compute and evaluation needed to take a model into production.',
    parts: [
      ['Atlas AI Workspaces', 'Give developers shared or dedicated notebooks, connected to data and accelerator capacity.'],
      ['Atlas ML Pipelines', 'Compose repeatable data preparation, training and evaluation workflows.'],
      ['Atlas Model Training', 'Train and fine-tune on a single node or a distributed GPU pool.'],
      ['Atlas Model Registry', 'Register versions with their source, licences, datasets and evaluation results.'],
      ['Atlas Model Assurance', 'Evaluate models and agents for quality, robustness, safety, latency and cost.'],
    ] },
  { tag: 'Atlas Inference', short: 'Inference', title: 'Inference and acceleration',
    text: 'Serve models through shared or dedicated endpoints and track what it takes to run them.',
    parts: [
      ['Atlas Model Serving', 'Deploy language, vision-language, speech, embedding and reranking models.'],
      ['Atlas Inference Gateway', 'Check identity and model access, apply limits, and route requests to eligible endpoints.'],
      ['Atlas Distributed Inference', 'Run larger models or serve more requests across accelerators or nodes.'],
      ['Atlas Context Acceleration', 'Reuse compatible cache state across GPU memory, host memory and NVMe flash.'],
      ['Atlas Inference Metering', 'Track requests, tokens, latency and accelerator use by tenant, project and endpoint.'],
    ] },
  { tag: 'Atlas Applications and Agents', short: 'Applications and agents', title: 'Applications and agents',
    text: 'Traditional applications, AI features and agents, each with its own owner and access rules.',
    parts: [
      ['Atlas Application Runtime', 'Deploy websites, APIs and background services on virtual machines or Kubernetes.'],
      ['Atlas AI Applications', 'Connect application code to search, embeddings, model endpoints and business systems.'],
      ['Atlas Agent Environments', 'Run agents with distinct sessions, data access, memory, tools and usage limits.'],
      ['Atlas Governed Actions', 'Define which tools agents can call. A person can authorise sensitive actions first.'],
    ] },
];

export const ARCH = {
  title: 'A complete platform. One operating model.',
  text: 'Two shared services span all eight layers, within the customer’s deployment boundary.',
  planes: [
    ['Atlas Control', 'One place to request a service, follow its status and see what it uses.'],
    ['Atlas Assurance', 'Service health, security and recovery, connected to the teams responsible.'],
  ],
};

export const CLOSE = {
  title: ['Start with one workload.', 'Expand from there.'],
  text: 'Choose a workload with a business owner and a clear outcome.',
  cta: 'Read the product overview',
  href: './Atlas-Product-Overview.pdf',
};
