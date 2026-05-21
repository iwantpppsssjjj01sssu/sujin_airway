import React, { useState, useRef } from "react";
import { Paintbrush, RotateCcw, Cloud, Send } from "lucide-react";
import { CustomCloud } from "../types";

interface CloudCanvasProps {
  onAddCloud: (newCloud: CustomCloud) => void;
}

export default function CloudCanvas({ onAddCloud }: CloudCanvasProps) {
  const [points, setPoints] = useState<{ x: number; y: number }[]>([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [color, setColor] = useState("#7c3aed"); // default to Cyber Purple
  const [size, setSize] = useState(5.0);
  const [speed, setSpeed] = useState(0.18);
  const padRef = useRef<HTMLDivElement>(null);

  const colors = [
    { value: "#7c3aed", name: "Cyber Purple" },
    { value: "#d97706", name: "Bronze Amber" },
    { value: "#78350f", name: "Earthy Chocolate" },
    { value: "#1a0f30", name: "Cosmic Black" },
    { value: "#a78bfa", name: "Soft Lavender" },
  ];

  const handlePointerDown = (e: React.PointerEvent) => {
    if (!padRef.current) return;
    const rect = padRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    setPoints([{ x, y }]);
    setIsDrawing(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDrawing || !padRef.current) return;
    const rect = padRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (x >= 0 && x <= rect.width && y >= 0 && y <= rect.height) {
      setPoints((prev) => [...prev, { x, y }]);
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    setIsDrawing(false);
    e.currentTarget.releasePointerCapture(e.pointerId);
  };

  const handleClear = () => {
    setPoints([]);
  };

  const handleDeploy = () => {
    if (points.length < 5) return;

    const normalizedPoints = points.map((p) => {
      const padW = padRef.current?.clientWidth || 300;
      const padH = padRef.current?.clientHeight || 200;
      return {
        x: Math.round((p.x / padW) * 100),
        y: Math.round((p.y / padH) * 50),
      };
    });

    const newCloud: CustomCloud = {
      id: "drawn-cloud-" + Date.now(),
      points: normalizedPoints,
      color,
      size,
      speed,
      x: -55,
      y: Math.floor(Math.random() * 50) + 10,
    };

    onAddCloud(newCloud);
    setPoints([]);
  };

  return (
    <div className="relative text-slate-800">
      <p className="text-xs text-slate-600 leading-relaxed mb-4">
        나만의 <b>구름 또는 드로잉 패스</b>를 아래 패드에 자유롭게 입력해 보십시오. 우측 창공 시뮬레이터 속으로 구름 벡터가 즉각 배치되어 바람을 탑니다!
      </p>

      {/* Drawing Screen Area - Styled like a premium graph blueprint */}
      <div
        ref={padRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        className="relative w-full h-44 bg-[#faf9f6] border border-slate-300 rounded-xl overflow-hidden cursor-crosshair shadow-inner select-none touch-none"
        style={{
          backgroundImage: "radial-gradient(#cbd5e1 1px, transparent 1px)",
          backgroundSize: "16px 16px",
        }}
      >
        <div className="absolute top-3 left-3 text-[9px] font-mono text-slate-400 uppercase tracking-widest pointer-events-none">
          VECTOR GRAPHPAD ACTIVE [0, 0]
        </div>

        {points.length === 0 && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4 pointer-events-none text-slate-400/80">
            <Cloud className="w-8 h-8 mb-2 animate-bounce text-[#7c3aed]/50" />
            <span className="text-xs font-semibold">이곳에 드로잉을 시작하십시오</span>
            <span className="text-[10px] text-slate-400 mt-0.5">포인터를 끌어 예쁜 모양을 그립니다</span>
          </div>
        )}

        {points.length > 0 && (
          <svg className="absolute inset-0 w-full h-full pointer-events-none">
            <polyline
              points={points.map((p) => `${p.x},${p.y}`).join(" ")}
              fill="none"
              stroke={color}
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="drop-shadow-[0_2px_4px_rgba(0,0,0,0.1)]"
            />
            <circle
              cx={points[points.length - 1].x}
              cy={points[points.length - 1].y}
              r="3.5"
              fill={color}
            />
          </svg>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4 mt-4">
        {/* Ink color option palettes */}
        <div>
          <label className="text-[10px] font-mono text-slate-500 block mb-1.5 uppercase tracking-wider">INK COLOR</label>
          <div className="flex gap-2 flex-wrap">
            {colors.map((c) => (
              <button
                key={c.value}
                type="button"
                onClick={() => setColor(c.value)}
                className={`w-6 h-6 rounded-full border transition-all ${
                  color === c.value
                    ? "ring-2 ring-black scale-110 border-white shadow-sm"
                    : "border-slate-300 opacity-80 hover:opacity-100"
                }`}
                style={{ backgroundColor: c.value }}
                title={c.name}
              />
            ))}
          </div>
        </div>

        {/* Core physics sliders for Cloud speed */}
        <div className="flex flex-col justify-end">
          <div className="flex justify-between text-[10px] font-mono text-slate-500 mb-1">
            <span>WIND FORCE</span>
            <span className="text-[#7c3aed] font-bold">{Math.round(speed * 300)} KT</span>
          </div>
          <input
            type="range"
            min="0.08"
            max="0.4"
            step="0.02"
            value={speed}
            onChange={(e) => setSpeed(parseFloat(e.target.value))}
            className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-black"
          />
        </div>
      </div>

      {/* Control Buttons */}
      <div className="flex items-center gap-2 mt-5">
        <button
          type="button"
          onClick={handleClear}
          disabled={points.length === 0}
          className={`flex-1 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all outline-none border h-9.5 ${
            points.length === 0
              ? "bg-slate-50 border-slate-200 text-slate-300 cursor-not-allowed"
              : "bg-white border-slate-300 text-slate-700 hover:bg-slate-50"
          }`}
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>지우기</span>
        </button>

        <button
          type="button"
          onClick={handleDeploy}
          disabled={points.length < 5}
          className={`flex-2 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all h-9.5 ${
            points.length < 5
              ? "bg-slate-100 text-slate-400 cursor-not-allowed"
              : "bg-[#12111d] text-white hover:bg-black active:scale-[0.98] shadow-md"
          }`}
        >
          <Send className="w-3.5 h-3.5" />
          <span>창공에 띄우기 ☁️</span>
        </button>
      </div>
    </div>
  );
}
