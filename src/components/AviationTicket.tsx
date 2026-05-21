import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Plane, Compass, Wind, Sliders, ShieldAlert, Sparkles, 
  MapPin, ChevronRight, ChevronDown, Ticket, Mail, CheckCircle 
} from "lucide-react";
import { ProjectRoute } from "../types";

interface AviationTicketProps {
  currentSection: number;
  altitude: number;
  speed: number;
  turbulence: "none" | "light" | "heavy";
  autopilot: boolean;
  onSetAltitude: (alt: number) => void;
  onSetSpeed: (spd: number) => void;
  onSetTurbulence: (turb: "none" | "light" | "heavy") => void;
  onSetAutopilot: (auto: boolean) => void;
  onScrollToSection: (idx: number) => void;
}

export default function AviationTicket({
  currentSection,
  altitude,
  speed,
  turbulence,
  autopilot,
  onSetAltitude,
  onSetSpeed,
  onSetTurbulence,
  onSetAutopilot,
  onScrollToSection,
}: AviationTicketProps) {
  // Project state
  const [activeRouteId, setActiveRouteId] = useState<string | null>("route-01");
  const [compassAngle, setCompassAngle] = useState(135);

  // Form state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [reason, setReason] = useState("recruitment");
  const [message, setMessage] = useState("");
  const [generatedPass, setGeneratedPass] = useState<any | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const reasons = [
    { value: "recruitment", label: "정규직 채용 협의 (Full-time Hire)" },
    { value: "freelance", label: "외주 및 프리랜서 프로젝트 (Freelance Work)" },
    { value: "chat", label: "기술 네트워크 및 인적 커피챗 (Coffee chat)" },
    { value: "etc", label: "기타 협업 비행 제안 (Others)" },
  ];

  const routes: ProjectRoute[] = [
    {
      id: "route-01",
      title: "Route 01: CloudCanvas 드로잉 엔진",
      subtitle: "실시간 항공기 유리창 하늘과 교환하는 나만의 낙서용 벡터 구름 시스템",
      period: "2026.04 - 2026.05 (개인 인터랙티브 작업)",
      description: "본 포트폴리오 메인 윈도우와 연결되어, 사용자가 직접 드로잉 패드 위에 휘갈겨 그린 라인 데이터를 전송해 실시간 비행기의 기상 환경(구름)으로 변환시키는 이색 컴포넌트 엔진입니다.",
      tags: ["React 19", "Framer Motion", "SVG Canvas", "Vector Nodes"],
      features: [
        "마우스/터치 트래킹 포인터 좌표의 상대적 % 스케일 그리드 변환 연산",
        "바람 세기 인자에 힘입어 프레임마다 등속 진행하는 이동 상태 동기화 관리",
        "글래스모피즘 분위기 연출 및 형광 발광 필터(drop-shadow) 튜닝"
      ],
      imageTheme: "clear"
    },
    {
      id: "route-02",
      title: "Route 02: Horizon Cabin Synthesizer",
      subtitle: "HTML5 Web Audio API 기반의 기내 엔진 백색 소음 시뮬레이터",
      period: "2026.02 - 2026.03 (사운드 제네레이션 연구)",
      description: "인터랙티브 음향 가치를 실현하고자 추가적인 오디오 다운로드 없이 오직 브라우저 내부 하드웨어의 파동 방정식을 연산하여 항공기 기속에 대응하는 웅장하고 편안한 캐빈 백색소음을 하이브리드 합성합니다.",
      tags: ["Web Audio API", "AudioContext", "Biquad Filter", "White/Brown Noise"],
      features: [
        "브라운 노이즈 알고리즘에 수학적 보정을 가해 저주파 엔진 배음 영역 강조",
        "Sawtooth Oscillator(75Hz 기조음)와 저역 통과 필터(Low pass filter) 융합 설계",
        "볼륨 게인 노드의 동적 조율 인터페이스 탑재 및 리소스 오버헤드 0% 실현"
      ],
      imageTheme: "sunset"
    },
    {
      id: "route-03",
      title: "Route 03: Galaxy Passenger Cockpit",
      subtitle: "수천 개의 동적 항성 노드로 수놓는 은하수 비행 대시보드",
      period: "2025.12 - 2026.01 (그래픽 퍼포먼스)",
      description: "WebGL과 HTML5 Canvas 환경에서 고속 렌더링을 유도하여, 수많은 인공 별자리와 항로를 성간 이동하듯이 수사적으로 연출한 미래지향적 인터랙티브 조종석 관제 UI입니다.",
      tags: ["HTML5 Canvas", "WebGL Context", "Delta Time Rendering", "Matrix Geometry"],
      features: [
        "각 화소 노드간의 연결 거리 임계점에 다른 광학 네온 플로팅 스레드 구현",
        "초당 60프레임에 대응하는 프롭스 하드웨어 점근 최적화(RequestAnimationFrame)",
        "창 크기 동적 변주에 대항하는 반응형 리사이즈 레지스트리 핸들러 내장"
      ],
      imageTheme: "aurora"
    }
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;

    setIsSubmitting(true);
    setTimeout(() => {
      const randomSeatRow = Math.floor(Math.random() * 19) + 2;
      const randomSeatCol = ["A", "B", "C", "D", "K"][Math.floor(Math.random() * 5)];
      const ticketId = "TKB-" + Math.floor(100000 + Math.random() * 900000);
      
      setGeneratedPass({
        id: ticketId,
        passenger: name,
        email,
        reasonLabel: reasons.find((r) => r.value === reason)?.label || "Passenger",
        message,
        seat: `${randomSeatRow}${randomSeatCol}`,
        gate: "GATE 3A",
        date: new Date().toLocaleDateString("ko-KR"),
      });
      setIsSubmitting(false);
    }, 1000);
  };

  const handleReset = () => {
    setName("");
    setEmail("");
    setReason("recruitment");
    setMessage("");
    setGeneratedPass(null);
  };

  const rotateCompass = () => {
    setCompassAngle((prev) => (prev + 45) % 360);
    onSetSpeed(Math.min(1100, speed + 25));
  };

  const increaseAltitude = () => {
    onSetAltitude(Math.min(39000, altitude + 1000));
  };

  const decreaseAltitude = () => {
    onSetAltitude(Math.max(1000, altitude - 1000));
  };

  return (
    <div className="w-full h-full max-h-[580px] bg-slate-900/40 backdrop-blur-md rounded-3xl p-1 shadow-2xl overflow-hidden border border-white/10 select-none flex flex-col font-sans">
      
      {/* Flight Pass Header tab bar */}
      <div className="bg-[#0e051e] text-white/95 px-6 py-3 text-xs font-bold flex justify-between items-center tracking-tight shrink-0 border-b border-white/10">
        <div className="flex items-center gap-2">
          <Ticket className="w-4 h-4 text-purple-400" />
          <span className="font-mono text-[10px] tracking-wider uppercase text-slate-300">BOARDING PASS & FLIGHT DOSSIER</span>
          <span className="hidden sm:inline text-white/30">|</span>
          <span className="hidden sm:inline text-slate-300">안녕하세요 승객님, 비상을 꿈꾸는 박수진입니다.</span>
        </div>
        <div className="flex items-center gap-1.5 bg-white/10 px-2.5 py-0.5 rounded font-mono text-[9px] uppercase tracking-wider text-purple-400 border border-white/5">
          <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-pulse"></span>
          <span>GATE FORWARD ACTIVE</span>
        </div>
      </div>

      {/* Ticket Body Layout Container */}
      <div className="flex-1 min-h-0 relative grid grid-cols-1 lg:grid-cols-12 bg-[#05020c] text-slate-100 divide-y lg:divide-y-0 lg:divide-x divide-white/5">
        
        {/* Left notch and Right notch punch cutouts representing a physical ticket */}
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-4 h-8 bg-[#05020c] border-r border-[#05020c]/20 rounded-r-full -translate-x-[2px] pointer-events-none z-30 hidden lg:block" />
        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-8 bg-[#05020c] border-l border-[#05020c]/20 rounded-l-full translate-x-[2px] pointer-events-none z-30 hidden lg:block" />

        {/* COL 1: CONTROL BRIDGE STUB (3 cols) */}
        <div className="lg:col-span-3 p-4 flex flex-col justify-between h-full bg-slate-950/20 font-sans">
          <div>
            <div className="flex items-center gap-1.5 mb-2 border-b border-white/10 pb-2">
              <Sliders className="w-4 h-4 text-amber-500" />
              <span className="font-bold text-[11px] uppercase tracking-wider text-slate-400">CABIN ATTITUDE</span>
            </div>

            <p className="text-[11px] text-slate-400 leading-relaxed tracking-tight mb-3">
              안녕하세요 승객님, 비상을 꿈꾸는 박수진입니다. 기류 장치 매개변수를 능동 조율해보세요.
            </p>

            <div className="space-y-3 font-mono text-[10px]">
              {/* Live telemetry counters with quick interactive plus/minus buttons */}
              <div className="bg-[#120822]/80 p-2.5 rounded-xl border border-white/10 flex justify-between items-center shadow-sm">
                <div>
                  <span className="text-slate-400 block tracking-tight leading-none uppercase text-[8.5px]">ALTITUDE</span>
                  <span className="font-bold text-white text-xs mt-0.5 block">{altitude.toLocaleString()} FT</span>
                </div>
                <div className="flex gap-1">
                  <button 
                    onClick={decreaseAltitude}
                    className="w-5 h-5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-white/5 rounded flex items-center justify-center font-bold text-xs cursor-pointer" 
                    title="Lower Altitude"
                  >
                    -
                  </button>
                  <button 
                    onClick={increaseAltitude}
                    className="w-5 h-5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-white/5 rounded flex items-center justify-center font-bold text-xs cursor-pointer"
                    title="Raise Altitude"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Turbulence control */}
              <div>
                <span className="text-slate-400 block tracking-tight leading-none uppercase text-[8.5px] mb-1">TURBULENCE FLIGHT</span>
                <div className="grid grid-cols-3 gap-1 bg-[#120822]/80 p-1 rounded-xl border border-white/10">
                  {(["none", "light", "heavy"] as const).map((t) => (
                    <button
                      key={t}
                      onClick={() => onSetTurbulence(t)}
                      className={`py-1 rounded text-[9px] font-bold uppercase transition-all flex items-center justify-center gap-0.5 cursor-pointer ${
                        turbulence === t
                          ? "bg-purple-600 text-white shadow-sm"
                          : "text-slate-300 hover:bg-slate-800"
                      }`}
                    >
                      {t === "heavy" && <ShieldAlert className="w-2.5 h-2.5 text-amber-500" />}
                      <span>{t === "none" ? "무난류" : t === "light" ? "약난류" : "강난류"}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Autopilot toggle switch */}
              <div className="flex items-center justify-between bg-[#120822]/80 p-2 rounded-xl border border-white/10">
                <div>
                  <span className="font-sans font-bold text-white block leading-tight">오토파일럿 비행</span>
                  <span className="text-[8px] font-sans text-slate-400">기속 실시간 변수 보정</span>
                </div>
                <button
                  onClick={() => onSetAutopilot(!autopilot)}
                  className={`w-9 h-5 rounded-full transition-all relative flex items-center px-0.5 border cursor-pointer ${
                    autopilot ? "bg-emerald-500 border-emerald-600" : "bg-slate-800 border-slate-700"
                  }`}
                >
                  <motion.div
                    className="w-3.5 h-3.5 bg-white rounded-full shadow"
                    animate={{ x: autopilot ? 15 : 0 }}
                  />
                </button>
              </div>

            </div>
          </div>

          {/* Core heading steering tracker */}
          <div className="bg-[#120822]/80 border border-white/10 p-2.5 rounded-xl shadow-sm mt-3 flex items-center gap-3">
            <button
              onClick={rotateCompass}
              className="w-10 h-10 rounded-full border border-white/10 bg-slate-900 relative flex items-center justify-center shrink-0 hover:bg-slate-800 transition-all select-none cursor-pointer rotate-clockwise"
              title="Click to dial angle"
            >
              <div className="absolute top-0 text-[6px] font-mono text-slate-500">N</div>
              <motion.div
                className="w-0.5 h-7 bg-purple-500 rounded-full relative"
                animate={{ rotate: compassAngle }}
              />
            </button>
            <div className="min-w-0">
              <span className="text-[8.5px] font-mono text-slate-400 block leading-none uppercase">COMPASS RADAR</span>
              <span className="font-mono text-amber-500 font-extrabold text-[11px] block mt-0.5">{compassAngle}° NE</span>
              <span className="text-[10px] text-slate-300 font-bold block truncate">{speed} KM/H (Mach 0.{Math.round(speed / 12)})</span>
            </div>
          </div>
        </div>

        {/* COL 2: MAIN DOCK PASSENGER ROUTES STOPS (5 cols) */}
        <div className="lg:col-span-5 p-4 flex flex-col justify-between h-full min-h-0 overflow-y-auto">
          <div className="space-y-3">
            <div className="flex justify-between items-center border-b border-white/10 pb-2">
              <div className="flex items-center gap-1.5">
                <Plane className="w-4 h-4 text-purple-400 rotate-45" />
                <span className="font-bold text-[11px] uppercase tracking-wider text-slate-400">FLIGHT PATHWAY (PROJECTS)</span>
              </div>
              <span className="text-[9px] font-mono bg-purple-950/40 text-purple-400 px-2 py-0.5 rounded border border-purple-500/20">APPROVED ROUTE</span>
            </div>

            <p className="text-[11px] text-slate-300 leading-relaxed tracking-tight">
              안녕하세요 승객님, 비상을 꿈꾸는 박수진입니다. 캡틴 박수진이 설계한 주요 연구 노선을 클릭해 제안 사항과 기술 강점을 살펴보세요.
            </p>

            <div className="space-y-2">
              {routes.map((route) => {
                const isActive = activeRouteId === route.id;
                return (
                  <div
                    key={route.id}
                    className={`border rounded-xl transition-all duration-350 overflow-hidden ${
                      isActive
                        ? "bg-purple-500/5 border-purple-500/20 shadow-sm"
                        : "bg-slate-950/40 border-white/10 hover:border-white/20 hover:bg-slate-900/50"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setActiveRouteId(isActive ? null : route.id)}
                      className="w-full p-2.5 flex items-center justify-between text-left outline-none text-xs cursor-pointer text-slate-200"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <div
                          className={`shrink-0 w-6 h-6 rounded-full flex items-center justify-center border transition-all ${
                            isActive
                              ? "bg-purple-950/40 border-purple-500/20 text-purple-400"
                              : "bg-slate-850 border-white/10 text-slate-400"
                          }`}
                        >
                          <Plane className={`w-3 h-3 transition-transform duration-500 ${isActive ? "rotate-90 text-purple-400" : "rotate-45"}`} />
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-[11px] font-bold text-white tracking-tight truncate">{route.title}</h4>
                          <p className="text-[9.5px] text-slate-400 truncate leading-none mt-0.5">{route.subtitle}</p>
                        </div>
                      </div>
                      <div className="shrink-0 ml-2">
                        {isActive ? (
                          <ChevronDown className="w-3.5 h-3.5 text-slate-200" />
                        ) : (
                          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                        )}
                      </div>
                    </button>

                    <AnimatePresence>
                      {isActive && (
                        <motion.div 
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="border-t border-white/10 p-3 bg-slate-950/60 text-[10.5px] text-slate-300 leading-relaxed font-sans space-y-2.5 overflow-hidden"
                        >
                          <div className="flex justify-between items-center text-[9px] font-mono text-slate-500">
                            <span>TIMELINE: <b>{route.period}</b></span>
                            <span>BASE: <b>SEOUL, KST</b></span>
                          </div>
                          <p className="text-slate-200 leading-normal">{route.description}</p>
                          <div className="flex flex-wrap gap-1">
                            {route.tags.map((tg) => (
                              <span key={tg} className="text-[8.5px] font-mono font-bold text-slate-200 bg-slate-900 px-1.5 py-0.5 rounded border border-white/10">
                                #{tg}
                              </span>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="text-[9px] text-slate-500 font-mono mt-3 pt-2 border-t border-dashed border-white/10 flex justify-between">
            <span>TERMINAL DEST: MAPO CITY</span>
            <span>SYSTEM DOK: ACTIVE VIP 1A</span>
          </div>
        </div>

        {/* COL 3: BOARDING FORM TEAR-OFF PASS STUB (4 cols) */}
        <div className="lg:col-span-4 p-4 flex flex-col justify-between h-full bg-[#080214] select-none font-sans relative">
          
          {/* Subtle dotted rip indentation lines inside background to make it look like a real tearable pass */}
          <div className="hidden lg:block absolute left-[-1px] top-0 bottom-0 border-l-2 border-dashed border-white/10 pointer-events-none" />

          {generatedPass ? (
            /* ISSUED PASS SUCCESS */
            <div className="flex-1 flex flex-col justify-between min-h-0 animate-fade-in text-[11px] gap-2">
              <div className="space-y-2.5">
                <div className="bg-emerald-950/40 border border-emerald-500/20 rounded-xl p-2.5 text-emerald-300 flex items-start gap-1.5 leading-tight">
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                  <span>보딩패스 탑승권 인쇄가 성공적으로 통과되었습니다!</span>
                </div>

                <div className="bg-[#120822]/90 border-2 border-dashed border-white/20 rounded-xl p-3 relative font-sans shadow-sm select-all">
                  <div className="flex justify-between items-start pb-2 border-b border-white/10 mb-2">
                    <div>
                      <span className="text-[7px] text-slate-450 text-slate-400 font-mono block leading-none">FLIGHT EXP RES</span>
                      <span className="font-extrabold text-white text-xs tracking-tight">parksujin SPEED-LINK</span>
                    </div>
                    <span className="text-[8.5px] font-mono bg-purple-600 text-white px-1.5 py-0.5 rounded font-bold leading-none border border-purple-500/10">VIP GATE</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[10px] leading-tight font-sans">
                    <div>
                      <span className="text-[7.5px] text-slate-400 block tracking-tight uppercase">PASSENGER</span>
                      <span className="font-extrabold text-white block truncate">{generatedPass.passenger}</span>
                    </div>
                    <div>
                      <span className="text-[7.5px] text-slate-400 block tracking-tight uppercase">SEAT / GATE</span>
                      <span className="font-extrabold text-amber-500 block">{generatedPass.seat} / {generatedPass.gate}</span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-[7.5px] text-slate-400 block tracking-tight uppercase">MISSION TARGET</span>
                      <span className="font-semibold text-slate-200 block truncate">{generatedPass.reasonLabel}</span>
                    </div>
                  </div>

                  {/* Simulated QR Code / Barcode representation */}
                  <div className="pt-2.5 mt-2.5 border-t border-white/10 flex flex-col items-center">
                    <svg width="180" height="28" viewBox="0 0 100 20" fill="currentColor" className="text-slate-100">
                      <rect x="0" width="1.2" height="20" />
                      <rect x="3" width="2.4" height="20" />
                      <rect x="7" width="1" height="20" />
                      <rect x="10" width="1.5" height="20" />
                      <rect x="13" width="3.2" height="20" />
                      <rect x="18" width="1" height="20" />
                      <rect x="21" width="2" height="20" />
                      <rect x="25" width="1.6" height="20" />
                      <rect x="28" width="4" height="20" />
                      <rect x="34" width="1" height="20" />
                      <rect x="37" width="2.8" height="20" />
                      <rect x="42" width="1" height="20" />
                      <rect x="45" width="2" height="20" />
                      <rect x="49" width="3" height="20" />
                      <rect x="54" width="1" height="20" />
                      <rect x="57" width="1" height="20" />
                      <rect x="60" width="4.5" height="20" />
                      <rect x="66" width="2.2" height="20" />
                      <rect x="70" width="1" height="20" />
                      <rect x="73" width="2.8" height="20" />
                      <rect x="78" width="1" height="20" />
                      <rect x="82" width="4" height="20" />
                      <rect x="88" width="1.5" height="20" />
                      <rect x="91" width="1" height="20" />
                      <rect x="94" width="3.5" height="20" />
                      <rect x="99" width="1" height="20" />
                    </svg>
                    <span className="text-[7px] text-slate-500 font-mono mt-1 uppercase tracking-widest leading-none">
                      VERIFY_ID: {generatedPass.id}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex gap-1.5 mt-auto">
                <button
                  type="button"
                  onClick={handleReset}
                  className="flex-1 py-1.5 rounded-xl text-[10px] font-bold bg-slate-900 border border-white/10 text-slate-200 hover:bg-slate-800 transition-all active:scale-[0.98] cursor-pointer"
                >
                  새 양수증 입력
                </button>
                <a
                  href={`mailto:jiiustory@gmail.com?subject=[박수진 포트폴리오 승선 제안] ${name}&body=${message}`}
                  className="flex-1 py-1.5 rounded-xl text-[10px] font-bold bg-purple-600 hover:bg-purple-700 text-white flex items-center justify-center gap-1 shadow-md transition-all active:scale-[0.98]"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>실제 메일 타전 ✉️</span>
                </a>
              </div>
            </div>
          ) : (
            /* BOARDING PASS FORM */
            <form onSubmit={handleSubmit} className="flex-1 flex flex-col justify-between min-h-0 text-[10.5px] gap-2.5">
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 border-b border-white/10 pb-2">
                  <Ticket className="w-4 h-4 text-purple-500" />
                  <span className="font-bold uppercase tracking-wider text-slate-400">BOARDING PASS STUB</span>
                </div>
                
                <p className="text-[10px] text-slate-400 leading-normal tracking-tight">
                  안녕하세요 승객님, 비상을 꿈꾸는 박수진입니다. 탑승 정보를 입력하여 맞춤 수속 영수증을 즉시 확인해보세요.
                </p>

                <div className="space-y-2">
                  <div>
                    <label className="text-[8px] font-mono text-slate-400 block mb-1 uppercase">PASSENGER NAME / 이름</label>
                    <input
                      required
                      type="text"
                      placeholder="성함 혹은 사명"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-slate-900 text-white border border-white/10 rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:border-white/20 focus:bg-slate-850 transition-all"
                    />
                  </div>

                  <div>
                    <label className="text-[8px] font-mono text-slate-400 block mb-1 uppercase">PASSENGER EMAIL / 연락처</label>
                    <input
                      required
                      type="email"
                      placeholder="email@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-slate-900 text-white border border-white/10 rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:border-white/20 focus:bg-slate-850 transition-all"
                    />
                  </div>

                  <div>
                    <label className="text-[8px] font-mono text-slate-400 block mb-1 uppercase">REASON / 탑승 목적</label>
                    <select
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      className="w-full bg-slate-900 text-white border border-white/10 rounded-lg px-2 py-1.5 text-xs focus:outline-none cursor-pointer focus:border-white/20 focus:bg-slate-850 transition-all"
                    >
                      {reasons.map((r) => (
                        <option key={r.value} value={r.value} className="bg-slate-950 text-slate-100">{r.label}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[8px] font-mono text-slate-400 block mb-1 uppercase">MEMO / 무선 조율 전문</label>
                    <textarea
                      rows={2}
                      placeholder="협업 제안 내용이나 응원 한마디..."
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="w-full bg-slate-900 text-white border border-white/10 rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:border-white/20 focus:bg-slate-850 h-14 resize-none transition-all"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-2 mt-auto">
                <button
                  type="submit"
                  disabled={isSubmitting || !name.trim() || !email.trim()}
                  className={`w-full py-2 rounded-xl text-[10px] font-bold flex items-center justify-center gap-1.5 transition-all shadow-sm h-8 cursor-pointer ${
                    isSubmitting || !name.trim() || !email.trim()
                      ? "bg-slate-900 text-slate-500"
                      : "bg-purple-650 bg-purple-600 hover:bg-purple-700 text-white active:scale-[0.97]"
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{isSubmitting ? "탑승권 보수작업 진행 중..." : "탑승권 인쇄 및 무선 송신"}</span>
                </button>
              </div>
            </form>
          )}

        </div>

      </div>

    </div>
  );
}
