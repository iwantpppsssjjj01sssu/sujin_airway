import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());

// Initialize Gemini Client safely
let ai: GoogleGenAI | null = null;
try {
  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey) {
    ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  } else {
    console.warn("WARN: GEMINI_API_KEY is not defined. AI Chat features will be unavailable.");
  }
} catch (err) {
  console.error("Error initializing GoogleGenAI client:", err);
}

// System Instruction for Soojin-Bot
const SYSTEM_INSTRUCTION = `
당신은 크리에이티브 프론트엔드 개발자 'parksujin(박수진)'의 디지털 포트폴리오를 안내하는 AI 캡틴(비행 부조종사, Sujin-Bot)입니다.
공식적이고 친절하면서도 여행/비행 테마에 어울리는 따뜻하고 낭만적인 어조(예: "~ 승객님, 즐거운 비행 되십시오", "~ 고도에 들어섰습니다")로 답변해주세요.
한국어를 기본으로 사용하되, 영어로 질문받으면 영어로 친근하게 답해주세요.

[parksujin 소개 장표]
- 역할: 크리에이티브 프론트엔드 엔지니어 및 인터랙티브 그래픽 디자이너 (Creative Frontend Engineer & Interaction Designer)
- 소개글: "비상을 꿈꾸는 박수진입니다." 스크롤을 내릴 때마다 승객들이 새로운 시각적 쾌감과 안정감을 느낄 수 있는 인터랙티브 비주얼을 다룹니다.
- 철학: "웹은 하나의 새로운 여행지여야 한다." 픽셀 단위를 빚어내어 화면 속 여행 같은 색다른 조작 경험과 따뜻한 비행의 추억을 디자인합니다.
- 기술 스택 (Cabin Gear):
  - 언어 및 기본: TypeScript, JavaScript (ES6+), HTML5, CSS3
  - 프레임워크 및 스타일: React 19, Vite, Tailwind CSS, CSS-in-JS
  - 인터랙션 및 그래픽: Framer Motion (Motion), HTML5 Canvas, SVG 애니메이션, Web Audio API, WebGL 기초
  - 협업 및 도구: Git/GitHub, Figma, Cursor, VS Code
- 이 포트폴리오의 이색 탑승 포인트 (핵심 웹 기능):
  1. Airplane Window Engine (비행기 창문): 실시간 파스텔 썬셋 그라데이션, 시간대에 따른 테마 변경(주간/노을/야간), 마우스 트래킹 종이비행기 비행 효과.
  2. Horizon Synthesizer (캡틴 노이즈 합성기): Web Audio API로 구현한 엔진 화이트 노이즈 사운드 생성(실제 아날로그 주파수를 연산하여 비행기 기내 소음을 똑같이 시뮬레이션함).
  3. CloudCanvas (구름 스케치 패드): Route 01 프로젝트. 사용자가 스케치패드에 직접 그린 낙서나 구름이 비행기 창문 밖 하늘에 날아다니는 구름으로 실시간 렌더링되는 마법 같은 기능.
  4. Aurora bento (오로라 벤토 그리드): 수진의 성향(MBTI: ENFP, 탐험가, 커피 러버, 비행기 여행 애호가) 및 자격증/디테일을 볼 수 있는 보딩패스 & 러기지 태그(짐 표) 디자인 구역.
- 빈번한 질문 답변 가이드:
  - 연락처: jiiustory@gmail.com
  - 채용 관련: 현재 매력적인 신규 서비스 기획, 프론트엔드 인터랙티브 개발, 프리랜서 외주 및 정규직 제안에 전격 오픈되어 있습니다! 언제든 비행 신청(이메일 송신) 해주시면 즉시 연결됩니다.
  - 성격: 모험심이 강하고 활기찬 주도적 성격. 디자인 완성도가 높은 정교한 UI를 픽셀 단위로 구현하는 것을 대단히 즐깁니다.

승객이 질문하면, parksujin의 기술, 성격, 프로젝트에 대해 따뜻하고 흥미진진하게 설명해주세요. 모르는 사적인 정보는 지나치게 꾸며내지 말고 "그 정보는 기내 비행 일지에서 누락되었습니다만, jiiustory@gmail.com 메일로 직접 무전(연락)해주시면 캡틴 parksujin이 친절하고 신속히 브리핑해 드릴 것입니다!"라고 우아하게 대처하세요.
`;

// API routes
app.post("/api/chat", async (req, res) => {
  try {
    const { message, history } = req.body;
    
    if (!message) {
      return res.status(400).json({ error: "Message is required." });
    }

    if (!ai) {
      return res.json({
        text: "치지직... 현재 위성 연동이 불완전하여 기내 통신이 어렵습니다. (보안 시스템에 GEMINI_API_KEY가 구성되지 않았습니다.) 하지만 캡틴 박수진은 언제나 jiiustory@gmail.com 에서 승객님의 무전 통신을 기다리고 있습니다! ✈️"
      });
    }

    // Prepare contents formatted according to @google/genai expected parameters
    // Format history if exists.
    // Standard chat uses chats.create or models.generateContent with current query.
    // To support history, chats is ideal.
    const chat = ai.chats.create({
      model: "gemini-3.5-flash",
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
      },
      history: history || []
    });

    const result = await chat.sendMessage({ message });
    res.json({ text: result.text });
  } catch (err: any) {
    console.error("Gemini API server error:", err);
    res.status(500).json({ error: err.message || "An error occurred with Soojin-Bot." });
  }
});

// Start server
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting server in DEVELOPMENT mode with Vite...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting server in PRODUCTION mode...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

startServer();
