// NexusCure Enterprise Static Data & Types

export interface BentoItem {
  id: string;
  title: string;
  description: string;
  category: "hms" | "abdm" | "ai" | "portal";
  iconName: string;
  gradient: string;
}

export interface WorkflowStep {
  title: string;
  desc: string;
  iconName: string;
}

export interface ABDMNode {
  id: string;
  label: string;
  fullTitle: string;
  desc: string;
  x: number;
  y: number;
}

export interface PlanItem {
  name: string;
  price: string;
  period: string;
  desc: string;
  features: string[];
  gradient: string;
  isPopular?: boolean;
}

export interface TestimonialItem {
  quote: string;
  author: string;
  role: string;
  organization: string;
  image: string;
}

export interface FAQItem {
  question: string;
  answer: string;
}

// -------------------------------------------------------------
// SECTIONS DATA
// -------------------------------------------------------------

export const BENTO_SUITE: BentoItem[] = [
  {
    id: "hms-core",
    title: "Hospital Management System",
    description: "Full-scale modular ERP digitizing clinical and administrative routines.",
    category: "hms",
    iconName: "Building2",
    gradient: "from-blue-600/20 to-cyan-500/20"
  },
  {
    id: "doctor-portal",
    title: "Doctor Portal",
    description: "Intuitive clinical desks featuring e-prescriptions and dynamic ICD-11 coding.",
    category: "hms",
    iconName: "Stethoscope",
    gradient: "from-cyan-600/20 to-teal-500/20"
  },
  {
    id: "nurse-station",
    title: "Nursing Station",
    description: "Real-time vitals logging, ward allocation, and physician order execution lists.",
    category: "hms",
    iconName: "HeartPulse",
    gradient: "from-teal-600/20 to-emerald-500/20"
  },
  {
    id: "reception-desk",
    title: "Reception & OPD Desk",
    description: "Token generation, appointment queuing, and rapid patient registration desks.",
    category: "hms",
    iconName: "Users",
    gradient: "from-indigo-600/20 to-purple-500/20"
  },
  {
    id: "laboratory-er",
    title: "Lab Information (LIS)",
    description: "Fully automated machine interfacing, barcode printing, and electronic reporting.",
    category: "hms",
    iconName: "Beaker",
    gradient: "from-purple-600/20 to-pink-500/20"
  },
  {
    id: "radiology-pacs",
    title: "Radiology & PACS",
    description: "DICOM integration, high-resolution scans archive, and diagnostic templates.",
    category: "hms",
    iconName: "ScanFace",
    gradient: "from-pink-600/20 to-rose-500/20"
  },
  {
    id: "pharmacy-inv",
    title: "Pharmacy & Inventory",
    description: "Real-time batch-level stock alerts, purchase flows, and computerized dispensing.",
    category: "hms",
    iconName: "Pills",
    gradient: "from-rose-600/20 to-orange-500/20"
  },
  {
    id: "billing-desk",
    title: "Automated Billing",
    description: "Consolidated ledger invoicing with real-time tariff configs and corporate discounts.",
    category: "hms",
    iconName: "Receipt",
    gradient: "from-orange-600/20 to-amber-500/20"
  },
  {
    id: "patient-app",
    title: "Patient Digital Locker & App",
    description: "Personal health records, teleconsultation, and real-time medical appointment bookings.",
    category: "portal",
    iconName: "Smartphone",
    gradient: "from-blue-600/20 to-indigo-500/20"
  },
  {
    id: "insurance-portal",
    title: "Insurance TPA Portal",
    description: "Secure terminal for instant pre-auth requests and cashless discharge reviews.",
    category: "portal",
    iconName: "ShieldAlert",
    gradient: "from-emerald-600/20 to-teal-500/20"
  },
  {
    id: "super-admin",
    title: "Super Admin Control",
    description: "SaaS console managing multi-tenant hospital configurations and modules.",
    category: "portal",
    iconName: "ShieldCheck",
    gradient: "from-slate-600/20 to-slate-500/20"
  },
  {
    id: "abdm-platform",
    title: "ABDM / ABHA Platform",
    description: "Certified gateway connecting health lockers and registries dynamically.",
    category: "abdm",
    iconName: "Cpu",
    gradient: "from-blue-600/20 to-cyan-500/20"
  },
  {
    id: "ai-verification",
    title: "AI Claims Automation",
    description: "Machine-learning fraud analytics, OCR invoice matches, and audit verification.",
    category: "ai",
    iconName: "Sparkles",
    gradient: "from-violet-600/20 to-purple-500/20"
  },
  {
    id: "crm-desk",
    title: "Patient CRM Engine",
    description: "Automated WhatsApp alerts, post-discharge followups, and camp campaigns.",
    category: "portal",
    iconName: "MessageSquare",
    gradient: "from-cyan-600/20 to-blue-500/20"
  },
  {
    id: "subscription-platform",
    title: "Multi-Hospital SaaS SaaS",
    description: "Flexible per-bed plans and dynamic license keys for large hospital chains.",
    category: "portal",
    iconName: "Layers",
    gradient: "from-indigo-600/20 to-violet-500/20"
  },
  {
    id: "notifications-hub",
    title: "Instant Notification Hub",
    description: "Low-latency SMS, Webhook events, and email cascades keeping nodes in sync.",
    category: "portal",
    iconName: "BellRing",
    gradient: "from-pink-600/20 to-rose-500/20"
  }
];

export const WORKFLOW_TIMELINE: WorkflowStep[] = [
  {
    title: "Patient Registration",
    desc: "ABHA onboarding & rapid KYC generation at digital reception desks.",
    iconName: "UserPlus"
  },
  {
    title: "Consultation",
    desc: "Doctor performs clinical diagnosis with intelligent e-prescriptions.",
    iconName: "FileSpreadsheet"
  },
  {
    title: "Diagnosis",
    desc: "EHR templates guide vitals analysis and physical evaluation notes.",
    iconName: "Activity"
  },
  {
    title: "Lab Testing",
    desc: "Seamless LIS barcode dispatch and fully integrated sample tracking.",
    iconName: "Dna"
  },
  {
    title: "Radiology Scan",
    desc: "PACS system records DICOM images and generates direct report links.",
    iconName: "HeartPulse"
  },
  {
    title: "Treatment Delivery",
    desc: "Nurses log real-time medication schedules on secure bedside tablets.",
    iconName: "ShieldAlert"
  },
  {
    title: "Smart Billing",
    desc: "Automated calculation of bed tarrifs, pharmacy, and diagnostic ledger items.",
    iconName: "Calculator"
  },
  {
    title: "Insurance Check",
    desc: "AI Claim verification engine analyses documentation for pre-auth compliance.",
    iconName: "Sparkles"
  },
  {
    title: "Discharge Process",
    desc: "Instant automated digital settlement on the unified ABDM network.",
    iconName: "FileCheck"
  },
  {
    title: "Digital Records",
    desc: "Medical summary pushed to patient's ABHA health locker securely.",
    iconName: "FolderHeart"
  }
];

export const INSURANCE_STEPS: WorkflowStep[] = [
  {
    title: "Admission Logs",
    desc: "Hospital posts patient admission records securely on the TPA portal.",
    iconName: "LogIn"
  },
  {
    title: "Document Upload",
    desc: "Discharge summaries, bills, and diagnostics are indexed automatically.",
    iconName: "UploadCloud"
  },
  {
    title: "AI Verification",
    desc: "Neural OCR extracts and reviews diagnostic billing matching tariff rates.",
    iconName: "Brain"
  },
  {
    title: "Insurance Review",
    desc: "Automated fraud scoring flags compliance anomalies for TPAs instantly.",
    iconName: "Glasses"
  },
  {
    title: "Direct Approval",
    desc: "Secure approval notifications routed back to the hospital dashboard.",
    iconName: "CheckCircle"
  },
  {
    title: "Instant Settlement",
    desc: "Direct bank transfer triggers and hospital ledger auto-reconciles.",
    iconName: "DollarSign"
  }
];

export const ABDM_NODES: ABDMNode[] = [
  { id: "abha", label: "ABHA Card", fullTitle: "Ayushman Bharat Health Account", desc: "Unique health ID generating a unified patient identifier.", x: 200, y: 150 },
  { id: "hpr", label: "HPR Registry", fullTitle: "Healthcare Professionals Registry", desc: "Verified registry of all licensed doctors and nurses in India.", x: 600, y: 150 },
  { id: "hfr", label: "HFR Registry", fullTitle: "Health Facility Registry", desc: "Official index of authorized clinics, hospitals, and labs.", x: 400, y: 220 },
  { id: "hip", label: "HIP Node", fullTitle: "Health Information Provider", desc: "System pushing encrypted health records to the network.", x: 250, y: 350 },
  { id: "hiu", label: "HIU Node", fullTitle: "Health Information User", desc: "Authorized hospital reading medical files with consent.", x: 550, y: 350 },
  { id: "consent", label: "Consent Manager", fullTitle: "Unified Consent Engine", desc: "Patient approves or denies access requests from mobile.", x: 400, y: 480 }
];

export const PRICING_PLANS: PlanItem[] = [
  {
    name: "Starter",
    price: "₹9,999",
    period: "month",
    desc: "Ideal for small clinics and single doctors modernizing health infrastructure.",
    features: [
      "Up to 20 beds configuration",
      "OPD Reception Desk module",
      "Doctor Desk & e-Prescriptions",
      "ABHA Card generation module",
      "Basic local data backup",
      "Standard email/chat support"
    ],
    gradient: "from-blue-600/10 via-cyan-500/5 to-transparent"
  },
  {
    name: "Professional",
    price: "₹24,999",
    period: "month",
    desc: "Best for growing nursing homes, multi-department clinics, and diagnostic labs.",
    features: [
      "Up to 100 beds configuration",
      "Complete modular LIS & PACS",
      "Ward Bed Management Desk",
      "Full ABDM integration (ABHA, HPR, HFR)",
      "Basic AI pre-auth checklist",
      "HIP/HIU consent gateway",
      "24/7 dedicated call support"
    ],
    gradient: "from-violet-600/10 via-purple-500/5 to-transparent",
    isPopular: true
  },
  {
    name: "Enterprise",
    price: "₹89,999",
    period: "month",
    desc: "Premium system designed for large medical colleges and multi-specialty chains.",
    features: [
      "Unlimited beds configuration",
      "Multi-tenant SaaS dashboard",
      "Advanced AI Claims Verification",
      "Real-time OCR bill scanner",
      "Comprehensive ABDM Sandbox compliance",
      "Biometric biometric device integration",
      "Dedicated Technical Account Manager",
      "Custom SLA & High Availability cluster"
    ],
    gradient: "from-emerald-600/10 via-teal-500/5 to-transparent"
  },
  {
    name: "Custom (SaaS)",
    price: "Custom",
    period: "year",
    desc: "On-premise hybrid cloud tailored to State health departments and insurance TPAs.",
    features: [
      "State-wide deployment support",
      "Custom ABDM compliance audits",
      "Full source code licensing available",
      "Offline-first hospital syncing nodes",
      "Deep customized ERP custom fields",
      "Custom security RBAC structures",
      "On-site deployment engineers"
    ],
    gradient: "from-rose-600/10 via-pink-500/5 to-transparent"
  }
];

export const TESTIMONIALS: TestimonialItem[] = [
  {
    quote: "NexusCure transformed our 250-bed operations in less than 3 weeks. ABDM compliance is now completely hands-off.",
    author: "Dr. Alok Sen",
    role: "Medical Director",
    organization: "Trishika Medicity, Bangalore",
    image: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=150&q=80"
  },
  {
    quote: "Our pre-authorization cycle dropped from 6 hours to 4 minutes using NexusCure's AI Claims engine. Patient satisfaction skyrocketed.",
    author: "Meenakshi Iyer",
    role: "Head of Operations",
    organization: "StarCare Group of Hospitals",
    image: "https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&w=150&q=80"
  },
  {
    quote: "India's ABDM infrastructure requires secure, high-availability nodes. Trishika Technologies has delivered exactly that.",
    author: "Shri V. K. Sharma",
    role: "Former Digital Health Advisor",
    organization: "National Health Systems, India",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80"
  }
];

export const FAQ_LIST: FAQItem[] = [
  {
    question: "What is ABDM and how does NexusCure support it?",
    answer: "Ayushman Bharat Digital Mission (ABDM) is India's national health data pipeline. NexusCure is fully sandbox-tested and certified by the National Health Authority (NHA) to generate ABHA cards, verified Doctor indices (HPR), hospital entries (HFR), and support secure consent-based health data transfers (HIP/HIU)."
  },
  {
    question: "Is the claim settlement process fully automated?",
    answer: "Yes, for pre-authorization requests that meet local TPA guidelines. Our AI Claim Engine performs real-time OCR extraction, itemized medical billing validity, fraud score check, and triggers an approval recommendation within seconds."
  },
  {
    question: "Can we migrate our existing patient legacy records?",
    answer: "Absolutely. NexusCure provides secure, compliant migration adapters that ingest SQL, HL7, and legacy CSV data. Our expert engineers supervise the entire migration process with zero hospital downtime."
  },
  {
    question: "Does NexusCure require physical server installations?",
    answer: "NexusCure is built as a cloud-native SaaS model offering instant onboarding with zero physical servers required. For defense or private networks, we do offer certified local hybrid on-premise deployments."
  },
  {
    question: "How is patient health data secured under compliance?",
    answer: "We utilize end-to-end AES-256 encryption for files at rest and TLS 1.3 for in-transit communication. We strictly follow ABDM consent guidelines where no hospital can read files without active, patient-approved time-bound consents."
  }
];
