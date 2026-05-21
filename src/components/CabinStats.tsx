import React, { useState } from "react";
import { motion } from "motion/react";
import { User, Award, ClipboardList, Coffee, Headphones, Compass, MapPin, Check } from "lucide-react";

export default function CabinStats() {
  const [validatedStamps, setValidatedStamps] = useState<number[]>([0, 1, 3]); // default approved stamps

  const skills = [
    { name: "Micro-interactions & UX Animations", value: 98 },
    { name: "Frontend Architecture (React/TS)", value: 94 },
    { name: "Interactive Canvas & Audio Web API", value: 91 },
    { name: "Responsive Tailwind CSS Styling", value: 96 },
  ];

  const stamps = [
    { title: "REACT 19", sub: "ONBOARD APPROVED", color: "border-purple-500/30 text-purple-400 bg-purple-950/40" },
    { title: "TYPESCRIPT", sub: "STRICT COMPILED", color: "border-amber-600/30 text-amber-500 bg-amber-950/40" },
    { title: "TAILWIND v4", sub: "UTILITY FIRST", color: "border-purple-600/30 text-purple-300 bg-purple-950/50" },
    { title: "MOTION", sub: "INTERACTIONS", color: "border-purple-500/30 text-purple-400 bg-purple-950/40" },
    { title: "WEB AUDIO", sub: "SOUND SYNTH", color: "border-amber-500/30 text-amber-400 bg-amber-950/40" },
    { title: "FIGMA DEV", sub: "PIXEL PERFECT", color: "border-amber-700/30 text-amber-500 bg-[#1c0d02]/30" },
  ];

  const handleToggleStamp = (idx: number) => {
    setValidatedStamps((prev) => 
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-slate-300">
      
      {/* 1. PASSENGER TICKET / BIO CARD (Left Column) */}
      <div className="bg-[#0b0318]/70 border border-white/10 backdrop-blur-md rounded-2xl p-5 relative overflow-hidden flex flex-col justify-between md:col-span-1">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-full bg-purple-950/40 border border-purple-500/20 flex items-center justify-center text-purple-400">
              <User className="w-4 h-4" />
            </div>
            <span className="text-[10px] text-slate-400 font-mono tracking-widest uppercase">PASSENGER MANIFEST</span>
          </div>

          <h2 className="text-2xl font-bold text-white tracking-tight leading-none mb-1">
            parksujin
          </h2>
          <p className="text-xs text-amber-500 font-bold mb-4 font-sans">안녕하세요 승객님, 비상을 꿈꾸는 박수진입니다.</p>

          <div className="space-y-3 border-t border-white/10 pt-3 text-xs">
            <div className="flex justify-between items-center">
              <span className="text-slate-400">ROLE / 자격</span>
              <span className="text-slate-100 font-semibold">인터랙션 퍼블리셔 / FE</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400">LOCATION / 서울</span>
              <span className="text-slate-100 flex items-center gap-1 font-medium">
                <MapPin className="w-3.5 h-3.5 text-amber-600" /> Mapo, Seoul
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-450 text-slate-400">CABIN SEAT / 번호</span>
              <span className="text-purple-405 text-purple-400 font-mono font-bold">WINDOW SEAT 01A</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400">PERSONALITY / 성향</span>
              <span className="text-purple-400 bg-purple-950/50 px-2 py-0.5 rounded font-mono text-[10px] font-bold border border-purple-500/20">ENFP-T</span>
            </div>
          </div>
        </div>

        <div className="mt-5 pt-3.5 border-t border-dashed border-white/15 flex justify-between items-end">
          <div className="flex items-center gap-2">
            <Compass className="w-6 h-6 text-purple-450 text-purple-400 animate-spin" style={{ animationDuration: "14s" }} />
            <div>
              <p className="text-[8px] text-slate-500 font-mono leading-none">CAPTAIN MANTRA</p>
              <p className="text-[10px] text-slate-200 mt-1 font-sans font-bold">"안녕하세요 승객님, 비상을 꿈꾸는 박수진입니다."</p>
            </div>
          </div>
        </div>
      </div>

      {/* 2. LUGGAGE LABEL / CORE COMPETENCE SKILLS (Center Column) */}
      <div className="bg-[#0b0318]/70 border border-white/10 backdrop-blur-md rounded-2xl p-5 relative overflow-hidden flex flex-col justify-between md:col-span-1">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-full bg-purple-950/30 border border-purple-500/20 flex items-center justify-center text-purple-450 text-purple-400">
              <ClipboardList className="w-4 h-4" />
            </div>
            <span className="text-[10px] text-slate-400 font-mono tracking-widest uppercase">WEIGHING COG / 역량 지수</span>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed mb-4">
            안녕하세요 승객님, 비상을 꿈꾸는 박수진입니다. 웹의 완성도를 극상으로 끌어올리는 퍼블리싱 실무와 인터랙티브 인터페이스를 연구합니다.
          </p>

          <div className="space-y-3.5">
            {skills.map((s, index) => (
              <div key={index} className="group">
                <div className="flex justify-between text-[11px] mb-1 font-mono">
                  <span className="text-slate-300 group-hover:text-white transition-all font-bold">{s.name}</span>
                  <span className="text-purple-400 font-bold">{s.value}%</span>
                </div>
                <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden border border-white/5">
                  <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: `${s.value}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 1.2, delay: index * 0.1 }}
                    className="h-full rounded-full bg-gradient-to-r from-purple-600 via-[#7c3aed] to-amber-500"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="text-[9px] text-slate-500 font-mono mt-5 border-t border-white/10 pt-3">
          STANDARDS: W3C SECURE / COCKPIT v2
        </div>
      </div>

      {/* 3. CO-PILOT PASSPORT STAMPS (Right Column) */}
      <div className="bg-[#0b0318]/70 border border-white/10 backdrop-blur-md rounded-2xl p-5 relative overflow-hidden flex flex-col justify-between md:col-span-1">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-full bg-amber-950/30 border border-amber-500/25 flex items-center justify-center text-amber-500">
              <Award className="w-4 h-4" />
            </div>
            <span className="text-[10px] text-slate-400 font-mono tracking-widest uppercase">CABIN APPROVED STAMPS</span>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed mb-3">
            안녕하세요 승객님, 비상을 꿈꾸는 박수진입니다. 허가 날인 도장을 클릭하여 탑승 허가(ACTIVE CLEAR) 상태를 토글해 활성화하십시오.
          </p>

          {/* Fully Interactive Clickable Stamp Controls */}
          <div className="grid grid-cols-2 gap-2">
            {stamps.map((s, idx) => {
              const isCleared = validatedStamps.includes(idx);
              return (
                <motion.button
                  key={idx}
                  type="button"
                  onClick={() => handleToggleStamp(idx)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className={`border p-2 rounded-xl flex flex-col items-center justify-center text-center transition-all cursor-pointer border-dashed outline-none select-none relative ${
                    isCleared 
                      ? "bg-slate-900 border-none text-lime-400 shadow-md ring-2 ring-lime-400/30" 
                      : `${s.color}`
                  }`}
                >
                  <div className="absolute top-1 right-1">
                    {isCleared && <Check className="w-3 h-3 text-lime-400 font-black animate-bounce" />}
                  </div>
                  <div className={`w-1.5 h-1.5 rounded-full mb-1 ${isCleared ? "bg-lime-400" : "bg-current"} opacity-85 animate-pulse`} />
                  <span className={`text-[10px] font-mono font-bold tracking-tight block ${isCleared ? "text-white" : "text-current"}`}>{s.title}</span>
                  <span className={`text-[7px] mt-0.5 tracking-tight uppercase block ${isCleared ? "text-lime-300" : "text-current"}`}>{s.sub}</span>
                </motion.button>
              );
            })}
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-white/10 flex flex-wrap gap-2 justify-center">
          <div className="flex items-center gap-1.5 text-[9px] text-slate-400 bg-slate-900/40 border border-white/5 px-2.5 py-1 rounded-lg">
            <Coffee className="w-3 h-3 text-amber-500" />
            <span>Double Espresso</span>
          </div>
          <div className="flex items-center gap-1.5 text-[9px] text-slate-400 bg-slate-900/40 border border-white/5 px-2.5 py-1 rounded-lg">
            <Headphones className="w-3 h-3 text-purple-400" />
            <span>Ambient Lofi</span>
          </div>
        </div>
      </div>

    </div>
  );
}
