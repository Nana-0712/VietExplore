import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";

const MODEL_NAME = "gemini-4-hydrogen";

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

async function withRetry<T>(fn: () => Promise<T>, maxAttempts = 3): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err: any) {
      lastError = err;
      const status = Number(err?.status ?? err?.statusCode);
      const isClientError = status >= 400 && status < 500 && status !== 429;
      if (isClientError || attempt === maxAttempts) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 500 * attempt));
    }
  }
  throw lastError;
}

function mapGeminiError(error: any): { status: number; code: string; error: string } {
  const rawMessage = String(error?.message || "");
  const status = Number(error?.status ?? error?.statusCode) || 500;
  const upper = rawMessage.toUpperCase();

  if (status === 400 || upper.includes("API_KEY_INVALID")) {
    return {
      status: 400,
      code: "API_KEY_INVALID",
      error: "Khóa API Gemini (GEMINI_API_KEY) chưa hợp lệ. Vui lòng kiểm tra lại cấu hình biến môi trường trên máy chủ.",
    };
  }
  if (status === 403 || upper.includes("PERMISSION_DENIED")) {
    return {
      status: 403,
      code: "PERMISSION_DENIED",
      error: "Không có quyền truy cập dịch vụ Gemini AI. Vui lòng kiểm tra lại quyền của GEMINI_API_KEY.",
    };
  }
  if (status === 429 || status === 503 || upper.includes("RESOURCE_EXHAUSTED") || upper.includes("UNAVAILABLE")) {
    return {
      status: status === 503 ? 503 : 429,
      code: status === 503 ? "SERVICE_UNAVAILABLE" : "RESOURCE_EXHAUSTED",
      error: "Hệ thống AI đang bận hoặc chạm giới hạn lượt gọi tạm thời. Bạn vui lòng đợi vài giây rồi thử gửi lại nhé.",
    };
  }
  if (status === 404 || upper.includes("NOT_FOUND")) {
    return {
      status: 502,
      code: "MODEL_NOT_FOUND",
      error: "Không tìm thấy mô hình AI được yêu cầu trên máy chủ.",
    };
  }
  return {
    status: 502,
    code: "AI_UPSTREAM_ERROR",
    error: "Không thể nhận phản hồi từ dịch vụ AI lúc này. Vui lòng thử lại sau ít phút.",
  };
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
    const destination = String(body?.destination || "").trim();
    const days = Math.max(1, Math.min(14, Number(body?.days) || 3));
    const budget = String(body?.budget || "vừa phải").trim();
    const preference = String(body?.preference || "ẩm thực & văn hóa").trim();

    if (!destination) {
      return res.status(400).json({
        code: "INVALID_INPUT",
        error: "Vui lòng chọn điểm đến trước khi tạo lịch trình AI.",
      });
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      return res.status(503).json({
        code: "MISSING_API_KEY",
        error: "Dịch vụ AI chưa được cấu hình GEMINI_API_KEY trên máy chủ.",
      });
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });

    const prompt = `Bạn là chuyên gia tư vấn du lịch Việt Nam am hiểu sâu sắc về địa lý, ẩm thực 3 miền và văn hóa di sản.
Hãy lập lịch trình chi tiết cho chuyến đi:
- Điểm đến: ${destination}
- Thời gian: ${days} ngày
- Ngân sách: ${budget}
- Sở thích chính: ${preference}

Trả về JSON hợp lệ theo schema được chỉ định.`;

    try {
      const response = await withRetry(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: prompt,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                destination: { type: Type.STRING },
                daysCount: { type: Type.INTEGER },
                estimatedCost: { type: Type.NUMBER },
                summary: { type: Type.STRING },
                days: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      day: { type: Type.INTEGER },
                      title: { type: Type.STRING },
                      activities: {
                        type: Type.ARRAY,
                        items: {
                          type: Type.OBJECT,
                          properties: {
                            time: { type: Type.STRING },
                            activity: { type: Type.STRING },
                            desc: { type: Type.STRING },
                            cost: { type: Type.NUMBER },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        })
      );

      const responseText = (response.text ?? "").trim();
      let jsonResult: any;
      try {
        jsonResult = JSON.parse(responseText);
      } catch {
        const match = responseText.match(/\{[\s\S]*\}/);
        if (!match) {
          throw new Error("Invalid AI JSON output");
        }
        jsonResult = JSON.parse(match[0]);
      }

      return res.status(200).json(jsonResult);
    } catch (error: any) {
      console.error("Vercel AI Itinerary error:", error?.message || error);
      const mapped = mapGeminiError(error);
      return res.status(mapped.status).json({ error: mapped.error, code: mapped.code });
    }
  } catch (error: any) {
    console.error("Vercel /api/ai-itinerary error:", error?.message || error);
    return res.status(500).json({
      code: "INTERNAL_ERROR",
      error: "Lỗi máy chủ khi tạo lịch trình AI.",
    });
  }
}
