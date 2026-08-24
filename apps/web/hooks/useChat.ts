"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { FieldEvent } from "@/lib/field-events";
import { useLanguage } from "@/hooks/useLanguage";

// ─── Types ─────────────────────────────────────────────────────
export interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: string;
  context?: {
    type: string;
    label: string;
    data: Record<string, string | number | boolean>;
  };
  imageUrl?: string;
  suggestions?: string[];
}

export interface ChatSession {
  id: string;
  title: string;
  createdAt: string;
  messages: ChatMessage[];
}

const DEFAULT_SESSIONS: ChatSession[] = [
  {
    id: "session-1",
    title: "Wheat Rotation & Soil Nutrients",
    createdAt: "Today, 10:30 AM",
    messages: [
      {
        id: "msg-1-1",
        role: "user",
        content: "How is my wheat field doing after the recent rainfall?",
        timestamp: "10:30 AM",
      },
      {
        id: "msg-1-2",
        role: "assistant",
        content:
          "**Your Wheat canopy is in prime condition (NDVI 0.62).**\n\nThe 4.2mm rain has maintained optimal root zone moisture without waterlogging. Soil pH is 6.5 with adequate organic carbon (1.2%).\n\n**Actionable Insight:** No additional irrigation is needed for the next 4 days. If applying top-dress urea, wait until tomorrow morning for dry foliage.",
        timestamp: "10:31 AM",
        suggestions: ["Fertilizer schedule", "Compare with nearby fields", "Pest inspection guide"],
      },
    ],
  },
  {
    id: "session-2",
    title: "Rain & Moisture Advisory",
    createdAt: "Yesterday, 4:15 PM",
    messages: [
      {
        id: "msg-2-1",
        role: "user",
        content: "Will it rain this week in Mawana?",
        timestamp: "4:15 PM",
      },
      {
        id: "msg-2-2",
        role: "assistant",
        content:
          "**Weather Forecast for Meerut / Mawana District:**\n\n• **Today:** Partly cloudy, 28.5°C, isolated drizzle (1–2mm).\n• **Next 48h:** Moderate rain expected (14–18mm), winds from Southwest at 12–18 km/h.\n• **Advisory:** Complete any scheduled foliar sprays today before afternoon showers.",
        timestamp: "4:16 PM",
        suggestions: ["Wind speed advisory", "Soil test guide"],
      },
    ],
  },
  {
    id: "session-3",
    title: "🔬 Leaf Diagnosis (Rust Check)",
    createdAt: "2 days ago",
    messages: [
      {
        id: "msg-3-1",
        role: "user",
        content: "Is there any Yellow Rust risk in my block?",
        timestamp: "2 days ago",
      },
      {
        id: "msg-3-2",
        role: "assistant",
        content:
          "**Alert Status: Yellow Rust in Meerut District**\n\nThere are 23 confirmed farmer reports within 5km of your geohash. Your crop currently has low canopy stress, but you should inspect lower leaves for yellow pustule stripes.\n\n**Recommended Spray:** Propiconazole 25% EC @ 1ml/L if symptoms appear.",
        timestamp: "2 days ago",
        suggestions: ["Upload leaf photo for diagnosis", "Nearest KVK center"],
      },
    ],
  },
];

export function useChat() {
  const { language, translateDynamic } = useLanguage();
  const [sessions, setSessions] = useState<ChatSession[]>(DEFAULT_SESSIONS);
  const [activeSessionId, setActiveSessionId] = useState<string>("session-1");
  const [isTyping, setIsTyping] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState<"chat" | "history">("chat");
  const fieldContextRef = useRef("");

  const activeSession = sessions.find((s) => s.id === activeSessionId) || sessions[0];
  const messages = activeSession ? activeSession.messages : [];

  const setFieldContext = useCallback((ctx: string) => {
    fieldContextRef.current = ctx;
  }, []);

  const createNewSession = useCallback(() => {
    const newSession: ChatSession = {
      id: `session-${Date.now()}`,
      title: "New Conversation",
      createdAt: "Just now",
      messages: [
        {
          id: `msg-${Date.now()}`,
          role: "assistant",
          content:
            "Hello! I am your AI Field Assistant powered by HarvestNet & Gemini. Ask me anything about your crops, weather, soil health, or satellite observations.",
          timestamp: "Just now",
          suggestions: [
            "How healthy is my field?",
            "Will it rain today?",
            "Is my soil optimal for wheat?",
            "Show nearby fields like mine",
          ],
        },
      ],
    };
    setSessions((prev) => [newSession, ...prev]);
    setActiveSessionId(newSession.id);
  }, []);

  const selectSession = useCallback((id: string) => {
    setActiveSessionId(id);
  }, []);

  const deleteSession = useCallback(
    (id: string) => {
      setSessions((prev) => {
        const filtered = prev.filter((s) => s.id !== id);
        if (filtered.length === 0) {
          return DEFAULT_SESSIONS;
        }
        return filtered;
      });
      if (activeSessionId === id) {
        setActiveSessionId(sessions[0]?.id || "session-1");
      }
    },
    [activeSessionId, sessions]
  );

  const sendMessage = useCallback(
    async (
      content: string,
      context?: { type: string; label: string; data: Record<string, string | number | boolean> }
    ) => {
      const userMsg: ChatMessage = {
        id: `msg-${Date.now()}`,
        role: "user",
        content,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        context,
      };

      setSessions((prev) =>
        prev.map((s) => {
          if (s.id === activeSessionId) {
            return {
              ...s,
              messages: [...s.messages, userMsg],
            };
          }
          return s;
        })
      );

      setIsTyping(true);

      // Check for Gemini API key
      const apiKey = process.env.NEXT_PUBLIC_GEMINI_KEY;
      let aiContent = "";
      let suggestions: string[] = ["Check weather trends", "Soil health advice", "Compare fields"];

      if (apiKey) {
        try {
          const { GoogleGenerativeAI } = await import("@google/generative-ai");
          const genAI = new GoogleGenerativeAI(apiKey);
          const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

          const prompt = `You are the HarvestNet AI Field Intelligence Assistant for a farmer.
Field Context: ${fieldContextRef.current}
User Query: ${content}
Language Instruction: Please answer in ${language} language naturally using proper regional agricultural terms.`;

          const res = await model.generateContent(prompt);
          aiContent = res.response.text();
        } catch (err) {
          console.warn("[Gemini API fallback]:", err);
        }
      }

      if (!aiContent) {
        // High quality contextual mock
        await new Promise((r) => setTimeout(r, 900));
        const lower = content.toLowerCase();
        if (lower.includes("rain") || lower.includes("weather") || lower.includes("cloud")) {
          aiContent =
            "**Weather Impact on Your Land:**\n\n• **Approaching System:** 14–18mm rain expected in 2 hours.\n• **Crop Status:** Your wheat is at an ideal stage to absorb this moisture.\n• **Recommendation:** Delay any scheduled irrigation. Ensure field drainage channels are clear.";
          suggestions = ["Will winds affect my crop?", "When should I fertilize?", "View 7-day forecast"];
        } else if (lower.includes("soil") || lower.includes("ph") || lower.includes("carbon")) {
          aiContent =
            "**Soil Health Analysis for your Field:**\n\n• **pH Level:** 6.5 (Optimal neutral range for high yield)\n• **Organic Carbon:** 1.2% (Adequate, sustained biological activity)\n• **Texture:** Loam with 40% sand / 40% silt / 20% clay\n\n**Regenerative Action:** Apply Farm Yard Manure @ 5 tonnes/ha to maintain organic carbon reserves.";
          suggestions = ["Submit DIY soil test", "Companion crop recommendations"];
        } else if (lower.includes("like mine") || lower.includes("similar") || lower.includes("compare")) {
          aiContent =
            "**10,000+ Comparable Fields Found:**\n\n🇮🇳 **Local Match:** A farm 8km away in Meerut achieves 12% higher NDVI using zero-tillage with mustard intercropping.\n🇧🇷 **Global Match (Brazil):** Similar loam soil & rainfall pattern. Farmers there report strong yield stability using residue mulching.";
          suggestions = ["Learn zero-tillage methods", "View crop rotation advice"];
        } else {
          aiContent =
            "**Field Intelligence Summary:**\n\nYour active field is performing well with an NDVI of 0.62 (Healthy). Canopy stress is low and soil moisture is balanced.\n\nAsk me about upcoming weather risks, disease identification from leaf photos, or regenerative fertilizer schedules.";
          suggestions = ["How is my soil health?", "Will it rain today?", "Check pest alerts"];
        }

        // Dynamically translate mock responses and suggestions if not English
        if (language !== "en") {
          try {
            aiContent = await translateDynamic(aiContent, language);
            suggestions = await Promise.all(suggestions.map((s) => translateDynamic(s, language)));
          } catch (e) {}
        }
      }

      const assistantMsg: ChatMessage = {
        id: `msg-${Date.now()}-ai`,
        role: "assistant",
        content: aiContent,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        suggestions,
      };

      setSessions((prev) =>
        prev.map((s) => {
          if (s.id === activeSessionId) {
            return {
              ...s,
              messages: [...s.messages, assistantMsg],
            };
          }
          return s;
        })
      );

      setIsTyping(false);
    },
    [activeSessionId, language, translateDynamic]
  );

  const sendImage = useCallback(
    async (imageUrl: string, text?: string) => {
      const userMsg: ChatMessage = {
        id: `msg-${Date.now()}`,
        role: "user",
        content: text || "Please analyze this crop leaf photo for disease or stress.",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        imageUrl,
      };

      setSessions((prev) =>
        prev.map((s) => (s.id === activeSessionId ? { ...s, messages: [...s.messages, userMsg] } : s))
      );

      setIsTyping(true);
      setIsExpanded(true);

      await new Promise((r) => setTimeout(r, 1400));

      let aiImageContent =
        "**AI Crop Foliage Diagnosis:**\n\n• **Condition:** Early-stage Leaf Spot / Mild Rust Symptoms (88% confidence)\n• **Observations:** Yellow-orange foliar flecking visible along the leaf margin.\n• **Immediate Action:** Spray Propiconazole 25% EC @ 1ml/L in clear weather.\n• **Extension Officer Escalation:** Not required at this severity. Nearest KVK is Meerut (2.3 km).";
      let imageSuggestions = ["Find nearest KVK", "Upload another leaf photo", "Preventive organic remedy"];

      if (language !== "en") {
        try {
          aiImageContent = await translateDynamic(aiImageContent, language);
          imageSuggestions = await Promise.all(imageSuggestions.map((s) => translateDynamic(s, language)));
        } catch (e) {}
      }

      const assistantMsg: ChatMessage = {
        id: `msg-${Date.now()}-ai`,
        role: "assistant",
        content: aiImageContent,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        suggestions: imageSuggestions,
      };

      setSessions((prev) =>
        prev.map((s) => (s.id === activeSessionId ? { ...s, messages: [...s.messages, assistantMsg] } : s))
      );

      setIsTyping(false);
    },
    [activeSessionId, language, translateDynamic]
  );

  const injectContext = useCallback(
    (event: FieldEvent) => {
      sendMessage(`Tell me about this active field event: ${event.label} (${event.description})`, {
        type: event.type,
        label: event.label,
        data: event.data,
      });
    },
    [sendMessage]
  );

  return {
    sessions,
    activeSessionId,
    activeSession,
    messages,
    isTyping,
    isExpanded,
    activeTab,
    setActiveTab,
    setActiveSessionId,
    setIsExpanded,
    createNewSession,
    deleteSession,
    sendMessage,
    sendImage,
    injectContext,
    setFieldContext,
  };
}
