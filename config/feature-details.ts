export interface FeatureDetailStat {
  label: string;
  value: string;
}

export interface HowItWorksStep {
  step: string;
  title: string;
  desc: string;
}

export interface FeatureCapability {
  title: string;
  desc: string;
  iconName: string;
}

export interface SecuritySpec {
  label: string;
  detail: string;
}

export interface FeatureUseCase {
  title: string;
  scenario: string;
}

export interface FeatureDetail {
  slug: string;
  title: string;
  badge: string;
  tagline: string;
  summary: string;
  iconName: string;
  dashboardUrl: string;
  stats: FeatureDetailStat[];
  howItWorks: HowItWorksStep[];
  capabilities: FeatureCapability[];
  securitySpecs: SecuritySpec[];
  useCases: FeatureUseCase[];
  prevSlug: { slug: string; title: string };
  nextSlug: { slug: string; title: string };
}

export const FEATURE_DETAILS_MAP: Record<string, FeatureDetail> = {
  'alert-control-center': {
    slug: 'alert-control-center',
    title: 'Alert Control Center',
    badge: 'CRITICAL THREAT BROADCASTING',
    tagline: 'Instant, multi-channel emergency alert dispatch to field personnel within seconds.',
    summary: 'The Alert Control Center empowers safety officers and response teams to create, target, and broadcast high-priority safety warnings across SMS, push notifications, and emails. Built for unstable connectivity, it features automated delivery retries, two-tap status confirmations, and real-time response heatmaps.',
    iconName: 'Bell',
    dashboardUrl: '/alert-control-center',
    stats: [
      { value: '< 30s', label: 'Global Delivery Latency' },
      { value: '99.9%', label: 'Multi-Channel Reach' },
      { value: '100%', label: 'Audit Trail Delivery' }
    ],
    howItWorks: [
      {
        step: '01',
        title: 'Draft & Categorize Alert',
        desc: 'Select severity level (Critical, Warning, Advisory), target geographic zones, and define response action options for field staff.'
      },
      {
        step: '02',
        title: 'Multi-Channel Dispatch',
        desc: 'Alerts are dispatched across SMS, push notifications, and encrypted channels simultaneously with automatic offline caching.'
      },
      {
        step: '03',
        title: 'Live Polling & Read Receipt Tracking',
        desc: 'Monitor incoming safety confirmations on an interactive dashboard dashboard map as staff respond with single-tap check-ins.'
      }
    ],
    capabilities: [
      {
        title: 'Targeted Geo-Fenced Broadcasting',
        desc: 'Dispatch alerts exclusively to personnel currently located inside or heading toward high-risk coordinates.',
        iconName: 'MapPin'
      },
      {
        title: 'Two-Tap Safety Polling',
        desc: 'Field workers receive interactive prompts asking "Are you safe?" with instant status updates sent back to command center.',
        iconName: 'ShieldCheck'
      },
      {
        title: 'Multi-Channel Fallback',
        desc: 'If push notifications fail due to data outage, alerts automatically fallback to SMS and satellite text messaging.',
        iconName: 'Radio'
      },
      {
        title: 'Automated Escalation Triggers',
        desc: 'Unacknowledged critical alerts automatically elevate to mission leaders after pre-set timeout thresholds.',
        iconName: 'AlertTriangle'
      }
    ],
    securitySpecs: [
      { label: 'Encryption', detail: '256-bit AES end-to-end payload encryption' },
      { label: 'Latency', detail: 'Under 30 seconds globally via cloud failover nodes' },
      { label: 'Compliance', detail: 'ISO 27001 & UN Humanitarian Data Protection standard' },
      { label: 'Storage', detail: 'Encrypted immutable append-only event log' }
    ],
    useCases: [
      {
        title: 'Sudden Security Escalation',
        scenario: 'Rapidly warn humanitarian field teams of nearby civil unrest and instruct them to shelter in place or evacuate.'
      },
      {
        title: 'Severe Weather Warning',
        scenario: 'Notify logistics convoys of flash floods or landslides blocking planned transit corridors.'
      }
    ],
    prevSlug: { slug: 'compliance-audit', title: 'Compliance & Audit' },
    nextSlug: { slug: 'safe-route-planner', title: 'Safe Route Planner' }
  },

  'safe-route-planner': {
    slug: 'safe-route-planner',
    title: 'Safe Route Planner',
    badge: 'AI ROUTE OPTIMIZATION',
    tagline: 'Design risk-assessed transit corridors with live hazard feeds and localized safety advisories.',
    summary: 'Safe Route Planner combines historical incident data, active threat feeds, and road condition reports to calculate the safest travel paths for mission convoys and staff. Drivers get turn-by-turn guidance enriched with safety check-in waypoints.',
    iconName: 'Route',
    dashboardUrl: '/safe-route',
    stats: [
      { value: '45%', label: 'Risk Incident Reduction' },
      { value: 'Live', label: 'OSRM Route Optimization' },
      { value: '24/7', label: 'Hazard Zone Monitoring' }
    ],
    howItWorks: [
      {
        step: '01',
        title: 'Select Origin & Destination',
        desc: 'Input start and destination points alongside vehicle type, payload sensitivity, and scheduled transit window.'
      },
      {
        step: '02',
        title: 'Risk Overlay Assessment',
        desc: 'Mseso algorithms analyze active hazard zones, curfew windows, and historical incident clusters along potential routes.'
      },
      {
        step: '03',
        title: 'Approve & Dispatch Navigation',
        desc: 'Safety coordinators review safe routes, set mandatory check-in waypoints, and push digital turn-by-turn routes to driver apps.'
      }
    ],
    capabilities: [
      {
        title: 'Dynamic Hazard Avoidance',
        desc: 'Automatically recalculate routes when new security incidents or road blockages are reported along the active path.',
        iconName: 'Zap'
      },
      {
        title: 'Safety Checkpoint Waypoints',
        desc: 'Embed mandatory check-in points where drivers report status before proceeding into higher-risk sectors.',
        iconName: 'CheckCircle'
      },
      {
        title: 'Offline Map Caching',
        desc: 'Full offline navigation support allows field crews to maintain turn-by-turn guidance without cellular connectivity.',
        iconName: 'Download'
      },
      {
        title: 'Convoy Speed & Deviation Alerts',
        desc: 'Receive immediate alerts if a vehicle strays off the approved route corridor or stops unexpectedly.',
        iconName: 'Navigation'
      }
    ],
    securitySpecs: [
      { label: 'Routing Engine', detail: 'High-performance Open Source Routing Machine (OSRM)' },
      { label: 'Map Layers', detail: 'OpenStreetMap vector tiles with custom safety overlays' },
      { label: 'Cache Policy', detail: 'Local vector tile storage for offline operation' },
      { label: 'Privacy', detail: 'Anonymized route traces stripped of operational PII' }
    ],
    useCases: [
      {
        title: 'Humanitarian Aid Delivery',
        scenario: 'Ensure medical supply trucks avoid active conflict zones and unpaved roads during heavy rains.'
      },
      {
        title: 'VIP & Executive Transport',
        scenario: 'Plan primary and secondary escape corridors for diplomatic missions visiting remote field offices.'
      }
    ],
    prevSlug: { slug: 'alert-control-center', title: 'Alert Control Center' },
    nextSlug: { slug: 'live-staff-tracking', title: 'Live Staff Tracking' }
  },

  'live-staff-tracking': {
    slug: 'live-staff-tracking',
    title: 'Live Staff Tracking',
    badge: 'REAL-TIME OPERATIONAL PICTURE',
    tagline: 'Complete visibility over field staff positions, active trips, and panic signals on one unified map.',
    summary: 'Live Staff Tracking gives operations managers a real-time tactical map showing every team member, active mission convoy, and self-reported distress signal. Integrated geo-fencing instantly triggers alerts when personnel enter or leave defined safety perimeters.',
    iconName: 'MapPin',
    dashboardUrl: '/staff-tracking',
    stats: [
      { value: '10s', label: 'Telemetry Ping Refresh' },
      { value: '100%', label: 'Geo-Fence Coverage' },
      { value: '1-Tap', label: 'Instant SOS Response' }
    ],
    howItWorks: [
      {
        step: '01',
        title: 'Automated Telemetry Stream',
        desc: 'Field worker mobile apps sync location coordinates using battery-optimized GPS ping intervals.'
      },
      {
        step: '02',
        title: 'Geo-Fence Boundary Monitoring',
        desc: 'System continuously checks coordinates against active security boundaries, curfew zones, and restricted areas.'
      },
      {
        step: '03',
        title: 'Instant Command Center Visibility',
        desc: 'Dispatchers see live status pills, vehicle speeds, active trips, and immediate distress notifications.'
      }
    ],
    capabilities: [
      {
        title: 'Live Interactive Command Map',
        desc: 'Cluster markers by team, view detailed worker telemetry cards, and inspect trip paths in real time.',
        iconName: 'Compass'
      },
      {
        title: 'Custom Dynamic Geo-Fences',
        desc: 'Draw custom polygons or circular buffer zones with automated entry/exit notification rules.',
        iconName: 'Maximize'
      },
      {
        title: 'Distress Beacon Integration',
        desc: 'Receive high-priority SOS emergency signals with exact GPS coordinates and battery level data.',
        iconName: 'Bell'
      },
      {
        title: 'Battery-Optimized Tracking',
        desc: 'Adaptive GPS sampling preserves device battery life during multi-day field deployments.',
        iconName: 'Battery'
      }
    ],
    securitySpecs: [
      { label: 'Coordinate Accuracy', detail: 'High-precision GPS with GLONASS & Mobile Triangulation' },
      { label: 'Update Interval', detail: 'Configurable from 5s active to 60s background pings' },
      { label: 'Access Control', detail: 'Role-based spatial access control (RBAC)' },
      { label: 'Data Retention', detail: 'Configurable automated purging after 90 days' }
    ],
    useCases: [
      {
        title: 'Remote Assessment Operations',
        scenario: 'Track survey teams working in isolated rural areas with limited network infrastructure.'
      },
      {
        title: 'Curfew Compliance Monitoring',
        scenario: 'Automatically verify that all international staff are inside safe compounds before night curfews.'
      }
    ],
    prevSlug: { slug: 'safe-route-planner', title: 'Safe Route Planner' },
    nextSlug: { slug: 'trip-management', title: 'Trip Management' }
  },

  'trip-management': {
    slug: 'trip-management',
    title: 'Trip Management',
    badge: 'MISSION PLANNING & APPROVALS',
    tagline: 'End-to-end trip authorization, team assignment, vehicle management, and risk clearance.',
    summary: 'Trip Management streamlines mission authorization workflows for organizations operating in complex environments. Standardize risk assessment submissions, assign field teams and vehicles, maintain document registries, and verify safety clearances before deployment.',
    iconName: 'Users',
    dashboardUrl: '/trip-management',
    stats: [
      { value: '100%', label: 'Compliance Tracking' },
      { value: '4-Step', label: 'Approval Workflow' },
      { value: 'Zero', label: 'Paperless Registries' }
    ],
    howItWorks: [
      {
        step: '01',
        title: 'Submit Trip Request',
        desc: 'Field leaders enter trip purpose, travel dates, passenger rosters, vehicle assignments, and proposed route.'
      },
      {
        step: '02',
        title: 'Safety Officer Assessment',
        desc: 'Designated safety officers review mission threat scores, verify security clearances, and attach emergency protocols.'
      },
      {
        step: '03',
        title: 'Approval & Active Monitoring',
        desc: 'Once approved, the trip transitions to Active state with live tracking and scheduled check-in reminders.'
      }
    ],
    capabilities: [
      {
        title: 'Multi-Level Risk Approvals',
        desc: 'Configurable approval hierarchies requiring higher authority sign-offs for High and Extreme risk trips.',
        iconName: 'CheckSquare'
      },
      {
        title: 'Passenger Manifest & Vehicle Registry',
        desc: 'Link staff profiles, medical info, emergency contacts, driver licenses, and vehicle maintenance records.',
        iconName: 'UserCheck'
      },
      {
        title: 'Automated Status State Engine',
        desc: 'Seamlessly track trips from Draft -> Submitted -> Approved -> In-Progress -> Completed.',
        iconName: 'Sliders'
      },
      {
        title: 'Document & Permit Vault',
        desc: 'Attach travel permits, security clearances, and passport scans directly to the mission record.',
        iconName: 'FileText'
      }
    ],
    securitySpecs: [
      { label: 'Workflow Engine', detail: 'State-machine enforcement preventing unauthorized deployment' },
      { label: 'Audit Log', detail: 'Immutable record of authorizer timestamps & approvals' },
      { label: 'Document Storage', detail: 'Encrypted document vault with expirable access links' },
      { label: 'Notifications', detail: 'Automated email and app notifications to duty officers' }
    ],
    useCases: [
      {
        title: 'Cross-Border Relief Missions',
        scenario: 'Manage documentation and security sign-offs for multi-vehicle international relief convoys.'
      },
      {
        title: 'Field Audit Inspections',
        scenario: 'Authorize short-duration field visits for evaluation teams while maintaining full oversight.'
      }
    ],
    prevSlug: { slug: 'live-staff-tracking', title: 'Live Staff Tracking' },
    nextSlug: { slug: 'two-way-comms', title: 'Two-Way Comms' }
  },

  'two-way-comms': {
    slug: 'two-way-comms',
    title: 'Two-Way Comms',
    badge: 'REAL-TIME FIELD COMMUNICATIONS',
    tagline: 'Reliable group chats, structured broadcast responses, and instant channel dispatch.',
    summary: 'Two-Way Comms connects field staff with central operations via resilient messaging channels. Send structured forms, broadcast channel announcements, and engage in real-time group chats designed to work reliably across low-bandwidth cellular and satellite links.',
    iconName: 'MessageSquare',
    dashboardUrl: '/communication-center',
    stats: [
      { value: 'Low-BW', label: 'Bandwidth Optimized' },
      { value: '100%', label: 'Structured Responses' },
      { value: 'Offline', label: 'Queue & Auto-Sync' }
    ],
    howItWorks: [
      {
        step: '01',
        title: 'Select Broadcast Channel',
        desc: 'Choose target group channel, team roster, or emergency response channel for immediate communication.'
      },
      {
        step: '02',
        title: 'Send Message or Form',
        desc: 'Send quick text messages, structured quick-select options, or mandatory response queries.'
      },
      {
        step: '03',
        title: 'Aggregated Command View',
        desc: 'Track delivery statuses, read counts, and response summaries on an interactive dashboard panel.'
      }
    ],
    capabilities: [
      {
        title: 'Structured Field Forms',
        desc: 'Dispatch simple multi-choice questions ("Road Status: Clear / Blocked / Unsafe") to aggregate field intelligence.',
        iconName: 'ListChecks'
      },
      {
        title: 'Low-Bandwidth Compression',
        desc: 'Protobuf payload compression ensures messages transmit even on 2G edge cellular networks.',
        iconName: 'Wifi'
      },
      {
        title: 'Channel Role Management',
        desc: 'Restrict broadcast channels to authorized duty officers while keeping discussion channels open for staff.',
        iconName: 'Lock'
      },
      {
        title: 'Offline Outbox Sync',
        desc: 'Messages composed out of cellular range automatically queue and send as soon as signal is restored.',
        iconName: 'RefreshCw'
      }
    ],
    securitySpecs: [
      { label: 'Transport', detail: 'TLS 1.3 encrypted websockets with automatic fallback to HTTPS polling' },
      { label: 'Compression', detail: 'Gzip & binary serialization for minimal data usage' },
      { label: 'Persistence', detail: 'Encrypted local SQLite/IndexedDB outbox cache' },
      { label: 'Access Level', detail: 'Granular channel-level read/write permissions' }
    ],
    useCases: [
      {
        title: 'Daily Safety Stand-Up',
        scenario: 'Collect morning safety check-in status from 50+ field workers across multiple regions.'
      },
      {
        title: 'Incident Intelligence Gathering',
        scenario: 'Poll field teams regarding local road blockages or weather conditions to update safe routes.'
      }
    ],
    prevSlug: { slug: 'trip-management', title: 'Trip Management' },
    nextSlug: { slug: 'compliance-audit', title: 'Compliance & Audit' }
  },

  'compliance-audit': {
    slug: 'compliance-audit',
    title: 'Compliance & Audit',
    badge: 'GOVERNANCE & POST-INCIDENT REVIEW',
    tagline: 'Immutable event logging, RBAC governance, and donor-ready safety reporting.',
    summary: 'Compliance & Audit provides complete operational transparency by recording every system event, alert broadcast, user response, and trip approval in an immutable audit trail. Generate detailed compliance reports for donors, insurance reviews, and post-incident debriefs.',
    iconName: 'ShieldCheck',
    dashboardUrl: '/user-role-management',
    stats: [
      { value: '100%', label: 'Immutable Audit Trail' },
      { value: 'RBAC', label: 'Role-Based Access' },
      { value: 'Export', label: 'PDF & CSV Reports' }
    ],
    howItWorks: [
      {
        step: '01',
        title: 'Automated Event Logging',
        desc: 'Every alert creation, approval action, coordinate update, and system setting change is timestamped and signed.'
      },
      {
        step: '02',
        title: 'Role-Based Access Control (RBAC)',
        desc: 'Define fine-grained roles (Safety Officer, Driver, Admin, Auditor) enforcing strict principle of least privilege.'
      },
      {
        step: '03',
        title: 'Generate Post-Incident Reports',
        desc: 'Export comprehensive timeline reports detailing exact event chronologies for institutional audits.'
      }
    ],
    capabilities: [
      {
        title: 'Immutable System Audit Log',
        desc: 'Track who authorized trips, sent alerts, modified permissions, or accessed sensitive worker data.',
        iconName: 'Shield'
      },
      {
        title: 'Custom RBAC Matrix',
        desc: 'Configure custom role permission matrices specifying exact view, edit, approve, and export rights.',
        iconName: 'Key'
      },
      {
        title: 'Post-Incident Timeline Reconstruction',
        desc: 'Replay emergency incidents second-by-second showing alert delivery times and response actions.',
        iconName: 'Clock'
      },
      {
        title: 'Donor & Insurance Compliance Exports',
        desc: 'Generate branded PDF summary reports demonstrating duty-of-care compliance to institutional donors.',
        iconName: 'FileCheck'
      }
    ],
    securitySpecs: [
      { label: 'Log Integrity', detail: 'Cryptographically hashed event ledger preventing retro-active tampering' },
      { label: 'RBAC Model', detail: 'Hierarchical role-based authorization with attribute checks' },
      { label: 'Export Formats', detail: 'Digitally signed PDF, CSV, and JSON data bundles' },
      { label: 'Retention', detail: 'Configurable 1 to 7 year compliance data retention' }
    ],
    useCases: [
      {
        title: 'Post-Incident Debriefing',
        scenario: 'Analyze exact response times and communication logs following a high-risk security evacuation.'
      },
      {
        title: 'Annual Duty-of-Care Audit',
        scenario: 'Provide institutional donors with verified proof of safety protocols and tracking oversight.'
      }
    ],
    prevSlug: { slug: 'two-way-comms', title: 'Two-Way Comms' },
    nextSlug: { slug: 'alert-control-center', title: 'Alert Control Center' }
  }
};
