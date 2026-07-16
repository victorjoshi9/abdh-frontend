import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import * as Lucide from "lucide-react";
import ThreeDCanvas from "./components/ThreeDCanvas";
import AbdmComplianceTracker from "./components/AbdmComplianceTracker";
import GoogleTvCard from "./components/GoogleTvCard";
import {
  BENTO_SUITE,
  WORKFLOW_TIMELINE,
  INSURANCE_STEPS,
  ABDM_NODES,
  PRICING_PLANS,
  TESTIMONIALS,
  FAQ_LIST
} from "./types";

// Dynamic Lucide helper to render icons easily
function DynamicIcon({ name, className = "w-6 h-6" }: { name: string; className?: string }) {
  const IconComponent = (Lucide as any)[name];
  if (!IconComponent) return <Lucide.Activity className={className} />;
  return <IconComponent className={className} />;
}

export default function App() {
  // Navigation & Page State
  const [currentTab, setCurrentTab] = useState<string>("home");
  const [megaMenuOpen, setMegaMenuOpen] = useState<boolean>(false);
  
  // Custom chatbot states (available on all pages)
  const [chatOpen, setChatOpen] = useState<boolean>(false);
  const [chatMessage, setChatMessage] = useState<string>("");
  const [chatHistory, setChatHistory] = useState<Array<{ role: "user" | "bot"; content: string }>>([
    { role: "bot", content: "Namaste! I am CureBot, Trishika Technologies' AI Health Assistant. How can I assist you with NexusCure's HMS, ABDM registration, or AI claims platform today?" }
  ]);
  const [chatLoading, setChatLoading] = useState<boolean>(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Home Page Interactivity - Ecosystem diagram
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);

  // Claims simulator state
  const [claimAmount, setClaimAmount] = useState<string>("34200");
  const [claimDiagnosis, setClaimDiagnosis] = useState<string>("I10");
  const [claimProcedure, setClaimProcedure] = useState<string>("Laparoscopic Appendectomy");
  const [claimResponse, setClaimResponse] = useState<any>(null);
  const [claimLoading, setClaimLoading] = useState<boolean>(false);

  // OCR Scanner simulator
  const [ocrSampleType, setOcrSampleType] = useState<string>("discharge");
  const [ocrOutput, setOcrOutput] = useState<string>("");
  const [ocrLoading, setOcrLoading] = useState<boolean>(false);

  // Veo Video Generator State
  const [veoPrompt, setVeoPrompt] = useState<string>("A microscopic dynamic 3D simulation showing cellular interaction in a neural synapse, high-fidelity medical, glowing light paths, 4k");
  const [veoAspectRatio, setVeoAspectRatio] = useState<string>("16:9");
  const [veoImage, setVeoImage] = useState<string | null>(null);
  const [veoProgress, setVeoProgress] = useState<number>(0);
  const [veoVideoUrl, setVeoVideoUrl] = useState<string | null>(null);
  const [veoIsGenerating, setVeoIsGenerating] = useState<boolean>(false);

  // Maps / Hospital Finder Grounding State
  const [mapsLocation, setMapsLocation] = useState<string>("New Delhi");
  const [mapsOutput, setMapsOutput] = useState<string>("");
  const [mapsLoading, setMapsLoading] = useState<boolean>(false);

  // FAQ Active State
  const [activeFaqIdx, setActiveFaqIdx] = useState<number | null>(null);

  // Book Demo state
  const [demoBeds, setDemoBeds] = useState<string>("50");
  const [demoSoftware, setDemoSoftware] = useState<string>("None / Manual Registry");
  const [demoSubmitted, setDemoSubmitted] = useState<boolean>(false);

  // Hospital Registry state
  const [regHospitalName, setRegHospitalName] = useState<string>("");
  const [regSubmitted, setRegSubmitted] = useState<boolean>(false);

  // Showcases Showcase Active Index
  const [showcaseIdx, setShowcaseIdx] = useState<number>(0);
  const showcases = [
    { title: "Hospital Operational Console", desc: "SaaS terminal built for hospital directors. Monitor bed metrics, real-time doctor occupancy, pharmacy stock levels, and cash flows.", imageId: 6 },
    { title: "Insurance claims Audit", desc: "TPA pre-auth panel featuring automated fraud indexing, document OCR side-by-sides, and diagnostic rate validation.", imageId: 5 },
    { title: "Patient Health Locker", desc: "Responsive client app sync'd with national ABDM registries. Access health records, digital prescriptions, and generate QR cards.", imageId: 7 },
    { title: "ABDM Core Registry Network", desc: "National directory monitoring active ABHA cards, HPR medical practitioners, and HFR clinics across multiple facilities.", imageId: 4 }
  ];

  // Scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory, chatOpen]);

  // Trigger claim analysis using server side AI
  const runClaimVerification = async () => {
    setClaimLoading(true);
    try {
      const response = await fetch("/api/claims/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          hospitalName: "Trishika Medicity, Bangalore",
          patientName: "Aditya Verma",
          abhaId: "aditya@sbx",
          diagnosisCode: claimDiagnosis,
          procedure: claimProcedure,
          amount: parseFloat(claimAmount),
          hasDocument: true
        })
      });
      const data = await response.json();
      setClaimResponse(data);
    } catch (err) {
      console.error(err);
    } finally {
      setClaimLoading(false);
    }
  };

  // Trigger OCR parsing using server side AI
  const runOcrScanning = async () => {
    setOcrLoading(true);
    try {
      const response = await fetch("/api/ocr", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sampleDocType: ocrSampleType })
      });
      const data = await response.json();
      setOcrOutput(data.text);
    } catch (err) {
      console.error(err);
    } finally {
      setOcrLoading(false);
    }
  };

  // Trigger Veo image to video generation
  const handleVeoGenerate = async () => {
    setVeoIsGenerating(true);
    setVeoProgress(5);
    setVeoVideoUrl(null);

    // Simulate progressive loading bar
    const interval = setInterval(() => {
      setVeoProgress((prev) => {
        if (prev >= 95) {
          clearInterval(interval);
          return 95;
        }
        return prev + Math.floor(Math.random() * 15) + 2;
      });
    }, 400);

    try {
      const response = await fetch("/api/veo/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: veoPrompt,
          aspectRatio: veoAspectRatio,
          imageBase64: veoImage
        })
      });
      const data = await response.json();
      clearInterval(interval);
      setVeoProgress(100);
      setTimeout(() => {
        setVeoVideoUrl(data.videoUrl);
        setVeoIsGenerating(false);
      }, 500);
    } catch (err) {
      console.error(err);
      clearInterval(interval);
      setVeoIsGenerating(false);
    }
  };

  // Handle image upload for Veo
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setVeoImage(event.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  // Trigger Grounded Maps Search
  const handleMapsSearch = async () => {
    setMapsLoading(true);
    try {
      const response = await fetch("/api/maps/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ location: mapsLocation })
      });
      const data = await response.json();
      setMapsOutput(data.text);
    } catch (err) {
      console.error(err);
    } finally {
      setMapsLoading(false);
    }
  };

  // Send message to chatbot
  const handleSendMessage = async () => {
    if (!chatMessage.trim()) return;
    const userMsg = chatMessage;
    setChatMessage("");
    setChatHistory((prev) => [...prev, { role: "user", content: userMsg }]);
    setChatLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMsg,
          history: chatHistory.map((h) => ({
            role: h.role,
            content: h.content
          }))
        })
      });
      const data = await response.json();
      setChatHistory((prev) => [...prev, { role: "bot", content: data.text }]);
    } catch (err) {
      console.error(err);
      setChatHistory((prev) => [...prev, { role: "bot", content: "Apologies, I encountered an issue synchronizing with Trishika's cloud servers. Please verify your internet connection or check your GEMINI_API_KEY settings." }]);
    } finally {
      setChatLoading(false);
    }
  };

  return (
    <div className="min-h-screen text-gray-200 bg-gray-950 font-sans selection:bg-brand-primary/30 relative aurora-bg">
      {/* 1. Transparent Glass Navigation Header */}
      <header className="sticky top-0 z-50 w-full glass-panel border-b border-white/5 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          
          {/* Logo */}
          <div
            className="flex items-center gap-3 cursor-pointer group"
            onClick={() => { setCurrentTab("home"); setMegaMenuOpen(false); }}
          >
            <div className="relative flex items-center justify-center w-11 h-11 rounded-xl bg-gradient-to-br from-brand-primary to-brand-secondary p-[1.5px] group-hover:scale-105 transition-transform duration-300">
              <div className="w-full h-full rounded-[10px] bg-slate-950 flex items-center justify-center">
                <Lucide.Activity className="w-6 h-6 text-brand-primary animate-pulse" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-display font-bold text-lg tracking-tight text-white">NexusCure</span>
                <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-brand-primary/10 text-brand-primary border border-brand-primary/20">v2.4</span>
              </div>
              <span className="text-[10px] text-gray-400 block tracking-wider font-mono">TRISHIKA TECH</span>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
            <button
              onClick={() => { setCurrentTab("home"); setMegaMenuOpen(false); }}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${currentTab === "home" ? "text-brand-primary bg-white/5" : "text-gray-300 hover:text-white hover:bg-white/5"}`}
            >
              Home
            </button>
            <button
              onClick={() => { setCurrentTab("about"); setMegaMenuOpen(false); }}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${currentTab === "about" ? "text-brand-primary bg-white/5" : "text-gray-300 hover:text-white hover:bg-white/5"}`}
            >
              About
            </button>

            {/* Mega Menu Toggle */}
            <div className="relative">
              <button
                onClick={() => setMegaMenuOpen(!megaMenuOpen)}
                className="flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium text-gray-300 hover:text-white hover:bg-white/5 transition-colors"
              >
                Solutions & Products
                <Lucide.ChevronDown className={`w-4 h-4 transition-transform duration-200 ${megaMenuOpen ? "rotate-180" : ""}`} />
              </button>

              {/* Mega Menu Drops */}
              {megaMenuOpen && (
                <div className="absolute top-12 left-1/2 -translate-x-1/2 w-[520px] p-6 rounded-2xl glass-panel shadow-2xl z-50 border border-white/10 grid grid-cols-2 gap-6 animate-in fade-in slide-in-from-top-3 duration-200">
                  <div>
                    <h4 className="text-xs font-semibold text-brand-primary uppercase tracking-wider mb-3 flex items-center gap-1.5">
                      <Lucide.Building className="w-3.5 h-3.5" /> Core Solutions
                    </h4>
                    <div className="space-y-1">
                      <button
                        onClick={() => { setCurrentTab("solutions"); setMegaMenuOpen(false); }}
                        className="w-full text-left p-2 rounded-lg hover:bg-white/5 group transition-colors"
                      >
                        <span className="text-sm font-medium text-white group-hover:text-brand-primary block">Enterprise Hospital HMS</span>
                        <span className="text-[11px] text-gray-400 block leading-tight">Complete ERP for inpatient medical facilities</span>
                      </button>
                      <button
                        onClick={() => { setCurrentTab("insurance"); setMegaMenuOpen(false); }}
                        className="w-full text-left p-2 rounded-lg hover:bg-white/5 group transition-colors"
                      >
                        <span className="text-sm font-medium text-white group-hover:text-brand-primary block">AI Claim Platform</span>
                        <span className="text-[11px] text-gray-400 block leading-tight">Instant TPA reviews and automated settling</span>
                      </button>
                      <button
                        onClick={() => { setCurrentTab("patient-app"); setMegaMenuOpen(false); }}
                        className="w-full text-left p-2 rounded-lg hover:bg-white/5 group transition-colors"
                      >
                        <span className="text-sm font-medium text-white group-hover:text-brand-primary block">Patient Digital App</span>
                        <span className="text-[11px] text-gray-400 block leading-tight">National ABHA ID syncing & clinical lockers</span>
                      </button>
                    </div>
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-brand-secondary uppercase tracking-wider mb-3 flex items-center gap-1.5">
                      <Lucide.Layers className="w-3.5 h-3.5" /> Technical Products
                    </h4>
                    <div className="space-y-1">
                      <button
                        onClick={() => { setCurrentTab("abdm"); setMegaMenuOpen(false); }}
                        className="w-full text-left p-2 rounded-lg hover:bg-white/5 group transition-colors"
                      >
                        <span className="text-sm font-medium text-white group-hover:text-brand-primary block">ABDM Core Gateway</span>
                        <span className="text-[11px] text-gray-400 block leading-tight">NHA-approved ABHA, HPR, HFR connectors</span>
                      </button>
                      <button
                        onClick={() => { setCurrentTab("ai"); setMegaMenuOpen(false); }}
                        className="w-full text-left p-2 rounded-lg hover:bg-white/5 group transition-colors"
                      >
                        <span className="text-sm font-medium text-white group-hover:text-brand-primary block">Cognitive Medical AI</span>
                        <span className="text-[11px] text-gray-400 block leading-tight">OCR invoice matching & fraud telemetry</span>
                      </button>
                      <button
                        onClick={() => { setCurrentTab("products"); setMegaMenuOpen(false); }}
                        className="w-full text-left p-2 rounded-lg hover:bg-white/5 group transition-colors"
                      >
                        <span className="text-sm font-medium text-white group-hover:text-brand-primary block">Multi-Hospital SaaS</span>
                        <span className="text-[11px] text-gray-400 block leading-tight">Super Admin suite for managing hospital nodes</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={() => { setCurrentTab("abdm"); setMegaMenuOpen(false); }}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${currentTab === "abdm" ? "text-brand-primary bg-white/5" : "text-gray-300 hover:text-white hover:bg-white/5"}`}
            >
              ABDM
            </button>
            <button
              onClick={() => { setCurrentTab("ai"); setMegaMenuOpen(false); }}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${currentTab === "ai" ? "text-brand-primary bg-white/5" : "text-gray-300 hover:text-white hover:bg-white/5"}`}
            >
              AI Platform
            </button>
            <button
              onClick={() => { setCurrentTab("pricing"); setMegaMenuOpen(false); }}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${currentTab === "pricing" ? "text-brand-primary bg-white/5" : "text-gray-300 hover:text-white hover:bg-white/5"}`}
            >
              Pricing
            </button>
            <button
              onClick={() => { setCurrentTab("blog"); setMegaMenuOpen(false); }}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${currentTab === "blog" ? "text-brand-primary bg-white/5" : "text-gray-300 hover:text-white hover:bg-white/5"}`}
            >
              Blog
            </button>
            <button
              onClick={() => { setCurrentTab("contact"); setMegaMenuOpen(false); }}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${currentTab === "contact" ? "text-brand-primary bg-white/5" : "text-gray-300 hover:text-white hover:bg-white/5"}`}
            >
              Contact
            </button>
          </nav>

          {/* Nav Right CTAs */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setCurrentTab("login")}
              className="hidden sm:inline-flex items-center text-sm font-medium text-gray-300 hover:text-white px-3 py-2 rounded-lg hover:bg-white/5 transition-colors"
            >
              Login
            </button>
            <button
              onClick={() => setCurrentTab("register-hospital")}
              className="hidden md:inline-flex items-center text-xs font-mono font-bold tracking-wider uppercase border border-brand-primary/30 text-brand-primary px-3.5 py-2 rounded-lg hover:bg-brand-primary/10 transition-all duration-300"
            >
              Register Hospital
            </button>
            <button
              onClick={() => setCurrentTab("book-demo")}
              className="bg-gradient-to-r from-brand-primary to-brand-secondary text-white font-medium text-sm px-5 py-2.5 rounded-xl hover:opacity-95 hover:shadow-[0_0_20px_rgba(14,165,233,0.4)] transition-all duration-300"
            >
              Book Demo
            </button>
          </div>

        </div>
      </header>

      {/* 2. Main Page Views Container with AnimatePresence */}
      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <AnimatePresence mode="wait">
          {currentTab === "home" && (
            <motion.div
              key="home"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="space-y-24 md:space-y-36"
            >
              {/* SECTION 1: HERO */}
              <section className="min-h-[calc(100vh-140px)] flex flex-col lg:flex-row items-center gap-12 pt-4 relative">
                <div className="flex-1 space-y-8 z-20">
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass-panel border-brand-primary/20">
                    <span className="h-2 w-2 rounded-full bg-brand-primary animate-ping" />
                    <span className="text-xs font-mono tracking-wide text-brand-primary uppercase">ABDM Certified & AI Powered</span>
                  </div>
                  
                  <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-tight">
                    India's Intelligent <br />
                    <span className="bg-gradient-to-r from-brand-primary via-brand-secondary to-brand-accent bg-clip-text text-transparent">
                      Healthcare Platform
                    </span>
                  </h1>

                  <p className="text-lg text-gray-300 max-w-xl leading-relaxed">
                    Digitize hospital operations, streamline insurance claims, empower patients, and connect with India's digital healthcare ecosystem through one secure enterprise platform.
                  </p>

                  <div className="flex flex-wrap gap-4 pt-2">
                    <button
                      onClick={() => setCurrentTab("book-demo")}
                      className="bg-gradient-to-r from-brand-primary to-brand-secondary text-white font-semibold px-8 py-3.5 rounded-xl hover:opacity-95 shadow-xl transition-all duration-300 flex items-center gap-2 hover:translate-x-1"
                    >
                      Book Demo
                      <Lucide.ArrowRight className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => setCurrentTab("register-hospital")}
                      className="bg-slate-900 border border-white/10 hover:border-brand-primary/40 text-white font-semibold px-8 py-3.5 rounded-xl transition-all duration-300"
                    >
                      Register Hospital
                    </button>
                  </div>

                  {/* Animated metrics */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-8 border-t border-white/5">
                    {[
                      { val: "140+", label: "Hospitals Onboarded" },
                      { val: "12,000+", label: "Doctor Practitioners" },
                      { val: "1.4M+", label: "Active ABHA Cards" },
                      { val: "₹42 Cr+", label: "Claims Settled Instantly" }
                    ].map((m, idx) => (
                      <div key={idx} className="space-y-1">
                        <div className="font-display text-2xl md:text-3xl font-extrabold text-white tracking-tight">{m.val}</div>
                        <div className="text-[11px] font-mono tracking-wider text-gray-400 uppercase">{m.label}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex-1 w-full max-w-lg lg:max-w-none relative">
                  {/* Scene 1: Digital Smart Hospital Campus */}
                  <div className="relative">
                    <div className="absolute inset-0 bg-brand-primary/5 rounded-full blur-3xl" />
                    <ThreeDCanvas sceneId={1} height="480px" />
                  </div>
                </div>
              </section>

              {/* SECTION 2: TRUSTED ECOSYSTEM LOGO WALL */}
              <section className="text-center py-6 border-y border-white/5 bg-slate-950/40 rounded-2xl p-8">
                <p className="text-xs font-mono uppercase tracking-widest text-brand-secondary mb-6">Government Sandbox Approved & Ecosystem Ready</p>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-8 items-center justify-center opacity-60 grayscale hover:grayscale-0 transition-all duration-500">
                  <div className="font-display font-extrabold text-lg tracking-wider text-white">NHA Sandbox</div>
                  <div className="font-display font-extrabold text-lg tracking-wider text-white">ABDM Integrated</div>
                  <div className="font-display font-extrabold text-lg tracking-wider text-white">Ayushman Bharat</div>
                  <div className="font-display font-extrabold text-lg tracking-wider text-white">IRDAI Ready</div>
                  <div className="font-display font-extrabold text-lg tracking-wider text-white">Trishika Cloud</div>
                </div>
              </section>

              {/* SECTION 3: INTERACTIVE HEALTHCARE ECOSYSTEM DIAGRAM */}
              <section className="space-y-12">
                <div className="text-center max-w-3xl mx-auto space-y-4">
                  <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-white">The Unified Healthcare Ecosystem</h2>
                  <p className="text-gray-400">
                    Observe how clinical, patient, and governmental data entities orchestrate in high-performance loops. Click or hover on any node to reveal operational parameters.
                  </p>
                </div>

                <div className="grid lg:grid-cols-3 gap-8 items-center bg-slate-900/25 p-8 rounded-3xl border border-white/5">
                  
                  {/* Left explanation console */}
                  <div className="space-y-6">
                    <div className="p-6 rounded-2xl bg-slate-900/85 border border-white/5 space-y-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2.5 rounded-lg bg-brand-primary/10 text-brand-primary">
                          <Lucide.Cpu className="w-6 h-6" />
                        </div>
                        <div>
                          <h4 className="font-display font-bold text-lg text-white">Node Controller</h4>
                          <p className="text-xs font-mono text-gray-500">ABDM Sandboxed Telemetry</p>
                        </div>
                      </div>
                      
                      <AnimatePresence mode="wait">
                        {hoveredNode ? (
                          <motion.div
                            key={hoveredNode}
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -5 }}
                            className="space-y-2 text-sm"
                          >
                            <span className="text-xs uppercase font-mono px-2 py-0.5 rounded bg-brand-primary/10 text-brand-primary border border-brand-primary/20">Active Node</span>
                            <p className="font-semibold text-white mt-1 capitalize">{hoveredNode} Module</p>
                            <p className="text-gray-400 leading-relaxed text-xs">
                              {hoveredNode === "patient" && "Initiates entry, completes KYC verification via facial biometric scanning or mobile OTP matching."}
                              {hoveredNode === "reception" && "Onboards records, generates electronic OPD queues and issues secure, time-bound consent requests."}
                              {hoveredNode === "doctor" && "Examines cases, references clinical historical EHR lists, and compiles certified e-prescriptions."}
                              {hoveredNode === "laboratory" && "Dispatches barcoded diagnostic sample workflows, ensuring direct LIS interfacing feeds."}
                              {hoveredNode === "radiology" && "Hosts PACS server links instantly within reports, permitting swift digital clinical review."}
                              {hoveredNode === "pharmacy" && "Tracks batch levels, checks drug-to-drug safety indexes and auto-updates stock registries."}
                              {hoveredNode === "billing" && "Computes corporate rates, tracks copays, and coordinates ledger claims automatically."}
                              {hoveredNode === "insurance" && "Evaluates pre-auth files using cognitive OCR scanning to approve cashmere discharge settlements."}
                              {hoveredNode === "patient-app" && "Secures digital summaries inside the personal health locker, putting the user in absolute control."}
                              {hoveredNode === "abdm" && "National sandbox layer verifying clinical entities and hosting federal consent brokers."}
                            </p>
                          </motion.div>
                        ) : (
                          <div className="text-xs text-gray-500 italic py-6 text-center">
                            Hover or click any node on the ecosystem map to load real-time network parameters...
                          </div>
                        )}
                      </AnimatePresence>
                    </div>

                    <div className="p-4 rounded-xl bg-brand-primary/5 border border-brand-primary/10 flex items-start gap-3">
                      <Lucide.Info className="w-5 h-5 text-brand-primary shrink-0 mt-0.5" />
                      <p className="text-xs text-gray-400 leading-relaxed">
                        Data nodes communicate securely via private RESTful endpoints utilizing AES-256 and FHIR-compliant standards.
                      </p>
                    </div>
                  </div>

                  {/* Right interactive ecosystem visual map */}
                  <div className="lg:col-span-2 relative h-[450px] bg-slate-950/80 rounded-2xl border border-white/5 overflow-hidden flex items-center justify-center">
                    <svg className="w-full h-full p-4" viewBox="0 0 600 400">
                      {/* Connection pathways */}
                      <g stroke="rgba(14,165,233,0.15)" strokeWidth="2" strokeDasharray="4 4">
                        <line x1="80" y1="120" x2="180" y2="120" />
                        <line x1="180" y1="120" x2="280" y2="120" />
                        <line x1="280" y1="120" x2="380" y2="120" />
                        <line x1="380" y1="120" x2="480" y2="120" />
                        <line x1="480" y1="120" x2="480" y2="280" />
                        <line x1="480" y1="280" x2="380" y2="280" />
                        <line x1="380" y1="280" x2="280" y2="280" />
                        <line x1="280" y1="280" x2="180" y2="280" />
                        <line x1="180" y1="280" x2="80" y2="280" />
                        <line x1="80" y1="280" x2="80" y2="120" />
                      </g>

                      {/* Moving pulse elements */}
                      <motion.circle
                        r="5"
                        fill="#0ea5e9"
                        animate={{
                          cx: [80, 180, 280, 380, 480, 480, 380, 280, 180, 80, 80],
                          cy: [120, 120, 120, 120, 120, 280, 280, 280, 280, 280, 120]
                        }}
                        transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                      />

                      {/* Diagram nodes */}
                      {[
                        { id: "patient", name: "Patient", x: 80, y: 120, col: "#0ea5e9" },
                        { id: "reception", name: "Reception", x: 180, y: 120, col: "#0ea5e9" },
                        { id: "doctor", name: "Doctor Desk", x: 280, y: 120, col: "#8b5cf6" },
                        { id: "laboratory", name: "Lab (LIS)", x: 380, y: 120, col: "#8b5cf6" },
                        { id: "radiology", name: "Radiology", x: 480, y: 120, col: "#ec4899" },
                        { id: "pharmacy", name: "Pharmacy", x: 480, y: 280, col: "#ec4899" },
                        { id: "billing", name: "Billing", x: 380, y: 280, col: "#10b981" },
                        { id: "insurance", name: "Insurance", x: 280, y: 280, col: "#10b981" },
                        { id: "patient-app", name: "Patient App", x: 180, y: 280, col: "#f59e0b" },
                        { id: "abdm", name: "ABDM Core", x: 80, y: 280, col: "#f59e0b" }
                      ].map((node) => (
                        <g
                          key={node.id}
                          className="cursor-pointer group"
                          transform={`translate(${node.x}, ${node.y})`}
                          onMouseEnter={() => setHoveredNode(node.id)}
                          onMouseLeave={() => setHoveredNode(null)}
                          onClick={() => setHoveredNode(node.id)}
                        >
                          <circle
                            r="26"
                            fill="rgba(15, 23, 42, 0.95)"
                            stroke={hoveredNode === node.id ? "#fff" : node.col}
                            strokeWidth="2"
                            className="transition-all duration-300"
                          />
                          <text
                            y="4"
                            fill="#fff"
                            fontSize="8"
                            fontWeight="bold"
                            textAnchor="middle"
                            className="pointer-events-none"
                          >
                            {node.name}
                          </text>
                          <circle r="3" cy="-26" fill={node.col} />
                        </g>
                      ))}
                    </svg>

                    <div className="absolute top-4 left-4 font-mono text-[9px] text-gray-500">
                      SECURE FLOW_TELEMETRY // FHIR v4.0.1
                    </div>
                  </div>

                </div>
              </section>

              {/* SECTION 4: COMPLETE PRODUCT SUITE BENTO GRID */}
              <section className="space-y-12">
                <div className="text-center max-w-3xl mx-auto space-y-4">
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-brand-primary bg-brand-primary/10 px-3 py-1 rounded-full">Suite Matrix</span>
                  <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-white">Full-Stack Modular Platforms</h2>
                  <p className="text-gray-400">
                    A suite designed to scale seamlessly. Toggle individual modules or deploy the full integrated grid to streamline healthcare.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {BENTO_SUITE.map((item) => (
                    <GoogleTvCard
                      key={item.id}
                      iconName={item.iconName}
                      iconColor="text-brand-primary"
                      floating3DColor={`from-${item.gradient.split("-")[1] || "sky"}-400/20 to-${item.gradient.split("-")[3] || "indigo"}-500/20`}
                      containerClassName="h-[240px]"
                    >
                      <div className="flex flex-col justify-between h-full space-y-4">
                        <div className="space-y-1.5">
                          <span className="text-[10px] font-mono uppercase tracking-widest text-gray-500 block">{item.category}</span>
                          <h4 className="font-display font-bold text-white text-base group-hover:text-brand-primary transition-colors">{item.title}</h4>
                          <p className="text-xs text-gray-400 leading-relaxed">{item.description}</p>
                        </div>

                        <div className="flex items-center justify-between pt-4 border-t border-white/5 mt-auto">
                          <span className="text-[10px] font-mono text-gray-500">SECURE NODE</span>
                          <Lucide.ArrowRight className="w-4 h-4 text-gray-600 group-hover:text-brand-primary group-hover:translate-x-1 transition-all" />
                        </div>
                      </div>
                    </GoogleTvCard>
                  ))}
                </div>
              </section>

              {/* SECTION 5: HOSPITAL WORKFLOW HORIZONTAL TIMELINE */}
              <section className="space-y-12">
                <div className="text-center max-w-3xl mx-auto space-y-4">
                  <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-white">The Patient Journey, Streamlined</h2>
                  <p className="text-gray-400">
                    See how a patient's diagnostic and billing timeline moves dynamically through digital record structures.
                  </p>
                </div>

                <div className="overflow-x-auto pb-6 scrollbar-thin">
                  <div className="flex gap-6 min-w-[1200px] px-4">
                    {WORKFLOW_TIMELINE.map((step, idx) => (
                      <div key={idx} className="relative w-[280px] shrink-0">
                        {idx < WORKFLOW_TIMELINE.length - 1 && (
                          <div className="absolute top-1/2 -right-3 -translate-y-1/2 z-20 p-1 rounded-full bg-slate-950 border border-white/10 shadow-md">
                            <Lucide.ArrowRight className="w-4 h-4 text-brand-primary" />
                          </div>
                        )}
                        <GoogleTvCard
                          iconName={step.iconName}
                          iconColor="text-brand-primary"
                          containerClassName="w-full h-[260px]"
                        >
                          <div className="flex flex-col justify-between h-full space-y-4">
                            <div className="space-y-2">
                              <span className="text-xs font-mono text-brand-primary font-bold block">STAGE 0{idx + 1}</span>
                              <h4 className="font-display font-semibold text-white text-sm">{step.title}</h4>
                              <p className="text-xs text-gray-400 leading-relaxed">{step.desc}</p>
                            </div>
                            <div className="h-1 w-full bg-slate-800 rounded-full overflow-hidden mt-auto">
                              <div className="h-full bg-brand-primary w-1/3" />
                            </div>
                          </div>
                        </GoogleTvCard>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              {/* SECTION 6: INSURANCE CLAIMS WORKFLOW & INTERACTIVE AI AUDITOR */}
              <section className="grid lg:grid-cols-2 gap-12 items-center">
                <div className="space-y-8">
                  <div className="space-y-4">
                    <span className="text-xs font-mono font-bold text-brand-accent bg-brand-accent/10 px-3 py-1 rounded-full uppercase">Instant Claims</span>
                    <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-white">AI-Powered Pre-Auth & Settlements</h2>
                    <p className="text-gray-300 leading-relaxed">
                      Eradicate manual verification bottlenecks. Our deep integration with insurance TPAs utilizes Cognitive OCR to analyze diagnosis claims and authorize cashless billing in real-time.
                    </p>
                  </div>

                  <div className="space-y-4">
                    {INSURANCE_STEPS.slice(0, 4).map((step, idx) => (
                      <div key={idx} className="flex gap-4 items-start">
                        <div className="p-2.5 rounded-lg bg-brand-accent/10 text-brand-accent">
                          <DynamicIcon name={step.iconName} className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="font-display font-semibold text-white text-sm">{step.title}</h4>
                          <p className="text-xs text-gray-400">{step.desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>                {/* Live Interactive Claim Simulator */}
                <GoogleTvCard
                  iconName="Cpu"
                  iconColor="text-brand-accent"
                  containerClassName="w-full"
                  className="space-y-6"
                >
                  <div>
                    <h3 className="font-display font-bold text-lg text-white">Live AI Claim Auditor Simulator</h3>
                    <p className="text-xs text-gray-400">Simulate a cashless pre-authorization check powered by live server side AI</p>
                  </div>

                  <div className="space-y-4 text-xs">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-gray-400 block">Procedure Type</label>
                        <select
                          value={claimProcedure}
                          onChange={(e) => setClaimProcedure(e.target.value)}
                          className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-white"
                        >
                          <option value="Laparoscopic Appendectomy">Laparoscopic Appendectomy</option>
                          <option value="Cataract Phacoemulsification">Cataract Phacoemulsification</option>
                          <option value="Angioplasty & Cardiac Stent">Angioplasty & Cardiac Stent</option>
                          <option value="Chemotherapy Single Session">Chemotherapy Single Session</option>
                        </select>
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-gray-400 block">Diagnosis ICD-11</label>
                        <select
                          value={claimDiagnosis}
                          onChange={(e) => setClaimDiagnosis(e.target.value)}
                          className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-white"
                        >
                          <option value="K35.8 (Acute Appendicitis)">K35.8 (Acute Appendicitis)</option>
                          <option value="H25.9 (Senile Cataract)">H25.9 (Senile Cataract)</option>
                          <option value="I25.1 (Atherosclerotic Heart Disease)">I25.1 (Atherosclerotic Heart Disease)</option>
                          <option value="C34.9 (Malignant Neoplasm of Bronchus)">C34.9 (Malignant Neoplasm of Bronchus)</option>
                        </select>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-gray-400 block">Requested Amount (INR)</label>
                      <input
                        type="number"
                        value={claimAmount}
                        onChange={(e) => setClaimAmount(e.target.value)}
                        className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-white"
                        placeholder="e.g. 45000"
                      />
                    </div>

                    <button
                      onClick={runClaimVerification}
                      disabled={claimLoading}
                      className="w-full py-3 rounded-xl bg-brand-accent text-slate-950 font-bold hover:opacity-90 transition-all flex items-center justify-center gap-2"
                    >
                      {claimLoading ? (
                        <>
                          <Lucide.Loader2 className="w-4 h-4 animate-spin" /> Analyzing Claim Telemetry...
                        </>
                      ) : (
                        <>
                          <Lucide.Cpu className="w-4 h-4" /> Run Live AI Claim verification
                        </>
                      )}
                    </button>
                  </div>

                  {claimResponse && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-5 rounded-2xl bg-slate-950 border border-white/5 space-y-4 text-xs font-mono"
                    >
                      <div className="flex items-center justify-between border-b border-white/5 pb-2">
                        <span className="text-gray-500">AUDIT TELEMETRY RESULT</span>
                        <span className={`px-2 py-0.5 rounded text-[10px] ${claimResponse.complianceStatus === "Approved" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "bg-amber-500/10 text-amber-400 border border-amber-500/20"}`}>
                          {claimResponse.complianceStatus}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-[11px]">
                        <div>
                          <span className="text-gray-400 block">Fraud Risk Score</span>
                          <span className={`text-sm font-bold ${claimResponse.fraudRiskScore > 30 ? "text-amber-400" : "text-emerald-400"}`}>
                            {claimResponse.fraudRiskScore}%
                          </span>
                        </div>
                        <div>
                          <span className="text-gray-400 block">Settlement Strategy</span>
                          <span className="text-white font-bold block">{claimResponse.settlementRecommendation}</span>
                        </div>
                      </div>
                      <div className="space-y-1">
                        <span className="text-gray-400 block">Clinical Assessment Summary</span>
                        <p className="text-gray-300 leading-relaxed text-[11px] font-sans">
                          {claimResponse.explanation}
                        </p>
                      </div>
                    </motion.div>
                  )}
                </GoogleTvCard>
              </section>

              {/* SECTION 7: ABDM INTEGRATION DEEP DIVE NETWORK */}
              <section className="space-y-12">
                <div className="text-center max-w-3xl mx-auto space-y-4">
                  <span className="text-xs font-mono font-bold text-brand-primary bg-brand-primary/10 px-3 py-1 rounded-full uppercase">National Pipeline</span>
                  <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-white">NHA ABDM Sandbox Gateway</h2>
                  <p className="text-gray-400">
                    Connect legacy clinic modules to federal frameworks. Synchronize ABHA lockers, physician indices, and digital consents.
                  </p>
                </div>

                <div className="grid lg:grid-cols-2 gap-12 items-center">
                  <div className="relative">
                    <ThreeDCanvas sceneId={4} height="400px" />
                  </div>

                  <div className="space-y-6">
                    <h3 className="font-display font-bold text-2xl text-white">Secure Interfacing Registry Nodes</h3>
                    <p className="text-gray-400 text-sm leading-relaxed">
                      Our certified gateway connects hospitals, physicians, facilities, and patients to form India's next-generation digital healthcare grid.
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {ABDM_NODES.map((node) => (
                        <GoogleTvCard
                          key={node.id}
                          iconName="Layers"
                          iconColor="text-brand-primary"
                          containerClassName="w-full"
                          className="space-y-2"
                        >
                          <span className="text-xs font-mono text-brand-primary uppercase block">{node.id} Node</span>
                          <h4 className="font-display font-bold text-white text-sm">{node.label}</h4>
                          <p className="text-xs text-gray-400 leading-tight">{node.desc}</p>
                        </GoogleTvCard>
                      ))}
                    </div>
                  </div>
                </div>
              </section>

              {/* SECTION 8: COGNITIVE MEDICAL AI & DOCUMENT OCR */}
              <section className="grid lg:grid-cols-2 gap-12 items-center">
                <div className="space-y-6">
                  <div className="space-y-4">
                    <span className="text-xs font-mono font-bold text-brand-secondary bg-brand-secondary/10 px-3 py-1 rounded-full uppercase">Neural OCR Engine</span>
                    <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-white">Transcribe Records & Automate Audits</h2>
                    <p className="text-gray-300 leading-relaxed">
                      Extract structured tables, medicines, ICD codes, and amounts from patient discharge sheets or pharmacy bills using server-side transcription intelligence.
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-900/45 border border-white/5 space-y-3">
                    <div className="flex gap-2.5 items-center text-xs font-mono">
                      <span className="h-2 w-2 rounded-full bg-brand-secondary animate-pulse" />
                      <span className="text-white">Active Features: OCR Parser, Fraud Telemetry, Anomaly Scoring</span>
                    </div>
                  </div>
                </div>

                {/* Live OCR Simulation container */}
                <GoogleTvCard
                  iconName="ScanFace"
                  iconColor="text-brand-secondary"
                  containerClassName="w-full"
                  className="space-y-6"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-display font-bold text-lg text-white">Clinical OCR Doc Scanner</h3>
                      <p className="text-xs text-gray-400">Select doc and scan structured medical outputs</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setOcrSampleType("discharge")}
                        className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold ${ocrSampleType === "discharge" ? "bg-brand-secondary text-white" : "bg-slate-950 text-gray-400 border border-white/5"}`}
                      >
                        Discharge Summary
                      </button>
                      <button
                        onClick={() => setOcrSampleType("bill")}
                        className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold ${ocrSampleType === "bill" ? "bg-brand-secondary text-white" : "bg-slate-950 text-gray-400 border border-white/5"}`}
                      >
                        Pharmacy Bill
                      </button>
                    </div>
                  </div>

                  <button
                    onClick={runOcrScanning}
                    disabled={ocrLoading}
                    className="w-full py-3 rounded-xl bg-brand-secondary text-white font-bold hover:opacity-90 transition-all flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(139,92,246,0.3)]"
                  >
                    {ocrLoading ? (
                      <>
                        <Lucide.Loader2 className="w-4 h-4 animate-spin" /> Transcribing Document OCR...
                      </>
                    ) : (
                      <>
                        <Lucide.ScanFace className="w-4 h-4" /> Trigger OCR Scanner
                      </>
                    )}
                  </button>

                  {ocrOutput && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-5 rounded-2xl bg-slate-950 border border-white/5 text-xs text-gray-300 font-mono space-y-3 whitespace-pre-wrap leading-relaxed"
                    >
                      {ocrOutput}
                    </motion.div>
                  )}
                </GoogleTvCard>
              </section>

              {/* SECTION 9: WHY NEXUSCURE COMPARISON MATRIX */}
              <section className="space-y-12">
                <div className="text-center max-w-3xl mx-auto space-y-4">
                  <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-white">Engineered for Next-Gen Infrastructure</h2>
                  <p className="text-gray-400">
                    Why enterprise hospitals choose Trishika Technologies' NexusCure platform over traditional legacy HMS products.
                  </p>
                </div>

                <div className="overflow-x-auto rounded-2xl border border-white/5 glass-panel">
                  <table className="w-full text-left text-sm border-collapse">
                    <thead>
                      <tr className="border-b border-white/10 bg-slate-900/60 font-display">
                        <th className="p-5 text-gray-400 font-bold">Feature Vector</th>
                        <th className="p-5 text-red-400 font-bold">Traditional HMS Platforms</th>
                        <th className="p-5 text-brand-primary font-bold flex items-center gap-2">
                          <Lucide.Activity className="w-4 h-4 text-brand-primary" /> NexusCure Suite
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {[
                        { f: "ABDM Sandbox Readiness", t: "No integration or expensive external bridges", n: "Fully native compliance nodes (ABHA, HPR, HFR)" },
                        { f: "TPA Claim Settling", t: "Manual uploads, 6-24 hour delay cycles", n: "Instant pre-authorization with OCR and fraud verification" },
                        { f: "Deployment Models", t: "Heavy on-premise physical server costs", n: "Multi-tenant cloud with high-availability clustering" },
                        { f: "EHR Portability", t: "Siloed local databases, non-standardized formats", n: "Fully FHIR-compliant portable health records" },
                        { f: "User Authentication", t: "Simple passwords with zero security logging", n: "Secure multi-role RBAC, Google Sign-in and audit trails" },
                        { f: "Automation Engine", t: "Manual alerts and paper-bound nurse logs", n: "Low-latency SMS, WhatsApp events and automated ledgers" }
                      ].map((row, idx) => (
                        <tr key={idx} className="hover:bg-white/5 transition-colors">
                          <td className="p-5 font-medium text-white">{row.f}</td>
                          <td className="p-5 text-gray-400">{row.t}</td>
                          <td className="p-5 text-gray-200 font-medium flex items-center gap-2">
                            <Lucide.Check className="w-4 h-4 text-brand-primary shrink-0" />
                            {row.n}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              {/* SECTION 10: PLATFORM SHOWCASE DASHBOARD CAROUSEL */}
              <section className="space-y-12 bg-slate-900/10 p-8 rounded-3xl border border-white/5">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                  <div className="space-y-4">
                    <span className="text-xs font-mono font-bold text-brand-primary bg-brand-primary/10 px-3 py-1 rounded-full uppercase">Interface Showcase</span>
                    <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-white">World-Class Enterprise Console</h2>
                    <p className="text-gray-400 max-w-xl">
                      Examine our clean, responsive dashboards engineered for administrators, doctors, insurance auditors, and patients.
                    </p>
                  </div>
                  
                  {/* Carousel Controllers */}
                  <div className="flex gap-2">
                    {showcases.map((_, idx) => (
                      <button
                        key={idx}
                        onClick={() => setShowcaseIdx(idx)}
                        className={`w-3.5 h-3.5 rounded-full transition-all ${showcaseIdx === idx ? "bg-brand-primary w-8" : "bg-slate-800"}`}
                      />
                    ))}
                  </div>
                </div>

                <div className="grid lg:grid-cols-5 gap-8 items-center pt-4">
                  <div className="lg:col-span-2 space-y-6">
                    <div className="space-y-2">
                      <h3 className="font-display font-bold text-xl text-white">{showcases[showcaseIdx].title}</h3>
                      <p className="text-sm text-gray-400 leading-relaxed">{showcases[showcaseIdx].desc}</p>
                    </div>

                    <div className="p-5 rounded-2xl bg-slate-950 border border-white/5 space-y-3 font-mono text-[11px] text-gray-400">
                      <div className="flex justify-between border-b border-white/5 pb-2">
                        <span>INTERFACE_METRIC</span>
                        <span className="text-brand-primary">OPTIMIZED</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Server Latency</span>
                        <span className="text-white">14ms</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Responsive Scaling</span>
                        <span className="text-white">FlexGrid v2</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Compliance Level</span>
                        <span className="text-white">HIPAA / ABDM Ready</span>
                      </div>
                    </div>
                  </div>

                  <div className="lg:col-span-3 relative">
                    <ThreeDCanvas sceneId={showcases[showcaseIdx].imageId} height="420px" />
                  </div>
                </div>
              </section>

              {/* SECTION 11: SECURITY & HIGH AVAILABILITY CLUSTERING */}
              <section className="grid lg:grid-cols-2 gap-12 items-center">
                <div className="relative order-last lg:order-first">
                  <ThreeDCanvas sceneId={3} height="400px" />
                </div>

                <div className="space-y-8">
                  <div className="space-y-4">
                    <span className="text-xs font-mono font-bold text-brand-primary bg-brand-primary/10 px-3 py-1 rounded-full uppercase">Security Core</span>
                    <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-white">Military-Grade Clinical Data Security</h2>
                    <p className="text-gray-300 leading-relaxed">
                      Hospitals are primary targets for clinical breaches. NexusCure incorporates Trishika's advanced security telemetry, incorporating role-based controls, comprehensive tamper-proof audit trails, and automated server database clustering.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {[
                      { icon: "Shield", t: "E2E Encryption", d: "Data encrypted in-transit (TLS 1.3) and at rest (AES-256) on secured cloud vaults." },
                      { icon: "KeyRound", t: "Granular RBAC", d: "Multi-layered hospital access rules preventing unauthorized medical files exposure." },
                      { icon: "Lock", t: "Time-Bound Consent", d: "Consent-based health data transfers, automatically expiring per patient mandate." },
                      { icon: "Activity", t: "Tamper-Proof Logging", d: "Immutable server access records, logging all clinicians queries in real-time." }
                    ].map((sec, idx) => (
                      <div key={idx} className="space-y-2">
                        <div className="flex items-center gap-2 text-brand-primary font-bold font-display text-sm">
                          <DynamicIcon name={sec.icon} className="w-4 h-4" />
                          {sec.t}
                        </div>
                        <p className="text-xs text-gray-400 leading-normal">{sec.d}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              {/* SECTION 12: PRICING CARDS */}
              <section className="space-y-12">
                <div className="text-center max-w-3xl mx-auto space-y-4">
                  <span className="text-xs font-mono font-bold text-brand-primary bg-brand-primary/10 px-3 py-1 rounded-full uppercase">Transparent Pricing</span>
                  <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-white">Enterprise Plans for Every Capacity</h2>
                  <p className="text-gray-400">
                    SaaS plans formulated based on bed requirements. Scale seamlessly from clinical consultation desks to state-wide tertiary networks.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                  {PRICING_PLANS.map((plan, idx) => (
                    <GoogleTvCard
                      key={idx}
                      iconName={plan.isPopular ? "Sparkles" : "Activity"}
                      iconColor={plan.isPopular ? "text-brand-secondary" : "text-brand-primary"}
                      isPopular={plan.isPopular}
                      containerClassName="h-[550px]"
                    >
                      <div className="flex flex-col justify-between h-full space-y-6">
                        {plan.isPopular && (
                          <div className="absolute top-4 right-4 bg-brand-primary text-slate-950 text-[9px] font-mono font-bold uppercase px-2 py-0.5 rounded z-20 shadow">
                            Most Selected
                          </div>
                        )}
                        
                        <div className="space-y-4">
                          <div className="space-y-2">
                            <h4 className="font-display font-bold text-white text-lg">{plan.name}</h4>
                            <p className="text-xs text-gray-400 leading-tight">{plan.desc}</p>
                          </div>

                          <div className="flex items-baseline gap-1.5">
                            <span className="font-display font-bold text-3xl text-white">{plan.price}</span>
                            <span className="text-xs text-gray-400">/ {plan.period}</span>
                          </div>

                          <div className="h-px bg-white/5" />

                          <ul className="space-y-3">
                            {plan.features.map((feat, fIdx) => (
                              <li key={fIdx} className="flex gap-2.5 items-start text-xs text-gray-300">
                                <Lucide.Check className="w-4 h-4 text-brand-primary shrink-0 mt-0.5" />
                                <span>{feat}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <button
                          onClick={() => setCurrentTab("book-demo")}
                          className={`w-full py-3 rounded-xl font-bold text-xs font-mono tracking-wider uppercase border transition-all mt-auto ${plan.isPopular ? "bg-brand-primary text-slate-950 border-transparent hover:opacity-90" : "bg-slate-950 border-white/10 text-white hover:border-brand-primary/40"}`}
                        >
                          Deploy Module
                        </button>
                      </div>
                    </GoogleTvCard>
                  ))}
                </div>
              </section>

              {/* SECTION 13: TESTIMONIALS CAROUSEL */}
              <section className="space-y-12">
                <div className="text-center max-w-3xl mx-auto space-y-4">
                  <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-white">Trusted by Healthcare Visionaries</h2>
                  <p className="text-gray-400">
                    Discover how hospital administrators and operational directors drive excellence using Trishika's platforms.
                  </p>
                </div>

                <div className="grid md:grid-cols-3 gap-8">
                  {TESTIMONIALS.map((test, idx) => (
                    <GoogleTvCard
                      key={idx}
                      iconName="Quote"
                      iconColor="text-brand-primary"
                      containerClassName="w-full"
                    >
                      <div className="flex flex-col justify-between h-full space-y-6">
                        <p className="text-sm text-gray-300 italic leading-relaxed">
                          "{test.quote}"
                        </p>
                        
                        <div className="flex gap-3.5 items-center pt-4 border-t border-white/5 mt-auto">
                          <img
                            src={test.image}
                            alt={test.author}
                            className="w-10 h-10 rounded-full object-cover border border-white/10"
                          />
                          <div>
                            <h4 className="font-display font-bold text-white text-xs">{test.author}</h4>
                            <p className="text-[10px] text-gray-400 font-mono tracking-wide">{test.role} // {test.organization}</p>
                          </div>
                        </div>
                      </div>
                    </GoogleTvCard>
                  ))}
                </div>
              </section>

              {/* SECTION 14: FAQ ACCORDION */}
              <section className="max-w-3xl mx-auto space-y-8">
                <div className="text-center space-y-4">
                  <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-white">Frequently Asked Inquiries</h2>
                  <p className="text-gray-400">Have questions regarding sandboxes, local installations, or GDPR/ABDM audits? We have them answered.</p>
                </div>

                <div className="space-y-4">
                  {FAQ_LIST.map((faq, idx) => {
                    const isOpen = activeFaqIdx === idx;
                    return (
                      <div
                        key={idx}
                        className="rounded-2xl border border-white/5 bg-slate-900/20 overflow-hidden transition-all"
                      >
                        <button
                          onClick={() => setActiveFaqIdx(isOpen ? null : idx)}
                          className="w-full text-left p-6 flex justify-between items-center gap-4 text-white hover:text-brand-primary font-medium transition-colors"
                        >
                          <span>{faq.question}</span>
                          {isOpen ? <Lucide.ChevronUp className="w-5 h-5 shrink-0" /> : <Lucide.ChevronDown className="w-5 h-5 shrink-0" />}
                        </button>
                        
                        <AnimatePresence>
                          {isOpen && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              className="border-t border-white/5 bg-slate-950/40"
                            >
                              <p className="p-6 text-xs text-gray-400 leading-relaxed whitespace-pre-wrap">{faq.answer}</p>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* SECTION 15: BOOK DEMO LARGE CTA FORM */}
              <section className="relative rounded-3xl overflow-hidden glass-panel border border-white/10 p-8 md:p-12">
                <div className="absolute right-0 top-0 w-80 h-80 rounded-full bg-brand-primary/10 blur-3xl" />
                
                <div className="grid md:grid-cols-2 gap-8 items-center relative z-20">
                  <div className="space-y-6">
                    <span className="text-xs font-mono font-bold text-brand-primary uppercase">Direct Integration</span>
                    <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-white">Schedule an Operational Consultation</h2>
                    <p className="text-sm text-gray-400 leading-relaxed">
                      Request a private demonstration with our solutions engineers. We will analyze your expected bed size and prepare a custom ABDM sandbox deployment plan.
                    </p>
                    <div className="flex gap-4 items-center">
                      <Lucide.PhoneCall className="w-5 h-5 text-brand-primary" />
                      <span className="text-sm font-mono text-gray-300">+91 80 4912 3000 // Trishika Support</span>
                    </div>
                  </div>

                  <form
                    onSubmit={(e) => { e.preventDefault(); setDemoSubmitted(true); }}
                    className="space-y-4 bg-slate-950/80 p-6 rounded-2xl border border-white/5"
                  >
                    {demoSubmitted ? (
                      <div className="text-center py-12 space-y-4">
                        <div className="mx-auto w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20">
                          <Lucide.Check className="w-6 h-6" />
                        </div>
                        <h4 className="font-display font-bold text-white">Demonstration Requested!</h4>
                        <p className="text-xs text-gray-400 max-w-xs mx-auto leading-normal">
                          Trishika Technologies' solutions advisors will contact you via email inside the hour to finalize your deployment briefing.
                        </p>
                      </div>
                    ) : (
                      <>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-1.5">
                            <label className="text-[10px] uppercase font-mono tracking-wider text-gray-400">Hospital Name</label>
                            <input type="text" required className="w-full bg-slate-900 border border-white/10 rounded-lg p-2.5 text-xs text-white" placeholder="e.g. Trishika Clinic" />
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-[10px] uppercase font-mono tracking-wider text-gray-400">City</label>
                            <input type="text" required className="w-full bg-slate-900 border border-white/10 rounded-lg p-2.5 text-xs text-white" placeholder="e.g. Bangalore" />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-1.5">
                            <label className="text-[10px] uppercase font-mono tracking-wider text-gray-400">Total Beds</label>
                            <input
                              type="number"
                              value={demoBeds}
                              onChange={(e) => setDemoBeds(e.target.value)}
                              className="w-full bg-slate-900 border border-white/10 rounded-lg p-2.5 text-xs text-white"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-[10px] uppercase font-mono tracking-wider text-gray-400">Current Softwares</label>
                            <input
                              type="text"
                              value={demoSoftware}
                              onChange={(e) => setDemoSoftware(e.target.value)}
                              className="w-full bg-slate-900 border border-white/10 rounded-lg p-2.5 text-xs text-white"
                            />
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[10px] uppercase font-mono tracking-wider text-gray-400">Work Email Address</label>
                          <input type="email" required className="w-full bg-slate-900 border border-white/10 rounded-lg p-2.5 text-xs text-white" placeholder="e.g. director@trishika.org" />
                        </div>

                        <button
                          type="submit"
                          className="w-full py-3 rounded-xl bg-gradient-to-r from-brand-primary to-brand-secondary text-slate-950 font-bold font-mono tracking-wider uppercase text-xs"
                        >
                          Submit Demonstration Request
                        </button>
                      </>
                    )}
                  </form>
                </div>
              </section>

              {/* SECTION 16: FOOTER (See bottom of component) */}
            </motion.div>
          )}

          {/* SUB-PAGES / VIEWS */}

          {/* ABOUT PAGE */}
          {currentTab === "about" && (
            <motion.div
              key="about"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-16"
            >
              <div className="text-center max-w-3xl mx-auto space-y-4">
                <span className="text-xs font-mono font-bold text-brand-primary uppercase">Trishika Technologies</span>
                <h1 className="font-display text-4xl font-bold tracking-tight text-white">Our Mission & Leadership</h1>
                <p className="text-gray-400">Spearheading the digital evolution of India's medical network through high-performance software engineering.</p>
              </div>

              <div className="grid md:grid-cols-2 gap-12 items-center">
                <div className="space-y-6">
                  <h3 className="font-display text-2xl font-bold text-white">The Trishika Technologies Vision</h3>
                  <p className="text-gray-300 leading-relaxed text-sm">
                    Trishika Technologies and Solutions was established to bridge the massive gap between federal digital health mandates (like ABDM) and the physical realities of multi-department clinics and hospitals across India.
                  </p>
                  <p className="text-gray-300 leading-relaxed text-sm">
                    We believe in clinical efficiency, secure medical ledger processing, and putting the citizen in absolute ownership of their digital portable records using secure cryptographic health locker paradigms.
                  </p>
                </div>
                <div className="relative">
                  <ThreeDCanvas sceneId={8} height="350px" />
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-8 py-12 border-t border-white/5">
                {[
                  { title: "Empower Physicians", desc: "Equip doctors with intelligent e-prescription cards and rapid diagnostic charts with zero manual administrative chores." },
                  { title: "Unify Ecosystems", desc: "Build bridges matching insurance rate cards with hospital billing modules to resolve pre-authorizations in seconds." },
                  { title: "ABDM Sandbox Ready", desc: "Offer out-of-the-box support for Ayushman Bharat registries, shielding hospitals from sandbox development cycles." }
                ].map((val, idx) => (
                  <div key={idx} className="space-y-3">
                    <span className="text-xs font-mono text-brand-primary font-bold">CORE_VALUE_0{idx + 1}</span>
                    <h4 className="font-display font-semibold text-white">{val.title}</h4>
                    <p className="text-xs text-gray-400 leading-relaxed">{val.desc}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* SOLUTIONS PAGE */}
          {currentTab === "solutions" && (
            <motion.div
              key="solutions"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-16"
            >
              <div className="text-center max-w-3xl mx-auto space-y-4">
                <h1 className="font-display text-4xl font-bold tracking-tight text-white">Healthcare Solutions Catalog</h1>
                <p className="text-gray-400">Modular configurations optimized for clinics, diagnostics providers, TPAs, and corporate nodes.</p>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {[
                  { icon: "Building2", title: "Corporate Multi-Specialties", desc: "Manage beds, nursing schedules, radiology integrations, and multi-tenant billing across regional hospital chains." },
                  { icon: "Stethoscope", title: "Single Practitioner Clinics", desc: "Keep outpatient calendars, generate standard e-prescriptions, and sync patients to India's ABHA network." },
                  { icon: "ShieldAlert", title: "Insurance TPAs", desc: "Audit hospital billing lines, score anomalies using cognitive OCR, and pre-authorize CASHLESS settlements in seconds." },
                  { icon: "Beaker", title: "Diagnostic Labs (LIS)", desc: "Print barcodes, interface directly with laboratory automation machines, and send records straight to patient health lockers." },
                  { icon: "Smartphone", title: "Patient Applications", desc: "A personal interface allowing users to view prescriptions, schedule lab bookings, and authorize temporary physician access." },
                  { icon: "Cpu", title: "State Health Departments", desc: "Consolidated multi-hospital dashboards, checking vaccine stock levels and state-wide ABDM compliance metrics." }
                ].map((sol, idx) => (
                  <GoogleTvCard
                    key={idx}
                    iconName={sol.icon}
                    iconColor="text-brand-primary"
                    containerClassName="w-full"
                    className="space-y-4"
                  >
                    <div className="space-y-2 mt-2">
                      <h4 className="font-display font-bold text-white text-base">{sol.title}</h4>
                      <p className="text-xs text-gray-400 leading-relaxed">{sol.desc}</p>
                    </div>
                  </GoogleTvCard>
                ))}
              </div>
            </motion.div>
          )}

          {/* PRODUCTS PAGE */}
          {currentTab === "products" && (
            <motion.div
              key="products"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-16"
            >
              <div className="text-center max-w-3xl mx-auto space-y-4">
                <span className="text-xs font-mono font-bold text-brand-secondary uppercase">Product Suite</span>
                <h1 className="font-display text-4xl font-bold tracking-tight text-white">Full-Scale Enterprise Modules</h1>
                <p className="text-gray-400">Discover Trishika's integrated platforms driving hospitals, claims networks, and ABDM nodes.</p>
              </div>

              <div className="space-y-12">
                {[
                  { title: "Hospital Management System (HMS)", desc: "A robust ERP for comprehensive healthcare operations. Integrated receptionist desks, OPD queues, bedside nurse charts, PACS servers, laboratory machine adapters, and itemized ledger systems.", sceneId: 6 },
                  { title: "Patient Digital Health App", desc: "FHIR-compliant health lockers allowing patients to hold, access, and transfer their discharge files, medicine cards, and vaccine slips. Fully integrated with ABHA generation tools.", sceneId: 7 },
                  { title: "AI-Powered Insurance Claim Suite", desc: "Audit invoices inside regional hospitals. Instantly scanner invoices, diagnostic sheets, and pre-auth rate cards to flag billing errors or anomalies with zero delay.", sceneId: 5 }
                ].map((prod, idx) => (
                  <div key={idx} className="grid md:grid-cols-2 gap-12 items-center border-b border-white/5 pb-12 last:border-0">
                    <div className="space-y-6">
                      <span className="text-xs font-mono text-brand-primary font-bold">MODULE_0{idx + 1}</span>
                      <h3 className="font-display text-2xl font-bold text-white">{prod.title}</h3>
                      <p className="text-sm text-gray-300 leading-relaxed">{prod.desc}</p>
                      <button
                        onClick={() => setCurrentTab("book-demo")}
                        className="px-5 py-2.5 rounded-xl bg-brand-primary text-slate-950 font-bold text-xs font-mono uppercase"
                      >
                        Request Module Demo
                      </button>
                    </div>
                    <div>
                      <ThreeDCanvas sceneId={prod.sceneId} height="350px" />
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* ABDM GATEWAY PAGE */}
          {currentTab === "abdm" && (
            <motion.div
              key="abdm"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-16"
            >
              <div className="text-center max-w-3xl mx-auto space-y-4">
                <span className="text-xs font-mono font-bold text-brand-primary uppercase">National Health Data Grid</span>
                <h1 className="font-display text-4xl font-bold tracking-tight text-white">ABDM / ABHA Sandbox Compliance</h1>
                <p className="text-gray-400">Complete, ready-to-run gateway certified by the National Health Authority Sandbox team.</p>
              </div>

              <div className="grid md:grid-cols-2 gap-12 items-center">
                <div className="space-y-6">
                  <h3 className="font-display text-2xl font-bold text-white">Shield Your Hospital from Integration Bottlenecks</h3>
                  <p className="text-gray-300 leading-relaxed text-sm">
                    Developing and testing an ABDM sandbox adapter in-house is an expensive, year-long endeavor. NexusCure is certified to handle the heavy lifting.
                  </p>
                  
                  <div className="space-y-4 font-mono text-xs">
                    <div className="flex gap-2.5 items-center">
                      <Lucide.CheckCircle className="w-5 h-5 text-brand-accent" />
                      <span>ABHA Card Generation (with Biometric or OTP)</span>
                    </div>
                    <div className="flex gap-2.5 items-center">
                      <Lucide.CheckCircle className="w-5 h-5 text-brand-accent" />
                      <span>HPR Doctor Register Entry Validation</span>
                    </div>
                    <div className="flex gap-2.5 items-center">
                      <Lucide.CheckCircle className="w-5 h-5 text-brand-accent" />
                      <span>HFR Facility Entry Mapping</span>
                    </div>
                    <div className="flex gap-2.5 items-center">
                      <Lucide.CheckCircle className="w-5 h-5 text-brand-accent" />
                      <span>HIP & HIU Time-Bound Consent Managers</span>
                    </div>
                  </div>
                </div>

                <div>
                  <ThreeDCanvas sceneId={4} height="380px" />
                </div>
              </div>

              {/* ABDM Visual Compliance Tracker Section */}
              <AbdmComplianceTracker />
            </motion.div>
          )}

          {/* AI PLATFORM PAGE (WITH VEO IMAGE-TO-VIDEO GENERATOR) */}
          {currentTab === "ai" && (
            <motion.div
              key="ai"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-16"
            >
              <div className="text-center max-w-3xl mx-auto space-y-4">
                <span className="text-xs font-mono font-bold text-brand-secondary bg-brand-secondary/10 px-3 py-1 rounded-full uppercase">Veo 3.1 Fast Video & Cognitive AI</span>
                <h1 className="font-display text-4xl font-bold tracking-tight text-white">Trishika AI Research Lab</h1>
                <p className="text-gray-400">Discover our generative video synthesis models and OCR transcription pipelines driving diagnostic innovation.</p>
              </div>

              {/* LIVE INTERACTIVE VEO VIDEO GENERATOR */}
              <div className="grid lg:grid-cols-2 gap-12 items-start glass-panel p-8 rounded-3xl border border-white/10">
                <div className="space-y-6">
                  <div>
                    <span className="text-xs font-mono text-brand-secondary uppercase block mb-1">State-of-the-Art Generative Model</span>
                    <h3 className="font-display text-2xl font-bold text-white">Veo 3.1 Medical Video Synthesizer</h3>
                    <p className="text-sm text-gray-400 leading-relaxed mt-2">
                      Upload reference anatomical illustrations or medical imaging, formulate your simulation prompt, and generate pristine 3D clinical visualization videos using the <strong>veo-3.1-fast-generate-preview</strong> model.
                    </p>
                  </div>

                  <div className="space-y-4 text-xs">
                    <div className="space-y-2">
                      <label className="text-gray-400 block font-mono">1. UPLOAD IMAGE FOR GENERATION REFERENCE</label>
                      <div className="border-2 border-dashed border-white/10 rounded-xl p-6 text-center hover:border-brand-secondary/40 transition-colors relative cursor-pointer">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageUpload}
                          className="absolute inset-0 opacity-0 cursor-pointer"
                        />
                        {veoImage ? (
                          <div className="space-y-2">
                            <img src={veoImage} alt="Reference Preview" className="mx-auto max-h-32 rounded-lg object-contain" />
                            <p className="text-brand-secondary font-mono text-[10px]">Reference Image Loaded successfully</p>
                          </div>
                        ) : (
                          <div className="space-y-2 text-gray-500">
                            <Lucide.UploadCloud className="w-8 h-8 mx-auto" />
                            <p>Drag & drop or Click to upload reference photo</p>
                            <p className="text-[10px]">Supporting JPEG, PNG up to 10MB</p>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-gray-400 block font-mono">2. DEFINE VISUALIZATION PROMPT</label>
                      <textarea
                        value={veoPrompt}
                        onChange={(e) => setVeoPrompt(e.target.value)}
                        rows={3}
                        className="w-full bg-slate-950 border border-white/10 rounded-xl p-3 text-white leading-relaxed focus:border-brand-secondary"
                        placeholder="e.g. Microscopic blood flow passing through capillary vessels..."
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-gray-400 block font-mono">ASPECT RATIO</label>
                        <select
                          value={veoAspectRatio}
                          onChange={(e) => setVeoAspectRatio(e.target.value)}
                          className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-white"
                        >
                          <option value="16:9">Landscape (16:9)</option>
                          <option value="9:16">Portrait (9:16)</option>
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-gray-400 block font-mono">RENDER MODEL</label>
                        <div className="p-2.5 bg-slate-900 border border-white/10 rounded-lg text-gray-300 font-mono text-[11px] flex items-center justify-between">
                          <span>veo-3.1-fast</span>
                          <span className="text-[9px] bg-brand-secondary/10 text-brand-secondary px-1.5 py-0.5 rounded uppercase">Active</span>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={handleVeoGenerate}
                      disabled={veoIsGenerating}
                      className="w-full py-4 rounded-xl bg-brand-secondary text-white font-bold font-mono tracking-wider uppercase text-xs shadow-[0_0_20px_rgba(139,92,246,0.4)] hover:opacity-90 transition-all flex items-center justify-center gap-2"
                    >
                      {veoIsGenerating ? (
                        <>
                          <Lucide.Loader2 className="w-4 h-4 animate-spin" /> Rendering Video Render Loop...
                        </>
                      ) : (
                        <>
                          <Lucide.Film className="w-4 h-4" /> Generate Video Loop with Veo 3.1
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Veo Video output viewport */}
                <div className="bg-slate-950 rounded-3xl border border-white/5 h-[480px] overflow-hidden flex flex-col justify-between p-6">
                  <div className="flex items-center justify-between border-b border-white/5 pb-3">
                    <span className="font-mono text-[10px] text-gray-500">VEO_3.1_RENDER_VIEWPORT</span>
                    <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded font-mono uppercase">Secure Node</span>
                  </div>

                  <div className="flex-1 flex items-center justify-center relative overflow-hidden">
                    {veoIsGenerating ? (
                      <div className="w-full max-w-xs space-y-4 text-center">
                        <Lucide.Loader2 className="w-10 h-10 text-brand-secondary animate-spin mx-auto" />
                        <div className="space-y-1.5">
                          <p className="text-xs font-mono text-gray-300">Rendering Frame Buffers ({veoProgress}%)</p>
                          <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden border border-white/5">
                            <div className="h-full bg-brand-secondary transition-all duration-300" style={{ width: `${veoProgress}%` }} />
                          </div>
                        </div>
                      </div>
                    ) : veoVideoUrl ? (
                      <div className="w-full h-full flex flex-col justify-center items-center">
                        <video
                          src={veoVideoUrl}
                          controls
                          autoPlay
                          loop
                          className={`rounded-2xl max-h-[300px] border border-white/10 ${veoAspectRatio === "9:16" ? "aspect-[9/16]" : "aspect-[16/9]"}`}
                        />
                        <span className="text-[10px] text-gray-500 mt-2 font-mono">Renderer successfully completed 5-second dynamic loop.</span>
                      </div>
                    ) : (
                      <div className="text-center text-gray-500 space-y-3 p-4">
                        <Lucide.Film className="w-12 h-12 text-gray-700 mx-auto" />
                        <p className="text-xs max-w-xs leading-normal">
                          Define visual parameters or load a mock healthcare reference image on the left, then click generate to render premium clinical loop animations!
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="border-t border-white/5 pt-3 flex justify-between text-[10px] font-mono text-gray-500">
                    <span>Frame: 150/150</span>
                    <span>Format: MP4 // HEVC</span>
                  </div>
                </div>
              </div>

              {/* COGNITIVE MEDICAL AI OVERVIEW */}
              <div className="grid md:grid-cols-2 gap-12 items-center">
                <div className="space-y-6">
                  <h3 className="font-display text-2xl font-bold text-white">Full Cognitive Audit Capabilities</h3>
                  <p className="text-gray-300 text-sm leading-relaxed">
                    Our AI products are formulated strictly to secure hospital cashflows and expedite patient cashless approvals. We ingest invoices, verify clinical codes, and score billing entries against government sandboxed templates in real-time.
                  </p>
                </div>
                <div>
                  <ThreeDCanvas sceneId={2} height="320px" />
                </div>
              </div>
            </motion.div>
          )}

          {/* PRICING COMPARISON PAGE */}
          {currentTab === "pricing" && (
            <motion.div
              key="pricing"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-16"
            >
              <div className="text-center max-w-3xl mx-auto space-y-4">
                <span className="text-xs font-mono font-bold text-brand-primary uppercase">Modular Licensing</span>
                <h1 className="font-display text-4xl font-bold tracking-tight text-white">NexusCure Plan Matrix</h1>
                <p className="text-gray-400">Scale seamlessly with cloud-native configurations designed for clinics, multi-specialties, and public health setups.</p>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
                {PRICING_PLANS.map((plan, idx) => (
                  <div key={idx} className="p-6 rounded-2xl bg-slate-900/30 border border-white/5 space-y-6">
                    <div>
                      <h4 className="font-display font-bold text-white">{plan.name}</h4>
                      <p className="text-xs text-gray-400 mt-1">{plan.desc}</p>
                    </div>
                    <div className="font-display text-2xl font-bold text-white">{plan.price} <span className="text-xs text-gray-500">/ {plan.period}</span></div>
                    <div className="h-px bg-white/5" />
                    <ul className="space-y-3">
                      {plan.features.map((f, i) => (
                        <li key={i} className="flex gap-2 items-start text-xs text-gray-300">
                          <Lucide.Check className="w-4 h-4 text-brand-primary shrink-0 mt-0.5" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* BLOG NEWS */}
          {currentTab === "blog" && (
            <motion.div
              key="blog"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-12"
            >
              <div className="text-center max-w-3xl mx-auto space-y-4">
                <span className="text-xs font-mono font-bold text-brand-primary uppercase">Trishika Editorial</span>
                <h1 className="font-display text-4xl font-bold tracking-tight text-white">Healthcare Technology Hub</h1>
                <p className="text-gray-400">Analyses and publications covering ABDM integration, cloud compliance, and clinical AI trends in India.</p>
              </div>

              <div className="grid md:grid-cols-3 gap-8">
                {[
                  { tag: "ABDM Sandbox", title: "ABHA Card Onboarding guidelines for regional multi-specialty hospitals.", desc: "A practical walkthrough on how hospitals configure HIP and HIU modules under sandbox audits." },
                  { tag: "Clinical AI", title: "Expediting cashless discharges using AI Claims verification engines.", desc: "How cognitive OCR reduces claim processing time for insurance providers under digital networks." },
                  { tag: "Cloud Security", title: "Securing clinical databases against medical network ransomware attacks.", desc: "Trishika Technologies' best practices regarding encryption, RBAC structures, and tamper-proof logs." }
                ].map((post, idx) => (
                  <div key={idx} className="p-6 rounded-2xl bg-slate-900/30 border border-white/5 space-y-4 hover:border-brand-primary/30 transition-all cursor-pointer">
                    <span className="text-[10px] font-mono text-brand-primary uppercase bg-brand-primary/10 px-2 py-0.5 rounded border border-brand-primary/20">{post.tag}</span>
                    <h4 className="font-display font-bold text-white text-base leading-snug">{post.title}</h4>
                    <p className="text-xs text-gray-400 leading-relaxed">{post.desc}</p>
                    <div className="flex justify-between items-center text-[10px] font-mono text-gray-500 pt-3 border-t border-white/5">
                      <span>14-Jul-2026</span>
                      <span>Read Article</span>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* CONTACT & MAPS GROUNDING */}
          {currentTab === "contact" && (
            <motion.div
              key="contact"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-16"
            >
              <div className="text-center max-w-3xl mx-auto space-y-4">
                <span className="text-xs font-mono font-bold text-brand-primary uppercase font-mono">Contact Trishika</span>
                <h1 className="font-display text-4xl font-bold tracking-tight text-white">Connect with Our Engineers</h1>
                <p className="text-gray-400">Have specific technical integration queries? Visit our Bangalore head office or query regional sandbox nodes.</p>
              </div>

              <div className="grid lg:grid-cols-2 gap-12">
                <div className="space-y-6">
                  <div className="p-6 rounded-2xl bg-slate-900/30 border border-white/5 space-y-4">
                    <h3 className="font-display font-bold text-lg text-white">Bangalore Corporate Headquarters</h3>
                    <div className="space-y-3 text-xs text-gray-300 font-mono">
                      <div className="flex gap-2">
                        <Lucide.MapPin className="w-5 h-5 text-brand-primary shrink-0" />
                        <span>Trishika Tech Park, Block C, outer Ring Road, Bangalore, Karnataka 560103</span>
                      </div>
                      <div className="flex gap-2">
                        <Lucide.Mail className="w-5 h-5 text-brand-primary shrink-0" />
                        <span>solutions@trishika.tech // support@nexuscure.in</span>
                      </div>
                      <div className="flex gap-2">
                        <Lucide.Phone className="w-5 h-5 text-brand-primary shrink-0" />
                        <span>+91 80 4912 3000 // toll-free support line</span>
                      </div>
                    </div>
                  </div>

                  {/* MAPS GROUNDED HOSPITAL FINDER */}
                  <div className="p-6 rounded-2xl glass-panel border border-white/10 space-y-4">
                    <div>
                      <h4 className="font-display font-bold text-sm text-white">ABDM Registered Facility finder</h4>
                      <p className="text-xs text-gray-400">Search real, active government-integrated health nodes utilizing live Google Maps Search Grounding</p>
                    </div>

                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={mapsLocation}
                        onChange={(e) => setMapsLocation(e.target.value)}
                        className="flex-1 bg-slate-950 border border-white/10 rounded-lg p-2.5 text-xs text-white"
                        placeholder="e.g. Mumbai, Maharashtra"
                      />
                      <button
                        onClick={handleMapsSearch}
                        disabled={mapsLoading}
                        className="bg-brand-primary text-slate-950 font-bold px-4 py-2.5 rounded-lg text-xs"
                      >
                        {mapsLoading ? "Searching..." : "Search"}
                      </button>
                    </div>

                    {mapsOutput && (
                      <div className="p-4 rounded-xl bg-slate-950 border border-white/5 text-xs text-gray-300 font-mono space-y-2 whitespace-pre-wrap leading-relaxed max-h-48 overflow-y-auto">
                        {mapsOutput}
                      </div>
                    )}
                  </div>
                </div>

                <form
                  onSubmit={(e) => { e.preventDefault(); alert("Lead captured! Trishika Technologies' support advisors will follow up shortly."); }}
                  className="space-y-4 p-6 bg-slate-900/30 rounded-2xl border border-white/5"
                >
                  <h3 className="font-display font-bold text-lg text-white">Hospital Engagement Form</h3>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-mono text-gray-400 block uppercase">First Name</label>
                      <input type="text" required className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-xs text-white" />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-mono text-gray-400 block uppercase">Work Phone</label>
                      <input type="tel" required className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-xs text-white" />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono text-gray-400 block uppercase">Your Clinical Message / Inquiry</label>
                    <textarea rows={4} required className="w-full bg-slate-950 border border-white/10 rounded-lg p-3 text-xs text-white leading-relaxed" placeholder="Tell us about your hospital bed capacity and ABDM sandbox requirements..." />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl bg-brand-primary text-slate-950 font-bold font-mono tracking-wider uppercase text-xs"
                  >
                    Submit Clinical Lead
                  </button>
                </form>
              </div>
            </motion.div>
          )}

          {/* REGISTER HOSPITAL */}
          {currentTab === "register-hospital" && (
            <motion.div
              key="register-hospital"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="max-w-2xl mx-auto glass-panel p-8 rounded-3xl border border-white/10 space-y-6"
            >
              <div>
                <span className="text-xs font-mono text-brand-primary uppercase">NHA Sandbox Registry</span>
                <h1 className="font-display text-3xl font-bold tracking-tight text-white">Hospital Registration Wizard</h1>
                <p className="text-xs text-gray-400">Onboard your facility node to Trishika's federated ABDM network.</p>
              </div>

              {regSubmitted ? (
                <div className="text-center py-12 space-y-4">
                  <div className="mx-auto w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20">
                    <Lucide.Check className="w-6 h-6" />
                  </div>
                  <h4 className="font-display font-bold text-white">Onboarding Registry Initialized!</h4>
                  <p className="text-xs text-gray-400 max-w-md mx-auto leading-normal">
                    The registration of <strong>{regHospitalName || "your hospital"}</strong> is pending. Trishika's compliance officers will verify your GSTIN/License entries and generate sandbox API credentials shortly.
                  </p>
                </div>
              ) : (
                <form
                  onSubmit={(e) => { e.preventDefault(); setRegSubmitted(true); }}
                  className="space-y-4 text-xs"
                >
                  <div className="space-y-1.5">
                    <label className="text-gray-400 block font-mono">HOSPITAL CORPORATE NAME</label>
                    <input
                      type="text"
                      required
                      value={regHospitalName}
                      onChange={(e) => setRegHospitalName(e.target.value)}
                      className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-white"
                      placeholder="e.g. Trishika Specialist Medicity"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-gray-400 block font-mono">GSTIN / TAX INDEX ID</label>
                      <input type="text" required className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-white" placeholder="29AAAAA1111A1Z1" />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-gray-400 block font-mono">REGISTRATION LICENSE CODE</label>
                      <input type="text" required className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-white" placeholder="LIC-Karnataka-9082" />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-gray-400 block font-mono">PHYSICAL STREET ADDRESS</label>
                    <input type="text" required className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-white" placeholder="outer Ring Road, Bangalore" />
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-gray-400 block font-mono">State</label>
                      <input type="text" required className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-white" placeholder="Karnataka" />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-gray-400 block font-mono">City</label>
                      <input type="text" required className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-white" placeholder="Bangalore" />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-gray-400 block font-mono">Postal Code</label>
                      <input type="text" required className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-white" placeholder="560103" />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 bg-brand-primary text-slate-950 font-bold font-mono tracking-wider uppercase text-xs rounded-xl"
                  >
                    Submit Sandbox Onboarding Request
                  </button>
                </form>
              )}
            </motion.div>
          )}

          {/* LOGIN PAGE */}
          {currentTab === "login" && (
            <motion.div
              key="login"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="max-w-md mx-auto glass-panel p-8 rounded-3xl border border-white/10 space-y-6"
            >
              <div className="text-center space-y-2">
                <span className="text-xs font-mono text-brand-primary uppercase">Trishika Federated Authentication</span>
                <h1 className="font-display text-2xl font-bold text-white">Access NexusCure Console</h1>
                <p className="text-xs text-gray-400">Select portal node to initiate secure session</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {["Hospital Staff", "Insurance TPA", "Patient Portal", "Super Admin"].map((role, idx) => (
                  <button
                    key={idx}
                    className="p-3 rounded-xl bg-slate-900 border border-white/5 hover:border-brand-primary/40 text-xs text-center font-medium text-gray-300 hover:text-white transition-all"
                  >
                    {role}
                  </button>
                ))}
              </div>

              <form
                onSubmit={(e) => { e.preventDefault(); alert("Session initialized! Welcome back to Trishika Tech Console."); setCurrentTab("home"); }}
                className="space-y-4 text-xs"
              >
                <div className="space-y-1.5">
                  <label className="text-gray-400 block font-mono">EMAIL ADDRESS</label>
                  <input type="email" required className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-white" placeholder="clinician@trishika.org" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-gray-400 block font-mono">PASSWORD</label>
                  <input type="password" required className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-white" />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-gradient-to-r from-brand-primary to-brand-secondary text-slate-950 font-bold font-mono tracking-wider uppercase text-xs rounded-xl"
                >
                  Verify Credentials & Login
                </button>
              </form>
            </motion.div>
          )}

          {/* BOOK DEMO */}
          {currentTab === "book-demo" && (
            <motion.div
              key="book-demo"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="max-w-xl mx-auto glass-panel p-8 rounded-3xl border border-white/10 space-y-6"
            >
              <div className="text-center space-y-2">
                <span className="text-xs font-mono text-brand-primary uppercase">Trishika Technologies Solutions</span>
                <h1 className="font-display text-3xl font-bold text-white">Book an HMS Demonstration</h1>
                <p className="text-xs text-gray-400">Configure regional clinical nodes with sandboxed ABDM pipelines</p>
              </div>

              {demoSubmitted ? (
                <div className="text-center py-12 space-y-4">
                  <div className="mx-auto w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20">
                    <Lucide.Check className="w-6 h-6" />
                  </div>
                  <h4 className="font-display font-bold text-white">Onboarding Session scheduled!</h4>
                  <p className="text-xs text-gray-400 max-w-sm mx-auto leading-normal">
                    Trishika Tech's principal solutions engineers will follow up directly at your work address inside the hour to verify your clinic registry files.
                  </p>
                </div>
              ) : (
                <form
                  onSubmit={(e) => { e.preventDefault(); setDemoSubmitted(true); }}
                  className="space-y-4 text-xs"
                >
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-gray-400 block font-mono">CONTACT FULL NAME</label>
                      <input type="text" required className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-white" />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-gray-400 block font-mono">CLINICAL EMAIL</label>
                      <input type="email" required className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-white" />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-gray-400 block font-mono">EXPECTED CLINIC BEDS</label>
                      <input
                        type="number"
                        value={demoBeds}
                        onChange={(e) => setDemoBeds(e.target.value)}
                        className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-white"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-gray-400 block font-mono">CURRENT CLINIC SOFTWARE</label>
                      <input
                        type="text"
                        value={demoSoftware}
                        onChange={(e) => setDemoSoftware(e.target.value)}
                        className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-white"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-gray-400 block font-mono">PREFERRED DEMONSTRATION DATE</label>
                    <input type="date" required className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-white" />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 bg-brand-primary text-slate-950 font-bold font-mono tracking-wider uppercase text-xs rounded-xl"
                  >
                    Confirm Demonstration Slot
                  </button>
                </form>
              )}
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* 3. Global Translucent Glass Footer */}
      <footer className="border-t border-white/5 bg-slate-950/80 mt-36 py-16 text-gray-400 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 md:grid-cols-6 gap-10">
          
          <div className="col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-brand-primary/10 flex items-center justify-center">
                <Lucide.Activity className="w-5 h-5 text-brand-primary" />
              </div>
              <span className="font-display font-bold text-white text-base">NexusCure Platform</span>
            </div>
            <p className="text-xs leading-relaxed max-w-sm">
              Trishika Technologies and Solutions is India's next-generation Intelligent Healthcare Technology Company specializing in Hospital ERP, automated insurance pre-auth, and ABDM sandbox registries.
            </p>
            <div className="text-[10px] font-mono text-gray-500">
              © 2026 Trishika Technologies & Solutions. All rights reserved.
            </div>
          </div>

          <div>
            <h5 className="font-display font-bold text-white text-xs uppercase tracking-wider mb-4">Products</h5>
            <ul className="space-y-2 text-xs">
              <li><button onClick={() => setCurrentTab("products")} className="hover:text-brand-primary">Hospital HMS</button></li>
              <li><button onClick={() => setCurrentTab("patient-app")} className="hover:text-brand-primary">Patient App</button></li>
              <li><button onClick={() => setCurrentTab("insurance")} className="hover:text-brand-primary">Claims Portal</button></li>
              <li><button onClick={() => setCurrentTab("abdm")} className="hover:text-brand-primary">ABDM Sandbox</button></li>
            </ul>
          </div>

          <div>
            <h5 className="font-display font-bold text-white text-xs uppercase tracking-wider mb-4">Solutions</h5>
            <ul className="space-y-2 text-xs">
              <li><button onClick={() => setCurrentTab("solutions")} className="hover:text-brand-primary">Regional Clinics</button></li>
              <li><button onClick={() => setCurrentTab("solutions")} className="hover:text-brand-primary">Diagnostics Labs</button></li>
              <li><button onClick={() => setCurrentTab("solutions")} className="hover:text-brand-primary">Insurance TPAs</button></li>
              <li><button onClick={() => setCurrentTab("solutions")} className="hover:text-brand-primary">Public Healthcare</button></li>
            </ul>
          </div>

          <div>
            <h5 className="font-display font-bold text-white text-xs uppercase tracking-wider mb-4">Company</h5>
            <ul className="space-y-2 text-xs">
              <li><button onClick={() => setCurrentTab("about")} className="hover:text-brand-primary">Our Story</button></li>
              <li><button onClick={() => setCurrentTab("about")} className="hover:text-brand-primary">Core Values</button></li>
              <li><button onClick={() => setCurrentTab("blog")} className="hover:text-brand-primary">Technology Blog</button></li>
              <li><button onClick={() => setCurrentTab("contact")} className="hover:text-brand-primary">Connect Offices</button></li>
            </ul>
          </div>

          <div>
            <h5 className="font-display font-bold text-white text-xs uppercase tracking-wider mb-4">Compliance</h5>
            <ul className="space-y-2 text-xs text-gray-500">
              <li>NHA Sandbox Certified</li>
              <li>HIPAA ISO/27001</li>
              <li>FHIR / HL7 Standards</li>
              <li>Made in Karnataka, India</li>
            </ul>
          </div>

        </div>
      </footer>

      {/* 4. Global Floating CureBot Chat Box (In bottom right of viewport) */}
      <div className="fixed bottom-6 right-6 z-50">
        <AnimatePresence>
          {chatOpen ? (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              className="w-80 sm:w-96 h-[480px] rounded-2xl glass-panel border border-white/15 shadow-2xl flex flex-col justify-between overflow-hidden"
            >
              {/* Chat Header */}
              <div className="p-4 bg-slate-900 border-b border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-brand-primary/10 flex items-center justify-center">
                    <Lucide.Sparkles className="w-4 h-4 text-brand-primary animate-pulse" />
                  </div>
                  <div>
                    <h4 className="font-display font-bold text-xs text-white">CureBot AI Advisor</h4>
                    <span className="text-[9px] font-mono text-brand-primary uppercase">Trishika Tech Agent</span>
                  </div>
                </div>
                <button
                  onClick={() => setChatOpen(false)}
                  className="p-1 rounded-lg hover:bg-white/5 text-gray-400 hover:text-white"
                >
                  <Lucide.X className="w-4 h-4" />
                </button>
              </div>

              {/* Chat Messages scroll area */}
              <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-950/60">
                {chatHistory.map((h, idx) => (
                  <div key={idx} className={`flex ${h.role === "user" ? "justify-end" : "justify-start"}`}>
                    <div className={`p-3 rounded-2xl max-w-[80%] text-xs leading-relaxed ${h.role === "user" ? "bg-brand-primary text-slate-950 rounded-tr-none font-medium" : "bg-slate-900 text-gray-200 border border-white/5 rounded-tl-none"}`}>
                      {h.content}
                    </div>
                  </div>
                ))}
                {chatLoading && (
                  <div className="flex justify-start">
                    <div className="bg-slate-900 p-3 rounded-2xl rounded-tl-none border border-white/5 flex gap-1.5 items-center">
                      <span className="h-1.5 w-1.5 rounded-full bg-brand-primary animate-bounce" />
                      <span className="h-1.5 w-1.5 rounded-full bg-brand-primary animate-bounce delay-150" />
                      <span className="h-1.5 w-1.5 rounded-full bg-brand-primary animate-bounce delay-300" />
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Chat Input form */}
              <form
                onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }}
                className="p-3 bg-slate-900 border-t border-white/10 flex gap-2"
              >
                <input
                  type="text"
                  value={chatMessage}
                  onChange={(e) => setChatMessage(e.target.value)}
                  placeholder="Ask CureBot about ABDM, claims or HMS..."
                  className="flex-1 bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-primary"
                />
                <button
                  type="submit"
                  className="p-2.5 rounded-xl bg-brand-primary text-slate-950 hover:opacity-90"
                >
                  <Lucide.Send className="w-4 h-4" />
                </button>
              </form>

            </motion.div>
          ) : (
            <motion.button
              onClick={() => setChatOpen(true)}
              className="flex items-center gap-2 bg-gradient-to-r from-brand-primary to-brand-secondary text-slate-950 font-bold px-4 py-3.5 rounded-2xl shadow-2xl hover:scale-105 active:scale-95 transition-all duration-300"
            >
              <Lucide.Sparkles className="w-5 h-5 text-slate-950 animate-pulse" />
              <span className="text-xs font-mono tracking-wider uppercase">CureBot AI</span>
            </motion.button>
          )}
        </AnimatePresence>
      </div>

    </div>
  );
}
