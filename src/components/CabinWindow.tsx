import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sun, Sunset, Moon, Volume2, VolumeX, Navigation, Eye, Compass, CloudSun, Heart, Star } from "lucide-react";
import { CustomCloud, TimeTheme } from "../types";

interface CabinWindowProps {
  theme: TimeTheme;
  onChangeTheme: (theme: TimeTheme) => void;
  customClouds: CustomCloud[];
  onFlyPlaneTrigger: number;
  altitude: number;
  speed: number;
  turbulence: "none" | "light" | "heavy";
  autopilot: boolean;
  currentSection: number;
  isPlayingHum: boolean;
  onToggleHum: () => void;
}

export default function CabinWindow({
  theme,
  onChangeTheme,
  customClouds,
  onFlyPlaneTrigger,
  altitude,
  speed,
  turbulence,
  autopilot,
  currentSection,
  isPlayingHum,
  onToggleHum,
}: CabinWindowProps) {
  const [volume, setVolume] = useState(0.15);
  const [isPaperPlaneFlying, setIsPaperPlaneFlying] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 45, y: 55 });
  const [isHovered, setIsHovered] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const noiseNodeRef = useRef<AudioWorkletNode | ScriptProcessorNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);

  // Web Audio Cabin Hum Synthesizer synced with Prop state
  useEffect(() => {
    if (isPlayingHum) {
      if (!audioCtxRef.current) {
        startHum();
      }
    } else {
      if (audioCtxRef.current) {
        stopHum();
      }
    }
  }, [isPlayingHum]);


  const startHum = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;

      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;

      // Generate airliner cabin noise using custom synthesized noise
      const bufferSize = 2 * ctx.sampleRate;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);

      // Generate brownian/pink noise (more low-frequency energy for comfortable hum)
      let lastOut = 0.0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        // Brown noise brown approximation filter
        output[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = output[i];
        output[i] *= 3.5; // Gain booster
      }

      const noiseNode = ctx.createBufferSource();
      noiseNode.buffer = noiseBuffer;
      noiseNode.loop = true;

      // Filter noise: airliner cabins filter high frequencies, leaving only rich lows
      const cabinLowpass = ctx.createBiquadFilter();
      cabinLowpass.type = "lowpass";
      cabinLowpass.frequency.value = 160; // Soft bass frequencies

      // Deep rumble engine oscillator (adds the low aircraft drone)
      const droneOsc = ctx.createOscillator();
      droneOsc.type = "sawtooth";
      droneOsc.frequency.value = 75; // Heavy aircraft engine low hum

      const droneFilter = ctx.createBiquadFilter();
      droneFilter.type = "lowpass";
      droneFilter.frequency.value = 85;

      const droneGain = ctx.createGain();
      droneGain.gain.value = 0.25;

      // Combine sources
      const mainGain = ctx.createGain();
      mainGain.gain.value = volume;
      gainNodeRef.current = mainGain;

      // Noise routing
      noiseNode.connect(cabinLowpass);
      cabinLowpass.connect(mainGain);

      // Drone routing
      droneOsc.connect(droneFilter);
      droneFilter.connect(droneGain);
      droneGain.connect(mainGain);

      // Connect to output
      mainGain.connect(ctx.destination);

      // Play
      noiseNode.start(0);
      droneOsc.start(0);

      noiseNodeRef.current = noiseNode;
    } catch (err) {
      console.error("Could not synthesise cabin noise:", err);
    }
  };

  const stopHum = () => {
    if (noiseNodeRef.current) {
      try {
        (noiseNodeRef.current as any).stop();
      } catch (e) {}
      noiseNodeRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close();
      audioCtxRef.current = null;
    }
  };

  // Adjust synthesizer gain when volume slider changes
  useEffect(() => {
    if (gainNodeRef.current && audioCtxRef.current) {
      gainNodeRef.current.gain.setValueAtTime(volume, audioCtxRef.current.currentTime);
    }
  }, [volume]);

  // Clean up synthesizer on component unmount
  useEffect(() => {
    return () => {
      if (audioCtxRef.current) {
        audioCtxRef.current.close();
      }
    };
  }, []);

  // Sync external plane trigger
  useEffect(() => {
    if (onFlyPlaneTrigger > 0) {
      executePlaneFlight();
    }
  }, [onFlyPlaneTrigger]);

  const executePlaneFlight = () => {
    if (isPaperPlaneFlying) return;
    setIsPaperPlaneFlying(true);
    setTimeout(() => {
      setIsPaperPlaneFlying(false);
    }, 4500); // Animation duration
  };

  // Sky Backdrop gradients depending on Theme
  const gradients = {
    day: "from-sky-300 via-sky-200 to-sky-100",
    sunset: "from-[#0a0314] via-[#3b125c] to-[#92400e]", // Black, Purple, and Amber/Bronze Brown
    night: "from-[#030107] via-[#0b0318] to-[#1e0a3a]",
  };

  // Render cloud items moving horizontal
  const [clouds, setClouds] = useState<{ id: string; x: number; y: number; speed: number; scale: number; opacity: number }[]>([]);

  useEffect(() => {
    // Standard system clouds and append user custom clouds
    const startingClouds = [
      { id: "c1", x: 10, y: 25, speed: 0.12, scale: 1.0, opacity: 0.8 },
      { id: "c2", x: 60, y: 45, speed: 0.08, scale: 0.8, opacity: 0.7 },
      { id: "c3", x: -40, y: 65, speed: 0.15, scale: 1.2, opacity: 0.5 },
    ];
    setClouds(startingClouds);
  }, []);

  // Render cloud animations
  useEffect(() => {
    const animationFrame = setInterval(() => {
      setClouds((prev) =>
        prev.map((c) => {
          let newX = c.x + c.speed;
          if (newX > 150) {
            newX = -80; // Loop back
          }
          return { ...c, x: newX };
        })
      );
    }, 40);
    return () => clearInterval(animationFrame);
  }, []);

  return (
    <div className={`relative w-full flex flex-col items-center justify-center ${
      currentSection >= 1 ? "max-w-none h-full" : "max-w-xl mx-auto"
    }`}>
      {/* Flight Stats Row (Thematic display) */}
      <div className={`w-full bg-[#0b0318]/90 border border-purple-500/30 backdrop-blur-md rounded-2xl p-4 flex justify-between items-center text-xs text-purple-200 font-mono mb-4 shadow-lg transition-all duration-1000 ${
        currentSection >= 1 ? "opacity-0 pointer-events-none -translate-y-4" : "opacity-100"
      }`}>
        <div className="flex items-center gap-1.5">
          <Navigation className="w-3.5 h-3.5 text-purple-400 rotate-45 animate-pulse" />
          <span>FLIGHT: <b className="text-purple-305 text-purple-300">PSJ-2026</b></span>
        </div>
        <div className="hidden sm:flex gap-4">
          <span>ALT: <b className="text-amber-500">{altitude.toLocaleString()} FT</b></span>
          <span>SPEED: <b className="text-purple-400">{speed} KM/H</b></span>
        </div>
        <div className="flex items-center gap-1">
          <span className={`w-2 h-2 rounded-full ${autopilot ? "bg-emerald-500 animate-ping" : "bg-amber-500 animate-pulse"} mr-1`}></span>
          <span>PILOT: <b className={autopilot ? "text-emerald-400" : "text-amber-400"}>{autopilot ? "AUTO" : "MANUAL"}</b></span>
        </div>
      </div>

      {/* Airplane Window Container - Main Outer Housing */}
      <motion.div
        animate={{
          x: turbulence === "heavy"
            ? [0, -3, 3, -2, 2, -1, 1, 0]
            : turbulence === "light"
            ? [0, -1, 1, -0.5, 0.5, 0]
            : 0,
          y: turbulence === "heavy"
            ? [0, 2, -2, 3, -1, 1, -3, 0]
            : turbulence === "light"
            ? [0, 0.5, -0.5, 1, -1, 0]
            : 0,
          padding: currentSection >= 1 ? "0px" : "24px",
          borderRadius: currentSection >= 1 ? "0px" : "80px",
          backgroundColor: currentSection >= 1 ? "rgba(0,0,0,0)" : "rgba(227, 226, 237, 1)",
          borderColor: currentSection >= 1 ? "rgba(255,255,255,0)" : "rgba(255,255,255,0.6)",
        }}
        transition={{
          x: turbulence !== "none" ? { repeat: Infinity, duration: 0.14 } : { type: "spring" },
          y: turbulence !== "none" ? { repeat: Infinity, duration: 0.14 } : { type: "spring" },
          padding: { type: "spring", stiffness: 85, damping: 20 },
          borderRadius: { type: "spring", stiffness: 85, damping: 20 },
          backgroundColor: { duration: 0.8 },
          borderColor: { duration: 0.8 },
        }}
        className={`relative w-full aspect-[3/4] flex items-center justify-center overflow-hidden ${
          currentSection >= 1
            ? "shadow-none border-0 w-full h-full aspect-auto"
            : "bg-gradient-to-b from-[#e3e2ed] via-[#b6b4cc] to-[#9794b5] shadow-[0_30px_60px_-15px_rgba(24,20,50,0.5),inset_0_4px_12px_rgba(255,255,255,0.8),inset_0_-8px_20px_rgba(0,0,0,0.2)] border border-white/60 p-6 rounded-[80px]"
        }`}
      >
        
        {/* Inner Window Rim - Elegant Deep Bevel */}
        <motion.div 
          animate={{
            padding: currentSection >= 1 ? "0px" : "10px",
            borderRadius: currentSection >= 1 ? "0px" : "65px",
            backgroundColor: currentSection >= 1 ? "rgba(0,0,0,0)" : "rgba(97, 95, 124, 1)",
          }}
          transition={{ type: "spring", stiffness: 85, damping: 20 }}
          className={`relative w-full h-full flex items-center justify-center ${
            currentSection >= 1
              ? "shadow-none"
              : "shadow-[inset_0_10px_25px_rgba(0,0,0,0.7),inset_0_-10px_25px_rgba(255,255,255,0.4),0_2px_4px_rgba(0,0,0,0.3)]"
          }`}
        >
          
          {/* Glasspane Sky Window (Visible Sky View) */}
          <motion.div 
            animate={{
              borderRadius: currentSection >= 1 ? "0px" : "55px",
            }}
            transition={{ type: "spring", stiffness: 85, damping: 20 }}
            className={`relative w-full h-full bg-gradient-to-b ${gradients[theme]} overflow-hidden select-none flex items-center justify-center ${
              currentSection >= 1
                ? "shadow-none"
                : "shadow-[inset_0_8px_16px_rgba(0,0,0,0.4)]"
            }`}
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const x = ((e.clientX - rect.left) / rect.width) * 100;
              const y = ((e.clientY - rect.top) / rect.height) * 100;
              setMousePos({ x, y });
            }}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
          >
            
            {/* Interactive Cursor-Following Paper Airplane */}
            <motion.div
              animate={{
                left: `${mousePos.x}%`,
                top: `${mousePos.y}%`,
                scale: isHovered ? 1.05 : 0.85,
                rotate: (mousePos.x - 50) * 0.45 - 10,
              }}
              transition={{ type: "spring", stiffness: 70, damping: 14 }}
              className="absolute pointer-events-none z-30 -translate-x-1/2 -translate-y-1/2 drop-shadow-[0_10px_14px_rgba(0,0,0,0.3)]"
              style={{ position: 'absolute' }}
            >
              {/* Shaded 3D Paper Plane Origami in the sky (Purple theme) */}
              <svg width="45" height="32" viewBox="0 0 100 80" fill="none">
                <g fill="#7c3aed">
                  {/* Top wing fold */}
                  <path d="M0,45 L100,20 L50,55 Z" fill="#a78bfa" opacity="0.95" />
                  {/* folding body crease */}
                  <path d="M50,55 L100,20 L60,80 Z" fill="#6d28d9" />
                  {/* under wing folds */}
                  <path d="M0,45 L50,55 L50,49 Z" fill="#4c1d95" />
                  <path d="M50,49 L60,80 L50,55 Z" fill="#2e1065" />
                </g>
              </svg>
            </motion.div>
            
            {/* Interactive Horizon Grid Gradient Layer */}
            <div className="absolute inset-0 bg-radial-gradient from-white/10 to-transparent pointer-events-none opacity-40"></div>

            {/* Seatbelt / Turbulence Alert sign */}
            {turbulence !== "none" && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ repeat: Infinity, duration: 1 }}
                className="absolute top-16 left-1/2 -translate-x-1/2 z-[40] bg-red-600 border border-red-400 text-white font-sans text-[8.5px] font-black tracking-widest px-3 py-1 rounded-full shadow-lg flex items-center gap-1.5"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping"></span>
                <span>FASTEN SEATBELT / 난기류</span>
              </motion.div>
            )}

            {/* SMOOTH DEPTH ZOOM-IN SKY WRAPPER (Magnifies as we go to lower sections) */}
            <motion.div
              animate={{
                scale: currentSection === 0 ? 1.0 : currentSection === 1 ? 1.25 : 1.55,
                y: currentSection === 0 ? 0 : currentSection === 1 ? "4%" : "8%",
              }}
              transition={{ type: "spring", stiffness: 45, damping: 14 }}
              className="absolute inset-0 origin-center flex items-center justify-center pointer-events-none"
            >

            {/* Sun/Moon representation */}
            <AnimatePresence mode="wait">
              {theme === "day" && (
                <motion.div
                  key="sun"
                  initial={{ y: 50, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -50, opacity: 0 }}
                  transition={{ duration: 1 }}
                  className="absolute top-12 right-12 w-10 h-10 rounded-full bg-amber-200/90 blur-xs shadow-[0_0_20px_rgba(253,230,138,0.7)]"
                />
              )}
              {theme === "sunset" && (
                <motion.div
                  key="sunset"
                  initial={{ y: 80, opacity: 0 }}
                  animate={{ y: 15, opacity: 1 }}
                  exit={{ y: -50, opacity: 0 }}
                  transition={{ duration: 1 }}
                  className="absolute top-16 right-16 w-14 h-14 rounded-full bg-gradient-to-t from-amber-600 to-purple-600 blur-xs shadow-[0_0_35px_rgba(217,119,6,0.6)]"
                />
              )}
              {theme === "night" && (
                <motion.div
                  key="moon"
                  initial={{ y: 50, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -50, opacity: 0 }}
                  transition={{ duration: 1 }}
                  className="absolute top-12 right-12 w-8 h-8 rounded-full bg-slate-100/90 blur-[1px] shadow-[0_0_15px_rgba(255,255,255,0.5)]"
                />
              )}
            </AnimatePresence>

            {/* Glowing star lights in Sky (For sunset and night) */}
            {(theme === "night" || theme === "sunset") && (
              <div className="absolute inset-0 pointer-events-none">
                {[...Array(14)].map((_, i) => (
                  <div
                    key={i}
                    className="absolute bg-white rounded-full animate-pulse"
                    style={{
                      width: Math.random() * 2 + 1 + "px",
                      height: Math.random() * 2 + 1 + "px",
                      top: Math.random() * 75 + "%",
                      left: Math.random() * 100 + "%",
                      animationDelay: i * 0.4 + "s",
                      animationDuration: Math.random() * 3 + 1.5 + "s",
                    }}
                  />
                ))}
              </div>
            )}

            {/* Drifting Clouds rendering */}
            <div className="absolute inset-0 pointer-events-none">
              {clouds.map((cloud) => (
                <div
                  key={cloud.id}
                  className="absolute text-white/55 filter drop-shadow-[0_4px_10px_rgba(255,255,255,0.2)] transition-all ease-linear"
                  style={{
                    left: `${cloud.x}%`,
                    top: `${cloud.y}%`,
                    transform: `scale(${cloud.scale})`,
                    opacity: cloud.opacity,
                  }}
                >
                  {/* Fluffy clouds styled in vector arcs */}
                  <svg width="100" height="40" viewBox="0 0 100 40" fill="currentColor">
                    <path d="M15,30 C15,22 22,15 30,15 C33,15 36,16 38,18 C42,12 50,8 58,8 C68,8 76,15 78,24 C84,24 90,29 90,35 C90,38 85,40 80,40 L15,40 C10,40 15,35 15,30 Z" />
                  </svg>
                </div>
              ))}

              {/* User drawn dynamic clouds floating */}
              {customClouds.map((cloud) => (
                <div
                  key={cloud.id}
                  className="absolute transition-all ease-linear"
                  style={{
                    left: `${cloud.x}%`,
                    top: `${cloud.y}%`,
                    transform: `scale(${cloud.size / 5})`,
                    opacity: 0.8,
                  }}
                >
                  <svg
                    width="120"
                    height="60"
                    viewBox="-20 -20 140 80"
                    fill="none"
                    stroke={cloud.color}
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="filter drop-shadow-[0_0_8px_rgba(255,255,255,0.8)]"
                  >
                    <polyline
                      points={cloud.points.map((p) => `${p.x},${p.y}`).join(" ")}
                    />
                  </svg>
                </div>
              ))}
            </div>

            {/* Glowing Ornaments from Prompt Image! (Star, purple sphere and Heart decals hanging symmetrically) */}
            <div className="absolute inset-0 pointer-events-none z-10 z-index-10">
              {/* Soft neon circles/spheres floating on margins */}
              <div className="absolute top-1/2 right-[10%] w-6 h-6 rounded-full bg-purple-500/40 mix-blend-screen blur-md animate-bounce" style={{ animationDuration: "6s" }}></div>
              
              {/* Symmetrical stars and heart decals positioned near border inside frame */}
              <motion.div 
                className="absolute left-[8%] bottom-[16%] flex items-center justify-center p-1.5 bg-[#7c3aed]/70 rounded-full border border-purple-300/40 text-purple-200"
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ repeat: Infinity, duration: 5 }}
              >
                <Star className="w-3.5 h-3.5 fill-purple-200" />
              </motion.div>

              <motion.div 
                className="absolute right-[8%] top-[45%] flex items-center justify-center p-1.5 bg-amber-600/70 rounded-full border border-amber-300/40 text-amber-200"
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ repeat: Infinity, duration: 4 }}
              >
                <Star className="w-3.5 h-3.5 fill-amber-300" />
              </motion.div>

              <motion.div 
                className="absolute right-[7%] top-[55%] flex items-center justify-center p-1.5 bg-purple-600/70 rounded-full border border-purple-300/40 text-purple-300"
                animate={{ scale: [1, 1.15, 1] }}
                transition={{ repeat: Infinity, duration: 3 }}
              >
                <Heart className="w-3.5 h-3.5 fill-purple-300" />
              </motion.div>
            </div>

            {/* Animated Paper Airplane Glider - Cruising across space! */}
            <AnimatePresence>
              {isPaperPlaneFlying && (
                <motion.div
                  key="paperplane"
                  initial={{ x: "-120%", y: "40%", rotate: 10, scale: 0.4 }}
                  animate={{
                    x: ["-100%", "48%", "60%", "150%"],
                    y: ["40%", "45%", "25%", "15%"],
                    rotate: [15, -5, -15, -20],
                    scale: [0.4, 1.1, 0.9, 0.3],
                  }}
                  transition={{ duration: 4.2, ease: "easeInOut" }}
                  className="absolute pointer-events-none drop-shadow-[0_12px_15px_rgba(0,0,0,0.3)] z-20"
                >
                  {/* Beautiful paper plane vector with shaded lines to look 3D origami (Bronze/Amber theme) */}
                  <svg width="84" height="60" viewBox="0 0 100 80" fill="none">
                    <g fill="#d97706">
                      {/* Left wing shadow polygon */}
                      <path d="M0,45 L100,5 L50,55 Z" fill="#f59e0b" opacity="0.95" />
                      {/* Folding body */}
                      <path d="M50,55 L100,5 L60,80 Z" fill="#b45309" />
                      {/* Under-fold flap */}
                      <path d="M0,45 L50,55 L50,49 Z" fill="#78350f" />
                      {/* Shading */}
                      <path d="M50,55 L60,80 L50,49 Z" fill="#451a03" />
                    </g>
                  </svg>
                </motion.div>
              )}
            </AnimatePresence>

            </motion.div>

            {/* Symmetrical wireframe ground ridges rising up as we descend */}
            <motion.div
              animate={{
                y: currentSection === 0 ? "100%" : currentSection === 1 ? "75%" : "30%"
              }}
              transition={{ type: "spring", stiffness: 40, damping: 14 }}
              className="absolute bottom-0 inset-x-0 h-1/2 pointer-events-none opacity-45 flex flex-col justify-end z-[25]"
            >
              <svg viewBox="0 0 100 40" fill="none" stroke="currentColor" className="w-full text-white/50">
                <path d="M0,40 L15,18 L32,28 L50,12 L68,24 L85,8 L100,22" strokeWidth="1.2" />
                <line x1="50" y1="12" x2="10" y2="40" strokeWidth="1.2" strokeDasharray="1,1" />
                <line x1="50" y1="12" x2="50" y2="40" strokeWidth="2.5" />
                <line x1="50" y1="12" x2="90" y2="40" strokeWidth="1.2" strokeDasharray="1,1" />
              </svg>
            </motion.div>

            {/* Landing Instrument / Approach HUD Reticle when in Stage 3 */}
            {currentSection === 2 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: [0.3, 0.9, 0.4, 0.9] }}
                transition={{ repeat: Infinity, duration: 2.2 }}
                className="absolute inset-0 flex items-center justify-center p-8 z-[35] pointer-events-none font-mono text-[7px] text-emerald-400 font-bold"
              >
                <div className="relative w-full h-full border border-emerald-400/20 rounded-full flex items-center justify-center">
                  <div className="absolute w-8 h-px bg-emerald-400/50"></div>
                  <div className="absolute h-8 w-px bg-emerald-400/50"></div>
                  <div className="absolute top-1/4 left-1/3 right-1/3 border-t border-emerald-400/20 text-center">-10°</div>
                  <div className="absolute bottom-1/4 left-1/3 right-1/3 border-b border-emerald-400/20 text-center">-20°</div>
                  
                  <div className="absolute top-4 left-4">ALT: 2.4K FT</div>
                  <div className="absolute top-4 right-4 animate-pulse">APPROACH_ENGAGED</div>
                  <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-center text-[6px] tracking-widest bg-emerald-950/85 px-2 py-0.5 rounded border border-emerald-400/30">
                    APPROACH_CRITERIA_MET
                  </div>
                </div>
              </motion.div>
            )}

            {/* Gentle Glass Gloss Reflection Highlight on top of everything */}
            <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/10 to-white/20 opacity-70 pointer-events-none rounded-[50px]"></div>
          </motion.div>
        </motion.div>
      </motion.div>

      {/* Control Pedestal - Dashboard switches (Adapts to floating cockpit pod in immersive mode) */}
      <div className={`transition-all duration-1000 flex flex-col gap-3.5 ${
        currentSection === 1
          ? "fixed bottom-8 right-8 max-w-[340px] w-full z-50 bg-[#030107]/95 backdrop-blur-lg border border-purple-500/45 rounded-2xl p-4 shadow-2xl pointer-events-auto"
          : currentSection === 2
          ? "opacity-0 pointer-events-none scale-95 translate-y-4 fixed bottom-8 right-8 max-w-[340px] z-50" // Hidden in Stage 2
          : "w-full mt-4 bg-[#0b0318]/90 backdrop-blur-md rounded-2xl p-4 border border-purple-500/20 shadow-xl"
      }`}>
        <div className="flex flex-col gap-3.5">
          {currentSection === 1 && (
            <div className="text-[10px] font-mono text-purple-300 uppercase tracking-widest border-b border-purple-500/10 pb-1.5 flex justify-between items-center">
              <span>Cockpit Environment Pod</span>
              <span className="w-2 h-2 rounded-full bg-[#7c3aed] animate-pulse"></span>
            </div>
          )}
          <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
            
            {/* Time & Backdrop Selectors */}
            <div className="flex bg-[#05020c] p-1 rounded-xl border border-purple-500/20 w-full sm:max-w-sm divide-x divide-purple-500/10">
              <button
                type="button"
                onClick={() => onChangeTheme("day")}
                className={`flex-1 py-1.5 flex justify-center items-center gap-1.5 text-xs rounded-lg transition-all cursor-pointer ${
                  theme === "day"
                    ? "bg-purple-500/20 text-purple-300 shadow-md border border-purple-500/10"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
                <span>주간</span>
              </button>
              <button
                type="button"
                onClick={() => onChangeTheme("sunset")}
                className={`flex-1 py-1.5 flex justify-center items-center gap-1.5 text-xs rounded-lg transition-all cursor-pointer ${
                  theme === "sunset"
                    ? "bg-amber-500/20 text-amber-300 shadow-md border border-amber-500/10"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <Sunset className="w-3.5 h-3.5" />
                <span>노을</span>
              </button>
              <button
                type="button"
                onClick={() => onChangeTheme("night")}
                className={`flex-1 py-1.5 flex justify-center items-center gap-1.5 text-xs rounded-lg transition-all cursor-pointer ${
                  theme === "night"
                    ? "bg-purple-950/40 text-purple-400 shadow-md border border-purple-500/10"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <Moon className="w-3.5 h-3.5" />
                <span>야간</span>
              </button>
            </div>

            {/* Trigger Paper Plane */}
            <button
              type="button"
              onClick={executePlaneFlight}
              disabled={isPaperPlaneFlying}
              className={`px-5 py-2 rounded-xl text-xs font-semibold select-none flex items-center justify-center gap-1.5 transition-all w-full sm:w-auto cursor-pointer ${
                isPaperPlaneFlying
                  ? "bg-slate-800 text-slate-500 cursor-not-allowed"
                  : "bg-gradient-to-r from-amber-600 via-purple-600 to-purple-800 hover:from-amber-500 hover:to-purple-500 text-white font-mono shadow-md shadow-purple-950/40"
              }`}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className={isPaperPlaneFlying ? "" : "animate-bounce"}>
                <path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7z"/>
              </svg>
              <span>FLIGHT SIMULATOR</span>
            </button>
          </div>

          {/* Hum Sound synthesizer controls */}
          <div className="flex items-center justify-between border-t border-purple-500/10 pt-3 text-xs w-full">
            <div className="flex items-center gap-2">
              <button
                onClick={onToggleHum}
                className={`p-2 rounded-lg transition-all flex items-center justify-center ${
                  isPlayingHum
                    ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40"
                    : "bg-purple-900/30 text-purple-400 hover:text-purple-300"
                }`}
                title="Toggle White Noise Airplane Cabin Sound"
              >
                {isPlayingHum ? <Volume2 className="w-4 h-4 animate-pulse" /> : <VolumeX className="w-4 h-4" />}
              </button>
              <span className="font-mono text-purple-200">
                COZY HUM: <b className={isPlayingHum ? "text-emerald-400" : "text-purple-400"}>{isPlayingHum ? "ON" : "OFF"}</b>
              </span>
            </div>

            {isPlayingHum && (
              <div className="flex items-center gap-2 max-w-xs w-28 sm:w-32 animate-fade-in">
                <span className="text-purple-400 text-[10px]">VOL</span>
                <input
                  type="range"
                  min="0.02"
                  max="0.4"
                  step="0.01"
                  value={volume}
                  onChange={(e) => setVolume(parseFloat(e.target.value))}
                  className="w-full h-1 bg-purple-950 rounded-lg appearance-none cursor-pointer accent-purple-400 focus:outline-none"
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
