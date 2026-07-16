import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import * as Lucide from "lucide-react";
import GoogleTvCard from "./GoogleTvCard";

interface EndpointState {
  id: string;
  name: string;
  description: string;
  path: string;
  status: "operational" | "degraded" | "maintenance" | "testing";
  latency: number;
  uptime: number;
  successRate: number;
  totalPings: number;
  category: "ABHA" | "HPR" | "HFR" | "HIP" | "HIU";
}

interface PartnerState {
  id: string;
  name: string;
  type: "Hospital" | "Insurance";
  logo: string;
  status: "connected" | "syncing" | "error";
  lastSync: string;
  recordsSynced: number;
  consentUptime: number;
  activeGateway: string;
}

interface LogEntry {
  id: string;
  timestamp: string;
  endpoint: string;
  path: string;
  method: string;
  status: number;
  statusText: string;
  latency: number;
  type: "success" | "warning" | "error" | "info";
  payload: string;
}

export default function AbdmComplianceTracker() {
  // Configs
  const [sandboxEnv, setSandboxEnv] = useState<"prod-sandbox" | "beta-sandbox" | "dev-sandbox">("prod-sandbox");
  const [latencySpike, setLatencySpike] = useState<boolean>(false);
  const [gatewayOutage, setGatewayOutage] = useState<boolean>(false);
  
  // Interactive testing
  const [isPingingAll, setIsPingingAll] = useState<boolean>(false);
  const [autoPingEnabled, setAutoPingEnabled] = useState<boolean>(true);
  
  // QR Scan and interactive generation state
  const [scanStep, setScanStep] = useState<"idle" | "scanning" | "success">("idle");
  const [qrPatientName, setQrPatientName] = useState<string>("Aditya Sharma");
  const [qrAbhaId, setQrAbhaId] = useState<string>("adityasharma@abdm");
  const [qrDob, setQrDob] = useState<string>("1994-11-20");
  const [qrGender, setQrGender] = useState<string>("Male");
  
  const [scannedPatient, setScannedPatient] = useState<{
    name: string;
    abhaId: string;
    gender: string;
    dob: string;
    address: string;
    records: string[];
  } | null>(null);

  // Filter for partner integrations
  const [partnerFilter, setPartnerFilter] = useState<"all" | "hospitals" | "insurance">("all");

  // Core ABDM Endpoints data
  const [endpoints, setEndpoints] = useState<EndpointState[]>([
    {
      id: "abha-auth",
      name: "ABHA Address Resolution API",
      description: "Resolves, validates, and authenticates national patient ABHA health identifiers via Aadhaar OTP",
      path: "/api/v1/registration/abha/auth-init",
      status: "operational",
      latency: 42,
      uptime: 99.98,
      successRate: 100.0,
      totalPings: 4328,
      category: "ABHA",
    },
    {
      id: "abha-register",
      name: "ABHA Card Creation Gateway",
      description: "Allocates persistent national health addresses and spawns digital patient credentials",
      path: "/api/v1/registration/abha/create",
      status: "operational",
      latency: 84,
      uptime: 99.94,
      successRate: 99.8,
      totalPings: 3242,
      category: "ABHA",
    },
    {
      id: "hpr-search",
      name: "HPR Practitioner Search",
      description: "Validates credentials and active registrations of licensed doctors against the government's master database",
      path: "/api/v1/practitioners/hpr/search",
      status: "operational",
      latency: 68,
      uptime: 99.99,
      successRate: 100.0,
      totalPings: 1845,
      category: "HPR",
    },
    {
      id: "hfr-verify",
      name: "HFR Health Facility Registry",
      description: "Verifies state licenses, geo-coordinates, and functional departments of partner clinics",
      path: "/api/v1/facilities/hfr/lookup",
      status: "operational",
      latency: 55,
      uptime: 99.97,
      successRate: 99.9,
      totalPings: 2124,
      category: "HFR",
    },
    {
      id: "hip-consent",
      name: "HIP Consent Pipeline",
      description: "Directs secure transfers of fully encrypted client medical history files over TLS 1.3",
      path: "/api/v1/consents/hip/transfers",
      status: "operational",
      latency: 95,
      uptime: 99.91,
      successRate: 99.7,
      totalPings: 5621,
      category: "HIP",
    },
    {
      id: "hiu-fetch",
      name: "HIU Client Data Gateway",
      description: "Extracts and decrypts atomic care summaries following authenticated patient consent grants",
      path: "/api/v1/data/hiu/fetch-records",
      status: "operational",
      latency: 110,
      uptime: 99.88,
      successRate: 99.6,
      totalPings: 4895,
      category: "HIU",
    }
  ]);

  // Comprehensive Partner list (Hospitals + Insurance)
  const [partners, setPartners] = useState<PartnerState[]>([
    {
      id: "partner-apollo",
      name: "Apollo Hospitals",
      type: "Hospital",
      logo: "🏥",
      status: "connected",
      lastSync: "Just now",
      recordsSynced: 42109,
      consentUptime: 99.92,
      activeGateway: "NHA-HIP-APOLLO-01"
    },
    {
      id: "partner-max",
      name: "Max Healthcare",
      type: "Hospital",
      logo: "🏨",
      status: "connected",
      lastSync: "3 mins ago",
      recordsSynced: 31845,
      consentUptime: 99.85,
      activeGateway: "NHA-HIP-MAX-09"
    },
    {
      id: "partner-fortis",
      name: "Fortis Healthcare",
      type: "Hospital",
      logo: "⚕️",
      status: "connected",
      lastSync: "12 mins ago",
      recordsSynced: 24512,
      consentUptime: 99.79,
      activeGateway: "NHA-HIP-FORTIS-05"
    },
    {
      id: "partner-manipal",
      name: "Manipal Hospitals",
      type: "Hospital",
      logo: "🏢",
      status: "connected",
      lastSync: "15 mins ago",
      recordsSynced: 29402,
      consentUptime: 99.94,
      activeGateway: "NHA-HIP-MANIPAL-11"
    },
    {
      id: "partner-medanta",
      name: "Medanta The Medicity",
      type: "Hospital",
      logo: "🩺",
      status: "connected",
      lastSync: "25 mins ago",
      recordsSynced: 18320,
      consentUptime: 99.88,
      activeGateway: "NHA-HIP-MEDANTA-02"
    },
    {
      id: "partner-hdfcergo",
      name: "HDFC ERGO General Insurance",
      type: "Insurance",
      logo: "🛡️",
      status: "connected",
      lastSync: "1 min ago",
      recordsSynced: 18956,
      consentUptime: 100.0,
      activeGateway: "NHA-HIU-HDFCERGO-3"
    },
    {
      id: "partner-starhealth",
      name: "Star Health & Allied Insurance",
      type: "Insurance",
      logo: "💎",
      status: "connected",
      lastSync: "8 mins ago",
      recordsSynced: 15430,
      consentUptime: 99.94,
      activeGateway: "NHA-HIU-STARHEALTH-7"
    },
    {
      id: "partner-icici",
      name: "ICICI Lombard Health",
      type: "Insurance",
      logo: "💳",
      status: "connected",
      lastSync: "18 mins ago",
      recordsSynced: 12894,
      consentUptime: 99.91,
      activeGateway: "NHA-HIU-ICICILOM-2"
    },
    {
      id: "partner-nivabupa",
      name: "Niva Bupa Health Insurance",
      type: "Insurance",
      logo: "🎗️",
      status: "connected",
      lastSync: "45 mins ago",
      recordsSynced: 9342,
      consentUptime: 99.81,
      activeGateway: "NHA-HIU-NIVABUPA-1"
    }
  ]);

  // Terminal telemetry logs
  const [logs, setLogs] = useState<LogEntry[]>([
    {
      id: "init-1",
      timestamp: new Date(Date.now() - 15000).toLocaleTimeString(),
      endpoint: "HFR Health Facility Registry",
      path: "/api/v1/facilities/hfr/lookup",
      method: "POST",
      status: 200,
      statusText: "OK",
      latency: 55,
      type: "success",
      payload: '{"facilityId": "HFR-KA-BLR-02", "status": "VERIFIED", "compliance": "NHA-CLASS-A"}'
    },
    {
      id: "init-2",
      timestamp: new Date(Date.now() - 8000).toLocaleTimeString(),
      endpoint: "ABHA Address Resolution API",
      path: "/api/v1/registration/abha/auth-init",
      method: "POST",
      status: 200,
      statusText: "OK",
      latency: 42,
      type: "success",
      payload: '{"abhaId": "aditya@sbx", "authMethods": ["MOBILE_OTP", "AADHAAR_OTP", "BIOMETRIC"]}'
    },
    {
      id: "init-3",
      timestamp: new Date(Date.now() - 2000).toLocaleTimeString(),
      endpoint: "HIP Consent Pipeline",
      path: "/api/v1/consents/hip/transfers",
      method: "GET",
      status: 200,
      statusText: "OK",
      latency: 92,
      type: "success",
      payload: '{"consentId": "CNS-3942-A8", "status": "GRANTED", "timeExpiry": "2026-07-21T12:00:00Z"}'
    }
  ]);

  const terminalEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll
  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  // Handle Latency Spike or Outage state changes
  useEffect(() => {
    setEndpoints((prev) =>
      prev.map((ep) => {
        let status: "operational" | "degraded" | "maintenance" | "testing" = "operational";
        let latency = ep.latency;
        let successRate = ep.successRate;

        if (gatewayOutage) {
          status = "maintenance";
          latency = 0;
          successRate = Math.max(70, ep.successRate - 4.5);
        } else if (latencySpike) {
          status = "degraded";
          latency = Math.floor(ep.latency * 8.5 + Math.random() * 200);
          successRate = Math.max(90, ep.successRate - 1.2);
        } else {
          status = "operational";
          const baselines: Record<string, number> = {
            "abha-auth": 42,
            "abha-register": 84,
            "hpr-search": 68,
            "hfr-verify": 55,
            "hip-consent": 95,
            "hiu-fetch": 110,
          };
          latency = baselines[ep.id] || 60;
          successRate = ep.successRate;
        }

        return { ...ep, status, latency, successRate };
      })
    );

    const timestamp = new Date().toLocaleTimeString();
    if (gatewayOutage) {
      addLog({
        id: `log-env-${Date.now()}`,
        timestamp,
        endpoint: "NHA CENTRAL GATEWAY OUTAGE",
        path: "/api/v1/system/heartbeat",
        method: "HEALTHCHECK",
        status: 503,
        statusText: "Service Unavailable",
        latency: 0,
        type: "error",
        payload: '{"error": "NHA CENTRAL GATEWAY OFFLINE", "code": "GATEWAY_TIMEOUT", "diagnostics": "Government sandbox server is undergoing emergency maintenance"}'
      });
    } else if (latencySpike) {
      addLog({
        id: `log-env-${Date.now()}`,
        timestamp,
        endpoint: "NETWORK LATENCY SPIKE SIMULATED",
        path: "/api/v1/system/perf",
        method: "METRICS",
        status: 200,
        statusText: "Degraded Performance",
        latency: 850,
        type: "warning",
        payload: '{"congestion": "HIGH", "queueSize": 1450, "recommendation": "Increase request timeout to 5000ms"}'
      });
    } else {
      addLog({
        id: `log-env-${Date.now()}`,
        timestamp,
        endpoint: "SANDBOX RESTORED",
        path: "/api/v1/system/heartbeat",
        method: "HEALTHCHECK",
        status: 200,
        statusText: "All Systems Operational",
        latency: 35,
        type: "info",
        payload: '{"status": "HEALTHY", "complianceIndex": 1.0, "notes": "All ABDM sandbox nodes verified"}'
      });
    }
  }, [latencySpike, gatewayOutage]);

  const addLog = (newLog: LogEntry) => {
    setLogs((prev) => [...prev.slice(-49), newLog]);
  };

  const triggerSinglePing = (epId: string) => {
    const ep = endpoints.find((e) => e.id === epId);
    if (!ep) return;

    setEndpoints((prev) =>
      prev.map((e) => (e.id === epId ? { ...e, status: "testing" } : e))
    );

    setTimeout(() => {
      const isOk = !gatewayOutage;
      const actualLatency = gatewayOutage
        ? 0
        : latencySpike
        ? Math.floor(ep.latency * 1.5 + Math.random() * 120 + 200)
        : Math.floor(ep.latency + (Math.random() * 24 - 12));

      const finalStatus: "operational" | "degraded" | "maintenance" = gatewayOutage
        ? "maintenance"
        : latencySpike || actualLatency > 300
        ? "degraded"
        : "operational";

      setEndpoints((prev) =>
        prev.map((e) =>
          e.id === epId
            ? {
                ...e,
                status: finalStatus,
                latency: actualLatency,
                totalPings: e.totalPings + 1,
              }
            : e
        )
      );

      const statusVal = isOk ? 200 : 503;
      const statusTxt = isOk ? "OK" : "Service Unavailable";
      const payloadObj = isOk
        ? { status: "ACTIVE", nodeVerified: true, epId, timestamp: new Date().toISOString() }
        : { error: "ABDM_GATEWAY_OUTAGE", code: 503, retryAfter: "120s" };

      addLog({
        id: `ping-${Date.now()}`,
        timestamp: new Date().toLocaleTimeString(),
        endpoint: ep.name,
        path: ep.path,
        method: "POST",
        status: statusVal,
        statusText: statusTxt,
        latency: actualLatency,
        type: isOk ? (actualLatency > 300 ? "warning" : "success") : "error",
        payload: JSON.stringify(payloadObj),
      });
    }, 600);
  };

  const handlePingAll = () => {
    if (isPingingAll) return;
    setIsPingingAll(true);
    addLog({
      id: `ping-all-start-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString(),
      endpoint: "SYSTEM COMPLIANCE MONITOR",
      path: "/api/v1/compliance/verify-all",
      method: "TRIGGER",
      status: 100,
      statusText: "Processing",
      latency: 0,
      type: "info",
      payload: '{"action": "PING_ALL_ENDPOINTS", "initiator": "CureBot_AI_Console"}'
    });

    endpoints.forEach((ep, idx) => {
      setTimeout(() => {
        triggerSinglePing(ep.id);
        if (idx === endpoints.length - 1) {
          setTimeout(() => {
            setIsPingingAll(false);
          }, 800);
        }
      }, idx * 250);
    });
  };

  // Background Auto-Pinger
  useEffect(() => {
    let timer: NodeJS.Timeout | null = null;
    if (autoPingEnabled && !isPingingAll) {
      timer = setInterval(() => {
        const randomEp = endpoints[Math.floor(Math.random() * endpoints.length)];
        triggerSinglePing(randomEp.id);
      }, 7000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [autoPingEnabled, endpoints, gatewayOutage, latencySpike]);

  // Partner Sync simulation
  const handlePartnerSync = (partnerId: string) => {
    setPartners((prev) =>
      prev.map((p) => (p.id === partnerId ? { ...p, status: "syncing" } : p))
    );

    const partner = partners.find((p) => p.id === partnerId);
    if (!partner) return;

    addLog({
      id: `partner-sync-start-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString(),
      endpoint: partner.name,
      path: `/api/v1/partners/sync/${partnerId}`,
      method: "PUT",
      status: 102,
      statusText: "Sync Initiated",
      latency: 0,
      type: "info",
      payload: `{"action": "FORCE_RECORD_SYNC", "node": "${partner.type.toUpperCase()}_GATEWAY"}`
    });

    setTimeout(() => {
      const addedRecords = Math.floor(Math.random() * 450) + 120;
      setPartners((prev) =>
        prev.map((p) =>
          p.id === partnerId
            ? {
                ...p,
                status: "connected",
                lastSync: "Just now",
                recordsSynced: p.recordsSynced + addedRecords,
              }
            : p
        )
      );

      addLog({
        id: `partner-sync-success-${Date.now()}`,
        timestamp: new Date().toLocaleTimeString(),
        endpoint: partner.name,
        path: `/api/v1/partners/sync/${partnerId}`,
        method: "PUT",
        status: 200,
        statusText: "Sync Complete",
        latency: 145,
        type: "success",
        payload: `{"syncedRecordsCount": ${addedRecords}, "securityDigest": "SHA256_RSA", "status": "INTEGRATED"}`
      });
    }, 1200);
  };

  // QR Code scanning flow
  const handleScanSimulation = () => {
    if (scanStep !== "idle") return;
    setScanStep("scanning");
    
    addLog({
      id: `qr-scan-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString(),
      endpoint: "ABHA QR DECODER SERVICE",
      path: "/api/v1/abha/qr-scan",
      method: "POST",
      status: 100,
      statusText: "Decoding Payload",
      latency: 0,
      type: "info",
      payload: '{"source": "COMPANION_APP_QR", "algorithm": "BASE64_SECURE_COMPRESSED"}'
    });

    setTimeout(() => {
      setScanStep("success");
      setScannedPatient({
        name: qrPatientName,
        abhaId: qrAbhaId.includes("@") ? qrAbhaId : `${qrAbhaId}@abdm`,
        gender: qrGender,
        dob: qrDob,
        address: "71B, Koramangala Outer Ring Rd, Bangalore, KA - 560034",
        records: [
          "Apollo Clinic: General Medicine Consultation (02-Jan-2026)",
          "Max Health: Routine Blood Panel CBC (15-Mar-2026)",
          "Manipal Hospital: Digital Chest X-Ray (18-May-2026)"
        ]
      });

      addLog({
        id: `qr-scan-success-${Date.now()}`,
        timestamp: new Date().toLocaleTimeString(),
        endpoint: "ABHA QR DECODER SERVICE",
        path: "/api/v1/abha/qr-scan",
        method: "POST",
        status: 200,
        statusText: "Success",
        latency: 180,
        type: "success",
        payload: `{"authenticated": true, "abhaId": "${qrAbhaId}", "kycStatus": "VERIFIED_AADHAAR", "consentExpiry": "2026-07-21T12:00:00Z"}`
      });
    }, 1800);
  };

  const resetQRScan = () => {
    setScanStep("idle");
    setScannedPatient(null);
  };

  // Download Mock Patient Credential Card
  const downloadCredentialCard = () => {
    const cardContent = `
==================================================
        AYUSHMAN BHARAT DIGITAL MISSION (NHA)
             PATIENT HEALTH CREDENTIAL CARD
==================================================
Full Name      : ${qrPatientName}
ABHA Address   : ${qrAbhaId}@abdm
Date of Birth  : ${qrDob}
Gender         : ${qrGender}
KYC Method     : Aadhaar OTP Verified
==================================================
This credential card is an official ABDM sandbox reference.
To link health records, present this QR / ABHA id to any
NHA-compliant healthcare provider.
==================================================
`;
    const blob = new Blob([cardContent], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `ABHA_Card_${qrPatientName.replace(/\s+/g, "_")}.txt`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    addLog({
      id: `download-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString(),
      endpoint: "CREDENTIAL GENERATOR ENGINE",
      path: "/api/v1/abha/card/download",
      method: "EXPORT",
      status: 200,
      statusText: "Downloaded",
      latency: 12,
      type: "info",
      payload: '{"document": "ABHA_Credential_Card", "type": "TXT", "signedBy": "NHA Sandbox"}'
    });
  };

  // Export Audit
  const exportAuditReport = () => {
    const reportText = `NexusCure v2.4 // ABDM Visual Compliance Audit Report
Generated: ${new Date().toLocaleString()}
Compliance Sandbox Index: ${gatewayOutage ? "0.0% (EMERGENCY)" : latencySpike ? "86.2% (WARNING)" : "99.98% (OPTIMAL)"}
Environment: ${sandboxEnv.toUpperCase()}

=========================================
ACTIVE SANDBOX NODES & ENDPOINTS STATUS:
=========================================
${endpoints
  .map(
    (e) =>
      `- [${e.status.toUpperCase()}] ${e.name}
  Path: ${e.path}
  Latency: ${e.latency}ms | Success Rate: ${e.successRate}% | Uptime: ${e.uptime}% | Total Requests: ${e.totalPings}`
  )
  .join("\n\n")}

=========================================
PARTNER HOSPITAL & INSURANCE INTEGRATIONS:
=========================================
${partners
  .map(
    (p) =>
      `- ${p.name} (${p.type})
  Status: ${p.status.toUpperCase()} | Uptime: ${p.consentUptime}% | Total Synced Records: ${p.recordsSynced} | Last Sync: ${p.lastSync}`
  )
  .join("\n\n")}

=========================================
LATEST TRANSMISSION LOG STREAM:
=========================================
${logs
  .map(
    (l) =>
      `[${l.timestamp}] ${l.method} ${l.path} -> [${l.status} ${l.statusText}] (${l.latency}ms)
Payload: ${l.payload}`
  )
  .join("\n")}
`;

    const blob = new Blob([reportText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `ABDM_Compliance_Audit_${sandboxEnv}_${Date.now()}.txt`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Filter partners
  const filteredPartners = partners.filter((p) => {
    if (partnerFilter === "hospitals") return p.type === "Hospital";
    if (partnerFilter === "insurance") return p.type === "Insurance";
    return true;
  });

  const currentComplianceIndex = gatewayOutage ? "0.00" : latencySpike ? "86.45" : "99.98";

  return (
    <div className="mt-20 relative p-1" id="abdm-compliance-tracker">
      
      {/* --- GLOSSY FLOATING 3D ELEMENTS (FLYONEG STYLE) --- */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
        
        {/* Floating 3D Orb 1 (Sky Glass) */}
        <motion.div
          animate={{
            y: [-15, 15, -15],
            x: [-10, 10, -10],
            rotate: [0, 360],
          }}
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute top-12 left-10 w-36 h-36 rounded-full bg-gradient-to-tr from-sky-400/30 via-indigo-400/25 to-pink-500/25 blur-[1px] backdrop-blur-md border border-white/50 shadow-[inset_-10px_-10px_30px_rgba(255,255,255,0.6),10px_20px_40px_rgba(79,70,229,0.12)]"
        />

        {/* Floating 3D Orb 2 (Coral Chrome) */}
        <motion.div
          animate={{
            y: [20, -20, 20],
            x: [15, -15, 15],
            scale: [1, 1.1, 1],
          }}
          transition={{
            duration: 15,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute bottom-1/4 right-8 w-44 h-44 rounded-full bg-gradient-to-br from-rose-400/25 via-amber-400/20 to-indigo-500/15 blur-[2px] backdrop-blur-sm border border-white/40 shadow-[inset_-15px_-15px_40px_rgba(255,255,255,0.5),15px_25px_50px_rgba(244,63,94,0.1)]"
        />

        {/* Floating 3D Orb 3 (Emerald Metallic Ring) */}
        <motion.div
          animate={{
            y: [-25, 25, -25],
            rotate: [360, 0],
          }}
          transition={{
            duration: 18,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute top-1/2 left-1/3 w-28 h-28 rounded-full bg-gradient-to-tr from-emerald-300/30 via-teal-400/25 to-sky-400/20 blur-[1px] border border-white/40 shadow-[inset_-8px_-8px_25px_rgba(255,255,255,0.7),12px_15px_30px_rgba(16,185,129,0.08)]"
        />

        {/* Dynamic ambient backdrop light sheets */}
        <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-gradient-to-tr from-sky-200/30 to-indigo-100/20 rounded-full filter blur-3xl" />
        <div className="absolute bottom-0 left-1/4 w-[450px] h-[450px] bg-gradient-to-tr from-rose-100/30 to-teal-100/20 rounded-full filter blur-3xl" />
      </div>

      {/* --- PREMIUM LIGHT WHITE WRAPPER CARD --- */}
      <div className="bg-white/75 backdrop-blur-2xl rounded-[36px] border border-slate-200 p-6 md:p-10 shadow-[0_25px_60px_-15px_rgba(15,23,42,0.08),0_0_40px_rgba(99,102,241,0.02)] space-y-12 text-slate-800">
        
        {/* Header Block */}
        <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-6 border-b border-slate-100 pb-8">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] uppercase font-mono tracking-widest text-indigo-600 bg-indigo-50 border border-indigo-200 px-3 py-1 rounded-full font-extrabold shadow-sm">
                NHA Telemetry Sandbox v2.4
              </span>
              <div className="flex items-center gap-1.5 text-xs text-emerald-600 font-mono bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200 font-bold shadow-sm">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <span>Active Link Established</span>
              </div>
            </div>
            <h2 className="font-display text-3xl md:text-5xl font-extrabold text-slate-900 tracking-tight">
              ABDM Gateway Visual Compliance
            </h2>
            <p className="text-slate-500 text-xs md:text-sm max-w-3xl leading-relaxed font-medium">
              Real-time monitoring panel for the National Health Authority (NHA) APIs. Verify connectivity latency, manage integrated clinical endpoints (HIP / HIU), and test live digital consent loops.
            </p>
          </div>

          {/* High-end Google TV Style Interactive Stats Panel */}
          <div className="p-[2px] rounded-[24px] bg-gradient-to-tr from-sky-400/40 via-indigo-500/40 to-pink-500/40 shadow-[0_12px_30px_rgba(99,102,241,0.08)] shrink-0 w-full xl:w-auto">
            <div className="bg-white rounded-[22px] p-5 flex gap-5 w-full justify-around items-center">
              <div className="text-center px-2">
                <span className="text-[9px] font-mono text-slate-400 uppercase block mb-1 font-bold">ABDM Compliance</span>
                <span className={`text-3xl font-display font-black tracking-tight ${gatewayOutage ? "text-rose-500" : latencySpike ? "text-amber-500" : "text-emerald-500"}`}>
                  {currentComplianceIndex}%
                </span>
              </div>
              <div className="w-px h-8 bg-slate-200" />
              <div className="text-center px-2">
                <span className="text-[9px] font-mono text-slate-400 uppercase block mb-1 font-bold">Active Cluster</span>
                <span className="text-xs font-black block text-slate-800 uppercase font-mono tracking-wider bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-md mt-1">
                  {sandboxEnv.split("-")[0]}
                </span>
              </div>
              <div className="w-px h-8 bg-slate-200" />
              <div className="text-center px-2">
                <span className="text-[9px] font-mono text-slate-400 uppercase block mb-1 font-bold">Node Health</span>
                <span className={`text-xs font-extrabold block mt-1 font-mono uppercase ${gatewayOutage ? "text-rose-500" : latencySpike ? "text-amber-500" : "text-emerald-500"}`}>
                  {gatewayOutage ? "OFFLINE" : latencySpike ? "CONGESTED" : "OPTIMAL"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* --- 1. CORE TELEMETRY API GRID (GOOGLE TV STYLE 2PX AMBIENT BORDERS) --- */}
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <span className="text-sm font-mono font-black text-slate-700 flex items-center gap-2 bg-slate-100 border border-slate-200/60 px-3.5 py-1.5 rounded-full shadow-sm">
              <Lucide.Activity className="w-4 h-4 text-indigo-500" /> 1. Live Sandbox Telemetry Grid
            </span>
            <button
              onClick={handlePingAll}
              disabled={isPingingAll}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 via-sky-500 to-emerald-500 hover:opacity-95 text-white text-xs font-mono font-bold shadow-[0_4px_16px_rgba(99,102,241,0.25)] hover:shadow-[0_4px_24px_rgba(99,102,241,0.4)] transition-all flex items-center gap-1.5 disabled:opacity-50 hover:scale-[1.02] duration-300"
            >
              {isPingingAll ? (
                <>
                  <Lucide.Loader2 className="w-3.5 h-3.5 animate-spin" /> Querying Endpoints...
                </>
              ) : (
                <>
                  <Lucide.Zap className="w-3.5 h-3.5 text-yellow-300 fill-current animate-bounce" /> Diagnostic Ping All
                </>
              )}
            </button>
          </div>

          {/* Grid Container */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 [perspective:1200px]">
            {endpoints.map((ep) => {
              // Glowing effect colors based on state
              let gradientBorder = "from-slate-200/80 via-slate-200 to-slate-200/80";
              let glowColor = "bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.8)]";
              let ringColor = "border-emerald-400/40";
              let latencyBadge = "text-emerald-600 bg-emerald-50 border-emerald-100";
              let cardShadow = "hover:shadow-[0_20px_35px_rgba(16,185,129,0.1)]";

              if (ep.status === "testing") {
                gradientBorder = "from-sky-400 via-indigo-400 to-emerald-400 animate-pulse";
                glowColor = "bg-sky-500 shadow-[0_0_15px_rgba(14,165,233,0.9)] animate-pulse";
                ringColor = "border-sky-400/50 animate-ping";
                latencyBadge = "text-sky-600 bg-sky-50 border-sky-100 animate-pulse";
                cardShadow = "hover:shadow-[0_20px_35px_rgba(14,165,233,0.12)]";
              } else if (ep.status === "degraded") {
                gradientBorder = "from-amber-400 via-orange-400 to-yellow-400";
                glowColor = "bg-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.8)]";
                ringColor = "border-amber-400/40 animate-pulse";
                latencyBadge = "text-amber-600 bg-amber-50 border-amber-100";
                cardShadow = "hover:shadow-[0_20px_35px_rgba(245,158,11,0.12)]";
              } else if (ep.status === "maintenance") {
                gradientBorder = "from-rose-400 via-pink-400 to-red-400 animate-pulse";
                glowColor = "bg-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.8)]";
                ringColor = "border-rose-400/40";
                latencyBadge = "text-rose-600 bg-rose-50 border-rose-100";
                cardShadow = "hover:shadow-[0_20px_35px_rgba(244,63,94,0.12)]";
              } else {
                // Operational default hover uses a beautiful colorful light active border
                gradientBorder = "from-slate-200 via-slate-300 to-slate-200 hover:from-sky-400 hover:via-indigo-500 hover:to-emerald-400";
              }

              return (
                <GoogleTvCard
                  key={ep.id}
                  light={true}
                  isPopular={ep.status === "testing"}
                  floating3DColor={
                    ep.status === "testing"
                      ? "from-indigo-400/30 to-pink-500/30"
                      : ep.status === "degraded"
                        ? "from-amber-400/30 to-yellow-500/30"
                        : ep.status === "maintenance"
                          ? "from-rose-400/30 to-red-500/30"
                          : "from-emerald-400/30 to-sky-500/30"
                  }
                  containerClassName="w-full"
                  className="p-6 h-full flex flex-col justify-between"
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <span className="text-[9px] font-mono text-indigo-600 uppercase font-bold tracking-widest bg-indigo-50 border border-indigo-100 px-2.5 py-0.5 rounded-md">
                          {ep.category} Gateway
                        </span>
                        <h4 className="font-display font-extrabold text-slate-800 text-sm mt-1.5 group-hover:text-indigo-600 transition-colors">
                          {ep.name}
                        </h4>
                      </div>

                      {/* Status Light Ring */}
                      <div className="relative flex items-center justify-center w-8 h-8 shrink-0">
                        <span className={`absolute inline-flex h-full w-full rounded-full border-2 ${ringColor} opacity-75`} />
                        <span className={`relative inline-flex rounded-full h-3.5 w-3.5 ${glowColor}`} />
                      </div>
                    </div>

                    <p className="text-slate-500 text-[11px] leading-relaxed line-clamp-2 font-medium">
                      {ep.description}
                    </p>

                    <div className="font-mono text-[10px] bg-slate-50 border border-slate-100/80 px-3 py-2 rounded-xl text-slate-600 block break-all font-semibold shadow-inner">
                      {ep.path}
                    </div>
                  </div>

                  {/* Footer stats with latency speed lines */}
                  <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                    <div className="flex flex-col">
                      <span className="text-[8px] uppercase tracking-wider font-mono text-slate-400 font-bold">Uptime</span>
                      <span className="text-[11px] font-bold text-slate-700 font-mono">
                        {gatewayOutage ? "0.00%" : `${ep.uptime}%`}
                      </span>
                    </div>

                    <div className="flex flex-col text-center">
                      <span className="text-[8px] uppercase tracking-wider font-mono text-slate-400 font-bold">Success</span>
                      <span className={`text-[11px] font-bold font-mono ${ep.status === "maintenance" ? "text-rose-500" : "text-emerald-600"}`}>
                        {gatewayOutage ? "0.0%" : `${ep.successRate}%`}
                      </span>
                    </div>

                    <div className="flex flex-col items-end">
                      <span className="text-[8px] uppercase tracking-wider font-mono text-slate-400 font-bold mr-1">Latency Speed</span>
                      
                      {/* Interactive latency counter */}
                      <AnimatePresence mode="popLayout">
                        <motion.div
                          key={ep.latency}
                          initial={{ opacity: 0, scale: 0.8, y: 3 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.8, y: -3 }}
                          transition={{ duration: 0.15 }}
                          className={`flex items-center gap-1 font-mono text-[10px] font-extrabold px-2 py-0.5 rounded-lg border shadow-sm ${latencyBadge}`}
                        >
                          <span className="relative flex h-1.5 w-1.5">
                            <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${ep.status === "operational" ? "bg-emerald-400" : ep.status === "degraded" ? "bg-amber-400" : "bg-rose-400"}`}></span>
                            <span className={`relative inline-flex rounded-full h-1.5 w-1.5 ${ep.status === "operational" ? "bg-emerald-500" : ep.status === "degraded" ? "bg-amber-500" : "bg-rose-500"}`}></span>
                          </span>
                          <span>
                            {ep.status === "maintenance" ? "TIMEOUT" : `${ep.latency}ms`}
                          </span>
                        </motion.div>
                      </AnimatePresence>
                    </div>
                  </div>

                  {/* Overlay refresh button */}
                  <div className="absolute right-3 top-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-30">
                    <button
                      onClick={() => triggerSinglePing(ep.id)}
                      disabled={isPingingAll || ep.status === "testing"}
                      className="p-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-600 hover:bg-indigo-600 hover:text-white hover:border-indigo-600 transition-all shadow-sm"
                      title="Ping diagnostic"
                    >
                      <Lucide.RefreshCw className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </GoogleTvCard>
              );
            })}
          </div>
        </div>

        {/* --- 2. PARTNER INTEGRATIONS + PATIENT LOCKER SUITE --- */}
        <div className="grid lg:grid-cols-3 gap-8 pt-4">
          
          {/* Column A: All Partner Hospitals & Insurers Section (2 Columns width) */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-3">
              <span className="text-sm font-mono font-black text-slate-700 flex items-center gap-2">
                <Lucide.Building className="w-4 h-4 text-indigo-500" /> 2. Partner Hospitals & Underwriters (HIP / HIU)
              </span>

              {/* Tabs filter */}
              <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 text-[10px] font-mono font-bold">
                <button
                  onClick={() => setPartnerFilter("all")}
                  className={`px-3 py-1.5 rounded-lg transition-all ${partnerFilter === "all" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"}`}
                >
                  All ({partners.length})
                </button>
                <button
                  onClick={() => setPartnerFilter("hospitals")}
                  className={`px-3 py-1.5 rounded-lg transition-all ${partnerFilter === "hospitals" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"}`}
                >
                  Hospitals (5)
                </button>
                <button
                  onClick={() => setPartnerFilter("insurance")}
                  className={`px-3 py-1.5 rounded-lg transition-all ${partnerFilter === "insurance" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"}`}
                >
                  Insurers (4)
                </button>
              </div>
            </div>

            <div className="p-6 rounded-[28px] bg-slate-50 border border-slate-200/80 space-y-4">
              <p className="text-xs text-slate-500 font-medium">
                Integrated partner providers sync electronic health documentation and route digital pre-authorizations synchronously. Select any client to execute an immediate data validation check.
              </p>

              {/* Partners Grid List with 2px ambient border */}
              <div className="grid md:grid-cols-2 gap-4">
                {filteredPartners.map((partner) => (
                  <div
                    key={partner.id}
                    className="p-[2px] rounded-[20px] bg-slate-200 hover:bg-gradient-to-r hover:from-sky-400 hover:to-indigo-400 shadow-sm transition-all duration-300"
                  >
                    <div className="bg-white p-4 rounded-[18px] flex flex-col justify-between h-full space-y-4">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-lg shadow-inner">
                            {partner.logo}
                          </div>
                          <div>
                            <span className="font-extrabold text-slate-800 text-sm block leading-tight">
                              {partner.name}
                            </span>
                            <span className={`text-[8px] font-mono font-bold px-1.5 py-0.2 rounded-md mt-1 inline-block ${
                              partner.type === "Hospital"
                                ? "text-sky-600 bg-sky-50 border border-sky-100"
                                : "text-purple-600 bg-purple-50 border border-purple-100"
                            }`}>
                              {partner.type}
                            </span>
                          </div>
                        </div>

                        {/* Status Badge */}
                        <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100 shadow-sm">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                          <span>Synced</span>
                        </div>
                      </div>

                      <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 font-mono text-[9px] text-slate-500 space-y-1">
                        <div className="flex justify-between">
                          <span>Gateway ID:</span>
                          <strong className="text-slate-700">{partner.activeGateway}</strong>
                        </div>
                        <div className="flex justify-between">
                          <span>Uptime Index:</span>
                          <strong className="text-slate-700">{partner.consentUptime}%</strong>
                        </div>
                        <div className="flex justify-between">
                          <span>Records:</span>
                          <strong className="text-slate-800 font-extrabold">{partner.recordsSynced.toLocaleString()} FHIR</strong>
                        </div>
                      </div>

                      {/* Sync triggers */}
                      <div className="flex justify-between items-center gap-2 pt-1">
                        <span className="text-[9px] text-slate-400 font-mono font-medium">Last: {partner.lastSync}</span>
                        <button
                          onClick={() => handlePartnerSync(partner.id)}
                          disabled={partner.status === "syncing"}
                          className={`px-3 py-1 rounded-lg text-[10px] font-mono font-bold border transition-all flex items-center gap-1 ${
                            partner.status === "syncing"
                              ? "bg-slate-100 border-slate-200 text-slate-400"
                              : "bg-indigo-50 border-indigo-100 text-indigo-600 hover:bg-indigo-600 hover:text-white hover:border-indigo-600 shadow-sm"
                          }`}
                        >
                          {partner.status === "syncing" ? (
                            <>
                              <Lucide.RefreshCw className="w-3 h-3 animate-spin" /> Syncing
                            </>
                          ) : (
                            <>
                              <Lucide.RefreshCcw className="w-3 h-3" /> Force Sync
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Column B: Patient App Interactive QR Locker (1 Column width) */}
          <div className="space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <span className="text-sm font-mono font-black text-slate-700 flex items-center gap-2">
                <Lucide.QrCode className="w-4 h-4 text-indigo-500" /> 3. Patient ABDM App Locker
              </span>
            </div>

            {/* Smart Phone Interactive Shell with Active Gradient Border */}
            <div className="p-[2px] rounded-[32px] bg-gradient-to-br from-indigo-500 via-sky-500 to-emerald-500 shadow-[0_20px_50px_rgba(99,102,241,0.15)] relative overflow-hidden group">
              
              {/* Glossy lighting reflections */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/20 rounded-full blur-2xl pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-24 h-24 bg-sky-300/10 rounded-full blur-2xl pointer-events-none" />

              <div className="bg-slate-900 rounded-[30px] p-5 text-white space-y-5 relative">
                
                {/* Phone Notch/Header status */}
                <div className="flex justify-between items-center text-[10px] font-mono text-slate-400 border-b border-white/5 pb-2">
                  <div className="flex items-center gap-1 bg-white/5 px-2 py-0.5 rounded-full border border-white/10 font-bold">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
                    <span>ABHA-WALLET</span>
                  </div>
                  <div className="text-right">12:38 UTC</div>
                </div>

                {/* Patient Credentials configuration inputs */}
                <div className="space-y-2 bg-white/5 p-3.5 rounded-2xl border border-white/10 text-xs text-slate-300">
                  <span className="text-[9px] uppercase font-mono font-extrabold text-indigo-400 tracking-wider">
                    Generate/Update Patient QR Card
                  </span>
                  <div className="space-y-2 pt-1">
                    <div>
                      <label className="text-[8px] font-mono uppercase text-slate-400 block mb-0.5">Full Name</label>
                      <input
                        type="text"
                        value={qrPatientName}
                        onChange={(e) => setQrPatientName(e.target.value)}
                        className="w-full bg-slate-950/50 border border-white/10 rounded-lg px-2 py-1 text-white font-mono text-xs focus:border-indigo-400 focus:outline-none transition-all"
                        placeholder="e.g. Aditya Sharma"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[8px] font-mono uppercase text-slate-400 block mb-0.5">ABHA ID Address</label>
                        <input
                          type="text"
                          value={qrAbhaId}
                          onChange={(e) => setQrAbhaId(e.target.value)}
                          className="w-full bg-slate-950/50 border border-white/10 rounded-lg px-2 py-1 text-white font-mono text-xs focus:border-indigo-400 focus:outline-none transition-all"
                          placeholder="e.g. aditya@abdm"
                        />
                      </div>
                      <div>
                        <label className="text-[8px] font-mono uppercase text-slate-400 block mb-0.5">D.O.B</label>
                        <input
                          type="date"
                          value={qrDob}
                          onChange={(e) => setQrDob(e.target.value)}
                          className="w-full bg-slate-950/50 border border-white/10 rounded-lg px-2.5 py-1 text-white font-mono text-xs focus:border-indigo-400 focus:outline-none transition-all"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Display QR Output Card */}
                <div className="bg-white rounded-2xl p-4 text-slate-800 space-y-3 shadow-inner relative overflow-hidden">
                  
                  {scanStep === "idle" && (
                    <div className="flex flex-col items-center">
                      {/* Fake Custom SVG High-fidelity QR Code */}
                      <div className="bg-slate-50 border border-slate-100 p-2.5 rounded-xl cursor-pointer hover:border-indigo-400 transition-all group/qr relative" onClick={handleScanSimulation}>
                        <svg className="w-32 h-32 text-slate-800" viewBox="0 0 100 100">
                          <rect width="100" height="100" fill="none" />
                          <rect x="5" y="5" width="22" height="22" rx="2" fill="currentColor" />
                          <rect x="9" y="9" width="14" height="14" rx="1" fill="white" />
                          <rect x="12" y="12" width="8" height="8" rx="0.5" fill="currentColor" />
                          <rect x="73" y="5" width="22" height="22" rx="2" fill="currentColor" />
                          <rect x="77" y="9" width="14" height="14" rx="1" fill="white" />
                          <rect x="80" y="12" width="8" height="8" rx="0.5" fill="currentColor" />
                          <rect x="5" y="73" width="22" height="22" rx="2" fill="currentColor" />
                          <rect x="9" y="77" width="14" height="14" rx="1" fill="white" />
                          <rect x="12" y="80" width="8" height="8" rx="0.5" fill="currentColor" />
                          <rect x="77" y="77" width="10" height="10" rx="1" fill="currentColor" />
                          <rect x="80" y="80" width="4" height="4" fill="white" />
                          <rect x="81.5" y="81.5" width="1" height="1" fill="currentColor" />
                          {/* Random data noise squares */}
                          <rect x="32" y="5" width="4" height="8" fill="currentColor" />
                          <rect x="40" y="5" width="8" height="4" fill="currentColor" />
                          <rect x="52" y="5" width="12" height="4" fill="currentColor" />
                          <rect x="32" y="17" width="12" height="4" fill="currentColor" />
                          <rect x="48" y="13" width="4" height="12" fill="currentColor" />
                          <rect x="56" y="17" width="8" height="8" fill="currentColor" />
                          <rect x="5" y="32" width="8" height="4" fill="currentColor" />
                          <rect x="17" y="32" width="4" height="12" fill="currentColor" />
                          <rect x="25" y="32" width="12" height="8" fill="currentColor" />
                          <rect x="41" y="32" width="8" height="4" fill="currentColor" />
                          <rect x="73" y="32" width="8" height="12" fill="currentColor" />
                          <rect x="32" y="44" width="4" height="16" fill="currentColor" />
                          <rect x="40" y="48" width="16" height="4" fill="currentColor" />
                          <rect x="60" y="44" width="8" height="12" fill="currentColor" />
                          <rect x="5" y="52" width="16" height="4" fill="currentColor" />
                          <rect x="25" y="52" width="4" height="12" fill="currentColor" />
                          <rect x="44" y="60" width="12" height="4" fill="currentColor" />
                          <rect x="64" y="60" width="4" height="16" fill="currentColor" />
                          <rect x="73" y="60" width="22" height="4" fill="currentColor" />
                          <rect x="32" y="68" width="16" height="4" fill="currentColor" />
                          <rect x="32" y="80" width="8" height="8" fill="currentColor" />
                          <rect x="44" y="84" width="4" height="12" fill="currentColor" />
                          <rect x="52" y="88" width="12" height="4" fill="currentColor" />
                        </svg>

                        {/* QR Scan Overlay trigger */}
                        <div className="absolute inset-0 bg-slate-900/10 backdrop-blur-[1px] flex items-center justify-center opacity-0 group-hover/qr:opacity-100 transition-all rounded-xl">
                          <span className="bg-slate-950 text-[10px] font-mono text-white px-2.5 py-1.5 rounded-full border border-white/20 font-bold shadow-md flex items-center gap-1">
                            <Lucide.Camera className="w-3 h-3 text-indigo-400" /> Click to Scan
                          </span>
                        </div>
                      </div>

                      <div className="text-center mt-3 space-y-1">
                        <span className="text-[10px] uppercase font-mono text-indigo-600 font-black block tracking-wide">
                          Official ABHA Address
                        </span>
                        <strong className="text-xs text-slate-800 font-black block">
                          {qrPatientName}
                        </strong>
                        <span className="text-[10px] font-mono text-slate-500 font-semibold block">
                          {qrAbhaId.includes("@") ? qrAbhaId : `${qrAbhaId}@abdm`}
                        </span>
                      </div>
                    </div>
                  )}

                  {scanStep === "scanning" && (
                    <div className="w-full h-44 flex flex-col items-center justify-center relative bg-indigo-50/50 rounded-xl border border-indigo-100">
                      <Lucide.Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
                      <span className="text-[10px] font-mono text-indigo-600 mt-2.5 font-bold animate-pulse">Running Scan...</span>
                      {/* Laser scanner effect */}
                      <div className="absolute left-0 right-0 h-0.5 bg-indigo-500 shadow-[0_0_8px_#6366f1] top-1/2 animate-bounce" />
                    </div>
                  )}

                  {scanStep === "success" && scannedPatient && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="w-full text-slate-800 space-y-3 text-left"
                    >
                      <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
                        <span className="text-[9px] uppercase font-mono tracking-wider text-emerald-600 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-md font-bold">
                          Consent Passed
                        </span>
                        <button onClick={resetQRScan} className="text-slate-400 hover:text-rose-500 transition-colors">
                          <Lucide.XCircle className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="space-y-1.5 text-xs">
                        <div>
                          <span className="text-[9px] text-slate-400 uppercase font-mono block">Patient Name</span>
                          <strong className="text-slate-900 font-extrabold">{scannedPatient.name}</strong>
                        </div>
                        <div>
                          <span className="text-[9px] text-slate-400 uppercase font-mono block">ABHA ID</span>
                          <strong className="text-indigo-600 font-mono font-bold text-xs">{scannedPatient.abhaId}</strong>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-[9px] font-mono bg-slate-50 p-2 rounded-xl border border-slate-100">
                        <div>
                          <span className="text-slate-400 block">Gender:</span>
                          <strong className="text-slate-700">{scannedPatient.gender}</strong>
                        </div>
                        <div>
                          <span className="text-slate-400 block">D.O.B:</span>
                          <strong className="text-slate-700">{scannedPatient.dob}</strong>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <span className="text-[9px] text-slate-400 uppercase font-mono block font-bold">Encrypted Records Decoded</span>
                        <div className="space-y-1 max-h-20 overflow-y-auto pr-1">
                          {scannedPatient.records.map((rec, i) => (
                            <div key={i} className="text-[9px] bg-indigo-50 border border-indigo-100/40 px-2 py-1 rounded text-slate-600 truncate flex items-center gap-1.5">
                              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0" />
                              <span className="truncate">{rec}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}

                </div>

                {/* Simulated action Buttons inside phone container */}
                <div className="space-y-2 pt-2">
                  {scanStep === "idle" ? (
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={handleScanSimulation}
                        className="py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-mono font-black transition-all flex items-center justify-center gap-1 shadow-md hover:scale-[1.02]"
                      >
                        <Lucide.ScanLine className="w-3.5 h-3.5" /> Scan Loop
                      </button>
                      <button
                        onClick={downloadCredentialCard}
                        className="py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-[10px] font-mono font-black transition-all flex items-center justify-center gap-1 border border-white/10"
                      >
                        <Lucide.Download className="w-3.5 h-3.5 text-sky-400" /> Save ABHA
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={resetQRScan}
                      className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-[10px] font-mono font-black transition-all flex items-center justify-center gap-1 border border-white/10"
                    >
                      <Lucide.RefreshCw className="w-3.5 h-3.5" /> Re-Scan / Reset
                    </button>
                  )}
                </div>

              </div>
            </div>
          </div>

        </div>

        {/* --- 3. GLOBAL CONTROL CONFIGURATORS & LINKS --- */}
        <div className="grid lg:grid-cols-3 gap-8 pt-4">
          
          {/* Controls Config (Takes 2 Columns) */}
          <div className="lg:col-span-2 space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <span className="text-sm font-mono font-black text-slate-700 flex items-center gap-2">
                <Lucide.Sliders className="w-4 h-4 text-indigo-500" /> 4. Sandbox Cluster Configurator
              </span>
            </div>

            {/* Custom styled control layout with 2px Google TV ambient glow border */}
            <div className="p-[2px] rounded-[24px] bg-slate-200 hover:bg-gradient-to-tr hover:from-sky-400 hover:to-indigo-500 transition-all duration-300">
              <div className="bg-white p-6 rounded-[22px] grid md:grid-cols-2 gap-6">
                
                {/* Selector */}
                <div className="space-y-3">
                  <label className="text-[10px] uppercase font-mono tracking-wider text-slate-400 block font-extrabold">
                    A. Select Sandbox Router Endpoint
                  </label>
                  
                  <div className="grid grid-cols-3 gap-2 bg-slate-100 p-1 rounded-xl border border-slate-200 text-[10px] font-mono">
                    {(["prod-sandbox", "beta-sandbox", "dev-sandbox"] as const).map((env) => (
                      <button
                        key={env}
                        onClick={() => {
                          setSandboxEnv(env);
                          addLog({
                            id: `env-${Date.now()}`,
                            timestamp: new Date().toLocaleTimeString(),
                            endpoint: "SANDBOX CLUSTER REGISTRY",
                            path: "/api/v1/registry/switch-cluster",
                            method: "CONFIG",
                            status: 200,
                            statusText: "Success",
                            latency: 14,
                            type: "info",
                            payload: `{"activeCluster": "${env.toUpperCase()}", "domain": "${env}.nhax.gov.in", "ipRouting": "static"}`
                          });
                        }}
                        className={`py-2 rounded-lg text-center font-black tracking-tight transition-all uppercase ${
                          sandboxEnv === env
                            ? "bg-indigo-600 text-white shadow-md"
                            : "text-slate-500 hover:text-slate-800 hover:bg-white"
                        }`}
                      >
                        {env.split("-")[0]}
                      </button>
                    ))}
                  </div>

                  <p className="text-[10px] text-slate-400 leading-relaxed font-medium">
                    Select target router cluster. Active nodes require government SSL sandbox keys to successfully execute verification sequences.
                  </p>
                </div>

                {/* Simulated network performance adjustments */}
                <div className="space-y-3">
                  <label className="text-[10px] uppercase font-mono tracking-wider text-slate-400 block font-extrabold">
                    B. Inject Simulated Pipeline Congestion
                  </label>

                  <div className="space-y-2.5">
                    {/* Latency Spike Switch */}
                    <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200 shadow-inner">
                      <div className="space-y-0.5">
                        <span className="text-xs font-bold text-slate-800 block">Inject Latency Spike</span>
                        <span className="text-[9px] text-slate-400 block leading-tight font-medium">Increases API latencies to &gt;500ms</span>
                      </div>
                      <button
                        onClick={() => {
                          setLatencySpike(!latencySpike);
                          if (gatewayOutage) setGatewayOutage(false);
                        }}
                        className={`w-11 h-6 rounded-full transition-colors relative flex items-center p-1 border ${
                          latencySpike ? "bg-amber-500/20 border-amber-500" : "bg-slate-200 border-slate-300"
                        }`}
                      >
                        <div
                          className={`w-4 h-4 rounded-full shadow-sm transition-all ${
                            latencySpike ? "bg-amber-500 translate-x-5" : "bg-slate-400 translate-x-0"
                          }`}
                        />
                      </button>
                    </div>

                    {/* Central Gateway Outage Switch */}
                    <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200 shadow-inner">
                      <div className="space-y-0.5">
                        <span className="text-xs font-bold text-rose-600 block">Simulate Gateway Outage</span>
                        <span className="text-[9px] text-slate-400 block leading-tight font-medium">Triggers 503 Service Unavailable timeouts</span>
                      </div>
                      <button
                        onClick={() => {
                          setGatewayOutage(!gatewayOutage);
                          if (latencySpike) setLatencySpike(false);
                        }}
                        className={`w-11 h-6 rounded-full transition-colors relative flex items-center p-1 border ${
                          gatewayOutage ? "bg-rose-500/20 border-rose-500" : "bg-slate-200 border-slate-300"
                        }`}
                      >
                        <div
                          className={`w-4 h-4 rounded-full shadow-sm transition-all ${
                            gatewayOutage ? "bg-rose-500 translate-x-5" : "bg-slate-400 translate-x-0"
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                </div>

              </div>
            </div>
          </div>

          {/* Platform External Links */}
          <div className="space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <span className="text-sm font-mono font-black text-slate-700 flex items-center gap-2">
                <Lucide.ExternalLink className="w-4 h-4 text-indigo-500" /> 5. Government Platform References
              </span>
            </div>

            <div className="p-6 rounded-[24px] bg-slate-50 border border-slate-200/80 space-y-3 text-xs">
              
              <a
                href="https://sandbox.abdm.gov.in"
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between p-3 rounded-xl bg-white border border-slate-200 shadow-sm hover:border-indigo-400 hover:text-indigo-600 transition-all font-mono font-bold group text-slate-700 hover:scale-[1.01]"
              >
                <div className="flex items-center gap-2">
                  <Lucide.Globe className="w-4 h-4 text-slate-400 group-hover:text-indigo-500" />
                  <span>ABDM Sandbox Dashboard</span>
                </div>
                <Lucide.ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
              </a>

              <a
                href="https://ndhm.gov.in/publications"
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between p-3 rounded-xl bg-white border border-slate-200 shadow-sm hover:border-indigo-400 hover:text-indigo-600 transition-all font-mono font-bold group text-slate-700 hover:scale-[1.01]"
              >
                <div className="flex items-center gap-2">
                  <Lucide.FileText className="w-4 h-4 text-slate-400 group-hover:text-indigo-500" />
                  <span>NHA Standards & Rules</span>
                </div>
                <Lucide.ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
              </a>

              <a
                href="https://fhir.org/guides/argonaut"
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between p-3 rounded-xl bg-white border border-slate-200 shadow-sm hover:border-indigo-400 hover:text-indigo-600 transition-all font-mono font-bold group text-slate-700 hover:scale-[1.01]"
              >
                <div className="flex items-center gap-2">
                  <Lucide.Code2 className="w-4 h-4 text-slate-400 group-hover:text-indigo-500" />
                  <span>FHIR Specifications Wiki</span>
                </div>
                <Lucide.ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
              </a>

              <a
                href="https://sandbox.abdm.gov.in/docs/architecture"
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between p-3 rounded-xl bg-white border border-slate-200 shadow-sm hover:border-indigo-400 hover:text-indigo-600 transition-all font-mono font-bold group text-slate-700 hover:scale-[1.01]"
              >
                <div className="flex items-center gap-2">
                  <Lucide.HelpCircle className="w-4 h-4 text-slate-400 group-hover:text-indigo-500" />
                  <span>ABDM Architecture Blueprint</span>
                </div>
                <Lucide.ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
              </a>

            </div>
          </div>

        </div>

        {/* --- 4. TELEMETRY LOG STREAM STREAM --- */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-3">
            <span className="text-sm font-mono font-black text-slate-700 flex items-center gap-2">
              <Lucide.Terminal className="w-4 h-4 text-indigo-500" /> 6. Real-Time Telemetry Stream Logs
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setLogs([])}
                className="px-3.5 py-1.5 text-[10px] rounded-lg hover:bg-slate-100 text-slate-500 font-mono transition-all border border-slate-200 font-bold"
              >
                Clear Console
              </button>
              <button
                onClick={exportAuditReport}
                className="px-3.5 py-1.5 text-[10px] rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 font-mono transition-all border border-indigo-100 font-bold flex items-center gap-1.5 shadow-sm"
              >
                <Lucide.Download className="w-3.5 h-3.5" /> Export Audit (.txt)
              </button>
            </div>
          </div>

          {/* Interactive terminal output */}
          <div className="bg-slate-900 rounded-[20px] border border-slate-800 overflow-hidden shadow-2xl h-80 flex flex-col justify-between text-white">
            
            {/* Header */}
            <div className="px-4 py-2.5 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-rose-500 inline-block" />
                <span className="w-3 h-3 rounded-full bg-amber-500 inline-block" />
                <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block" />
                <span className="text-[10px] font-mono text-slate-400 ml-2 font-bold">abdm_gateway_telemetry.log</span>
              </div>
              <div className="text-[9px] font-mono text-slate-500 bg-black/40 px-2.5 py-1 rounded border border-slate-800 font-extrabold">
                AES_GCM_256 // TLS_1.3
              </div>
            </div>

            {/* Logs stream */}
            <div className="flex-1 overflow-y-auto p-4 font-mono text-[11px] space-y-3 scrollbar-thin">
              {logs.length === 0 ? (
                <div className="h-full flex items-center justify-center text-slate-500 italic font-semibold">
                  Console logs cleared. Press "Diagnostic Ping All" or force partner syncs to generate data.
                </div>
              ) : (
                logs.map((log) => {
                  let badgeColor = "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20";
                  if (log.type === "warning") badgeColor = "bg-amber-500/10 text-amber-400 border border-amber-500/20";
                  if (log.type === "error") badgeColor = "bg-rose-500/10 text-rose-400 border border-rose-500/20";
                  if (log.type === "info") badgeColor = "bg-sky-500/10 text-sky-400 border border-sky-500/20";

                  return (
                    <div key={log.id} className="space-y-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-slate-400">
                        <span className="text-slate-500 font-bold">[{log.timestamp}]</span>
                        <span className={`text-[9px] px-1.5 py-0.2 rounded font-extrabold uppercase ${badgeColor}`}>
                          {log.type === "success" ? `${log.status} OK` : log.type === "warning" ? "WARNING" : log.type === "info" ? "INFO" : `FAIL ${log.status}`}
                        </span>
                        <span className="text-indigo-400 font-black">{log.method}</span>
                        <span className="text-slate-200 break-all">{log.path}</span>
                        <span className="text-slate-500">— {log.endpoint}</span>
                        {log.latency > 0 && (
                          <span className={`text-[10px] ${log.latency > 300 ? "text-amber-400" : "text-slate-500"}`}>
                            ({log.latency}ms)
                          </span>
                        )}
                      </div>
                      <div className="pl-6 text-[10px] text-slate-500 hover:text-slate-400 transition-colors cursor-help break-all" title={log.payload}>
                        {log.payload}
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={terminalEndRef} />
            </div>

            {/* Footer status line */}
            <div className="px-4 py-2 bg-slate-950/80 border-t border-slate-800 flex items-center justify-between text-[9px] font-mono text-slate-500">
              <span>Telemetry: {logs.length}/50 rows</span>
              <span>NHA Authorization Standard Version 2.4</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
