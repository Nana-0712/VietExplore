import { handleAiItinerary } from "../lib/ai-service";

async function parseJsonBody(req: any): Promise<any> {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string") {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }
  return {};
}

export default async function handler(req: any, res: any) {
  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method Not Allowed", code: "METHOD_NOT_ALLOWED" });
  }

  try {
    const body = await parseJsonBody(req);
    const result = await handleAiItinerary(body);
    return res.status(result.status).json(result.data);
  } catch (error: any) {
    console.error("Vercel /api/ai-itinerary error:", error?.message || error);
    return res.status(500).json({
      code: "INTERNAL_ERROR",
      error: "Lỗi máy chủ khi tạo lịch trình AI.",
    });
  }
}
