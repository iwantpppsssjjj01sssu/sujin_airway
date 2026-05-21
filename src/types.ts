export interface ChatMessage {
  id: string;
  role: "user" | "model";
  parts: [{ text: string }];
  timestamp: Date;
}

export interface CustomCloud {
  id: string;
  points: { x: number; y: number }[];
  color: string;
  size: number;
  speed: number;
  x: number;
  y: number;
}

export interface ProjectRoute {
  id: string;
  title: string;
  subtitle: string;
  period: string;
  description: string;
  tags: string[];
  features: string[];
  link?: string;
  imageTheme: "clear" | "sunset" | "aurora";
}

export type TimeTheme = "day" | "sunset" | "night";
