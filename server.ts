import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { handleAiChat, handleAiItinerary } from "./lib/ai-service.js";

dotenv.config();

const PORT = 3000;

async function startServer() {
  const app = express();
  app.use(express.json());

  // Static images
  app.use("/images", express.static(path.join(process.cwd(), "images")));
  app.use("/images", express.static(path.join(process.cwd(), "public", "images")));

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // AI Travel Assistant Route
  app.post("/api/ai-itinerary", async (req, res) => {
    try {
      const result = await handleAiItinerary(req.body);
      return res.status(result.status).json(result.data);
    } catch (error: any) {
      console.error("AI Itinerary route error:", error?.message || error);
      return res.status(500).json({
        code: "INTERNAL_ERROR",
        error: "Lỗi máy chủ khi tạo lịch trình AI.",
      });
    }
  });

  // AI Chatbot Assistant for Vietnam Travel
  app.post("/api/ai-chat", async (req, res) => {
    try {
      const result = await handleAiChat(req.body);
      return res.status(result.status).json(result.data);
    } catch (error: any) {
      console.error("AI Chat route error:", error?.message || error);
      return res.status(500).json({
        code: "INTERNAL_ERROR",
        error: "Lỗi máy chủ khi xử lý tư vấn AI.",
      });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
