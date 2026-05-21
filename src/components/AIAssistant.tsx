import React, { useState, useRef, useEffect } from "react";
import { Send, Terminal, Cpu, Navigation } from "lucide-react";
import { ChatMessage } from "../types";

export default function AIAssistant() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMsg, setInputMsg] = useState("");
  const [isPending, setIsPending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Initialize with welcome message (only once)
  useEffect(() => {
    setMessages([
      {
        id: "welcome-msg",
        role: "model",
        parts: [
          {
            text: "치지직-- 안녕하십니까 승객님. 캡틴 parksujin의 디지털 부조종사 'Sujin-Bot'입니다. ✈️\n현재 비행 상태는 32,000피트 정상 고도로 운항 중입니다. 비상을 꿈꾸는 캡틴 parksujin의 프론트엔드 스킬셋, 인터랙티브 프로젝트 구현 이력, 혹은 승선/채용 기회에 대해 궁금하신 점이 있다면 편히 입력해 주십시오!"
          }
        ],
        timestamp: new Date()
      }
    ]);
  }, []);

  const starterChips = [
    { text: "핵심 기술력 브리핑", query: "캡틴 parksujin의 핵심 기술력과 기술적 강점들을 비행 스펙 리포트처럼 요약해줘!" },
    { text: "구름 캔버스 구성 원리", query: "Route 01 구름 캔버스 기능은 어떻게 만들어졌고 작동 원리가 뭐야?" },
    { text: "채용 및 연락처 안내", query: "현재 프리랜서 협업이나 정규직 승선 채널이 열려있어? 이메일 연락 방법 알려줘!" },
  ];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isPending]);

  const handleSendMessage = async (customMessage?: string) => {
    const textToSend = customMessage || inputMsg;
    if (!textToSend.trim() || isPending) return;

    const userMsg: ChatMessage = {
      id: "user-msg-" + Date.now(),
      role: "user",
      parts: [{ text: textToSend }],
      timestamp: new Date()
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputMsg("");
    setIsPending(true);

    try {
      const history = messages.map((m) => ({
        role: m.role,
        parts: m.parts,
      }));

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: textToSend, history }),
      });

      if (!res.ok) throw new Error("Terminal link lost.");
      const data = await res.json();

      const modelMsg: ChatMessage = {
        id: "bot-msg-" + Date.now(),
        role: "model",
        parts: [{ text: data.text || "통신 위성 연결 상태가 불안정합니다. 잠시 후 타전 바랍니다." }],
        timestamp: new Date()
      };
      
      setMessages((prev) => [...prev, modelMsg]);
    } catch (err) {
      console.error("Link failed:", err);
      // Fallback
      setMessages((prev) => [
        ...prev,
        {
          id: "err-msg-" + Date.now(),
          role: "model",
          parts: [{ text: "치지직-- 기내 통신망 응답 지연 상태이지만, 캡틴 박수진에게 직접 jiiustory@gmail.com 으로 이메일을 전송해 주시면 바로 친절히 회신드리겠습니다! 🚀" }],
          timestamp: new Date()
        }
      ]);
    } finally {
      setIsPending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="relative h-[480px] flex flex-col justify-between text-slate-800">
      
      <div>
        {/* Terminal Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4 select-none">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-purple-50 flex items-center justify-center text-[#7c3aed]">
              <Terminal className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-sans font-bold text-sm text-slate-900 tracking-tight">
                Co-Pilot Cabin Console
              </h3>
              <p className="text-[9px] text-[#7c3aed] font-mono leading-none">SUJIN-BOT TELEMETRY SYSTEM</p>
            </div>
          </div>
          <div className="flex items-center gap-1 text-[9px] text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded border border-slate-200 font-mono">
            <Cpu className="w-3 h-3 animate-pulse text-[#7c3aed]" />
            <span>GEMINI CORE v1</span>
          </div>
        </div>
      </div>

      {/* Message Screen (Scrollable) */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto space-y-3.5 pr-1 mb-4 text-xs select-text overflow-x-hidden"
      >
        {messages.map((msg) => {
          const isMe = msg.role === "user";
          return (
            <div
              key={msg.id}
              className={`flex items-start gap-2 ${isMe ? "flex-row-reverse" : "flex-row"}`}
            >
              {/* Avatar Icon */}
              <div
                className={`w-6 h-6 rounded-full shrink-0 flex items-center justify-center font-bold text-[9px] select-none ${
                  isMe ? "bg-[#7c3aed] text-white" : "bg-slate-100 border border-slate-200 text-slate-700"
                }`}
              >
                {isMe ? "U" : "CO"}
              </div>

              {/* Message Bubble box */}
              <div
                className={`max-w-[85%] px-3 py-2.5 rounded-xl whitespace-pre-line leading-relaxed shadow-xs border ${
                  isMe
                    ? "bg-[#7c3aed] text-white border-transparent rounded-tr-none"
                    : "bg-[#f8fafc] border-slate-200 text-slate-800 rounded-tl-none font-sans"
                }`}
              >
                {msg.parts[0].text}
              </div>
            </div>
          );
        })}

        {/* Typing Loading system indicator */}
        {isPending && (
          <div className="flex items-center gap-1.5 text-slate-400 font-mono text-[9px] p-1.5 animate-pulse select-none">
            <Navigation className="w-3 h-3 animate-spin text-[#7c3aed]" />
            <span>위성에 정보 릴레이 수신 중 (RELAYING TO SATELLITE COCKPIT L-FREQ)...</span>
          </div>
        )}
      </div>

      {/* Navigation Quick chips */}
      <div className="flex flex-wrap gap-1.5 mb-3">
        {starterChips.map((chip, cIdx) => (
          <button
            key={cIdx}
            type="button"
            onClick={() => handleSendMessage(chip.query)}
            disabled={isPending}
            className="text-[10px] bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 px-2.5 py-1.5 rounded-lg transition-all text-left truncate max-w-full font-medium"
          >
            {chip.text}
          </button>
        ))}
      </div>

      {/* Input box */}
      <div className="border-t border-slate-100 pt-3.5 flex gap-2">
        <div className="relative flex-1">
          <input
            type="text"
            value={inputMsg}
            onChange={(e) => setInputMsg(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isPending}
            placeholder={isPending ? "응답 대기 중..." : "AI 부조종사에게 질문을 전송하십시오..."}
            className="w-full bg-slate-50 text-slate-800 border border-slate-200 rounded-lg pl-3 pr-10 py-2.5 text-xs placeholder-slate-400 focus:outline-none focus:border-slate-400 focus:bg-white"
          />
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[8px] font-mono text-slate-400 hidden sm:inline">
            SEND
          </span>
        </div>
        <button
          type="button"
          onClick={() => handleSendMessage()}
          disabled={!inputMsg.trim() || isPending}
          className={`px-3 flex items-center justify-center transition-all rounded-lg ${
            !inputMsg.trim() || isPending
              ? "bg-slate-100 text-slate-400 cursor-not-allowed"
              : "bg-[#12111d] text-white hover:bg-black active:scale-[0.98] h-10"
          }`}
          title="Send query"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
