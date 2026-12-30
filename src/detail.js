// Full brochure text by section. Source: "Atlas Product Overview - Revised Brochure.pdf". Page numbers noted.

/* p.02 */
export const PREFACE = {
  lead: 'Atlas turns server and GPU capacity into services that teams can request, use and operate on infrastructure their organisation controls.',
  text: 'Customers can use the whole stack or connect the services they need to their existing environment. Atlas engineers can help run the platform and deliver the applications and AI services that sit on it.',
  stats: [['8', 'platform layers'], ['2', 'shared platform services'], ['24', 'integration interface classes'], ['37', 'operations and engineering services']],
};

/* p.03 */
export const NEEDS = [
  { icon: 'graphics-card', img: 'gpu', who: 'Infrastructure and GPU cloud providers', q: 'How do we turn installed capacity into services we can sell?',
    a: 'Publish CPU and GPU capacity in a branded catalogue, onboard tenants and fulfil requests automatically. Tie allocation and consumption to charging. Add services such as managed Kubernetes or model serving alongside existing infrastructure.' },
  { icon: 'bank', img: 'institution', who: 'Sovereign and public cloud operators', q: 'How do we run a cloud under our own authority?',
    a: 'Choose where the control plane, identity services, keys and recovery systems reside. Set who can operate and support the service. Use dedicated, privately connected or isolated deployments to meet your operating and residency requirements.' },
  { icon: 'buildings', img: 'hospital', who: 'Enterprises and regulated institutions', q: 'How do we put AI into production alongside existing IT?',
    a: 'Connect existing identity, applications and data sources. Give teams self-service access to data, workspaces and model endpoints. Apply the same access and audit controls to an established application and a new AI workflow.' },
  { icon: 'code', img: 'team', who: 'Software companies and product teams', q: 'How do we launch and operate an AI feature?',
    a: 'Use APIs for compute, data and model serving. Grow capacity with demand and track latency, reliability and cost for the feature that consumes it. Use managed services for the parts you want Atlas to run.' },
];

/* p.05 */
export const CONTROL = {
  text: 'Atlas Control gives customers one place to request a service, follow its status and see what it uses. Providers and operators can publish services, set access and capacity rules, and track each resource from the original request to release.',
  steps: [
    { icon: 'cursor-click', h: 'Request', s: 'Portal or API', t: 'Catalogue and access', p: 'Publish service profiles in customer, provider, partner or reseller portals and APIs. Providers can offer a branded domain and catalogue and connect ordering to their commercial systems.' },
    { icon: 'user-check', h: 'Evaluate', s: 'Access and quota', t: 'Identity, tenant and policy', p: 'Connect an identity provider and map roles, projects and service accounts. Check who can request a service, the quota available to them and the location or isolation rules the service must follow.' },
    { icon: 'map-pin', h: 'Place', s: 'Location and capacity', t: 'Inventory and placement', p: 'Find a site and capacity pool that can run the requested profile. Track the owner, operating team, state and dependencies of the resource once allocated.' },
    { icon: 'gear-six', h: 'Fulfil', s: 'Provision the service', t: 'Orchestration and lifecycle', p: 'Send each request to the infrastructure or workload controller that will fulfil it. Show progress and link errors, later changes and release to the original request.' },
    { icon: 'receipt', h: 'Account', s: 'Health and usage', t: 'Metering and budgets', p: 'Track allocation and consumption by tenant, project and service. Show budget and usage and, where configured, pass metering records to a provider’s charging or billing system.' },
  ],
  profile: ['Capacity', 'Site or region', 'Runtime', 'Network', 'Protection', 'Metering', 'Support'],
};

/* p.06-17 */
export const SHEETS = [
  { flow: ['Fleet|Servers and GPUs', 'Fabric|Links and topology', 'Storage|Capacity and I/O', 'Profile|Placement and isolation'],
    intro: 'Atlas turns a physical estate into capacity that teams can request and operators can support. It accounts for the servers, accelerators, network paths and storage each workload needs, along with their health and location.',
    items: [
      'Atlas Fleet|Register and provision x86 and Arm servers and NVIDIA and AMD GPU nodes. Track hardware inventory, firmware, drivers, topology and health. Remote management and diagnostics help operators detect faults and prepare hosts for the next workload.',
      'Atlas Fabric|Connect racks and accelerated clusters over Ethernet or InfiniBand. Atlas tracks link health, congestion and the paths jobs use. High-throughput profiles can combine RDMA, GPU interconnects and network offload for workloads that move large volumes of data.',
      'Atlas Storage Infrastructure|Build disk and flash pools with Ceph, replication or erasure coding. Select independent failure domains and match the storage path to the workload. Training and simulation can use parallel file systems or direct transfers into GPU memory.',
      'Atlas Protected Infrastructure|Verify host integrity with hardware-backed boot checks and attestation. Compatible hardware can protect VM memory while it is in use, and selected container profiles can add confidential execution. Operators can restrict access to the underlying hosts.'],
    more: [['How hardware becomes a service profile', 'A hardware profile records the host and GPU type, memory, interconnect, storage, isolation and support. Each host has one provisioning authority. Operators use rack, power and cooling data to plan capacity and maintenance.']] },
  { flow: ['Tenant request|Image and size', 'Cloud control|Network and volume', 'Provision|Host or VM', 'Operate|Health and usage'],
    intro: 'Atlas Cloud makes physical capacity available as self-service compute, networking and storage. Customers can choose a dedicated server, a VM or GPU capacity and connect it to the private networks and storage their workloads need.',
    items: [
      'Atlas Bare Metal|Request a dedicated CPU or GPU server, or reserve a set of hosts for a cluster. The profile sets the hardware, image, network and any sanitisation required on release.',
      'Atlas Virtual Machines|Launch VMs from versioned images and published sizes. Choose general-purpose, GPU-backed, virtual GPU or confidential profiles where supported. Options include live migration, host-failure recovery, reservations and autoscaling to match changing demand.',
      'Atlas Cloud Network|Create private cloud networks with subnets, routes, floating IPs and firewall rules. Use load balancing, DNS, DHCP and NAT. Connect sites through VPNs, private links, direct interconnects or VPC peering, with flow logs and bandwidth controls for operators.',
      'Atlas Block Storage|Attach persistent block volumes to VMs and other compatible workloads. Select capacity and performance tiers, and create snapshots or clones when you need to protect a point in time or make a working copy.',
      'Atlas File and Object Storage|Use shared files over NFS or SMB, or access objects through S3-compatible interfaces. Connect enterprise storage where needed and set permissions, retention and lifecycle rules for the data each application uses.',
      'Atlas Parallel File|Bring high-throughput shared file access to training, simulation and HPC jobs. A parallel file profile sets the storage and network capacity separately, so teams can size the path for both large transfers and file metadata activity.'],
    more: [['Migration, backup and recovery', 'Atlas can move VMs and data from existing environments, connect private and public clouds, and provide backup, cross-region storage replication and disaster recovery. The profile sets where copies and recovery workloads can run.']] },
  { flow: ['Request|Image, task or deployment', 'Resolve profile|Quota and compatibility', 'Place workload|Health, topology and capacity', 'Run|Host, cluster or queue'],
    intro: 'Run long-lived services in managed clusters and queue larger jobs for shared capacity. Atlas uses the same project quotas and resource visibility across containers, distributed AI training, batch work and high-performance computing.',
    items: [
      'Atlas Container Runtime|Use managed Kubernetes on bare metal, VMs or GPU-enabled nodes. Operate multiple clusters, scale node pools and connect persistent storage and additional networks. Compatible configurations can also run VM workloads alongside containers.',
      'Atlas Accelerator Scheduling|Assign whole, partitioned or virtual GPUs by project, priority and quota. Reserve capacity where needed. The scheduler can place tasks based on GPU and network topology and start the workers for a distributed job together.',
      'Atlas Batch and HPC|Run queued jobs for simulations, data processing and distributed training. Managed Slurm clusters support priority, fair-share scheduling and job accounting. Workloads can use Ray, MPI and GPU communication libraries for work spread across multiple nodes.',
      'Atlas Release Artifacts|Store, version and distribute container images and other build outputs. Check images for vulnerabilities, sign artifacts and record software dependencies. Use Git-based deployment pipelines or mirror the files needed to release software into an isolated site.'],
    more: [['Three ways to get capacity', 'Persistent compute on a VM or dedicated host. A managed cluster with containers and node pools. Scheduled capacity for accelerator, batch or HPC work.'], ['See what is waiting, and why', 'Atlas can link a running pod or queued job to its project and allocation. Operators can drain faulty devices and see why a distributed job is waiting for capacity.']] },
  { flow: ['Accept traffic|Identity and ingress', 'Run application|VM or container', 'Store state|Databases', 'Process work|Queues and jobs'],
    intro: 'Applications can use a common set of services for sign-in, traffic, state and background work. Developers can connect them through APIs and client tools whether the application runs on a VM or in Kubernetes.',
    items: [
      'Atlas App Identity|Connect application sign-in to your identity provider through OIDC or SAML. Give applications and workloads their own identities and manage credentials and secrets centrally. Integrate a customer key service where the design requires it.',
      'Atlas Databases|Use relational, NoSQL and in-memory stores for transactions, application state and caching. PostgreSQL and Valkey are technology options. The selected engine and service profile define patching, backup, replication and recovery.',
      'Atlas Application Delivery|Publish applications to private or public endpoints with ingress routing, load balancing, DNS and managed HTTPS certificates. Scale capacity as demand changes and use metrics, logs and traces to see how traffic reaches the application.',
      'Atlas Notifications|Send alerts, push notifications, transactional email and webhooks to users or connected systems. Application teams can register endpoints and check delivery status where supported by the selected notification channel.',
      'Atlas Scheduled Jobs|Run recurring tasks and maintenance jobs, assign background work to workers, or run functions in response to events. Define who the job runs as and use timeouts, retries and logs to manage failures.',
      'Atlas Messaging|Pass background work through queues and publish retained event streams for applications that consume updates at different times. Set how consumers receive, retry and handle messages when a job cannot finish.'],
    more: [['The same services support everyday software', 'Provision through an API, SDK, command line or infrastructure as code. A web app can use Atlas App Identity for sign-in, Atlas Databases for state and Atlas Messaging for background work.']] },
  { flow: ['Ingest|Files, APIs and streams', 'Store|Open formats and versions', 'Prepare|Validate and enrich', 'Publish|Queries, APIs and indexes'],
    intro: 'Atlas Data Foundation brings operational records, files, documents and events into a shared environment. Teams can turn the same source data into analytics, search indexes and versioned datasets while preserving its origin and access rules.',
    items: [
      'Atlas Ingest|Bring in batch files, object data, API feeds, streams and database changes. Connect sources such as S3, NFS, PostgreSQL, MySQL, MongoDB and Cassandra. Track arrivals and processing checkpoints so eligible jobs can be replayed.',
      'Atlas Lakehouse|Organise raw, prepared and published data in open formats such as Apache Iceberg and Parquet. Versioned tables, snapshots and a shared catalogue help teams reproduce reports and reuse data across applications and tools.',
      'Atlas Data Prep|Schedule batch and streaming transformations to validate, join, deduplicate and enrich source data. Check schema and freshness, and extract, redact or split documents into passages before they become available for search or analysis.',
      'Atlas Data Catalog|Find a dataset by owner, definition, classification or freshness and trace how it was produced. Lineage links derived tables, indexes and training datasets to their sources. AI-assisted checks can flag potential compliance issues for human review.',
      'Atlas Data Access|Publish SQL views, APIs, event feeds, dashboards and search indexes with permissions suited to each use. Connect BI and vector tools, or use a clean room to collaborate on sensitive data within agreed access limits.',
      'Atlas ML Datasets|Publish versioned datasets for training, fine-tuning and evaluation. Keep the labels, transformations, data splits and quality results with each version. Deliver the selected dataset to the compute environment and link it to the model run.'],
    more: [
      ['Delivery path 1: applications and analytics', 'Operational databases remain the source for live transactions. Copy selected records and changes to the lakehouse for reporting across systems and over time. Publish SQL views, APIs or events back to applications and business tools as needed.'],
      ['Delivery path 2: AI applications and agents', 'Prepare documents for keyword, semantic or hybrid search. Use embeddings and reranking to find relevant passages and carry access changes through to derived indexes. Give session state, durable facts and versioned agent instructions their own storage and retention rules.'],
      ['Delivery path 3: training, fine-tuning and evaluation', 'Publish the data, labels, transformations and dataset splits together as a versioned release. Stage it near the training or evaluation job and retain the link from each run to its inputs and results.'],
      ['Follow changes from source to use', 'Track where a source appears in downstream tables, indexes and datasets. Apply retention and access rules to those copies, and monitor freshness, lag and failed updates.']] },
  { flow: ['Define inputs|Versioned dataset', 'Train and tune|Tracked run', 'Evaluate|Quality and cost', 'Promote|Model registry'],
    intro: 'Atlas AI Foundry connects the data, compute and evaluation needed to take a model into production. A model release records the inputs, test results and serving requirements so another team can understand and reproduce it.',
    items: [
      'Atlas AI Workspaces|Give developers shared or dedicated notebook environments through Kubeflow and Open Data Hub options. Each workspace connects to the data and accelerator capacity the team can use, with versioned software dependencies and usage limits.',
      'Atlas ML Pipelines|Compose repeatable data preparation, training and evaluation workflows. Record inputs, outputs and run metadata. Teams can clean and deduplicate examples or generate synthetic data to cover tasks that are underrepresented in the training set.',
      'Atlas Model Training|Train and fine-tune with PyTorch on a single node or a distributed GPU pool. For reinforcement learning, reusable environments present tasks, score attempts and supply the results for training. Record checkpoints and resources used.',
      'Atlas Model Registry|Register model artifacts and versions with their source, licences, dataset references and evaluation results. Link a release to a compatible runtime and accelerator profile, and retain earlier compatible versions for rollback.',
      'Atlas Model Assurance|Evaluate models and agents for response quality, robustness, safety, latency and cost on representative tasks. Define criteria for release, compare versions before wider rollout and revisit evaluations as models, data and usage change.'],
    more: [['What a model release includes', 'Its input dataset, evaluation results, runtime profile and production owner. The inference endpoint runs that version and can return to a compatible earlier release. The serving profile links the model release to a compatible runtime and accelerator pool.']] },
  { flow: ['Accept|Endpoint and policy', 'Route|Eligible worker', 'Serve|Prefill and generation', 'Account|Tokens and latency'],
    intro: 'Serve models through shared or dedicated endpoints and track what it takes to run them. A serving profile ties the model version to a runtime, accelerator pool, access rules and the data boundary.',
    items: [
      'Atlas Model Serving|Deploy language, vision-language, speech, embedding and reranking models. Applications can send individual requests, stream responses or submit batch workloads where the model and runtime support them. Serving options include vLLM, KServe and NVIDIA NIM.',
      'Atlas Inference Gateway|Connect through OpenAI-compatible APIs or model-specific adapters. The gateway checks identity and model access, applies limits for rate and concurrency, and routes requests to eligible versions or endpoints within the workload’s budget.',
      'Atlas Distributed Inference|Run larger models or serve more requests by distributing inference across accelerators or nodes. Compatible profiles can process prompts and generate responses on separate worker pools, with state transferred between them.',
      'Atlas Context Acceleration|Reuse compatible key-value cache state from repeated prompts or returning sessions. Cache-aware routing can select a worker near reusable state in GPU memory, host memory or NVMe flash. If it finds none, the worker processes the full prompt.',
      'Atlas Inference Metering|Track requests, input and output tokens, response latency and accelerator use by tenant, project and endpoint. Compare throughput, cache reuse and cost against the actual traffic mix to decide how to size the service.'],
    more: [
      ['Plan capacity around real traffic', 'Teams can change model versions and route traffic separately from the application. Measure cold requests alongside requests that can reuse context before planning capacity.'],
      ['Context Acceleration: how a request travels', '<b>Identify</b> the tenant, model release, runtime and reusable session or prefix, and check the endpoint’s cache reuse policy. <b>Route</b> to a healthy worker using cache location, queue pressure, available capacity and placement rules. <b>Stage</b> eligible blocks from the available tiers. <b>Generate</b> from the reused state and process any new prompt tokens. When the cache is unavailable or incompatible, the worker processes the full prompt and can store reusable state for later requests.'],
      ['The flash tier is part of serving', 'GPU memory holds active KV state. Host memory stages likely next blocks. NVMe flash retains more KV state. Compatible workers can restore state within the same access boundary.'],
      ['Measure the economics of serving', '<b>Latency:</b> time to first token and time between tokens at the median and tail percentiles, such as p95 or p99, for first-time prompts and for compatible prefix and session hits. <b>Capacity:</b> sustainable requests and tokens per second, the concurrency that meets the latency target, GPU utilisation and queue time. <b>Cache behaviour:</b> hit rates by tier, prefix tokens reused, data moved, prefetch and restore latency, and use of storage and fabric capacity. <b>Unit economics:</b> cost per million tokens from the representative traffic mix, including compute, cache storage, fabric and operating costs.'],
      ['Protect cache state throughout its lifecycle', 'Cache blocks can reflect sensitive interactions. Scope them by tenant, model release and runtime, with session or prefix limits where needed. Configure encryption, expiry, purge, key custody and capacity limits for the selected profile. Keep source documents, agent memory and model artifacts in their designated stores.'],
      ['Test the service on hits and misses', 'Check model and runtime versions, hardware, memory, fabric and flash together. Test what happens when workers move or a tier is unavailable. Define session and service recovery objectives separately.']] },
  { flow: ['Propose|Scoped plan', 'Authorise|Policy and owner', 'Execute|Permitted tool', 'Verify|Result and action record'],
    intro: 'Atlas runs traditional applications, AI features and agents on the customer’s chosen deployment. Each workload connects to the runtime, data and model services it needs, with its own owner, release settings and access rules.',
    items: [
      'Atlas Application Runtime|Deploy websites, APIs and background services on virtual machines or Kubernetes. Use versioned images and configuration to deploy and roll back releases. VM-based and container-based applications can use the same monitoring and support services.',
      'Atlas AI Applications|Connect application code to search, embeddings, model endpoints and business systems. Retrieve relevant records and documents when a user asks a question, and version prompts, model settings and application logic together.',
      'Atlas Agent Environments|Run agents with distinct sessions, data access, models, memory, tools and usage limits. Options include OpenClaw Enterprise and an isolated runtime with restricted network access. Choose customer-operated or managed dedicated environments where needed.',
      'Atlas Governed Actions|Define which tools agents can call and which records they can change. Atlas checks the requesting identity, tool, target and limits. A person can authorise sensitive actions before execution, and Atlas records what happened.'],
    more: [
      ['Customers set the limits for business actions', 'The customer sets what an agent can read, which business actions it can take and when a person must intervene. The model endpoint and the tools it calls have separate permissions.'],
      ['How Atlas handles an agent action', '<b>Investigate and propose:</b> read permitted records and identify the target, inputs, expected effect and recovery action, with any cost, conditions or dependencies the owner needs to review. <b>Evaluate and authorise:</b> check the caller, resource, allowed action, quota and effect. Material changes can require time-limited human authorisation for that specific plan. <b>Execute and verify:</b> recheck authority and the target state, run the permitted tool call or durable workflow, and verify the resulting change. <b>Record and reconcile:</b> link the tenant, actor, agent and tool versions to the decision and result. If the outcome is uncertain, confirm the state before retrying. Denied actions stop at the authorisation step.'],
      ['Three agent deployment modes', 'Choose customer-operated, managed dedicated or isolated environments. The isolated profile can limit outbound access and mediate credentials and model access. The profile sets who operates, monitors and updates each environment.']] },
];

/* p.29 */
export const STORY = {
  title: 'One workload across the stack',
  text: 'A maintenance team wants technicians to ask questions about equipment and draft work orders from the application they already use. Here is what happens, step by step, and which part of Atlas does the work.',
  record: [['Application', 0], ['Data access', 1], ['Model release', 2], ['Endpoint', 3], ['Usage', 3], ['Permitted actions', 4], ['Operating owner', 4]],
  steps: [
    { img: 'technician', scene: 'A technician is standing at a pump that needs attention.', h: 'Run the core application',
      p: 'They open the maintenance application they use every day. It runs on a VM or Kubernetes cluster. Work orders are kept in Atlas Databases, and background tasks go to Atlas Messaging.',
      card: ['wrench', 'Work order', ['Equipment|Pump', 'Status|Open', 'Raised by|Technician']], use: [['database', 'Atlas Databases'], ['queue', 'Atlas Messaging']] },
    { img: 'manuals', scene: 'The answer is spread across old work orders and thick manuals.', h: 'Publish the data the assistant needs',
      p: 'Atlas Data Foundation captures selected work-order changes and combines them with the manuals. It publishes a reporting view, a search index and a versioned dataset for testing the assistant.',
      card: ['books', 'Published data', ['Reports|Reporting view', 'Search|Manuals and history', 'Testing|Versioned dataset']], use: [['tree-structure', 'Atlas Data Foundation']] },
    { img: 'engineers', scene: 'Before anyone relies on it, the assistant has to be right.', h: 'Build and test the assistant',
      p: 'The team uses Atlas AI Foundry to test responses against known work orders. They release a version that retrieves only the material each technician can access, with a defined model endpoint.',
      card: ['seal-check', 'Release check', ['Tested against|Known work orders', 'Retrieves|Permitted material only', 'Release|Versioned']], use: [['brain', 'Atlas AI Foundry']] },
    { img: 'hall', scene: 'Now the technician asks a question and gets an answer.', h: 'Serve it and see what it costs',
      p: 'Requests go through Atlas Inference Gateway. Atlas Context Acceleration can reuse prompt processing when manuals or session context recur. The team tracks response time, token use and cost for the endpoint.',
      card: ['gauge', 'Tracked for this endpoint', ['Speed|Response time', 'Use|Tokens', 'Spend|Cost']], use: [['signpost', 'Atlas Inference Gateway'], ['lightning', 'Atlas Context Acceleration']] },
    { img: 'supervisor', scene: 'The assistant drafts the repair. A person decides.', h: 'Act and operate',
      p: 'The assistant drafts a work order. A supervisor must authorise any live change through Atlas Governed Actions. Alerts from the application, data pipeline and model are linked to the same service.',
      card: ['user-check', 'Approval', ['Drafted by|Assistant', 'Authorised by|Supervisor', 'Result|Recorded']], use: [['shield-check', 'Atlas Governed Actions'], ['pulse', 'Atlas Assurance']] },
  ],
};

/* p.18-19 */
export const TRUST = {
  text: 'Atlas Assurance links site, network, workload, data and model signals to the service and the team that owns it. An operator can follow a user-facing issue down to the affected resource or dependency.',
  flow: ['Collect|Service signals', 'Join|Service context', 'Correlate|Health and alerts', 'Route|Service owner', 'Retain|Service history'],
  signals: [
    ['thermometer', 'Site and physical fleet', 'Track power, cooling, host events, accelerator utilisation and memory, temperatures, device health and hardware faults.'],
    ['cloud', 'Virtual cloud and storage', 'See host, VM and virtual network health alongside allocations, capacity, throughput, storage latency and protection status.'],
    ['stack', 'Workloads and schedulers', 'Use cluster and application metrics, logs and traces alongside batch and HPC queue state. Link pods, jobs and allocations to the project and the resources underneath.'],
    ['network', 'Network and accelerator fabric', 'Use flow records, network-adapter telemetry, link state and congestion signals to identify which services or jobs depend on an affected path.'],
    ['chart-line-up', 'Data and AI endpoints', 'Track data freshness, pipeline lag, index updates, model traffic and failures, first-token latency, tokens, cache hits by tier, and agent actions where instrumented.'],
  ],
  signalsNote: 'Tenants see the service and usage details they are entitled to see. Site and operations teams can view shared infrastructure within their remit. Alerts carry tenant, resource and topology context.',
  sov: 'Atlas can operate within a customer-defined site, country or institutional boundary. The deployment sets where data, the control plane, identities, keys, operational records, support access and recovery reside.',
  controls: [
    ['fingerprint', 'Identity and authority', 'Connect to enterprise identity and set roles for people and services. Profiles can require multifactor access, time-limited privilege or recorded administrative sessions.'],
    ['shield-check', 'Network and workload', 'Use tenant separation, private routes, outbound traffic controls and edge protection. Add key and secret rotation, workload checks or confidential infrastructure where appropriate.'],
    ['key', 'Data, models and tools', 'Set access, location, key custody and retention for datasets, prompts, models, tool results and derived state. Set which external models and tools a workload can reach.'],
    ['siren', 'Detection and response', 'Bring security findings and workload or network events into incident workflows. Define who investigates, contains an incident, preserves records and authorises material actions.'],
  ],
  recovery: [
    ['Production resilience', 'Use independent failure domains, replication, redundant paths and placement rules.'],
    ['Disaster recovery', 'Restore to an eligible site with the required capacity, keys, data and service configuration.'],
    ['Cyber recovery', 'Keep protected copies under separate authority and rehearse isolated restoration.'],
    ['Long-term preservation', 'Set retention, legal hold, integrity checks, key availability, retrieval and disposal.'],
  ],
  recoveryNote: 'Connected deployments can use private circuits or encrypted management links. Isolated environments can keep required control services, deployment artifacts and recovery procedures local.',
};

/* p.20-21 */
export const SERVICES = {
  text: 'Atlas can operate the services you choose, from the datacentre and cloud to applications and data. The scope identifies who monitors each service, responds to incidents, carries out changes and restores it after a failure.',
  ops: [
    ['hard-drives', 'Foundation and cloud', 'Maintain server and GPU fleets, keep host and guest software up to date, and monitor capacity, power, cooling and storage health.', ['Site operations and remote hands', 'Bare metal and accelerator fleet operations', 'Cloud substrate and virtualisation', 'Virtual machine and operating system management', 'Storage and file system management']],
    ['network', 'Network and edge', 'Operate the paths that connect users, sites and workloads, including private access and traffic protection.', ['Network, IP and path operations', 'Application delivery and content delivery networks', 'Firewall and VPN management', 'Web, API and DDoS protection']],
    ['app-window', 'Platform, application and data', 'Run the services that applications depend on. Review capacity and pipeline freshness and handle service updates, releases and rollback within scope.', ['Container and deployment platform management', 'Middleware and API platform management', 'Database and data store management', 'Data platform and pipeline operations', 'Application runtime and platform service management']],
    ['shield-check', 'Security and trust', 'Operate security controls and investigate incidents. Customers define key custody, the scope of assessments and which response decisions they retain.', ['Identity and privileged access', 'Keys, certificates and secrets', 'Endpoint and workload protection', 'Security operations centre and network detection', 'Vulnerability and posture management', 'Application security assurance', 'Data security monitoring and protection', 'Security incident response and forensics', 'Infrastructure vulnerability assessment and penetration testing']],
    ['clock-counter-clockwise', 'Backup and recovery', 'Run backups, verify restores and rehearse failover and return to normal operation. Set recovery objectives and responsibilities for each service.', ['Managed backup and restore', 'Managed disaster recovery']],
  ],
  eng: [
    ['code', 'Atlas Software Engineering', 'Build, connect or modernise applications and data products. Bring in Atlas for the full delivery or the work your team needs help with.', ['Discovery and solution architecture', 'Custom application and integration engineering', 'Migration and application modernisation', 'Data engineering and analytics delivery', 'Independent quality and performance engineering', 'Managed application and DevSecOps operations']],
    ['brain', 'Atlas AI Engineering', 'Prepare the data, choose and evaluate models, integrate them into applications and measure how they perform in use.', ['AI assessment and model evaluation', 'AI data readiness and retrieval', 'Managed AI workspaces and accelerator platforms', 'Managed model serving and MLOps', 'Custom AI applications and agents', 'Managed AI assurance and improvement']],
  ],
  engText: 'Atlas engineers design, build and support software and AI on the environment you choose. Each engagement defines what Atlas will deliver, how you will test it and who will run it after handover.',
  who: [
    ['Provision and release', 'Runs the configured workflows and records resource state.', 'Operates named services, checks fulfilment and manages handover.', 'Sets service profiles, capacity, quotas and access rules.'],
    ['Incidents and change', 'Connects alerts, tickets and changes to the affected service.', 'Triages incidents, makes planned changes and restores service within scope.', 'Authorises customer-impacting changes and makes material risk decisions.'],
    ['Security and recovery', 'Shows control status and runs the configured automation.', 'Investigates, contains, backs up and restores within its remit.', 'Sets key custody and protection rules and validates recovery.'],
    ['Data and AI in production', 'Applies access and tool rules and records usage and actions.', 'Builds or runs the agreed pipeline, application, model or agent.', 'Determines data rights, permitted models and actions, and what goes into production.'],
  ],
};

/* p.22 */
export const INTERFACES = {
  text: 'Connect Atlas to your existing infrastructure, identity, data and delivery tools. These interfaces show where each service exchanges requests, data or status with the systems it uses.',
  groups: [
    ['sliders-horizontal', 'Control and operations', ['Identity federation and role mapping', 'Catalogue and request APIs', 'Telemetry collection and export', 'Incident and ticket exchange']],
    ['cloud', 'Cloud foundation', ['Physical host lifecycle', 'Virtual infrastructure lifecycle', 'Storage data paths', 'Network and fabric control']],
    ['stack', 'Workload runtime', ['Container cluster lifecycle', 'Batch and HPC job submission', 'Accelerator allocation and scheduling', 'Artifact registry access']],
    ['app-window', 'Application services', ['Database connectivity', 'Ingress and load balancing', 'Queue and event exchange', 'Scheduled triggers']],
    ['database', 'Data Foundation', ['Source ingestion and change capture', 'Lakehouse tables and catalogue metadata', 'Dataset queries and publishing', 'Versioned training dataset delivery']],
    ['brain', 'AI and inference', ['Model endpoint invocation', 'Agent tool invocation', 'Cache locality and placement signals', 'KV state transfer to external tiers']],
  ],
  note: 'Test the connection before it carries production traffic. Record the endpoint, version, owner and authentication method. Check what happens if a call fails or is retried, what operators can see, and what still works at an isolated site.',
};

/* p.23-28 */
export const TECH = [
  ['The server, network and storage components Atlas uses to make physical capacity available. Component choices vary by service profile.', [
    'Provisioning and inventory|OpenStack, NVIDIA NICo with BlueField DPUs for host isolation, Ironic and Ironic Python Agent, NVIDIA Base Command Manager, NetBox',
    'Host access and boot|BMC, Redfish, IPMI, PXE, iPXE, BIOS, UEFI, OS images, firmware and drivers',
    'Compute placement|x86, Arm, NVIDIA and AMD GPUs, NUMA, PCIe, CXL memory expansion, GPU health, partitioning and virtualisation',
    'GPU and network I/O|NVLink, NVSwitch, SmartNIC, DPU, DPDK, eBPF, XDP, GPUDirect RDMA',
    'Fabric and congestion|Leaf-spine Ethernet, InfiniBand, RoCE, RDMA, NVIDIA UFM Enterprise, PFC, ECN, fabric discovery and telemetry',
    'Switching and routing|BGP, EVPN, OpenConfig, gNMI, SONiC, SAI, FRRouting',
    'Storage and diagnostics|Ceph, cephadm, HDD, SSD, NVMe, GPUDirect Storage, parallel files, storage pools, replication, erasure coding, smartmontools, util-linux, multipath-tools',
    'Host and guest protection|TPM, Secure Boot, Measured Boot, hardware attestation, Intel TDX, AMD SEV-SNP, Kata Containers, Trustee',
    'Datacentre operations|Rack topology, power and temperature, liquid cooling, compatibility and performance testing, capacity forecasts, maintenance and secure retirement']],
  ['Compute, private networks and storage choices for customer workloads.', [
    'On-demand capacity|Bare Metal as a Service, Virtual Machines as a Service, GPU as a Service, vGPU as a Service, dedicated hosts and clusters',
    'Placement and lifecycle|OpenStack, KVM, QEMU, Libvirt, instance profiles, CPU pinning, NUMA, hugepages, autoscaling, live migration, high availability, confidential VMs',
    'Private networks|VPCs, OVN, Open vSwitch, Geneve, VLAN, VXLAN, subnets and IP pools, floating IPs, security groups, ACLs, firewalls, NAT',
    'Network services|Load Balancer as a Service (Octavia), DNS as a Service, DHCP as a Service',
    'Site connectivity|Site-to-site and remote access VPN, private link, direct interconnect, VPC peering, transit gateway, SR-IOV, QoS, flow logs',
    'Block, file and object|Ceph RBD, CephFS, Ceph RGW (S3), NFS, SMB, SAN, NAS, IBM Storage Scale, Lustre, NVMe over Fabrics',
    'Protect and migrate|Storage tiers and retention, snapshots and clones, Backup as a Service, Disaster Recovery as a Service, cross-region replication, VM and data migration',
    'Operate and meter|Atlas custom orchestration, tenant and resource isolation, hybrid cloud, availability zones, transfer metering, Ceilometer metering, CloudKitty rating']],
  ['Managed clusters, accelerated jobs and the tools that deliver software releases.', [
    'Managed clusters|Kubernetes on bare metal, VMs and GPUs, Kubernetes Cluster API, multi-cluster management, node pools and autoscaling',
    'Container execution|containerd, CRI-O, Docker, Podman, KubeVirt',
    'Network and storage|Cilium, Calico, Multus, CSI, CoreDNS',
    'Accelerator allocation|NVIDIA GPU Operator, AMD GPU Operator, NVIDIA Network Operator, NVIDIA MIG, vGPU, passthrough, Kubernetes Dynamic Resource Allocation (DRA)',
    'Queues and scheduling|Kueue, Volcano, KAI Scheduler, managed Slurm, SlurmDBD, GRES, cgroups, gang scheduling, topology-aware scheduling, priorities, fair share, quotas and reservations',
    'Distributed execution|Apptainer, Ray, MPI, Open MPI, UCX, CUDA, ROCm, NCCL, RCCL',
    'Package and deploy|Harbor, OCI, Helm, Argo CD, Flux, Tekton, offline artifact mirrors',
    'Check release artifacts|Trivy scanning, Syft software inventory, Cosign signing and verification']],
  ['Reusable services for application teams, from sign-in and data to delivery and recovery.', [
    'Build and provision|Atlas API, SDK, CLI, OpenAPI, Terraform, OpenTofu, OpenStack VMs and persistent storage',
    'Identity and secrets|Managed IAM, OIDC, SAML, OpenBao, SPIFFE, SPIRE, Kyverno, Falco, optional OpenFGA and customer KMS or HSM',
    'Database and cache|CloudNativePG and PostgreSQL, Barman Cloud, relational and NoSQL stores, Valkey cache',
    'Events and notifications|RabbitMQ, Apache Kafka, Strimzi, ntfy, transactional email and webhooks',
    'Background jobs|Workers, Kubernetes Jobs, CronJobs, serverless functions, autoscaling',
    'Publish endpoints|Gateway API, Envoy Gateway, cert-manager, ExternalDNS, ingress, load balancing and HTTPS',
    'Monitor services|OpenTelemetry Collector, Prometheus, Grafana OSS, Jaeger, Thanos, Alertmanager, central logs and health checks',
    'Cost and recovery|OpenCost, Velero, Kopia, etcd snapshots']],
  ['Tools for turning source data into analytics and search indexes.', [
    'Source and vector connectors|MongoDB, Cassandra, MySQL and PostgreSQL through Trino, NFS, S3 reads and writes through Ceph RGW, pgvector, Milvus, Qdrant, Pinecone',
    'Ingest and prepare|Apache NiFi, Apache Kafka, Debezium and Kafka Connect, Apache Spark, Apache Airflow, Apache Tika, Presidio',
    'Lakehouse and schemas|Apache Iceberg tables, Apache Parquet files, Apache Polaris catalogue, PostgreSQL metadata, Apicurio Registry schemas',
    'Access and lineage|Apache Ranger, OPA, OpenMetadata, OpenLineage, Data Clean Room, open and restricted datasets, AI-assisted checks',
    'SQL, search and BI|Trino, OpenSearch, Apache Superset, Google Looker Studio, Power BI, Tableau, Qlik']],
  ['Tools for reproducible model releases.', [
    'Workspaces and pipelines|Kubeflow, Open Data Hub, Kubeflow Notebooks, Kubeflow Pipelines, ML Metadata',
    'Training data|NVIDIA NeMo Curator for cleaning and deduplication, NeMo Data Designer for synthetic data',
    'Reinforcement learning|NVIDIA NeMo Gym, OpenEnv, Prime Intellect Verifiers',
    'Training and rollouts|Kubeflow Trainer, PyTorch, NeMo RL, TRL, verl, Ray, KubeRay, SGLang',
    'Evaluation and registry|NeMo Evaluator, lm-eval, Kubeflow Hub, Kubeflow Model Registry, MLflow Tracking and Registry']],
  ['The serving components that put models to work.', [
    'Model access|LiteLLM Gateway, OpenAI-compatible APIs, model-specific wrappers',
    'Request routing|Gateway API Inference Extension, Envoy AI Gateway, llm-d Endpoint Picker',
    'Model execution|vLLM streaming, NVIDIA NIM, KServe, NIXL for worker-to-worker state transfer',
    'Context acceleration|GPU HBM, host DRAM, NVMe flash, Lightbits Inferra external cache, optional LMCache connector']],
  ['The deployment and agent components that put applications to work.', [
    'Deploy applications|Kubernetes with Argo CD, Helm, Kustomize and OCI artifacts. Virtual instances with cloud-init and Ansible Core.',
    'Run agent sessions|OpenClaw Enterprise for sessions and tools. NVIDIA NemoClaw and OpenShell for isolated runtimes.',
    'Handle agent actions|Atlas action broker, OPA policy, Temporal workflows, optional MCP adapter',
    'Retrieve and trace|LlamaIndex retrieval, Langfuse tracing']],
];

/* p.30 */
export const START = {
  text: 'Choose a workload with a business owner and a clear outcome. Use it to define the Atlas services you need, connect them to your environment and agree who will operate them.',
  steps: [
    ['magnifying-glass', 'Discover', 'Identify the workload, its users and owner, where it can run, what data it needs, and the budget and service objectives it must meet.'],
    ['compass-tool', 'Design', 'Choose the service profiles and integrations. Set capacity, access and isolation and agree who handles incidents and recovery.'],
    ['flask', 'Test', 'Check fulfilment, tenant separation, data lineage, usage and alert routing. Rehearse a restore and, for model serving, measure quality, response time and cost on realistic traffic.'],
    ['rocket-launch', 'Operate and expand', 'Put the workload into service, record how it performs and publish the operating procedures. Add tenants, profiles or applications as demand grows.'],
  ],
  promise: 'One operating model for the full application and AI stack',
  promiseText: 'From customer-controlled infrastructure to data, applications and model serving, Atlas gives each service a route into production and a team responsible for running it.',
};

export const LAYER_ICONS = ['hard-drives', 'cloud', 'stack', 'app-window', 'database', 'brain', 'lightning', 'robot'];
