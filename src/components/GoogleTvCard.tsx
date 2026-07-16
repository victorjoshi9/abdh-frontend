import React from "react";
import { motion } from "motion/react";
import * as Lucide from "lucide-react";

interface GoogleTvCardProps {
  children: React.ReactNode;
  className?: string;
  containerClassName?: string;
  iconName?: string;
  iconColor?: string;
  floating3DColor?: string;
  isPopular?: boolean;
  light?: boolean;
  onClick?: () => void;
  key?: string | number;
}

export default function GoogleTvCard({
  children,
  className = "",
  containerClassName = "",
  iconName,
  iconColor = "text-sky-400",
  floating3DColor,
  isPopular = false,
  light = false,
  onClick,
}: GoogleTvCardProps) {
  const IconComponent = iconName ? (Lucide as any)[iconName] : null;

  // Decide colors for light vs dark modes
  const bgGradient = light
    ? isPopular
      ? "from-sky-400 via-indigo-400 to-pink-400 shadow-[0_15px_30px_rgba(99,102,241,0.15)]"
      : "from-slate-200 via-slate-300 to-slate-200 hover:from-sky-400 hover:via-indigo-500 hover:to-pink-500"
    : isPopular
      ? "from-sky-400 via-indigo-500 to-pink-500 shadow-[0_0_25px_rgba(14,165,233,0.25)]"
      : "from-white/10 via-white/5 to-white/10 hover:from-sky-400 hover:via-indigo-500 hover:to-pink-500";

  const cardBackground = light
    ? "bg-white text-slate-800 rounded-[22px] p-6 h-full flex flex-col justify-between relative z-10"
    : "bg-[#0c1425]/90 backdrop-blur-2xl text-gray-200 rounded-[22px] p-6 h-full flex flex-col justify-between relative z-10";

  // Use fallback floating color if not provided
  const orbColor = floating3DColor || (light ? "from-sky-300/30 to-indigo-400/30" : "from-sky-400/20 to-indigo-500/20");

  return (
    <motion.div
      whileHover={{ y: -6, scale: 1.015, rotateX: -0.5 }}
      transition={{ type: "spring", stiffness: 350, damping: 25 }}
      onClick={onClick}
      className={`p-[2px] rounded-3xl bg-gradient-to-tr ${bgGradient} transition-all duration-500 shadow-[0_12px_30px_rgba(0,0,0,0.15)] hover:shadow-[0_20px_40px_rgba(99,102,241,0.2)] relative overflow-hidden group [transform-style:preserve-3d] ${onClick ? "cursor-pointer" : ""} ${containerClassName}`}
    >
      {/* Glossy Sheen sweeping reflection on hover */}
      <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out pointer-events-none z-20" />

      {/* Floating 3D Orb 1 (Pops behind card content) */}
      <motion.div
        animate={{
          y: [-8, 8, -8],
          x: [-5, 5, -5],
          rotate: [0, 360],
        }}
        transition={{
          duration: 7,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className={`absolute right-4 top-1/4 w-10 h-10 rounded-full bg-gradient-to-tr ${orbColor} blur-[1px] border border-white/25 shadow-[inset_-4px_-4px_12px_rgba(255,255,255,0.4),4px_6px_16px_rgba(0,0,0,0.12)] pointer-events-none z-0`}
      />

      {/* Floating 3D Orb 2 (Deeper glow) */}
      <motion.div
        animate={{
          y: [6, -6, 6],
          x: [4, -4, 4],
        }}
        transition={{
          duration: 9,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute left-6 bottom-4 w-14 h-14 rounded-full bg-gradient-to-br from-pink-500/10 via-indigo-500/5 to-transparent blur-[2px] border border-white/10 pointer-events-none z-0"
      />

      {/* Card Content container */}
      <div className={`${cardBackground} ${className}`}>
        {iconName && IconComponent && (
          <div className="mb-4">
            {/* 3D Floating Icon wrapper */}
            <motion.div
              animate={{
                y: [-3, 3, -3],
                rotate: [-2, 2, -2],
              }}
              transition={{
                duration: 5,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className={`p-3 rounded-2xl w-fit ${
                light
                  ? "bg-gradient-to-b from-slate-100 to-slate-50 border border-slate-200/80 shadow-[0_4px_12px_rgba(0,0,0,0.05),inset_0_2px_4px_rgba(255,255,255,0.8)]"
                  : "bg-gradient-to-b from-white/10 to-white/5 border border-white/15 shadow-[0_6px_15px_rgba(0,0,0,0.25),inset_0_2px_4px_rgba(255,255,255,0.15)]"
              } backdrop-blur-md flex items-center justify-center relative group-hover:scale-105 transition-transform duration-300`}
            >
              <IconComponent className={`w-6 h-6 ${iconColor}`} />
              <div className="absolute -inset-0.5 rounded-2xl bg-gradient-to-tr from-sky-400 to-indigo-500 opacity-0 group-hover:opacity-20 blur transition-opacity duration-300 pointer-events-none" />
            </motion.div>
          </div>
        )}
        {children}
      </div>
    </motion.div>
  );
}
