import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Compass, Plane, Sparkles, ArrowDown, ArrowUp, HelpCircle, Plus, Info, MoreHorizontal, ChevronRight, CornerRightDown, Play, Pause, SkipForward, SkipBack, Heart, Moon, Sun } from "lucide-react";
import CabinWindow from "./components/CabinWindow";
import CloudCanvas from "./components/CloudCanvas";
import CabinStats from "./components/CabinStats";
import AviationTicket from "./components/AviationTicket";
import SwoopingPlaneConnector from "./components/SwoopingPlaneConnector";
import { CustomCloud, TimeTheme } from "./types";
import IntroScreen from "./components/IntroScreen";

const containerVariants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.22,
      delayChildren: 0.1
    }
  }
};

const cardEntranceVariants = {
  hidden: { opacity: 0, y: 55, scale: 0.95 },
  show: { 
    opacity: 1, 
    y: 0, 
    scale: 1, 
    transition: { 
      type: "spring", 
      stiffness: 70, 
      damping: 15 
    } 
  }
};

export default function App() {
  const [theme, setTheme] = useState<TimeTheme>("sunset");
  const [customClouds, setCustomClouds] = useState<CustomCloud[]>([]);
  const [introCompleted, setIntroCompleted] = useState(false);
  const [transitionFlashDone, setTransitionFlashDone] = useState(false);
  const [planeTrigger, setPlaneTrigger] = useState(0);
  const [currentSection, setCurrentSection] = useState(0); // 0: Welcome Cockpit, 1: Creation Lab, 2: Ticket Desk

  const [isPlayingHum, setIsPlayingHum] = useState(false);
  const handleToggleHum = () => setIsPlayingHum((prev) => !prev);

  // Global Flight Metrics Shared State (Bridges components together)
  const [altitude, setAltitude] = useState(32000);
  const [speed, setSpeed] = useState(840);
  const [turbulence, setTurbulence] = useState<"none" | "light" | "heavy">("none");
  const [autopilot, setAutopilot] = useState(true);

  // Real-time calculated timezone variables
  const [clocks, setClocks] = useState({
    pst: "00:00:00",
    gmt: "00:00:00",
    est: "00:00:00",
    kst: "00:00:00",
  });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const updateTimezones = () => {
      const now = new Date();
      const formatZone = (offset: number) => {
        const utc = now.getTime() + now.getTimezoneOffset() * 60000;
        const targetDate = new Date(utc + 3600000 * offset);
        const hh = String(targetDate.getHours()).padStart(2, "0");
        const mm = String(targetDate.getMinutes()).padStart(2, "0");
        const ss = String(targetDate.getSeconds()).padStart(2, "0");
        return { short: `${hh}:${mm}`, full: `${hh}:${mm}:${ss}` };
      };

      setClocks({
        pst: formatZone(-8).full,
        gmt: formatZone(0).full,
        est: formatZone(-5).full,
        kst: formatZone(9).full,
      });
      setTick((prev) => (prev + 1) % 360);
    };

    updateTimezones();
    const timer = setInterval(updateTimezones, 1000);
    return () => clearInterval(timer);
  }, []);

  // IntersectionObserver to auto-update currentSection based on manual scrolling
  useEffect(() => {
    const observerOptions = {
      root: null,
      rootMargin: "-15% 0px -15% 0px", // High precision intersection zone
      threshold: 0.35, // When significant part of section is in view
    };

    const observerCallback = (entries: IntersectionObserverEntry[]) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          const index = parseInt(id.replace("section-", ""), 10);
          if (!isNaN(index)) {
            setCurrentSection(index);
          }
        }
      });
    };

    const observer = new IntersectionObserver(observerCallback, observerOptions);

    [0, 1, 2, 3].forEach((idx) => {
      const el = document.getElementById(`section-${idx}`);
      if (el) observer.observe(el);
    });

    return () => {
      observer.disconnect();
    };
  }, []);

  const handleAddCloud = (newCloud: CustomCloud) => {
    setCustomClouds((prev) => [...prev, newCloud]);
    setPlaneTrigger((prev) => prev + 1);
  };

  const scrollToSection = (index: number) => {
    setCurrentSection(index);
    const target = document.getElementById(`section-${index}`);
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <>
      <AnimatePresence mode="wait">
        {!introCompleted && (
          <IntroScreen key="intro" onComplete={() => setIntroCompleted(true)} />
        )}
      </AnimatePresence>

      {/* Seamless transition white flash overlay */}
      <AnimatePresence>
        {introCompleted && !transitionFlashDone && (
          <motion.div
            className="fixed inset-0 bg-white z-[99999] pointer-events-none"
            initial={{ opacity: 1 }}
            animate={{ opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            onAnimationComplete={() => setTransitionFlashDone(true)}
          />
        )}
      </AnimatePresence>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: introCompleted ? 1 : 0 }}
        transition={{ duration: 1.0, ease: "easeOut" }}
        className={`bg-gradient-to-b from-[#030107] via-[#0b0318] to-[#1c0d02] text-slate-100 overflow-x-hidden relative font-sans select-none selection:bg-[#7c3aed] selection:text-white lg:pl-64 ${
          introCompleted ? "h-screen overflow-y-auto snap-y snap-mandatory scroll-smooth" : "h-screen overflow-hidden"
        }`}
      >
        
        {/* GLOBAL VIEWPORT-WIDE FLIGHT TRANSITION FLY-THROUGH CONNECTOR */}
      <SwoopingPlaneConnector currentSection={currentSection} />

      {/* LEFT SIDEBAR PANEL (GLASSMORPHIC COCKPIT CONTROLLER) */}
      <div className="hidden lg:flex fixed left-0 top-0 h-screen w-64 bg-[#05020c]/85 border-r border-white/10 backdrop-blur-xl z-50 flex-col justify-between py-8 px-6">
        
        {/* Branding header */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#7c3aed] to-[#78350f] flex items-center justify-center text-white shadow-lg shadow-purple-950/40">
            <svg viewBox="0 0 24 24" className="w-5 h-5 text-purple-200 fill-purple-200 animate-pulse" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2L14.8 9.2L22 12L14.8 14.8L12 22L9.2 14.8L2 12L9.2 9.2L12 2Z" />
            </svg>
          </div>
          <div>
            <span className="text-sm font-black tracking-widest text-white block uppercase">PARKSUJIN</span>
            <span className="text-[9px] uppercase tracking-[0.25em] text-purple-400 font-bold block mt-0.5">
              PORTFOLIO
            </span>
          </div>
        </div>

        {/* Navigation items */}
        <div className="flex flex-col gap-2 my-auto">
          {[
            { label: "CABIN LOG", sub: "About me", section: 0 },
            { label: "CONTROL PANEL", sub: "Skills", section: 1 },
            { label: "FLIGHT RECORDS", sub: "Projects", section: 2 },
            { label: "NAVIGATION", sub: "Workflow", section: 3 },
            { label: "SIGNAL", sub: "Contact", section: 3 },
          ].map((item, idx) => {
            const isActive = currentSection === item.section;
            return (
              <button
                key={idx}
                onClick={() => {
                  if (item.label === "SIGNAL") {
                    const el = document.getElementById("section-3");
                    if (el) {
                      el.scrollIntoView({ behavior: "smooth" });
                    }
                  } else {
                    scrollToSection(item.section);
                  }
                }}
                className={`group flex items-center gap-4 px-4 py-3 rounded-xl transition-all text-left relative cursor-pointer ${
                  isActive 
                    ? "bg-purple-950/30 border border-purple-500/20 text-white shadow-md" 
                    : "text-slate-400 hover:text-slate-200 hover:bg-white/5 border border-transparent"
                }`}
              >
                {isActive && (
                  <motion.div 
                    layoutId="activeSidebarIndicator"
                    className="absolute left-0 top-1/4 bottom-1/4 w-1 bg-purple-500 rounded-r-full"
                    transition={{ type: "spring", stiffness: 100, damping: 15 }}
                  />
                )}
                <div className="flex flex-col">
                  <span className={`text-xs font-black tracking-wider transition-colors ${isActive ? "text-purple-300" : "group-hover:text-white"}`}>
                    {item.label}
                  </span>
                  <span className="text-[9px] font-medium text-slate-500 mt-0.5 uppercase tracking-wide">
                    {item.sub}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Bottom Switchers & Copyright Info */}
        <div className="space-y-6 pt-6 border-t border-white/5">
          {/* Night Mode Custom Control */}
          <div className="flex flex-col gap-2 bg-purple-950/20 border border-purple-500/10 p-3 rounded-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-slate-300">
                <Moon className={`w-4 h-4 ${theme === "night" ? "text-purple-400 animate-pulse" : "text-slate-500"}`} />
                <span className="text-[10px] font-bold tracking-widest text-slate-200 uppercase">NIGHT MODE</span>
              </div>
              <button
                onClick={() => {
                  if (theme === "night") {
                    setTheme("sunset");
                  } else {
                    setTheme("night");
                  }
                }}
                className={`w-10 h-5 rounded-full p-0.5 transition-colors focus:outline-none flex items-center cursor-pointer ${
                  theme === "night" ? "bg-purple-500 justify-end" : "bg-slate-700 justify-start"
                }`}
              >
                <motion.div 
                  layout
                  className="w-4 h-4 rounded-full bg-white shadow-sm"
                  transition={{ type: "spring", stiffness: 200, damping: 20 }}
                />
              </button>
            </div>
            <span className="text-[8px] text-slate-500 font-medium leading-relaxed">
              {theme === "night" ? "You're in a calm night flight." : "Switch to starry night mode."}
            </span>
          </div>

          <div className="text-[10px] text-slate-500 font-medium tracking-wide">
            <p>© 2026 PARKSUJIN.</p>
            <p className="mt-0.5">All rights reserved.</p>
          </div>
        </div>
      </div>

      {/* PERSISTENT CINEMATIC CABIN WINDOW (DYNAMIC ACCELERATED SCALING) */}
      <div 
        className="fixed inset-0 lg:left-64 lg:w-[calc(100vw-16rem)] h-screen w-screen lg:w-auto flex items-center justify-center z-10 pointer-events-none overflow-hidden"
      >
        <motion.div 
          layout
          transition={{ type: "spring", stiffness: 85, damping: 20 }}
          className={`w-full h-full relative ${
            currentSection >= 1 ? "max-w-none px-0" : "max-w-[1720px] px-8 md:px-16"
          }`}
        >
          <motion.div 
            layout
            transition={{ type: "spring", stiffness: 85, damping: 20 }}
            className={`h-full w-full relative ${
              currentSection >= 1 
                ? "flex items-center justify-center" 
                : "grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
            }`}
          >
            <motion.div 
              layout
              transition={{ type: "spring", stiffness: 85, damping: 20 }}
              className={`flex items-center justify-center ${
                currentSection >= 1 ? "w-screen h-screen" : "lg:col-span-5 w-full"
              }`}
            >
              <motion.div
                layout
                animate={
                  currentSection === 0
                    ? { scale: 1.0, x: 0, y: 0, opacity: 1, rotate: 0, filter: "blur(0px)" }
                    : currentSection === 1
                    ? { scale: 0.9, x: "-18%", y: "5%", opacity: 0.8, rotate: -3, filter: "blur(0px)" }
                    : currentSection === 2
                    ? { scale: 0.75, x: "25%", y: "-10%", opacity: 0.45, rotate: 4, filter: "blur(1.5px)" }
                    : { scale: 0.55, x: "-30%", y: "20%", opacity: 0.15, rotate: -8, filter: "blur(2.5px)" }
                }
                transition={{ type: "spring", stiffness: 85, damping: 20 }}
                className={`w-full h-full ${
                  currentSection >= 1 ? "max-w-none" : "max-w-md"
                } ${currentSection <= 1 ? "pointer-events-auto" : "pointer-events-none"}`}
              >
                <CabinWindow
                  theme={theme}
                  onChangeTheme={setTheme}
                  customClouds={customClouds}
                  onFlyPlaneTrigger={planeTrigger}
                  altitude={altitude}
                  speed={speed}
                  turbulence={turbulence}
                  autopilot={autopilot}
                  currentSection={currentSection}
                  isPlayingHum={isPlayingHum}
                  onToggleHum={handleToggleHum}
                />
              </motion.div>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>

      {/* GLOBAL HUD FIXED INTERACTIVE FLOATING BACKGROUND ASSETS */}
      <div className="fixed inset-0 pointer-events-none z-0">
        {/* Floating Glass Jellyfish 01 - Cosmic Purple */}
        <motion.div 
          className="absolute top-[15%] left-[5%] w-[180px] h-[180px] bg-gradient-to-tr from-[#7c3aed]/20 via-white/5 to-transparent rounded-full blur-xl"
          animate={{
            y: [0, -18, 0],
            rotate: [0, 10, 0]
          }}
          transition={{
            repeat: Infinity,
            duration: 9,
            ease: "easeInOut"
          }}
        />

        {/* Floating Glass Jellyfish 02 - Warm Earthy Brown / Bronze */}
        <motion.div 
          className="absolute bottom-[20%] right-[8%] w-[260px] h-[260px] bg-gradient-to-bl from-[#78350f]/15 via-white/5 to-transparent rounded-[80px] blur-xl"
          animate={{
            y: [0, 24, 0],
            rotate: [45, 60, 45]
          }}
          transition={{
            repeat: Infinity,
            duration: 12,
            ease: "easeInOut"
          }}
        />

        {/* Floating Glass Jellyfish 03 - Bronze & Purple Hybrid */}
        <motion.div 
          className="absolute top-[50%] left-[80%] w-[140px] h-[140px] bg-gradient-to-r from-[#d97706]/10 via-[#7c3aed]/10 to-transparent rounded-full blur-lg"
          animate={{
            scale: [1, 1.15, 1],
            x: [0, -15, 0]
          }}
          transition={{
            repeat: Infinity,
            duration: 7,
            ease: "easeInOut"
          }}
        />
      </div>

      {/* NAVIGATION SECTION BAR (Right Floating Dots Indicators) */}
      <div className="fixed right-8 top-1/2 -translate-y-1/2 z-50 flex flex-col items-center gap-4 py-6 px-3 bg-[#05020c]/60 backdrop-blur-md rounded-full border border-white/10 shadow-xl transition-all duration-300">
        <span className="text-[10px] font-mono font-black text-slate-500 mb-1">01</span>
        {[0, 1, 2, 3].map((idx) => (
          <button
            key={idx}
            onClick={() => scrollToSection(idx)}
            className={`w-2.5 h-2.5 rounded-full transition-all focus:outline-none cursor-pointer ${
              currentSection === idx 
                ? "bg-purple-500 scale-125 shadow-[0_0_8px_rgba(168,85,247,0.7)]" 
                : "bg-slate-700/60 hover:bg-white/60"
            }`}
            title={`Section ${idx + 1}`}
          />
        ))}
        <span className="text-[10px] font-mono font-black text-slate-500 mt-1">04</span>
      </div>

      {/* SECTION 1: MAIN CABIN & OVERVIEW DECK (1920x1080 Viewport) */}
      <section 
        id="section-0" 
        className="h-screen w-screen snap-start snap-always flex items-center justify-center relative overflow-hidden px-8 md:px-16 lg:pl-64"
      >
        <div className="max-w-[1720px] w-full max-h-[960px] h-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-20">
          
          {/* Left panel: Coordinate placeholder zone for fixed CabinWindow & docked Music Player */}
          <div className="lg:col-span-5 flex flex-col items-center gap-6 justify-center pointer-events-auto select-none">
            {/* Cabin Window Placeholder */}
            <div className="w-full max-w-md aspect-[3/4.2] bg-transparent opacity-0 pointer-events-none" />

            {/* Elegant Glassmorphic Audio Player docked right below */}
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="w-full max-w-md bg-[#0b0318]/70 border border-white/10 backdrop-blur-md rounded-3xl p-4 flex items-center justify-between shadow-xl pointer-events-auto"
            >
              <div className="flex items-center gap-3">
                {/* Animated Album cover art */}
                <div className="relative w-12 h-12 rounded-xl overflow-hidden shrink-0 shadow-lg border border-purple-500/20">
                  <motion.div 
                    animate={isPlayingHum ? { rotate: 360 } : { rotate: 0 }}
                    transition={isPlayingHum ? { repeat: Infinity, duration: 10, ease: "linear" } : { duration: 0.5 }}
                    className="w-full h-full bg-gradient-to-tr from-purple-800 via-indigo-900 to-amber-700 flex items-center justify-center"
                  >
                    {/* Minimal paper glider cover icon */}
                    <svg viewBox="0 0 100 100" className="w-6 h-6 text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]">
                      <polygon points="50,15 15,80 50,65" fill="#e9d5ff" />
                      <polygon points="50,15 50,65 85,80" fill="#a855f7" />
                    </svg>
                  </motion.div>
                  {/* Vinyl center pinhole decor */}
                  <div className="absolute inset-[18px] bg-[#030107] border border-white/20 rounded-full flex items-center justify-center">
                    <div className="w-1 h-1 rounded-full bg-purple-300"></div>
                  </div>
                </div>

                {/* Music Track text info */}
                <div>
                  <span className="text-xs font-black text-white tracking-wide block">Lavender Haze</span>
                  <span className="text-[9px] font-bold text-purple-300 block mt-0.5 tracking-wider">Taylor Swift</span>
                </div>
              </div>

              {/* Control Buttons synced with white noise Cozy Hum state */}
              <div className="flex items-center gap-4">
                <button 
                  onClick={handleToggleHum}
                  className="p-1 text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  <SkipBack className="w-4 h-4 fill-slate-400 hover:fill-white" />
                </button>
                <button
                  onClick={handleToggleHum}
                  className="w-8 h-8 rounded-full bg-purple-500/20 hover:bg-purple-500/30 border border-purple-500/40 flex items-center justify-center text-purple-350 hover:text-white transition-all cursor-pointer hover:scale-105 shadow-md"
                >
                  {isPlayingHum ? <Pause className="w-3.5 h-3.5 fill-purple-300 text-purple-300" /> : <Play className="w-3.5 h-3.5 fill-purple-300 text-purple-300 ml-0.5" />}
                </button>
                <button 
                  onClick={handleToggleHum}
                  className="p-1 text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  <SkipForward className="w-4 h-4 fill-slate-400 hover:fill-white" />
                </button>
              </div>

              {/* Heart toggle on right */}
              <button className="text-slate-400 hover:text-pink-500 transition-colors p-1.5 cursor-pointer">
                <Heart className="w-4 h-4 hover:fill-pink-500" />
              </button>
            </motion.div>
          </div>

          {/* Right panel: Grand Story introduction & Brutalist clock (7 cols) */}
          <div className="lg:col-span-7 flex flex-col justify-between h-full py-12 space-y-8 lg:space-y-0">
            
            <div className="flex justify-between items-center w-full">
              {/* Onboarding capsule */}
              <motion.div 
                initial={{ opacity: 0, x: -10 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="inline-flex items-center gap-2 bg-[#090314]/50 border border-white/10 px-5 py-2 rounded-full text-xs font-semibold text-slate-200 shadow-sm font-sans tracking-wide"
              >
                <Sparkles className="w-3.5 h-3.5 text-purple-450 text-purple-400 animate-pulse" />
                <span>Onboarding Flight Simulator Seat 1A</span>
              </motion.div>

              {/* Let's connect on right */}
              <a 
                href="mailto:sujinpark0803@gmail.com" 
                className="inline-flex items-center gap-2 bg-[#0b0318]/50 border border-white/10 hover:border-purple-500/40 px-5 py-2 rounded-full text-xs font-bold text-slate-200 shadow-sm transition-all hover:scale-103 group pointer-events-auto"
              >
                <span>Let's Connect</span>
                <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-ping group-hover:bg-purple-500" />
              </a>
            </div>
            
            <div className="space-y-4">
              <span className="text-[10px] uppercase font-mono tracking-[0.35em] text-purple-450 text-purple-400 font-extrabold block">
                - CREATIVE FE COCKPIT -
              </span>
              
              <motion.h1 
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.6 }}
                className="text-4xl sm:text-5xl xl:text-[44px] font-sans font-black tracking-wide text-white leading-[1.6]"
              >
                안녕하세요 승객님,<br />
                사람의 감정과 흐름을 설계하는<br />
                <span className="text-[#b573e6] drop-shadow-[0_0_20px_rgba(181,115,230,0.5)] font-black">박수진</span>입니다.
              </motion.h1>

              <motion.p 
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="text-xs sm:text-sm text-slate-400 leading-relaxed font-sans max-w-2xl tracking-wide font-normal"
              >
                사용자의 감정과 경험을 중심으로 인터페이스를 설계합니다.<br />
                조용한 디테일까지 놓치지 않는 디자인과 몰입감 있는 사용자 흐름을 통해 브랜드만의 분위기를 만들어갑니다.
              </motion.p>
            </div>

            {/* 4 Bento Cards Grid */}
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="grid grid-cols-2 xl:grid-cols-4 gap-4 w-full"
            >
              {[
                { label: "MBTI", val: "INFJ", sub: "Insight Builder", icon: Sparkles },
                { label: "FAVORITE", val: "React · TS", sub: "Framer Motion", icon: Heart },
                { label: "NOW PLAYING", val: "Lo-fi Playlist", sub: "새벽 비행의 음악", icon: Compass },
                { label: "BASED IN", val: "Seoul, Korea", sub: "GMT +9", icon: Plane }
              ].map((card, i) => (
                <motion.div 
                  key={i} 
                  whileHover={{ 
                    scale: 1.18, 
                    y: -10, 
                    boxShadow: "0 20px 40px rgba(124, 58, 237, 0.35)",
                    borderColor: "rgba(168, 85, 247, 0.6)",
                    backgroundColor: "rgba(11, 3, 24, 0.85)",
                    zIndex: 30
                  }}
                  transition={{ type: "spring", stiffness: 400, damping: 20 }}
                  className="bg-[#0b0318]/45 border border-white/10 backdrop-blur-md p-4 rounded-2xl transition-colors group flex flex-col justify-between min-h-[96px] cursor-pointer origin-center"
                >
                  <div>
                    <span className="text-[8px] font-bold text-slate-500 tracking-[0.15em] block uppercase flex items-center gap-1">
                      <card.icon className="w-2.5 h-2.5 text-purple-400" />
                      <span>{card.label}</span>
                    </span>
                    <span className="text-xs font-black text-white mt-1.5 block tracking-wide">
                      {card.val}
                    </span>
                  </div>
                  <span className="text-[9px] font-bold text-purple-400/90 tracking-wide mt-1 block">
                    {card.sub}
                  </span>
                </motion.div>
              ))}
            </motion.div>

            {/* CTA Button */}
            <div className="flex pointer-events-auto">
              <button
                onClick={() => scrollToSection(2)}
                className="px-6 py-3 rounded-full text-xs font-black bg-gradient-to-r from-[#7c3aed] to-[#78350f] hover:from-[#6d28d9] hover:to-[#6b21a8] text-white shadow-lg shadow-purple-950/40 flex items-center gap-2 group transition-all cursor-pointer tracking-wider hover:scale-103 hover:shadow-purple-800/20"
              >
                <span>View My Flight Records</span>
                <ArrowDown className="w-3.5 h-3.5 text-white group-hover:translate-y-0.5 transition-transform duration-300" />
              </button>
            </div>

            {/* Bottom Cockpit Instruments (4 columns) */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 pt-4 border-t border-white/10">
              
              {/* Instrument 1: TODAY'S MOOD */}
              <div className="bg-[#0b0318]/40 border border-white/10 rounded-2xl p-4 flex flex-col justify-between h-[120px] backdrop-blur-md">
                <div className="flex justify-between items-start">
                  <span className="text-[8px] font-bold text-slate-500 tracking-[0.15em]">TODAY'S MOOD</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-500"></span>
                </div>
                <div className="flex items-center gap-3 my-1">
                  <div className="relative w-8 h-8 rounded-full bg-gradient-to-tr from-blue-500 via-indigo-600 to-purple-600 blur-[0.5px] shadow-[0_0_15px_rgba(124,58,237,0.5)] shrink-0 animate-pulse">
                    <div className="absolute inset-1 bg-white/10 rounded-full blur-[1px]"></div>
                  </div>
                  <div className="text-left leading-tight">
                    <span className="text-[10px] font-black text-white block">Calm</span>
                    <span className="text-[7.5px] text-slate-400 font-medium block mt-0.5 leading-tight">차분하게 집중하기 좋은 날</span>
                  </div>
                </div>
                <div className="w-full">
                  <div className="w-full h-1 bg-slate-900 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-blue-500 to-purple-500" style={{ width: "22%" }}></div>
                  </div>
                  <div className="flex justify-between text-[7px] text-slate-500 font-bold mt-1">
                    <span>PROGRESS</span>
                    <span>22%</span>
                  </div>
                </div>
              </div>

              {/* Instrument 2: NEXT DESTINATION */}
              <div className="bg-[#0b0318]/40 border border-white/10 rounded-2xl p-4 flex flex-col justify-between h-[120px] backdrop-blur-md">
                <div className="flex justify-between items-start">
                  <span className="text-[8px] font-bold text-slate-500 tracking-[0.15em]">NEXT DESTINATION</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-500"></span>
                </div>
                <div className="my-1">
                  <span className="text-[9px] font-black text-slate-300 block">Design that moves people.</span>
                </div>
                <div className="h-10 w-full relative flex items-center justify-center">
                  <svg viewBox="0 0 100 30" fill="none" className="w-full h-full">
                    <path d="M5,25 Q45,2 95,25" stroke="rgba(168, 85, 247, 0.25)" strokeWidth="1.5" />
                    <path d="M5,25 Q45,2 95,25" stroke="rgba(168, 85, 247, 0.85)" strokeWidth="1.5" strokeDasharray="30 100" className="animate-dash" style={{ strokeDashoffset: -tick * 0.3 }} />
                    <circle cx="5" cy="25" r="2.5" fill="#a855f7" />
                    <circle cx="95" cy="25" r="2.5" fill="#f59e0b" />
                  </svg>
                </div>
              </div>

              {/* Instrument 3: FLIGHT TIME */}
              <div className="bg-[#0b0318]/40 border border-white/10 rounded-2xl p-4 flex flex-col justify-between h-[120px] backdrop-blur-md">
                <div className="flex justify-between items-start">
                  <span className="text-[8px] font-bold text-slate-500 tracking-[0.15em]">FLIGHT TIME</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-pulse"></span>
                </div>
                <div className="flex items-center justify-between gap-2 mt-1">
                  <div className="flex-1 font-mono text-[7.5px] font-bold text-slate-400 space-y-0.5 leading-none">
                    <div className="flex justify-between border-b border-white/5 pb-0.5"><span>PST</span> <span className="text-white">{clocks.pst.substring(0,8)}</span></div>
                    <div className="flex justify-between border-b border-white/5 pb-0.5"><span>GMT</span> <span className="text-white">{clocks.gmt.substring(0,8)}</span></div>
                    <div className="flex justify-between text-purple-400 font-extrabold"><span>KST</span> <span>{clocks.kst.substring(0,8)}</span></div>
                  </div>
                  <div className="relative w-8 h-8 rounded-full border border-slate-700/60 flex items-center justify-center shrink-0">
                    <div className="absolute inset-0.5 border border-dashed border-purple-500/20 rounded-full animate-spin" style={{ animationDuration: "20s" }}></div>
                    <Compass className="w-4 h-4 text-purple-400 animate-spin" style={{ animationDuration: "12s" }} />
                  </div>
                </div>
              </div>

              {/* Instrument 4: PSJ CONSTELLATION */}
              <div className="bg-[#0b0318]/40 border border-white/10 rounded-2xl p-4 flex flex-col justify-between h-[120px] backdrop-blur-md">
                <div className="flex justify-between items-start">
                  <span className="text-[8px] font-bold text-slate-500 tracking-[0.15em]">PSJ</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-500"></span>
                </div>
                <div className="h-10 w-full relative">
                  <svg viewBox="0 0 100 40" className="w-full h-full text-purple-400">
                    <circle cx="10" cy="30" r="1" fill="#fff" opacity="0.3" />
                    <circle cx="20" cy="10" r="1" fill="#fff" opacity="0.4" />
                    <circle cx="35" cy="25" r="1" fill="#fff" opacity="0.3" />
                    <circle cx="55" cy="15" r="1.2" fill="#fff" opacity="0.6" />
                    <circle cx="70" cy="35" r="1" fill="#fff" opacity="0.3" />
                    <circle cx="85" cy="10" r="1" fill="#fff" opacity="0.4" />
                    <path d="M10,30 L20,10 L35,25 L55,15 L70,35 L85,10" fill="none" stroke="rgba(168, 85, 247, 0.45)" strokeWidth="1" strokeDasharray="2 2" />
                    <circle cx="10" cy="30" r="1.5" fill="#a855f7" />
                    <circle cx="20" cy="10" r="1.5" fill="#a855f7" />
                    <circle cx="35" cy="25" r="1.5" fill="#a855f7" />
                    <circle cx="55" cy="15" r="2" fill="#d97706" />
                    <circle cx="70" cy="35" r="1.5" fill="#a855f7" />
                    <circle cx="85" cy="10" r="1.5" fill="#a855f7" />
                  </svg>
                </div>
                <div className="flex justify-between items-center text-[7px] text-slate-500 font-bold mt-1">
                  <span>CONSTELLATION</span>
                  <span className="text-purple-400">2026 ➔</span>
                </div>
              </div>

            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: CREATION LAB & SYSTEM INSTRUMENTS */}
      <section 
        id="section-1" 
        className="h-screen w-screen snap-start snap-always flex items-center justify-center relative overflow-hidden px-8 md:px-16 lg:pl-64"
      >
        <div className="max-w-[1720px] w-full max-h-[960px] h-full flex flex-col justify-between py-12 relative z-20">
          
          <div className="flex justify-between items-start border-b border-white/10 pb-4 mb-4">
            <div className="text-white">
              <span className="text-[10px] uppercase font-mono tracking-[0.3em] text-purple-400 font-extrabold block">
                // SYSTEM INSTRUMENTS & PASSENGER LOG
              </span>
              <h2 className="text-3xl font-extrabold tracking-wide font-sans flex items-center gap-3 mt-2">
                <Compass className="w-6 h-6 text-purple-400 animate-spin" style={{ animationDuration: "12s" }} />
                <span>하늘 위의 크리에이티브 활동 일지 (My Activities & Studies)</span>
              </h2>
            </div>
            <div className="text-right">
              <span className="text-xs bg-slate-900/60 border border-white/10 px-5 py-2 rounded-full font-mono text-slate-200 font-bold shadow-sm tracking-wider">
                ALTITUDE: {altitude.toLocaleString()} FT
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center flex-1 my-6 min-h-0">
            {/* Left: Floating Glass Cloud drawing canvas (5 cols) */}
            <motion.div 
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="lg:col-span-5 bg-slate-900/40 backdrop-blur-md border border-white/10 rounded-3xl p-0.5 shadow-2xl flex flex-col h-full max-h-[520px]"
            >
              <div className="bg-white/10 text-white px-6 py-4 text-xs rounded-t-[22px] font-bold font-sans flex justify-between items-center border-b border-white/10">
                <span className="tracking-widest uppercase flex items-center gap-2 font-sans text-white font-extrabold">
                  CONCEPT LAB — CLOUD DRAWING <span className="text-purple-400">→</span>
                </span>
                <span className="text-[9px] bg-white/10 px-3 py-1 rounded font-mono text-slate-300 font-bold tracking-widest">EASEL A</span>
              </div>
              <div className="bg-slate-950/80 p-6 rounded-b-[22px] flex-1 flex flex-col justify-between overflow-y-auto">
                <div className="flex justify-between items-center border-b border-white/10 pb-3 mb-4">
                  <span className="text-[10px] text-slate-400 font-mono tracking-wide leading-relaxed">이젤 위에 마우스로 구름을 자유롭게 그려 비행기 창밖 하늘로 날려보세요!</span>
                  <div className="flex gap-1.5 font-mono text-[10px] text-slate-400 font-black tracking-tighter">
                    <span>\</span>
                    <span>\</span>
                    <span className="text-purple-400">|</span>
                    <span>/</span>
                    <span>/</span>
                  </div>
                </div>
                <CloudCanvas onAddCloud={handleAddCloud} />
              </div>
            </motion.div>

            {/* Right: Immersive CabinStats instrument panel (7 cols) */}
            <motion.div 
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="lg:col-span-7 h-full max-h-[520px] overflow-y-auto pr-2"
            >
              <CabinStats />
            </motion.div>
          </div>

          <div className="flex justify-between items-center border-t border-white/10 pt-5 text-xs font-mono text-slate-400 font-bold tracking-wider">
            <span>FLIGHT LEVEL ACTIVE: 32K FT CRUISE</span>
            <button 
              onClick={() => scrollToSection(2)}
              className="flex items-center gap-2 font-bold text-slate-200 hover:text-white border border-white/10 bg-slate-900/60 backdrop-blur-sm px-6 py-2.5 rounded-full shadow-sm hover:bg-slate-800 transition-all font-sans cursor-pointer tracking-wider hover:border-purple-500/30"
            >
              <span>기내 통제소 및 탑승 수속 밟기 (View Projects)</span>
              <ChevronRight className="w-4 h-4 text-purple-400 transition-transform duration-300 group-hover:translate-x-1" />
            </button>
          </div>

        </div>
      </section>

      {/* SECTION 3: MY PROJECTS & PASSENGER DESK (1920x1080 Viewport) */}
      <section 
        id="section-2" 
        className="h-screen w-screen snap-start snap-always flex items-center justify-center relative overflow-hidden px-8 md:px-16 lg:pl-64"
      >
        <div className="max-w-[1720px] w-full max-h-[960px] h-full flex flex-col justify-between py-10 relative z-20">
          
          <div className="flex justify-between items-start border-b border-white/10 pb-4 mb-3">
            <div>
              <span className="text-[10px] uppercase font-mono tracking-[0.3em] text-purple-400 font-extrabold block">// PORTFOLIO ROUTES & MISSION TARGETS</span>
              <h2 className="text-3xl font-extrabold tracking-wide text-white font-sans flex items-center gap-3 mt-2">
                <Plane className="w-6 h-6 text-purple-400 rotate-45" />
                <span>승전 항공 통제선 및 프로젝트 덱 (My Projects & Boarding)</span>
              </h2>
            </div>
            <div className="text-right">
              <span className="text-xs bg-slate-900/60 border border-white/10 px-5 py-2 rounded-full font-mono text-purple-400 font-bold shadow-sm tracking-wider">
                parksujin FLIGHT PASS 1A
              </span>
            </div>
          </div>

          {/* Majestic Interactive Flight Ticket Box */}
          <div className="flex-1 my-4 min-h-0 flex items-center justify-center">
            <AviationTicket
              currentSection={currentSection}
              altitude={altitude}
              speed={speed}
              turbulence={turbulence}
              autopilot={autopilot}
              onSetAltitude={setAltitude}
              onSetSpeed={setSpeed}
              onSetTurbulence={setTurbulence}
              onSetAutopilot={setAutopilot}
              onScrollToSection={scrollToSection}
            />
          </div>

          <div className="border-t border-white/10 pt-5 flex flex-col md:flex-row justify-between items-center gap-5 text-center md:text-left text-xs font-mono text-slate-400 font-bold col-span-12 leading-loose tracking-wider">
            <div>
              <p className="font-sans tracking-wide">COPYRIGHT © 2026 <strong className="text-slate-300 font-semibold">parksujin</strong>. ALL RIGHTS RESERVED.</p>
              <p className="text-[9px] text-slate-500 mt-1 tracking-widest uppercase">Analog synthesized brownian noise is calculated natively in-browser loop.</p>
            </div>
            
            <button 
              onClick={() => scrollToSection(3)}
              className="flex items-center gap-2 font-bold text-slate-200 hover:text-white border border-white/10 bg-slate-900/60 backdrop-blur-sm px-6 py-2.5 rounded-full shadow-sm hover:bg-slate-800 transition-all font-sans cursor-pointer tracking-wider hover:border-purple-500/30"
            >
              <span>나아갈 디자인 비전 가기 (My Design Vision)</span>
              <ChevronRight className="w-4 h-4 text-purple-400 animate-pulse" />
            </button>
            
            <div className="text-[10px] tracking-widest text-slate-300 uppercase font-sans font-extrabold text-right">
              ALTITUDE Cruising Secured — Ready for landing at mapo city
            </div>
          </div>

        </div>
      </section>

      {/* SECTION 4: MY DESIGN VISION (1920x1080 Viewport) */}
      <section 
        id="section-3" 
        className="h-screen w-screen snap-start snap-always flex items-center justify-center relative overflow-hidden px-8 md:px-16 lg:pl-64"
      >
        <div className="max-w-[1720px] w-full max-h-[960px] h-full flex flex-col justify-between py-12 relative z-20">
          
          <div className="flex justify-between items-center border-b border-white/10 pb-5 mb-4">
            <div className="text-white">
              <span className="text-xs sm:text-sm uppercase font-mono tracking-[0.3em] text-[#7c3aed] font-extrabold block">
                // CREATIVE DESIGN NAVIGATION
              </span>
              <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight font-sans flex items-center gap-4 mt-3 text-white">
                <Sparkles className="w-8 h-8 sm:w-10 sm:h-10 text-[#7c3aed] animate-pulse" />
                <span>박수진이 그리는 내일의 비행 지도 (My Design Vision)</span>
              </h2>
            </div>
            <div className="text-right">
              <span className="text-sm sm:text-base bg-slate-900/60 border border-white/10 px-6 py-3 rounded-full font-mono text-[#d97706] font-bold shadow-sm uppercase tracking-widest">
                FLIGHT STATUS: HIGH ALTITUDE CRUISE
              </span>
            </div>
          </div>

          {/* Core Vision Cards Grid */}
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-5%" }}
            className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center flex-1 my-6 min-h-0"
          >
            {/* Card 1: Aesthetics & Precision (Black & Purple Boarding Ticket) */}
            <motion.div variants={cardEntranceVariants} className="w-full h-full">
              <motion.div
                animate={{
                  y: [0, -12, 0],
                }}
                transition={{
                  repeat: Infinity,
                  duration: 5.5,
                  ease: "easeInOut",
                  delay: 0.1
                }}
                whileHover={{ y: -16, scale: 1.03, rotateY: 3 }}
                className="bg-[#0b0318]/60 backdrop-blur-md border border-white/10 rounded-3xl p-6 sm:p-8 flex flex-col justify-between min-h-[560px] sm:min-h-[580px] h-full relative overflow-hidden group shadow-2xl cursor-pointer hover:border-[#7c3aed]/45"
              >
                {/* Floating 3D Origami Glider (Purple) */}
                <motion.div
                  animate={{
                    y: [0, -10, 0],
                    rotate: [0, 3, -3, 0]
                  }}
                  transition={{
                    repeat: Infinity,
                    duration: 4,
                    ease: "easeInOut"
                  }}
                  className="absolute top-6 right-6 z-10"
                >
                  <svg viewBox="0 0 100 100" className="w-16 h-16 sm:w-20 sm:h-20 drop-shadow-[0_0_15px_rgba(124,58,237,0.5)]">
                    {/* Left Wing Shadow */}
                    <polygon points="50,15 15,80 50,65" fill="#5b21b6" opacity="0.9" />
                    {/* Left Inside Fold */}
                    <polygon points="50,15 50,65 42,68" fill="#4c1d95" opacity="0.9" />
                    {/* Right Wing */}
                    <polygon points="50,15 50,65 85,80" fill="#7c3aed" />
                    {/* Right Inside Fold */}
                    <polygon points="50,15 50,65 58,68" fill="#8b5cf6" opacity="0.85" />
                    {/* Keel/Center bottom */}
                    <polygon points="50,65 45,78 50,70" fill="#312e81" opacity="0.95" />
                    <polygon points="50,65 50,70 55,78" fill="#1e1b4b" opacity="0.95" />
                  </svg>
                </motion.div>

                <div className="absolute top-0 right-0 w-36 h-36 bg-gradient-to-bl from-purple-500/15 to-transparent pointer-events-none transition-opacity duration-300 group-hover:opacity-100" />
                
                {/* Ticket Upper Body */}
                <div className="space-y-4 z-10">
                  <div className="w-16 h-16 rounded-2xl bg-purple-950/40 border border-purple-500/30 flex items-center justify-center text-purple-400 shadow-md transition-all duration-350 group-hover:scale-110 group-hover:bg-purple-500/10 group-hover:border-purple-500/50">
                    <Sparkles className="w-7 h-7 text-purple-400" />
                  </div>
                  <div>
                    <span className="text-xs sm:text-sm font-bold tracking-[0.25em] text-[#b573e6] uppercase block mb-1">
                      Aesthetics & Precision Detail
                    </span>
                    <h3 className="text-3xl sm:text-4xl lg:text-[34px] font-black text-white tracking-wide leading-normal">
                      미학과 극적인 디테일
                    </h3>
                  </div>
                  <p className="text-sm sm:text-base lg:text-[17px] text-slate-300 leading-relaxed sm:leading-loose font-sans font-medium tracking-wide">
                    단순한 웹 디자인을 넘어, 1px 단위의 정밀한 그리드 배치와 HSL 맞춤형 색조 튜닝, 매끄러운 다크 모드를 조화시켜 사용자에게 눈이 부시도록 아름다운 프리미엄 첫인상을 선사합니다.
                  </p>

                  {/* Routing Line */}
                  <div className="flex items-center justify-between border-t border-white/5 pt-4 mt-2">
                    <div className="text-left">
                      <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block font-bold">DEP PORT</span>
                      <span className="text-3xl font-black text-white tracking-wide">MAPO</span>
                      <span className="text-[11px] text-slate-400 block mt-0.5">Seoul, KR</span>
                    </div>
                    <div className="flex-1 flex flex-col items-center px-4 relative">
                      <div className="w-full border-t-2 border-dotted border-white/20 relative flex items-center justify-center">
                        <motion.div 
                          animate={{ x: [-20, 20, -20] }} 
                          transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
                          className="absolute -top-2 bg-transparent"
                        >
                          <Plane className="w-4 h-4 text-[#7c3aed] rotate-90" />
                        </motion.div>
                      </div>
                      <span className="text-[10px] font-mono text-[#7c3aed] font-extrabold uppercase mt-1 tracking-widest font-bold">FLIGHT PSJ-99</span>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block font-bold">ARR PORT</span>
                      <span className="text-3xl font-black text-[#7c3aed] tracking-wide">GALAXY</span>
                      <span className="text-[11px] text-slate-400 block mt-0.5">Universe</span>
                    </div>
                  </div>
                </div>

                {/* Dashed Separator with notched holes */}
                <div className="relative h-px w-full my-5 z-10">
                  {/* Notches */}
                  <div className="absolute -left-9 w-6 h-6 rounded-full bg-[#030107] border-r border-white/10 -top-[11px] z-20" />
                  <div className="absolute -right-9 w-6 h-6 rounded-full bg-[#030107] border-l border-white/10 -top-[11px] z-20" />
                  {/* Dashed Line */}
                  <div className="border-t-2 border-dashed border-white/15 w-full h-0" />
                </div>

                {/* Ticket Bottom Stub */}
                <div className="space-y-4 z-10">
                  {/* Boarding Info Fields */}
                  <div className="grid grid-cols-3 gap-2 text-left">
                    <div>
                      <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block font-bold">GATE</span>
                      <span className="text-lg font-black text-white">1A</span>
                    </div>
                    <div>
                      <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block font-bold">SEAT</span>
                      <span className="text-lg font-black text-[#7c3aed]">01A</span>
                    </div>
                    <div>
                      <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block font-bold">BOARDING</span>
                      <span className="text-lg font-black text-white">17:30</span>
                    </div>
                  </div>

                  {/* Simulated Barcode */}
                  <div className="flex flex-col gap-1.5 pt-1">
                    <div className="h-8 flex items-stretch gap-[2px] opacity-70 overflow-hidden">
                      {[2, 1, 3, 1, 4, 2, 1, 2, 3, 1, 2, 1, 4, 1, 2, 3, 1, 2, 1, 3, 2, 1, 4, 1].map((width, i) => (
                        <div key={i} className="bg-white flex-1" style={{ minWidth: `${width}px`, opacity: i % 3 === 0 ? 0.9 : 0.6 }} />
                      ))}
                    </div>
                    <div className="flex justify-between items-center text-[10px] font-mono text-slate-400 tracking-[0.25em] font-extrabold uppercase font-sans">
                      <span>TICKET PSJ-2026-BOARDING</span>
                      <span className="text-[#7c3aed] font-black">#AESTHETICS</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            </motion.div>

            {/* Card 2: Interactive Experience (Black & Bronze-Brown Boarding Ticket) */}
            <motion.div variants={cardEntranceVariants} className="w-full h-full">
              <motion.div
                animate={{
                  y: [0, -12, 0],
                }}
                transition={{
                  repeat: Infinity,
                  duration: 6.5,
                  ease: "easeInOut",
                  delay: 0.3
                }}
                whileHover={{ y: -16, scale: 1.03, rotateY: -3 }}
                className="bg-[#140a02]/60 backdrop-blur-md border border-white/10 rounded-3xl p-6 sm:p-8 flex flex-col justify-between min-h-[560px] sm:min-h-[580px] h-full relative overflow-hidden group shadow-2xl cursor-pointer hover:border-[#d97706]/45"
              >
                {/* Floating 3D Origami Glider (Bronze/Amber) */}
                <motion.div
                  animate={{
                    y: [0, -10, 0],
                    rotate: [0, -3, 3, 0]
                  }}
                  transition={{
                    repeat: Infinity,
                    duration: 4.5,
                    ease: "easeInOut"
                  }}
                  className="absolute top-6 right-6 z-10"
                >
                  <svg viewBox="0 0 100 100" className="w-16 h-16 sm:w-20 sm:h-20 drop-shadow-[0_0_15px_rgba(217,119,6,0.5)]">
                    {/* Left Wing Shadow */}
                    <polygon points="50,15 15,80 50,65" fill="#78350f" opacity="0.9" />
                    {/* Left Inside Fold */}
                    <polygon points="50,15 50,65 42,68" fill="#451a03" opacity="0.9" />
                    {/* Right Wing */}
                    <polygon points="50,15 50,65 85,80" fill="#d97706" />
                    {/* Right Inside Fold */}
                    <polygon points="50,15 50,65 58,68" fill="#f59e0b" opacity="0.85" />
                    {/* Keel/Center bottom */}
                    <polygon points="50,65 45,78 50,70" fill="#292524" opacity="0.95" />
                    <polygon points="50,65 50,70 55,78" fill="#1c1917" opacity="0.95" />
                  </svg>
                </motion.div>

                <div className="absolute top-0 right-0 w-36 h-36 bg-gradient-to-bl from-amber-400/15 to-transparent pointer-events-none transition-opacity duration-300 group-hover:opacity-100" />
                
                {/* Ticket Upper Body */}
                <div className="space-y-4 z-10">
                  <div className="w-16 h-16 rounded-2xl bg-amber-950/40 border border-amber-500/25 flex items-center justify-center text-amber-400 shadow-md transition-all duration-350 group-hover:scale-110 group-hover:bg-amber-500/10 group-hover:border-amber-500/50">
                    <Compass className="w-7 h-7 text-amber-400 animate-spin" style={{ animationDuration: "12s" }} />
                  </div>
                  <div>
                    <span className="text-xs sm:text-sm font-bold tracking-[0.25em] text-[#d97706] uppercase block mb-1">
                      Interactive & Responsive Journey
                    </span>
                    <h3 className="text-3xl sm:text-4xl lg:text-[34px] font-black text-white tracking-wide leading-normal">
                      살아 숨쉬는 인터랙션 여정
                    </h3>
                  </div>
                  <p className="text-sm sm:text-base lg:text-[17px] text-slate-300 leading-relaxed sm:leading-loose font-sans font-medium tracking-wide">
                    웹페이지를 고정된 도큐먼트가 아닌, 상호작용 가능한 매력적인 공간으로 구축합니다. 드로잉 벡터 스케치북, 동적 궤적 애니메이션 등 사용자의 모든 조작에 즉각적으로 우아하게 춤추는 화면을 개발합니다.
                  </p>

                  {/* Routing Line */}
                  <div className="flex items-center justify-between border-t border-white/5 pt-4 mt-2">
                    <div className="text-left">
                      <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block font-bold">DEP PORT</span>
                      <span className="text-3xl font-black text-white tracking-wide">UX</span>
                      <span className="text-[11px] text-slate-400 block mt-0.5">Seoul, KR</span>
                    </div>
                    <div className="flex-1 flex flex-col items-center px-4 relative">
                      <div className="w-full border-t-2 border-dotted border-white/20 relative flex items-center justify-center">
                        <motion.div 
                          animate={{ x: [-20, 20, -20] }} 
                          transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
                          className="absolute -top-2 bg-transparent"
                        >
                          <Plane className="w-4 h-4 text-[#d97706] rotate-90" />
                        </motion.div>
                      </div>
                      <span className="text-[10px] font-mono text-[#d97706] font-extrabold uppercase mt-1 tracking-widest font-bold">FLIGHT PSJ-88</span>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block font-bold">ARR PORT</span>
                      <span className="text-3xl font-black text-[#d97706] tracking-wide">IMMRSV</span>
                      <span className="text-[11px] text-slate-400 block mt-0.5">Universe</span>
                    </div>
                  </div>
                </div>

                {/* Dashed Separator with notched holes */}
                <div className="relative h-px w-full my-5 z-10">
                  {/* Notches */}
                  <div className="absolute -left-9 w-6 h-6 rounded-full bg-[#030107] border-r border-white/10 -top-[11px] z-20" />
                  <div className="absolute -right-9 w-6 h-6 rounded-full bg-[#030107] border-l border-white/10 -top-[11px] z-20" />
                  {/* Dashed Line */}
                  <div className="border-t-2 border-dashed border-white/15 w-full h-0" />
                </div>

                {/* Ticket Bottom Stub */}
                <div className="space-y-4 z-10">
                  {/* Boarding Info Fields */}
                  <div className="grid grid-cols-3 gap-2 text-left">
                    <div>
                      <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block font-bold">GATE</span>
                      <span className="text-lg font-black text-white">2B</span>
                    </div>
                    <div>
                      <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block font-bold">SEAT</span>
                      <span className="text-lg font-black text-[#d97706]">02B</span>
                    </div>
                    <div>
                      <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block font-bold">BOARDING</span>
                      <span className="text-lg font-black text-white">17:40</span>
                    </div>
                  </div>

                  {/* Simulated Barcode */}
                  <div className="flex flex-col gap-1.5 pt-1">
                    <div className="h-8 flex items-stretch gap-[2px] opacity-70 overflow-hidden">
                      {[1, 3, 2, 1, 4, 1, 2, 3, 1, 2, 4, 1, 2, 1, 3, 2, 1, 4, 1, 2, 1, 3, 1, 2].map((width, i) => (
                        <div key={i} className="bg-white flex-1" style={{ minWidth: `${width}px`, opacity: i % 3 === 0 ? 0.9 : 0.6 }} />
                      ))}
                    </div>
                    <div className="flex justify-between items-center text-[10px] font-mono text-slate-400 tracking-[0.25em] font-extrabold uppercase font-sans">
                      <span>TICKET PSJ-2026-BOARDING</span>
                      <span className="text-[#d97706] font-black">#INTERACTION</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            </motion.div>

            {/* Card 3: Emotional Engineering (Black, Purple, Brown Hybrid Boarding Ticket) */}
            <motion.div variants={cardEntranceVariants} className="w-full h-full">
              <motion.div
                animate={{
                  y: [0, -12, 0],
                }}
                transition={{
                  repeat: Infinity,
                  duration: 5.8,
                  ease: "easeInOut",
                  delay: 0.5
                }}
                whileHover={{ y: -16, scale: 1.03, rotateY: 3 }}
                className="bg-[#0b0318]/60 backdrop-blur-md border border-white/10 rounded-3xl p-6 sm:p-8 flex flex-col justify-between min-h-[560px] sm:min-h-[580px] h-full relative overflow-hidden group shadow-2xl cursor-pointer hover:border-[#7c3aed]/45"
              >
                {/* Floating 3D Origami Glider (Purple/Bronze Hybrid) */}
                <motion.div
                  animate={{
                    y: [0, -10, 0],
                    rotate: [0, 3, -3, 0]
                  }}
                  transition={{
                    repeat: Infinity,
                    duration: 3.8,
                    ease: "easeInOut"
                  }}
                  className="absolute top-6 right-6 z-10"
                >
                  <svg viewBox="0 0 100 100" className="w-16 h-16 sm:w-20 sm:h-20 drop-shadow-[0_0_15px_rgba(167,139,250,0.5)]">
                    {/* Left Wing Shadow */}
                    <polygon points="50,15 15,80 50,65" fill="#5b21b6" opacity="0.9" />
                    {/* Left Inside Fold */}
                    <polygon points="50,15 50,65 42,68" fill="#78350f" opacity="0.9" />
                    {/* Right Wing */}
                    <polygon points="50,15 50,65 85,80" fill="#d97706" />
                    {/* Right Inside Fold */}
                    <polygon points="50,15 50,65 58,68" fill="#c084fc" opacity="0.85" />
                    {/* Keel/Center bottom */}
                    <polygon points="50,65 45,78 50,70" fill="#312e81" opacity="0.95" />
                    <polygon points="50,65 50,70 55,78" fill="#451a03" opacity="0.95" />
                  </svg>
                </motion.div>

                <div className="absolute top-0 right-0 w-36 h-36 bg-gradient-to-bl from-purple-500/15 to-transparent pointer-events-none transition-opacity duration-300 group-hover:opacity-100" />
                
                {/* Ticket Upper Body */}
                <div className="space-y-4 z-10">
                  <div className="w-16 h-16 rounded-2xl bg-purple-950/40 border border-purple-500/25 flex items-center justify-center text-purple-400 shadow-md transition-all duration-350 group-hover:scale-110 group-hover:bg-purple-500/10 group-hover:border-purple-500/50">
                    <Plane className="w-7 h-7 text-purple-400 rotate-45" />
                  </div>
                  <div>
                    <span className="text-xs sm:text-sm font-bold tracking-[0.25em] text-[#a78bfa] uppercase block mb-1">
                      Sensory & Emotional Engineering
                    </span>
                    <h3 className="text-3xl sm:text-4xl lg:text-[34px] font-black text-white tracking-wide leading-normal">
                      감성으로 채우는 테크놀로지
                    </h3>
                  </div>
                  <p className="text-sm sm:text-base lg:text-[17px] text-slate-350 leading-relaxed sm:leading-loose font-sans font-medium tracking-wide">
                    단순한 정보 전달을 넘어 사람의 오감을 자극하는 따뜻한 UX를 그립니다. Web Audio API 기반의 기내 엔진 사운드, 조화를 이루는 파스텔 노을 조명 등 사용자가 오랜 시간 머물고 싶은 안락한 여정을 완성합니다.
                  </p>

                  {/* Routing Line */}
                  <div className="flex items-center justify-between border-t border-white/5 pt-4 mt-2">
                    <div className="text-left">
                      <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block font-bold">DEP PORT</span>
                      <span className="text-3xl font-black text-white tracking-wide">TECH</span>
                      <span className="text-[11px] text-slate-400 block mt-0.5">Seoul, KR</span>
                    </div>
                    <div className="flex-1 flex flex-col items-center px-4 relative">
                      <div className="w-full border-t-2 border-dotted border-white/20 relative flex items-center justify-center">
                        <motion.div 
                          animate={{ x: [-20, 20, -20] }} 
                          transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
                          className="absolute -top-2 bg-transparent"
                        >
                          <Plane className="w-4 h-4 text-[#a78bfa] rotate-90" />
                        </motion.div>
                      </div>
                      <span className="text-[10px] font-mono text-[#a78bfa] font-extrabold uppercase mt-1 tracking-widest font-bold">FLIGHT PSJ-77</span>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block font-bold">ARR PORT</span>
                      <span className="text-3xl font-black text-[#a78bfa] tracking-wide">EMOTN</span>
                      <span className="text-[11px] text-slate-400 block mt-0.5">Universe</span>
                    </div>
                  </div>
                </div>

                {/* Dashed Separator with notched holes */}
                <div className="relative h-px w-full my-5 z-10">
                  {/* Notches */}
                  <div className="absolute -left-9 w-6 h-6 rounded-full bg-[#030107] border-r border-white/10 -top-[11px] z-20" />
                  <div className="absolute -right-9 w-6 h-6 rounded-full bg-[#030107] border-l border-white/10 -top-[11px] z-20" />
                  {/* Dashed Line */}
                  <div className="border-t-2 border-dashed border-white/15 w-full h-0" />
                </div>

                {/* Ticket Bottom Stub */}
                <div className="space-y-4 z-10">
                  {/* Boarding Info Fields */}
                  <div className="grid grid-cols-3 gap-2 text-left">
                    <div>
                      <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block font-bold">GATE</span>
                      <span className="text-lg font-black text-white">3C</span>
                    </div>
                    <div>
                      <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block font-bold">SEAT</span>
                      <span className="text-lg font-black text-[#a78bfa]">03C</span>
                    </div>
                    <div>
                      <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block font-bold">BOARDING</span>
                      <span className="text-lg font-black text-white">17:50</span>
                    </div>
                  </div>

                  {/* Simulated Barcode */}
                  <div className="flex flex-col gap-1.5 pt-1">
                    <div className="h-8 flex items-stretch gap-[2px] opacity-70 overflow-hidden">
                      {[3, 1, 2, 1, 4, 2, 1, 2, 3, 1, 2, 1, 4, 1, 2, 3, 1, 2, 1, 3, 2, 1, 4, 1].map((width, i) => (
                        <div key={i} className="bg-white flex-1" style={{ minWidth: `${width}px`, opacity: i % 3 === 0 ? 0.9 : 0.6 }} />
                      ))}
                    </div>
                    <div className="flex justify-between items-center text-[10px] font-mono text-slate-400 tracking-[0.25em] font-extrabold uppercase font-sans">
                      <span>TICKET PSJ-2026-BOARDING</span>
                      <span className="text-[#a78bfa] font-black">#SENSORY_UX</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </motion.div>

          {/* Bottom vintage flight tag layout */}
          <div className="border-t border-white/10 pt-5 flex flex-col md:flex-row justify-between items-center gap-6 text-center md:text-left text-xs font-mono text-slate-400 font-bold col-span-12 leading-loose tracking-wider">
            <div className="flex items-center gap-4 py-2.5 bg-slate-900/60 backdrop-blur-md px-6 rounded-2xl border border-white/10 shadow-sm text-sm">
              <span className="w-3.5 h-3.5 rounded-full bg-purple-500 animate-ping" />
              <span>CO-PILOT LICENSE: <strong className="text-slate-200 font-bold">PARK SUJIN (박수진)</strong></span>
              <span className="text-slate-500">|</span>
              <span>RATING: <strong className="text-slate-200 font-bold text-[#7c3aed]">FIRST-CLASS FE</strong></span>
            </div>
            
            <button 
              onClick={() => scrollToSection(0)}
              className="flex items-center gap-3 font-bold text-slate-200 hover:text-white border border-white/10 bg-[#120822] hover:bg-[#1d0a35] transition-all font-sans px-8 py-4 rounded-full shadow-lg cursor-pointer animate-bounce tracking-wider text-sm sm:text-base"
            >
              <Compass className="w-5 h-5 text-purple-400 animate-spin" style={{ animationDuration: "12s" }} />
              <span>탑승구로 회항 (Return to Departure)</span>
            </button>
            
            <div className="text-xs sm:text-sm tracking-widest text-slate-200 uppercase font-sans font-black text-right">
              READY FOR THE NEXT EXPEDITION — BEYOND LIMITS
            </div>
          </div>

        </div>
      </section>

      </motion.div>
    </>
  );
}
