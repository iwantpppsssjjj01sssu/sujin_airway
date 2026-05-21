import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Plane, Sparkles, Shield, Cpu, Compass, Activity, Terminal, Radio } from "lucide-react";

interface IntroScreenProps {
  onComplete: () => void;
  key?: React.Key;
}

export default function IntroScreen({ onComplete }: IntroScreenProps) {
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<"loading" | "ready" | "flying" | "zooming">("loading");
  const [activeLogs, setActiveLogs] = useState<string[]>([
    "[ SYSTEM ] Booting Sujin OS v2.6.0...",
    "[ SYSTEM ] Core graphics engines online."
  ]);

  const onCompleteRef = useRef(onComplete);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  // Progress Bar Simulation
  useEffect(() => {
    if (phase !== "loading") return;

    const interval = setInterval(() => {
      setProgress((prev) => {
        const next = prev + Math.floor(Math.random() * 4) + 1;
        if (next >= 100) {
          clearInterval(interval);
          return 100;
        }
        return next;
      });
    }, 90);

    return () => clearInterval(interval);
  }, [phase]);

  // Handle high-tech scroll log terminal entries based on progress
  useEffect(() => {
    const logsMap: { threshold: number; text: string }[] = [
      { threshold: 12, text: "[ CORE ] Aerodynamics vector path mapping active." },
      { threshold: 25, text: "[ CORE ] SVG flight path calibrated: heading 315° NW." },
      { threshold: 38, text: "[ NAV ] Quantum autopilot locking Mapo Station base." },
      { threshold: 52, text: "[ NAV ] Cruise flight level preset: FL320 (32,000 FT)." },
      { threshold: 68, text: "[ AUDIO ] Audio synthesis engine: Brown-noise APU igniting." },
      { threshold: 78, text: "[ AUDIO ] Engine acoustic frequency tuned to 142.8Hz." },
      { threshold: 88, text: "[ THEME ] Cosmic shaders active: Deep Black, Brown & Purple." },
      { threshold: 95, text: "[ SYSTEM ] Cabin pressure stabilized. Pitch & Roll sensors ready." },
      { threshold: 99, text: "[ ENGINE ] Thrust 100% secured. Flight clearance confirmed." }
    ];

    logsMap.forEach((entry) => {
      if (progress >= entry.threshold) {
        setActiveLogs((prev) => {
          if (!prev.includes(entry.text)) {
            const newLogs = [...prev, entry.text];
            if (newLogs.length > 8) newLogs.shift();
            return newLogs;
          }
          return prev;
        });
      }
    });

    if (progress >= 100) {
      const timer = setTimeout(() => {
        setPhase("ready");
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [progress]);

  // Trigger Flight Animation Phase (if not clicked, auto take-off after 8 seconds)
  useEffect(() => {
    if (phase === "flying") {
      const timer = setTimeout(() => {
        setPhase("zooming");
      }, 3200); // 3.2s flight phase for smooth sweeping glide
      return () => clearTimeout(timer);
    }
    if (phase === "zooming") {
      const timer = setTimeout(() => {
        onCompleteRef.current();
      }, 800);
      return () => clearTimeout(timer);
    }
  }, [phase]);

  // Generate cosmic stars coordinates for glowing backdrop
  const stars = Array.from({ length: 40 }).map((_, i) => ({
    id: i,
    top: `${Math.random() * 100}%`,
    left: `${Math.random() * 100}%`,
    delay: Math.random() * 3,
    duration: 3 + Math.random() * 4,
    size: 1 + Math.random() * 1.5,
  }));

  // Sparkles following the airplane trail
  const sparks = Array.from({ length: 15 }).map((_, i) => ({
    id: i,
    delay: i * 0.08,
  }));

  const currentSpeed = Math.round(progress * 4.8); // 0 to 480 KTS
  const currentAltitude = Math.round(progress * 320) * 100; // 0 to 32,000 FT

  return (
    <div className="fixed inset-0 w-screen h-screen z-[9999] bg-[#030107] overflow-hidden flex items-center justify-center font-sans select-none">
      
      {/* Background Deepspace Gradients */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#030107] via-[#090514] to-[#04010b] z-0" />
      
      {/* Luxury Purple & Warm Brown Cosmic Nebulae */}
      <motion.div 
        className="absolute -top-[25%] -left-[15%] w-[65vw] h-[65vh] bg-gradient-to-br from-[#5b21b6]/10 via-[#3b0764]/5 to-transparent rounded-full blur-[130px] pointer-events-none"
        animate={{
          scale: [1, 1.1, 1],
          opacity: [0.5, 0.7, 0.5],
        }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div 
        className="absolute -bottom-[20%] -right-[10%] w-[55vw] h-[60vh] bg-gradient-to-tl from-[#78350f]/8 via-[#451a03]/4 to-transparent rounded-full blur-[110px] pointer-events-none"
        animate={{
          scale: [1, 1.15, 1],
          opacity: [0.4, 0.6, 0.4],
        }}
        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Cybernetic HUD Grid Lines */}
      <div 
        className="absolute inset-0 pointer-events-none opacity-20 z-0"
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(139, 92, 246, 0.12) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(180, 83, 9, 0.08) 1px, transparent 1px)
          `,
          backgroundSize: "60px 60px"
        }}
      />

      {/* Twinkling Stars */}
      <div className="absolute inset-0 pointer-events-none z-0">
        {stars.map((star) => (
          <motion.div
            key={star.id}
            className="absolute bg-white/70 rounded-full"
            style={{
              top: star.top,
              left: star.left,
              width: star.size,
              height: star.size,
            }}
            animate={{
              opacity: [0.1, 0.8, 0.1],
              scale: [0.8, 1.2, 0.8],
            }}
            transition={{
              duration: star.duration,
              repeat: Infinity,
              delay: star.delay,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>

      {/* --- HUD COCKPIT LAYOUT (LOADING & READY PHASE) --- */}
      <AnimatePresence mode="wait">
        {(phase === "loading" || phase === "ready") && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.95, filter: "blur(12px)" }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 w-full h-full z-10 flex flex-col justify-between p-6 md:p-8 text-slate-300 pointer-events-auto"
          >
            {/* 1. HUD TOP HEADER BAR */}
            <div className="w-full flex justify-between items-center bg-[#070312]/70 backdrop-blur-md border border-purple-950/40 px-6 py-3 rounded-2xl shadow-xl pointer-events-none">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-[#7c3aed] to-[#78350f] flex items-center justify-center shadow-lg shadow-purple-900/20">
                  <Plane className="w-4 h-4 text-white rotate-45" />
                </div>
                <div>
                  <span className="text-[10px] uppercase font-mono tracking-[0.25em] text-[#a78bfa] font-extrabold block">SUJIN AIRWAYS</span>
                  <h1 className="text-sm font-black text-white tracking-widest leading-none mt-1">FLIGHT SIMULATOR HUD v2.60</h1>
                </div>
              </div>
              
              <div className="hidden md:flex items-center gap-6 font-mono text-[10px] text-slate-400">
                <div className="flex items-center gap-1.5 border-r border-slate-800 pr-6">
                  <Activity className="w-3.5 h-3.5 text-[#d97706] animate-pulse" />
                  <span>TRANSPONDER: <strong className="text-white">7000 (XPDR)</strong></span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5 text-purple-400 animate-spin" style={{ animationDuration: "16s" }} />
                  <span>AUTOPILOT: <strong className="text-emerald-400 font-bold">READY</strong></span>
                </div>
              </div>

              <div className="flex items-center gap-2 bg-[#78350f]/15 px-3 py-1 rounded-full border border-[#78350f]/30">
                <span className="w-2 h-2 rounded-full bg-[#d97706] animate-ping" />
                <span className="text-[9px] font-mono text-[#f59e0b] font-bold">SYSTEM BOOTING</span>
              </div>
            </div>

            {/* 2. HUD MIDDLE PORTFOLIO PANELS GRID */}
            <div className="flex-1 my-6 grid grid-cols-12 gap-6 items-stretch min-h-0">
              
              {/* [LEFT PANEL] Speed Tape Columns */}
              <div className="col-span-2 hidden lg:flex flex-col justify-between items-center bg-[#070312]/40 backdrop-blur-sm border-y border-r border-purple-950/20 rounded-l-3xl py-8 relative overflow-hidden pointer-events-none">
                <div className="text-[9px] font-mono font-bold text-slate-500 uppercase tracking-widest mb-4">SPEED (KTS)</div>
                
                {/* Speed sliding tape container */}
                <div className="relative w-full h-[320px] flex items-center justify-center">
                  {/* Center cursor indicator */}
                  <div className="absolute left-0 w-full h-8 bg-gradient-to-r from-[#78350f]/20 via-[#3b0764]/20 to-transparent border-y border-[#78350f]/40 z-10 flex items-center pl-2">
                    <span className="text-xs font-bold text-white font-mono">{currentSpeed} KT</span>
                  </div>
                  
                  {/* Moving speed scale */}
                  <motion.div 
                    className="absolute w-full flex flex-col items-center gap-10 font-mono text-[10px] text-slate-500 font-bold"
                    animate={{ y: progress * 2.2 - 110 }}
                    transition={{ ease: "easeOut", duration: 0.1 }}
                  >
                    {[480, 400, 320, 240, 160, 80, 0].map((val) => (
                      <div key={`speed-${val}`} className="flex items-center gap-2 w-full justify-center">
                        <span className={currentSpeed >= val ? "text-purple-400 font-bold" : ""}>{val}</span>
                        <div className={`w-3 h-0.5 ${currentSpeed >= val ? "bg-purple-500" : "bg-slate-700"}`} />
                      </div>
                    ))}
                  </motion.div>
                </div>
                
                <div className="mt-4 font-mono text-center">
                  <span className="text-[9px] text-[#a78bfa] block font-bold">AIRSPEED</span>
                  <span className="text-xs font-black text-white">{currentSpeed} KTS</span>
                </div>
              </div>

              {/* [CENTER PANEL] PRIMARY CINEMATIC COCKPIT INTERFACE */}
              <div className="col-span-12 lg:col-span-8 flex flex-col justify-between items-center p-6 bg-[#06030e]/80 border border-purple-950/30 rounded-3xl relative overflow-hidden shadow-2xl">
                
                {/* Visual HUD central reticle crosshairs */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[380px] h-[380px] border border-white/5 rounded-full pointer-events-none flex items-center justify-center">
                  <div className="w-2 h-2 rounded-full bg-[#d97706]/30" />
                  <div className="absolute w-12 h-0.5 bg-purple-500/20 left-0" />
                  <div className="absolute w-12 h-0.5 bg-purple-500/20 right-0" />
                  <div className="absolute w-0.5 h-12 bg-purple-500/20 top-0" />
                  <div className="absolute w-0.5 h-12 bg-purple-500/20 bottom-0" />
                  <div className="absolute inset-10 border border-dashed border-purple-500/5 rounded-full" />
                </div>

                {/* Instrument: Central Gyroscopic Attitude Indicator & Circular Loader Compass Ring */}
                <div className="relative w-80 h-80 rounded-full flex items-center justify-center shrink-0 shadow-2xl bg-[#030107] border border-purple-500/10 mt-2 select-none">
                  {/* Concentric Neon Ticks and Compass Marks (0°, 90°, 180°, 270° / N, E, S, W) */}
                  <div className="absolute inset-0 rounded-full border border-dashed border-purple-500/20 animate-spin" style={{ animationDuration: "120s" }}></div>
                  <div className="absolute inset-4 rounded-full border border-purple-950/40"></div>
                  
                  {/* Compass Directions */}
                  <div className="absolute top-1 text-[8px] font-mono font-bold text-slate-500">N 000°</div>
                  <div className="absolute right-1.5 text-[8px] font-mono font-bold text-slate-500">E 090°</div>
                  <div className="absolute bottom-1 text-[8px] font-mono font-bold text-slate-500">S 180°</div>
                  <div className="absolute left-1.5 text-[8px] font-mono font-bold text-slate-500">W 270°</div>

                  {/* Circular Progress Path SVG (Concentric outer ring) */}
                  <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none select-none">
                    <defs>
                      <linearGradient id="circularProgressGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#7c3aed" /> {/* Neon Purple */}
                        <stop offset="60%" stopColor="#d97706" /> {/* Gold Amber */}
                        <stop offset="100%" stopColor="#f59e0b" /> {/* Neon Gold */}
                      </linearGradient>
                      <filter id="neonGlow">
                        <feGaussianBlur stdDeviation="4" result="coloredBlur"/>
                        <feMerge>
                          <feMergeNode in="coloredBlur"/>
                          <feMergeNode in="SourceGraphic"/>
                        </feMerge>
                      </filter>
                    </defs>
                    {/* Background Track */}
                    <circle
                      cx="160"
                      cy="160"
                      r="146"
                      fill="none"
                      stroke="rgba(124, 58, 237, 0.08)"
                      strokeWidth="8"
                    />
                    {/* Active Loading Arc */}
                    <motion.circle
                      cx="160"
                      cy="160"
                      r="146"
                      fill="none"
                      stroke="url(#circularProgressGrad)"
                      strokeWidth="8"
                      strokeLinecap="round"
                      strokeDasharray="917" // 2 * Math.PI * 146 = 917.3
                      animate={{ strokeDashoffset: 917 - (progress / 100) * 917 }}
                      transition={{ ease: "easeOut", duration: 0.15 }}
                      style={{ filter: "url(#neonGlow)" }}
                    />
                  </svg>

                  {/* Inner Gyroscopic Attitude Indicator Disk (190px diameter) */}
                  <div className="w-[190px] h-[190px] rounded-full border-4 border-[#78350f]/30 bg-[#030107] relative overflow-hidden flex items-center justify-center shadow-[inset_0_4px_20px_rgba(0,0,0,0.8)] z-10">
                    {/* Rotating Attitude horizon plane */}
                    <motion.div
                      className="absolute inset-0 w-full h-full"
                      animate={{
                        rotate: Math.sin(progress * 0.15) * 16 + (phase === "ready" ? Math.sin(Date.now() * 0.005) * 2 : 0),
                        y: Math.sin(progress * 0.25) * 10
                      }}
                      transition={{ ease: "easeOut", duration: 0.15 }}
                    >
                      {/* Sky (Deep Cosmic Purple with gradient and stars) */}
                      <div className="w-full h-1/2 bg-gradient-to-t from-[#3b0764] via-[#1e1b4b] to-[#030107] relative">
                        {/* Tiny horizon stars */}
                        <div className="absolute top-4 left-6 w-1 h-1 rounded-full bg-white/60 animate-ping"></div>
                        <div className="absolute top-8 right-8 w-0.5 h-0.5 rounded-full bg-white/40"></div>
                      </div>
                      {/* Horizon neon pitch line */}
                      <div className="w-full h-1 bg-[#f59e0b] shadow-[0_0_10px_#f59e0b]" />
                      {/* Ground (Rich twilight gradient) */}
                      <div className="w-full h-1/2 bg-gradient-to-b from-[#78350f] via-[#451a03] to-[#1c0d02]" />
                    </motion.div>

                    {/* Gyro markings / Pitch lines */}
                    <div className="absolute inset-3 border border-dashed border-white/10 rounded-full pointer-events-none" />
                    <div className="absolute w-16 h-8 border-t border-white/20 flex items-center justify-center font-mono text-[9px] text-white/50">15</div>
                    <div className="absolute w-10 h-8 border-b border-white/20 flex items-center justify-center font-mono text-[9px] text-white/50 mt-16">-15</div>

                    {/* Center paper plane icon inside gyro (Shivers slightly based on engine power/progress) */}
                    <motion.div
                      className="absolute z-25 pointer-events-none"
                      animate={
                        phase === "ready"
                          ? { 
                              y: [0, -3, 3, -1, 1, 0],
                              x: [0, 1, -1, 0],
                              rotate: [0, -1, 1, 0]
                            }
                          : { 
                              y: [0, (progress % 3) * 0.4 - 0.6, 0],
                              x: [0, (progress % 2) * 0.3 - 0.15, 0]
                            }
                      }
                      transition={{ repeat: Infinity, duration: phase === "ready" ? 0.8 : 0.15 }}
                    >
                      <svg width="46" height="34" viewBox="0 0 100 80" fill="none" className="drop-shadow-[0_4px_10px_rgba(168,85,247,0.7)]">
                        <g fill="#7c3aed">
                          {/* Left Wing */}
                          <path d="M0,45 L100,20 L50,55 Z" fill="#a78bfa" opacity="0.95" />
                          {/* Main fold */}
                          <path d="M50,55 L100,20 L60,80 Z" fill="#6d28d9" />
                          {/* Shadow */}
                          <path d="M0,45 L50,55 L50,49 Z" fill="#4c1d95" />
                          <path d="M50,49 L60,80 L50,55 Z" fill="#2e1065" />
                        </g>
                      </svg>
                    </motion.div>

                    {/* Pitch crosshairs */}
                    <div className="absolute z-20 w-24 h-1.5 flex items-center justify-between pointer-events-none">
                      <div className="w-8 h-1 bg-[#d97706] rounded-l shadow-[0_0_5px_#d97706]" />
                      <div className="w-3 h-3 rounded-full bg-[#f59e0b] shadow-[0_0_8px_#f59e0b] border border-white/20" />
                      <div className="w-8 h-1 bg-[#d97706] rounded-r shadow-[0_0_5px_#d97706]" />
                    </div>
                  </div>
                </div>

                {/* Dashboard Loading Metrics Info & Progress bar */}
                <div className="w-full max-w-lg space-y-4 relative z-10 mt-6 text-center">
                  <div>
                    <span className="text-[11px] text-purple-400 font-mono tracking-[0.35em] block uppercase font-black animate-pulse">
                      CO-PILOT CONSOLE INITIALIZATION IN PROGRESS
                    </span>
                    <h2 className="text-6xl sm:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-[#ca8a04] to-[#f59e0b] font-mono tracking-widest mt-2 drop-shadow-[0_0_25px_rgba(168,85,247,0.4)]">
                      {progress}%
                    </h2>
                    <span className="text-[10px] text-slate-500 font-mono tracking-widest uppercase block mt-1">SYSTEM BOOTING STATUS</span>
                  </div>

                  {/* Glowing progress thin line */}
                  <div className="w-full h-2 bg-black/50 rounded-full border border-purple-950/40 p-0.5 overflow-hidden shadow-inner relative">
                    <motion.div
                      className="h-full rounded-full bg-gradient-to-r from-purple-600 via-amber-600 to-yellow-500 shadow-[0_0_12px_rgba(245,158,11,0.6)]"
                      initial={{ width: "0%" }}
                      animate={{ width: `${progress}%` }}
                      transition={{ ease: "easeOut", duration: 0.15 }}
                    />
                  </div>

                  {/* Dynamic ready status indicator / Takeoff button */}
                  <div className="h-16 flex items-center justify-center mt-2">
                    <AnimatePresence mode="wait">
                      {phase === "ready" ? (
                        <motion.button
                          key="ready-btn"
                          initial={{ opacity: 0, scale: 0.85, y: 15 }}
                          animate={{ 
                            opacity: 1, 
                            scale: 1, 
                            y: 0,
                            boxShadow: [
                              "0 0 15px rgba(168,85,247,0.4)",
                              "0 0 35px rgba(217,119,6,0.6)",
                              "0 0 15px rgba(168,85,247,0.4)"
                            ]
                          }}
                          exit={{ opacity: 0, scale: 0.8, y: -15 }}
                          transition={{ 
                            boxShadow: { repeat: Infinity, duration: 2, ease: "easeInOut" },
                            default: { type: "spring", stiffness: 100, damping: 12 }
                          }}
                          onClick={() => setPhase("flying")}
                          className="px-10 py-4.5 rounded-full text-sm sm:text-base font-black bg-gradient-to-r from-[#d97706] via-[#7c3aed] to-[#78350f] text-white border border-white/20 select-auto flex items-center gap-3 pointer-events-auto cursor-pointer transition-transform hover:scale-105 active:scale-95 shadow-2xl"
                        >
                          <Plane className="w-5 h-5 text-white rotate-45 animate-bounce" />
                          <span>ENGAGE THRUSTERS: TAKEOFF / 이륙 개시 ➔</span>
                        </motion.button>
                      ) : (
                        <motion.div
                          key="loading-status"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="text-xs text-slate-400 font-mono tracking-widest uppercase flex items-center gap-2 animate-pulse"
                        >
                          <span className="w-2 h-2 rounded-full bg-purple-500 animate-ping"></span>
                          {progress < 30 ? (
                            <span>SYS: APU ENGINES IGNITING...</span>
                          ) : progress < 60 ? (
                            <span>SYS: CABIN ENVIRONMENT STABILIZING...</span>
                          ) : progress < 90 ? (
                            <span>SYS: COCKPIT VECTOR LOG LOCKING...</span>
                          ) : (
                            <span>SYS: FLIGHT CLEARANCE CONFIRMED...</span>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                {/* System check item indicators */}
                <div className="w-full grid grid-cols-2 md:grid-cols-4 gap-4 mt-2 border-t border-purple-950/20 pt-4 font-mono text-[9px] text-slate-400">
                  <div className="flex items-center gap-1.5 justify-center">
                    <Shield className="w-3 h-3 text-[#d97706]" />
                    <span>Auto-Pilot Secured</span>
                  </div>
                  <div className="flex items-center gap-1.5 justify-center">
                    <Compass className="w-3 h-3 text-purple-400 animate-pulse" />
                    <span>Vector Calibrated</span>
                  </div>
                  <div className="flex items-center gap-1.5 justify-center">
                    <Activity className="w-3 h-3 text-purple-400" />
                    <span>Shaders Synchronized</span>
                  </div>
                  <div className="flex items-center gap-1.5 justify-center">
                    <Radio className="w-3 h-3 text-[#d97706] animate-pulse" />
                    <span>Audio APU Ignited</span>
                  </div>
                </div>
              </div>

              {/* [RIGHT PANEL] Altitude Tape Columns */}
              <div className="col-span-2 hidden lg:flex flex-col justify-between items-center bg-[#070312]/40 backdrop-blur-sm border-y border-l border-purple-950/20 rounded-r-3xl py-8 relative overflow-hidden pointer-events-none">
                <div className="text-[9px] font-mono font-bold text-slate-500 uppercase tracking-widest mb-4">ALTITUDE (FT)</div>
                
                {/* Altitude sliding tape container */}
                <div className="relative w-full h-[320px] flex items-center justify-center">
                  {/* Center cursor indicator */}
                  <div className="absolute right-0 w-full h-8 bg-gradient-to-l from-[#78350f]/20 via-[#3b0764]/20 to-transparent border-y border-[#78350f]/40 z-10 flex items-center justify-end pr-2">
                    <span className="text-xs font-bold text-white font-mono">{currentAltitude.toLocaleString()} FT</span>
                  </div>
                  
                  {/* Moving altitude scale */}
                  <motion.div 
                    className="absolute w-full flex flex-col items-center gap-10 font-mono text-[10px] text-slate-500 font-bold"
                    animate={{ y: progress * 2.2 - 110 }}
                    transition={{ ease: "easeOut", duration: 0.1 }}
                  >
                    {[32000, 28000, 24000, 20000, 16000, 12000, 8000, 4000, 0].map((val) => (
                      <div key={`alt-${val}`} className="flex items-center gap-2 w-full justify-center">
                        <div className={`w-3 h-0.5 ${currentAltitude >= val ? "bg-purple-500" : "bg-slate-700"}`} />
                        <span className={currentAltitude >= val ? "text-purple-400 font-bold" : ""}>{val}</span>
                      </div>
                    ))}
                  </motion.div>
                </div>
                
                <div className="mt-4 font-mono text-center">
                  <span className="text-[9px] text-[#a78bfa] block font-bold">ALT LEVEL</span>
                  <span className="text-xs font-black text-white">{currentAltitude.toLocaleString()} FT</span>
                </div>
              </div>

            </div>

            {/* 3. HUD BOTTOM WIDGETS BAR */}
            <div className="w-full grid grid-cols-12 gap-6 items-center pointer-events-none">
              
              {/* Bottom Left: 360° Rotating Radar Panel */}
              <div className="col-span-12 md:col-span-5 bg-[#070312]/60 backdrop-blur-md border border-purple-950/40 rounded-2xl p-4 flex items-center gap-4 h-[120px]">
                <div className="w-20 h-20 rounded-full border border-purple-900/40 bg-black/50 relative overflow-hidden flex items-center justify-center shrink-0">
                  {/* Radar grid rings */}
                  <div className="absolute inset-2 border border-purple-950/20 rounded-full" />
                  <div className="absolute inset-5 border border-purple-950/10 rounded-full" />
                  <div className="absolute w-full h-0.5 bg-purple-950/30 top-1/2 -translate-y-1/2" />
                  <div className="absolute h-full w-0.5 bg-purple-950/30 left-1/2 -translate-x-1/2" />
                  
                  {/* Rotating sweep line */}
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-transparent to-[#78350f]/30 origin-center rounded-full"
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 4, ease: "linear" }}
                  />

                  {/* Flying Blips */}
                  <div className="absolute top-[25%] left-[30%] w-1.5 h-1.5 rounded-full bg-purple-400 animate-ping shadow-[0_0_8px_#c084fc]" />
                  <div className="absolute bottom-[30%] right-[35%] w-1.5 h-1.5 rounded-full bg-[#f59e0b] animate-pulse shadow-[0_0_8px_#f59e0b]" style={{ animationDelay: "1s" }} />
                </div>
                <div className="font-mono text-[9px] text-slate-400 space-y-1">
                  <div className="text-white font-bold flex items-center gap-1">
                    <Compass className="w-3 h-3 text-[#d97706] animate-pulse" /> RADAR VECTOR MONITORING
                  </div>
                  <div>CLOUD TARGETS: <span className="text-purple-400 font-bold">2 DETECTED</span></div>
                  <div>HEADING REF: <span className="text-[#f59e0b] font-bold">315° NW (MAPO BASE)</span></div>
                  <div>RANGE RATIO: <span className="text-slate-500">120 NM</span></div>
                </div>
              </div>

              {/* Bottom Right: High-Tech Diagnostic Terminal */}
              <div className="col-span-12 md:col-span-7 bg-[#070312]/60 backdrop-blur-md border border-purple-950/40 rounded-2xl p-4 h-[120px] flex gap-3 relative overflow-hidden">
                <Terminal className="w-4 h-4 text-purple-400 mt-0.5 shrink-0" />
                <div className="flex-1 font-mono text-[9px] text-purple-300 leading-relaxed overflow-y-auto pr-2 space-y-0.5 select-text">
                  {activeLogs.map((log, index) => (
                    <div key={`log-${index}`} className="flex justify-between items-center">
                      <span className={log.includes("SYSTEM") ? "text-[#f59e0b] font-semibold" : ""}>{log}</span>
                      <span className="text-slate-500 font-normal">[{new Date().toLocaleTimeString("ko-KR", { hour12: false })}]</span>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- 3D AERODYNAMIC PAPER AIRPLANE FLIGHT & ZOOM PHASE --- */}
      <AnimatePresence>
        {(phase === "flying" || phase === "zooming") && (
          <div className="absolute inset-0 w-full h-full pointer-events-none z-20 flex items-center justify-center overflow-hidden">
            
            {/* Aerodynamic flight vector dashed path */}
            <motion.svg 
              className="absolute inset-0 w-full h-full opacity-35"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 2.0, ease: "easeInOut" }}
            >
              <path
                d="M -20,90 Q 20,-30, 80,40 T 120,-10"
                fill="none"
                stroke="url(#trailLineGrad)"
                strokeWidth="1.2"
                strokeDasharray="2,2"
              />
              <defs>
                <linearGradient id="trailLineGrad" x1="0%" y1="100%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#7c3aed" /> {/* Purple */}
                  <stop offset="50%" stopColor="#d97706" /> {/* Amber/Bronze Brown */}
                  <stop offset="100%" stopColor="#b45309" /> {/* Warm Bronze */}
                </linearGradient>
              </defs>
            </motion.svg>

            {/* Glowing Stardust Trail Particles following the plane's acrobatic curve */}
            {sparks.map((spark) => (
              <motion.div
                key={`intro-spark-${spark.id}`}
                className="absolute w-4 h-4 rounded-full bg-gradient-to-tr from-[#7c3aed] via-[#b45309] to-[#f59e0b] blur-[2px] shadow-[0_0_15px_rgba(124,58,237,0.7)]"
                initial={{
                  x: "-100vw",
                  y: "70vh",
                  scale: 0.1,
                  opacity: 0,
                }}
                animate={{
                  // Staggered loop matching the plane's organic swoop perfectly
                  x: ["-100vw", "-45vw", "45vw", "-15vw", "0vw"],
                  y: ["70vh", "-45vh", "25vh", "-20vh", "0vh"],
                  scale: [0.1, 0.7, 0.5, 0.2, 0],
                  opacity: [0.9, 0.8, 0.6, 0.3, 0],
                }}
                transition={{
                  duration: 3.2,
                  delay: spark.delay,
                  ease: [0.25, 0.1, 0.25, 1.0],
                }}
              />
            ))}

            {/* Glowing sonic shockwave rings during Hyper-drive zoom phase */}
            {phase === "zooming" && (
              <>
                <motion.div 
                  className="absolute w-32 h-32 rounded-full border-2 border-purple-500/40 bg-transparent blur-xs"
                  initial={{ scale: 0.1, opacity: 0.8 }}
                  animate={{ scale: 15, opacity: 0 }}
                  transition={{ duration: 1.2, ease: "easeOut" }}
                />
                <motion.div 
                  className="absolute w-32 h-32 rounded-full border border-amber-600/30 bg-transparent blur-sm"
                  initial={{ scale: 0.1, opacity: 0.8 }}
                  animate={{ scale: 22, opacity: 0 }}
                  transition={{ duration: 1.4, delay: 0.15, ease: "easeOut" }}
                />
                <motion.div 
                  className="absolute w-32 h-32 rounded-full border border-purple-800/20 bg-transparent blur-md"
                  initial={{ scale: 0.1, opacity: 0.8 }}
                  animate={{ scale: 30, opacity: 0 }}
                  transition={{ duration: 1.6, delay: 0.3, ease: "easeOut" }}
                />
              </>
            )}

            {/* The Acrobatic 3D Paper Airplane flying in a stunning smooth curve */}
            <motion.div
              initial={{
                x: "-100vw",
                y: "70vh",
                rotateX: 20,
                rotateY: 45,
                rotateZ: 20,
                scale: 0.12,
              }}
              animate={
                phase === "flying"
                  ? {
                      // Ultra-smooth double parabolic swooping loops
                      x: ["-100vw", "-45vw", "45vw", "-15vw", "0vw"],
                      y: ["70vh", "-45vh", "25vh", "-20vh", "0vh"],
                      rotateX: [20, -35, 25, -10, 0],
                      rotateY: [45, -50, 15, -15, 0],
                      rotateZ: [20, -75, 35, -15, 0],
                      scale: [0.12, 0.45, 0.75, 1.25, 1.0],
                    }
                  : {
                      // Majestic cinematic hyper-drive zoom forward
                      x: 0,
                      y: 0,
                      scale: 50,
                      rotateX: 0,
                      rotateY: 0,
                      rotateZ: 4,
                      opacity: [1, 0.8, 0.25, 0],
                      filter: "blur(10px)",
                    }
              }
              transition={
                phase === "flying"
                  ? { duration: 3.2, ease: [0.25, 0.1, 0.25, 1.0] } // 3.2-second organic ease
                  : { duration: 0.8, ease: "easeIn" }
              }
              className="absolute flex items-center justify-center"
              style={{
                perspective: 1000,
                transformStyle: "preserve-3d",
              }}
            >
              {/* Airplane ambient glow halo in purple and bronze */}
              <motion.div 
                className="absolute w-64 h-64 bg-gradient-to-tr from-[#7c3aed]/20 via-[#78350f]/10 to-transparent rounded-full blur-2xl z-0"
                animate={phase === "zooming" ? { scale: [1, 2.5], opacity: 0 } : {}}
                transition={{ duration: 1.0 }}
              />

              {/* Custom SVG Paper Airplane styled in Black, Brown, Purple */}
              <svg 
                viewBox="0 0 100 80" 
                className="w-48 h-32 drop-shadow-[0_0_35px_rgba(124,58,237,0.45)] relative z-10"
              >
                <defs>
                  <linearGradient id="introPlanePurple" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#7c3aed" /> {/* Purple */}
                    <stop offset="100%" stopColor="#3b0764" /> {/* Dark Violet */}
                  </linearGradient>
                  <linearGradient id="introPlaneBrown" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#d97706" /> {/* Bronze */}
                    <stop offset="100%" stopColor="#78350f" /> {/* Warm Brown */}
                  </linearGradient>
                  <linearGradient id="introPlaneBlack" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#1e1b4b" />
                    <stop offset="100%" stopColor="#030107" />
                  </linearGradient>
                </defs>
                {/* Main Left Wing */}
                <path d="M0,45 L100,5 L50,55 Z" fill="url(#introPlanePurple)" opacity="0.95" />
                {/* Main Right Wing / Shadow */}
                <path d="M50,55 L100,5 L60,80 Z" fill="url(#introPlaneBrown)" />
                {/* Folding highlights & underbelly */}
                <path d="M0,45 L50,55 L50,49 Z" fill="url(#introPlaneBlack)" opacity="0.9" />
                <path d="M50,55 L60,80 L50,49 Z" fill="#2e1065" />
              </svg>

              {/* Dynamic physical jet streams attached to the wings */}
              {phase === "flying" && (
                <>
                  <div className="absolute right-full top-1/3 w-36 h-0.5 bg-gradient-to-r from-transparent via-[#7c3aed]/50 to-transparent origin-right rotate-[12deg] blur-[0.5px]" />
                  <div className="absolute right-full bottom-1/3 w-30 h-0.5 bg-gradient-to-r from-transparent via-[#d97706]/40 to-transparent origin-right -rotate-[12deg] blur-[0.5px]" />
                </>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 4. Hyper sonic cinematic whiteout flash transition */}
      <AnimatePresence>
        {phase === "zooming" && (
          <motion.div
            className="absolute inset-0 bg-white z-[99999] pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{
              duration: 0.8,
              ease: "easeIn",
            }}
          />
        )}
      </AnimatePresence>

    </div>
  );
}
