import React, { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";

interface ThreeDCanvasProps {
  sceneId: number; // 1 to 8
  width?: string;
  height?: string;
}

export default function ThreeDCanvas({ sceneId, width = "100%", height = "450px" }: ThreeDCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [dimensions, setDimensions] = useState({ width: 400, height: 400 });

  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      for (let entry of entries) {
        setDimensions({
          width: entry.contentRect.width || 400,
          height: entry.contentRect.height || 400,
        });
      }
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left - rect.width / 2) / (rect.width / 2);
    const y = (e.clientY - rect.top - rect.height / 2) / (rect.height / 2);
    setMousePos({ x, y });
  };

  const handleMouseLeave = () => {
    setMousePos({ x: 0, y: 0 });
  };

  // Render Scene SVG/Canvas based on ID
  const renderSceneContent = () => {
    const rx = mousePos.x * 12;
    const ry = mousePos.y * -12;

    switch (sceneId) {
      case 1: // Scene 1: Digital Smart Hospital Campus (Hero)
        return (
          <svg className="w-full h-full" viewBox="0 0 500 400" fill="none">
            <defs>
              <radialGradient id="glow1" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="cyberGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#0ea5e9" />
                <stop offset="50%" stopColor="#8b5cf6" />
                <stop offset="100%" stopColor="#10b981" />
              </linearGradient>
            </defs>
            <rect x="100" y="250" width="300" height="100" rx="4" fill="url(#glow1)" />
            
            {/* Hologram Hospital building blocks */}
            <g transform={`translate(${250 + rx * 1.5}, ${180 + ry * 1.5}) rotate(${rx}, 0, 0)`}>
              {/* Floating server/building nodes */}
              {[...Array(5)].map((_, i) => (
                <motion.rect
                  key={i}
                  x={-80 + i * 35}
                  y={-50 + i * 15}
                  width="40"
                  height="70"
                  rx="6"
                  stroke="url(#cyberGrad)"
                  strokeWidth="1.5"
                  fill="rgba(15, 23, 42, 0.75)"
                  animate={{
                    y: [-40 + i * 15, -60 + i * 15, -40 + i * 15],
                    opacity: [0.7, 0.9, 0.7]
                  }}
                  transition={{
                    duration: 4 + i,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                />
              ))}

              {/* Connected pulse data pathways */}
              <motion.path
                d="M -100 50 L 0 -10 L 100 50 M -60 10 L 40 40"
                stroke="#0ea5e9"
                strokeWidth="1"
                strokeDasharray="4 4"
                animate={{ strokeDashoffset: [0, -20] }}
                transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
              />

              {/* Orbiting medical signals */}
              <motion.circle
                cx="0"
                cy="0"
                r="110"
                stroke="rgba(139, 92, 246, 0.25)"
                strokeWidth="1"
              />
              {[...Array(3)].map((_, i) => (
                <motion.circle
                  key={i}
                  cx="0"
                  cy="0"
                  r="6"
                  fill="#0ea5e9"
                  filter="drop-shadow(0 0 8px #0ea5e9)"
                  animate={{
                    cx: [Math.sin(i) * 110, Math.sin(i + Math.PI) * 110],
                    cy: [Math.cos(i) * 110, Math.cos(i + Math.PI) * 110],
                  }}
                  transition={{
                    duration: 8 + i * 2,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                />
              ))}

              {/* Central Glowing Server Cloud Node */}
              <motion.circle
                cx="0"
                cy="-10"
                r="30"
                fill="rgba(14, 165, 233, 0.15)"
                stroke="#0ea5e9"
                strokeWidth="2"
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 3, repeat: Infinity }}
              />
              <path d="M-10 -15 H10 M-15 -8 H15 M-10 -1 H10" stroke="#0ea5e9" strokeWidth="2" strokeLinecap="round" />
            </g>
          </svg>
        );

      case 2: // Scene 2: AI Healthcare Brain (AI section)
        return (
          <svg className="w-full h-full" viewBox="0 0 500 400" fill="none">
            <defs>
              <linearGradient id="brainGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#8b5cf6" />
                <stop offset="100%" stopColor="#ec4899" />
              </linearGradient>
            </defs>
            <g transform={`translate(${250 + rx * 2}, ${180 + ry * 2})`}>
              {/* Brain outline of dots and glowing connections */}
              {[...Array(24)].map((_, i) => {
                const angle = (i / 24) * Math.PI * 2;
                const r = 80 + Math.sin(i * 3) * 20;
                const x = Math.cos(angle) * r;
                const y = Math.sin(angle) * r * 0.7; // Flattened ellipse
                
                return (
                  <g key={i}>
                    {/* Inner connections */}
                    {i % 3 === 0 && (
                      <motion.line
                        x1={x}
                        y1={y}
                        x2={0}
                        y2={0}
                        stroke="rgba(139, 92, 246, 0.3)"
                        strokeWidth="1"
                        animate={{ strokeWidth: [1, 2, 1] }}
                        transition={{ duration: 2, repeat: Infinity, delay: i * 0.1 }}
                      />
                    )}
                    {/* External Nodes */}
                    <motion.circle
                      cx={x}
                      cy={y}
                      r={4 + (i % 3)}
                      fill={i % 2 === 0 ? "#8b5cf6" : "#ec4899"}
                      filter="drop-shadow(0 0 4px #8b5cf6)"
                      animate={{
                        scale: [1, 1.3, 1],
                        opacity: [0.6, 1, 0.6]
                      }}
                      transition={{
                        duration: 2 + (i % 4),
                        repeat: Infinity,
                        delay: i * 0.1
                      }}
                    />
                  </g>
                );
              })}

              {/* Central Glowing AI core */}
              <motion.circle
                cx="0"
                cy="0"
                r="40"
                fill="url(#brainGrad)"
                opacity="0.2"
                animate={{ scale: [0.9, 1.2, 0.9] }}
                transition={{ duration: 4, repeat: Infinity }}
              />
              <motion.circle
                cx="0"
                cy="0"
                r="15"
                fill="none"
                stroke="#8b5cf6"
                strokeWidth="2.5"
                animate={{ rotate: 360 }}
                transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
              />
              <path d="M-6 -6 L6 6 M6 -6 L-6 6" stroke="#8b5cf6" strokeWidth="2" />
            </g>
          </svg>
        );

      case 3: // Scene 3: Medical Data Cloud (Security section)
        return (
          <svg className="w-full h-full" viewBox="0 0 500 400" fill="none">
            <g transform={`translate(${250 + rx * 1.5}, ${180 + ry * 1.5})`}>
              {/* Outer database concentric rings */}
              <motion.circle
                cx="0"
                cy="0"
                r="100"
                stroke="#10b981"
                strokeWidth="1"
                strokeDasharray="6 12"
                animate={{ rotate: 360 }}
                transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
              />
              <motion.circle
                cx="0"
                cy="0"
                r="130"
                stroke="rgba(16, 185, 129, 0.2)"
                strokeWidth="1.5"
              />

              {/* Center server blocks */}
              <g transform="translate(-40, -50)">
                {[...Array(3)].map((_, i) => (
                  <motion.g
                    key={i}
                    transform={`translate(0, ${i * 35})`}
                    animate={{
                      x: [0, 5, 0],
                    }}
                    transition={{
                      duration: 3 + i,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                  >
                    <rect width="80" height="25" rx="4" fill="rgba(16, 185, 129, 0.15)" stroke="#10b981" strokeWidth="1.5" />
                    <circle cx="15" cy="12" r="3" fill="#10b981" />
                    <circle cx="28" cy="12" r="3" fill="#10b981" />
                    <line x1="45" y1="12" x2="70" y2="12" stroke="rgba(16, 185, 129, 0.6)" strokeWidth="2" />
                  </motion.g>
                ))}
              </g>

              {/* Surrounding floating health metrics icons */}
              {[-120, 120].map((x, i) => (
                <motion.g
                  key={i}
                  transform={`translate(${x}, ${i * 40 - 20})`}
                  animate={{ y: [i * 40 - 10, i * 40 - 30, i * 40 - 10] }}
                  transition={{ duration: 4, repeat: Infinity }}
                >
                  <circle r="18" fill="rgba(3, 7, 18, 0.9)" stroke="#10b981" strokeWidth="1" />
                  <path d="M-6 0 H6 M0 -6 V6" stroke="#10b981" strokeWidth="2" />
                </motion.g>
              ))}
            </g>
          </svg>
        );

      case 4: // Scene 4: ABDM Network (ABDM section)
        return (
          <svg className="w-full h-full" viewBox="0 0 500 400" fill="none">
            <g transform={`translate(${250 + rx * 2}, ${185 + ry * 2})`}>
              {/* ABDM Concentric connection matrix */}
              <path d="M-100 -50 L100 -50 L150 50 L-150 50 Z" stroke="rgba(14, 165, 233, 0.2)" strokeWidth="1" />
              <path d="M0 -100 L120 20 L-120 20 Z" stroke="rgba(139, 92, 246, 0.2)" strokeWidth="1" />

              {/* Connective lines with glowing dashes */}
              <motion.line
                x1="-100" y1="-50" x2="100" y2="-50"
                stroke="#0ea5e9"
                strokeWidth="1.5"
                strokeDasharray="5 5"
                animate={{ strokeDashoffset: [0, -10] }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              />

              {/* ABDM Sandbox registries nodes */}
              {[
                { name: "ABHA", x: -100, y: -50, col: "#0ea5e9" },
                { name: "HPR", x: 100, y: -50, col: "#8b5cf6" },
                { name: "HFR", x: 130, y: 40, col: "#10b981" },
                { name: "HIP", x: -130, y: 40, col: "#f59e0b" },
                { name: "Consent", x: 0, y: -110, col: "#ec4899" }
              ].map((node, i) => (
                <g key={i} transform={`translate(${node.x}, ${node.y})`}>
                  <motion.circle
                    r="24"
                    fill="rgba(3, 7, 18, 0.95)"
                    stroke={node.col}
                    strokeWidth="2"
                    animate={{ scale: [1, 1.08, 1] }}
                    transition={{ duration: 3, repeat: Infinity, delay: i * 0.3 }}
                  />
                  <text
                    y="4"
                    fill="#f3f4f6"
                    fontSize="9"
                    fontWeight="600"
                    fontFamily="Space Grotesk"
                    textAnchor="middle"
                  >
                    {node.name}
                  </text>
                  <circle r="4" cy="-24" fill={node.col} />
                </g>
              ))}
            </g>
          </svg>
        );

      case 5: // Scene 5: Insurance Claim Flow (Insurance section)
        return (
          <svg className="w-full h-full" viewBox="0 0 500 400" fill="none">
            <g transform={`translate(${250 + rx * 2}, ${190 + ry * 2})`}>
              {/* Parallel flowing data paths */}
              {[-60, 0, 60].map((y, idx) => (
                <g key={idx}>
                  <line x1="-150" y1={y} x2="150" y2={y} stroke="rgba(255, 255, 255, 0.1)" strokeWidth="1" />
                  <motion.circle
                    r="4"
                    fill="#10b981"
                    filter="drop-shadow(0 0 6px #10b981)"
                    animate={{
                      cx: [-150, 150]
                    }}
                    transition={{
                      duration: 3 + idx,
                      repeat: Infinity,
                      ease: "linear",
                      delay: idx * 0.5
                    }}
                  />
                </g>
              ))}

              {/* OCR Scanner bar */}
              <motion.g
                animate={{
                  x: [-120, 120, -120]
                }}
                transition={{
                  duration: 6,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
              >
                <line x1="0" y1="-80" x2="0" y2="80" stroke="#0ea5e9" strokeWidth="3" opacity="0.8" />
                <rect x="-15" y="-80" width="30" height="160" fill="rgba(14, 165, 233, 0.08)" />
              </motion.g>

              {/* Document verification visual cards */}
              {[-120, 120].map((x, i) => (
                <g key={i} transform={`translate(${x}, 0)`}>
                  <rect x="-35" y="-50" width="70" height="100" rx="6" fill="rgba(15, 23, 42, 0.85)" stroke="#1f2937" strokeWidth="2" />
                  <line x1="-20" y1="-30" x2="20" y2="-30" stroke="#0ea5e9" strokeWidth="2" />
                  <line x1="-20" y1="-15" x2="10" y2="-15" stroke="gray" strokeWidth="1.5" />
                  <line x1="-20" y1="0" x2="15" y2="0" stroke="gray" strokeWidth="1.5" />
                  <rect x="-20" y="15" width="40" height="15" rx="3" fill="rgba(16, 185, 129, 0.15)" stroke="#10b981" />
                  <text x="0" y="26" fontSize="7" fill="#10b981" textAnchor="middle" fontWeight="bold">VERIFIED</text>
                </g>
              ))}
            </g>
          </svg>
        );

      case 6: // Scene 6: Hospital Operations Dashboard (Dashboard showcase)
        return (
          <svg className="w-full h-full" viewBox="0 0 500 400" fill="none">
            <g transform={`translate(${250 + rx * 1}, ${180 + ry * 1})`}>
              {/* Miniature holographic panels */}
              {[
                { title: "Admissions", value: "94.2%", color: "#0ea5e9", x: -140, y: -60 },
                { title: "OPD Queue", value: "14 min", color: "#8b5cf6", x: 40, y: -80 },
                { title: "Claim Rates", value: "99.1%", color: "#10b981", x: -80, y: 40 },
                { title: "Bed Status", value: "18 Free", color: "#f59e0b", x: 80, y: 30 }
              ].map((panel, idx) => (
                <motion.g
                  key={idx}
                  transform={`translate(${panel.x}, ${panel.y})`}
                  animate={{ y: [panel.y, panel.y - 8, panel.y] }}
                  transition={{ duration: 4 + idx, repeat: Infinity, ease: "easeInOut" }}
                >
                  <rect width="110" height="65" rx="6" fill="rgba(15, 23, 42, 0.9)" stroke={panel.color} strokeWidth="1.5" />
                  <text x="12" y="22" fill="gray" fontSize="9" fontWeight="500">{panel.title}</text>
                  <text x="12" y="45" fill="#f3f4f6" fontSize="16" fontWeight="bold" fontFamily="Space Grotesk">{panel.value}</text>
                  <circle cx="95" cy="20" r="4" fill={panel.color} />
                </motion.g>
              ))}

              {/* Dynamic radar scanner in the center */}
              <motion.circle
                cx="0"
                cy="0"
                r="50"
                stroke="rgba(255, 255, 255, 0.05)"
                strokeWidth="1"
              />
              <motion.line
                x1="0" y1="0" x2="48" y2="0"
                stroke="#0ea5e9"
                strokeWidth="2"
                animate={{ rotate: 360 }}
                transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
              />
            </g>
          </svg>
        );

      case 7: // Scene 7: Patient Health Journey (Workflow/Patient section)
        return (
          <svg className="w-full h-full" viewBox="0 0 500 400" fill="none">
            <g transform={`translate(${250 + rx * 2}, ${185 + ry * 2})`}>
              {/* Rotating health rings */}
              <motion.circle
                cx="0"
                cy="0"
                r="70"
                stroke="#ec4899"
                strokeWidth="1.5"
                strokeDasharray="4 8"
                animate={{ rotate: -360 }}
                transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
              />
              <motion.circle
                cx="0"
                cy="0"
                r="95"
                stroke="#0ea5e9"
                strokeWidth="1"
                strokeDasharray="8 12"
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              />

              {/* Center Heart beat signal */}
              <path
                d="M-45 0 L-25 0 L-18 -15 L-10 25 L0 -35 L10 15 L18 -5 L25 0 L45 0"
                stroke="#10b981"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                filter="drop-shadow(0 0 8px #10b981)"
              />

              {/* Patient avatar node */}
              <circle cx="0" cy="-60" r="16" fill="rgba(15, 23, 42, 0.9)" stroke="#0ea5e9" strokeWidth="2" />
              <path d="M-8 -54 A8 8 0 0 1 8 -54" stroke="#0ea5e9" strokeWidth="2" fill="none" />
              <circle cx="0" cy="-63" r="4" fill="#0ea5e9" />
            </g>
          </svg>
        );

      case 8: // Scene 8: Digital Healthcare City (Solutions/Footer section)
        return (
          <svg className="w-full h-full" viewBox="0 0 500 400" fill="none">
            <g transform={`translate(${250 + rx * 1.5}, ${180 + ry * 1.5})`}>
              {/* Grid of wireframe towers */}
              {[-120, -60, 0, 60, 120].map((x, idx) => {
                const height = 60 + Math.sin(idx * 1.8) * 40;
                return (
                  <motion.g
                    key={idx}
                    transform={`translate(${x}, ${80 - height})`}
                    animate={{
                      scaleY: [1, 1.05, 1],
                    }}
                    transition={{
                      duration: 3 + idx,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                  >
                    <rect
                      x="-18"
                      width="36"
                      height={height}
                      fill="rgba(15, 23, 42, 0.75)"
                      stroke="#0ea5e9"
                      strokeWidth="1"
                      opacity="0.8"
                    />
                    {/* Intersecting grid lines */}
                    {[...Array(Math.floor(height / 15))].map((_, j) => (
                      <line
                        key={j}
                        x1="-18"
                        y1={j * 15}
                        x2="18"
                        y2={j * 15}
                        stroke="rgba(14, 165, 233, 0.25)"
                        strokeWidth="1"
                      />
                    ))}
                  </motion.g>
                );
              })}
              {/* Ground grid */}
              <line x1="-180" y1="80" x2="180" y2="80" stroke="#8b5cf6" strokeWidth="2" />
            </g>
          </svg>
        );

      default:
        return null;
    }
  };

  return (
    <div
      ref={containerRef}
      className="relative overflow-hidden cursor-grab active:cursor-grabbing select-none flex items-center justify-center bg-radial from-slate-900/60 via-slate-950/20 to-transparent rounded-2xl border border-white/5 shadow-2xl"
      style={{ width, height }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* Dynamic Aura background circle */}
      <div
        className="absolute w-72 h-72 rounded-full blur-3xl opacity-20 transition-all duration-300 pointer-events-none"
        style={{
          background: sceneId % 3 === 0 ? "#10b981" : sceneId % 3 === 1 ? "#0ea5e9" : "#8b5cf6",
          left: `calc(50% - 144px + ${mousePos.x * 60}px)`,
          top: `calc(50% - 144px + ${mousePos.y * 60}px)`,
        }}
      />

      <div className="relative w-full h-full flex items-center justify-center">
        {renderSceneContent()}
      </div>

      {/* Floating coordinates indicator to reinforce "Spline 3D Hologram" aesthetics */}
      <div className="absolute bottom-4 right-4 font-mono text-[9px] text-gray-500 flex items-center gap-2">
        <span className="flex h-1.5 w-1.5 rounded-full bg-brand-primary animate-ping" />
        <span>X: {(mousePos.x * 100).toFixed(1)}</span>
        <span>Y: {(mousePos.y * -100).toFixed(1)}</span>
        <span className="text-gray-600">GRID_S{sceneId}</span>
      </div>
    </div>
  );
}
