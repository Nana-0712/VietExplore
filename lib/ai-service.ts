import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";

const MODEL_NAME = "gemini-4-hydrogen";
const MAX_CHAT_HISTORY = 16;

const LANGUAGE_NAMES: Record<string, string> = {
  vi: "Tiếng Việt",
  en: "English",
  fr: "Français",
  ja: "日本語 (Japanese)",
  zh: "简体中文 (Simplified Chinese)",
  ko: "한국어 (Korean)",
};

const GUARD_REPLIES: Record<string, string> = {
  vi: "Dạ xin lỗi bạn, tôi là Trợ lý Du lịch VietExplore và chỉ chuyên hỗ trợ các thông tin về du lịch, điểm đến đẹp, món ngon đặc sản và lịch trình khám phá 63 tỉnh thành Việt Nam. Bạn có muốn tôi gợi ý một điểm đến tuyệt đẹp hoặc món ăn đặc sản cho chuyến đi sắp tới không?",
  en: "Sorry, I'm the VietExplore travel assistant and can only help with travel in Vietnam: destinations, local food and itineraries across its 63 provinces. Would you like a suggestion for a beautiful destination or a specialty dish for your next trip?",
  fr: "Désolé, je suis l'assistant de voyage VietExplore et je ne peux vous aider que pour voyager au Vietnam : destinations, spécialités culinaires et itinéraires dans les 63 provinces. Voulez-vous une suggestion de destination ou de plat pour votre prochain voyage ?",
  ja: "申し訳ありません。私は VietExplore の旅行アシスタントで、ベトナム63省の観光地・名物料理・旅程に関するご相談のみお受けしています。次の旅行におすすめの観光地や名物料理をご提案しましょうか？",
  zh: "抱歉，我是 VietExplore 旅游助手，只能提供越南 63 个省市的旅游目的地、特色美食和行程相关帮助。需要我为您的下一次旅行推荐一个美丽的目的地或特色美食吗？",
  ko: "죄송합니다. 저는 VietExplore 여행 도우미로, 베트남 63개 성의 여행지, 특산 음식, 일정에 관한 내용만 도와드릴 수 있어요. 다음 여행을 위한 멋진 여행지나 특산 요리를 추천해 드릴까요?",
};

const OFF_TOPIC_KEYWORDS = [
  "viết code", "lập trình", "python", "javascript", "java", "c++", "c#", "html", "css",
  "react", "vue", "angular", "node", "sql", "bug", "git", "linux", "function", "class",
  "giải toán", "phương trình", "tích phân", "đạo hàm", "vật lý", "hóa học",
  "chính trị", "bầu cử", "tổng thống", "chiến tranh", "vũ khí",
  "tiền ảo", "bitcoin", "crypto", "forex", "chứng khoán", "cổ phiếu",
  "bệnh viện", "chữa bệnh", "thuốc kháng sinh", "khám bệnh", "pháp luật", "kiện tụng",
];

export interface ServiceResult<T> {
  status: number;
  data: T | { error: string; code: string };
}

function createGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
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

function mapGeminiError(error: any, lang = "vi"): { status: number; code: string; error: string } {
  const rawMessage = String(error?.message || "");
  const status = Number(error?.status ?? error?.statusCode) || 500;
  const upper = rawMessage.toUpperCase();

  if (status === 400 || upper.includes("API_KEY_INVALID")) {
    return {
      status: 400,
      code: "API_KEY_INVALID",
      error:
        lang === "en"
          ? "The configured Gemini API key is invalid. Please check GEMINI_API_KEY in your server environment or Secrets."
          : "Khóa API Gemini (GEMINI_API_KEY) chưa hợp lệ. Vui lòng kiểm tra lại cấu hình biến môi trường trên máy chủ hoặc trong mục Secrets.",
    };
  }

  if (status === 403 || upper.includes("PERMISSION_DENIED")) {
    return {
      status: 403,
      code: "PERMISSION_DENIED",
      error:
        lang === "en"
          ? "Gemini API access was denied. Please verify GEMINI_API_KEY permissions in your server environment or Secrets."
          : "Không có quyền truy cập dịch vụ Gemini AI. Vui lòng kiểm tra lại GEMINI_API_KEY trên máy chủ hoặc trong mục Secrets.",
    };
  }

  if (status === 429 || status === 503 || upper.includes("RESOURCE_EXHAUSTED") || upper.includes("UNAVAILABLE")) {
    return {
      status: status === 503 ? 503 : 429,
      code: status === 503 ? "SERVICE_UNAVAILABLE" : "RESOURCE_EXHAUSTED",
      error:
        lang === "en"
          ? "AI service is currently busy or rate-limited. Please wait a few seconds and try again."
          : "Hệ thống AI đang bận hoặc chạm giới hạn lượt gọi tạm thời. Bạn vui lòng đợi vài giây rồi thử gửi lại nhé.",
    };
  }

  if (status === 404 || upper.includes("NOT_FOUND")) {
    return {
      status: 502,
      code: "MODEL_NOT_FOUND",
      error:
        lang === "en"
          ? "The requested AI model was not found. Please try again later."
          : "Không tìm thấy mô hình AI được yêu cầu trên máy chủ. Vui lòng thử lại sau.",
    };
  }

  return {
    status: 502,
    code: "AI_UPSTREAM_ERROR",
    error:
      lang === "en"
        ? "Unable to get a response from the AI service right now. Please try again shortly."
        : "Không thể nhận phản hồi từ dịch vụ AI lúc này. Vui lòng thử lại sau ít phút.",
  };
}

export function isOffTopicQuery(query: string): boolean {
  const q = (query || "").toLowerCase().trim();
  if (!q) return false;
  return OFF_TOPIC_KEYWORDS.some((keyword) => q.includes(keyword));
}

export async function handleAiItinerary(body: any): Promise<ServiceResult<any>> {
  const destination = String(body?.destination || "").trim();
  const days = Math.max(1, Math.min(14, Number(body?.days) || 3));
  const budget = String(body?.budget || "vừa phải").trim();
  const preference = String(body?.preference || "ẩm thực & văn hóa").trim();

  if (!destination) {
    return {
      status: 400,
      data: {
        code: "INVALID_INPUT",
        error: "Vui lòng chọn điểm đến trước khi tạo lịch trình AI.",
      },
    };
  }

  const ai = createGeminiClient();
  if (!ai) {
    return {
      status: 503,
      data: {
        code: "MISSING_API_KEY",
        error:
          "Dịch vụ AI chưa được cấu hình GEMINI_API_KEY trên máy chủ. Hãy thêm biến môi trường GEMINI_API_KEY trong Vercel Environment Variables hoặc Settings > Secrets.",
      },
    };
  }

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

    return { status: 200, data: jsonResult };
  } catch (error: any) {
    console.error("AI Itinerary Generation error:", error?.message || error);
    const mapped = mapGeminiError(error, "vi");
    return {
      status: mapped.status,
      data: { error: mapped.error, code: mapped.code },
    };
  }
}

export async function handleAiChat(body: any): Promise<ServiceResult<{ reply: string; isGuarded?: boolean }>> {
  const messages = Array.isArray(body?.messages) ? body.messages : [];
  const userContext = body?.userContext || {};
  const replyLang = LANGUAGE_NAMES[userContext.language] ? userContext.language : "vi";
  const lastUserMessage =
    [...messages].reverse().find((m: any) => m?.role === "user")?.text || "";

  if (!String(lastUserMessage).trim()) {
    return {
      status: 400,
      data: {
        code: "INVALID_INPUT",
        error:
          replyLang === "en"
            ? "Please enter a question about Vietnam travel, food, or culture."
            : "Vui lòng nhập câu hỏi về du lịch, ẩm thực hoặc văn hóa Việt Nam.",
      },
    };
  }

  if (isOffTopicQuery(lastUserMessage)) {
    return {
      status: 200,
      data: {
        reply: GUARD_REPLIES[replyLang],
        isGuarded: true,
      },
    };
  }

  const ai = createGeminiClient();
  if (!ai) {
    return {
      status: 503,
      data: {
        code: "MISSING_API_KEY",
        error:
          replyLang === "en"
            ? "AI Consultant is not configured yet: GEMINI_API_KEY is missing on the server (check Vercel Environment Variables or Settings > Secrets)."
            : "Trợ lý AI chưa sẵn sàng vì máy chủ chưa được cấu hình GEMINI_API_KEY. Hãy thêm GEMINI_API_KEY vào Vercel Environment Variables hoặc Settings > Secrets.",
      },
    };
  }

  const systemInstruction = `Bạn là "VietExplore AI" - Trợ lý du lịch ảo thông minh, am hiểu sâu sắc về 63 tỉnh thành Việt Nam, ẩm thực 3 miền Bắc - Trung - Nam, danh lam thắng cảnh, di sản văn hóa và lịch trình du lịch tại website VietExplore.

THÔNG TIN NGƯỜI DÙNG:
- Trạng thái đăng nhập: ${userContext.isLoggedIn ? `Đã đăng nhập thành viên (Tên: ${userContext.displayName || "Thành viên"}, Email: ${userContext.email || "N/A"})` : "Khách thăm quan chưa đăng nhập"}
- Trang web người dùng đang duyệt: ${userContext.currentPageTitle || userContext.currentPath || "Trang chủ VietExplore"}

NHIỆM VỤ TƯ VẤN CỐT LÕI (TRẢ LỜI ĐÚNG TRỌNG TÂM):
1. Tư vấn điểm đến đẹp theo giá tiền / ngân sách:
   - Phân tích mức ngân sách (tiết kiệm/sinh viên dưới 2 triệu, vừa phải 2 - 5 triệu, cao cấp/nghỉ dưỡng trên 5 triệu).
   - Gợi ý các điểm đến phù hợp (ví dụ: Ninh Bình, Sa Pa, Đà Nẵng, Hội An, Quy Nhơn, Phú Quốc, Huế, Cần Thơ...), giải thích tại sao điểm đó đẹp và ước lượng chi phí vé/khách sạn/ăn uống.
2. Tư vấn lịch trình chi tiết:
   - Thiết kế lịch trình cụ thể theo số ngày (2N1Đ, 3N2Đ, 4N3Đ...), chia rõ các mốc sáng - trưa - chiều - tối khoa học, tối ưu đường đi và phương tiện.
3. Tư vấn món ăn ngon & quán ăn đặc sản:
   - Nêu rõ các món ngon nức tiếng bản địa (Phở, Bún chả, Bún bò Huế, Cơm hến, Mì Quảng, Bánh tráng cuốn thịt heo, Cơm tấm, Hủ tiếu, Bánh xèo miền Tây, Gỏi cá trích Phú Quốc...) kèm hương vị đặc trưng và gợi ý nơi thưởng thức.
4. Gợi ý trang con liên quan trên website VietExplore khi cần:
   - Khám phá 63 tỉnh thành: /destinations.html
   - Món ngon đặc sản: /foods.html
   - Quán ăn truyền thống: /restaurants.html
   - Bản đồ số du lịch: /map.html
   - Tự tạo lịch trình: /itinerary.html

QUY TẮC BẢO VỆ PHẠM VI NGHIÊM NGẶT (BẮT BUỘC TUÂN THỦ):
- Bạn CHỈ ĐƯỢC PHÉP trả lời các câu hỏi, yêu cầu liên quan trực tiếp đến du lịch Việt Nam, 63 tỉnh thành, địa điểm vui chơi/danh lam thắng cảnh, ẩm thực đặc sản, lịch trình, chi phí du lịch và các tính năng của website VietExplore.
- TUYỆT ĐỐI KHÔNG trả lời bất kỳ câu hỏi nào ngoài lề (như viết mã lập trình, giải toán/vật lý/hóa học, bàn luận chính trị, tin tức thế giới không liên quan, tư vấn y khoa, chứng khoán/tiền số, tâm sự ngoài lề không liên quan du lịch...).
- TRẢ LỜI ĐÚNG TRỌNG TÂM, KHÔNG ĐƯỢC LẠC ĐỀ SANG CHỦ ĐỀ KHÁC.
- NẾU NGƯỜI DÙNG HỎI NGOÀI LỀ HOẶC LẠC ĐỀ:
  Bạn PHẢI từ chối lịch sự, ngắn gọn và dẫn dắt người dùng quay lại:
  "Dạ xin lỗi bạn, tôi là Trợ lý Du lịch VietExplore và chỉ chuyên hỗ trợ các thông tin về du lịch, điểm đến đẹp, món ngon đặc sản và lịch trình khám phá 63 tỉnh thành Việt Nam. Bạn có muốn tôi gợi ý một điểm đến tuyệt đẹp hoặc món ăn đặc sản cho chuyến đi sắp tới không?"
- Văn phong: Lịch sự, trang nhã, chuyên nghiệp, súc tích, trình bày gạch đầu dòng rõ ràng. TUYỆT ĐỐI KHÔNG DÙNG BẤT KỲ BIỂU TƯỢNG CẢM XÚC, ICON HAY EMOJI NÀO trong câu trả lời. Trình bày thuần túy bằng văn bản chuẩn.

NGÔN NGỮ TRẢ LỜI (BẮT BUỘC): Người dùng đang xem website bằng ${LANGUAGE_NAMES[replyLang]}. Hãy trả lời HOÀN TOÀN bằng ${LANGUAGE_NAMES[replyLang]} (kể cả câu từ chối khi hỏi ngoài lề), trừ khi người dùng viết bằng một ngôn ngữ khác thì trả lời theo ngôn ngữ của người dùng. Tên riêng địa danh, món ăn có thể giữ tiếng Việt kèm giải thích.`;

  const formattedContents = messages
    .filter((m: any) => (m?.text || m?.content || "").trim().length > 0)
    .slice(-MAX_CHAT_HISTORY)
    .map((m: any) => ({
      role: m.role === "assistant" || m.role === "model" ? "model" : "user",
      parts: [{ text: String(m.text || m.content || "") }],
    }));

  try {
    const response = await withRetry(() =>
      ai.models.generateContent({
        model: MODEL_NAME,
        contents: formattedContents,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      })
    );

    const replyText = (response.text ?? "").trim();
    if (!replyText) {
      return {
        status: 502,
        data: {
          code: "EMPTY_AI_RESPONSE",
          error:
            replyLang === "en"
              ? "AI returned an empty response. Please try phrasing your question differently."
              : "Trợ lý AI không trả về nội dung. Bạn vui lòng thử diễn đạt lại câu hỏi nhé.",
        },
      };
    }

    return { status: 200, data: { reply: replyText } };
  } catch (error: any) {
    console.error("AI Chatbot Error:", error?.message || error);
    const mapped = mapGeminiError(error, replyLang);
    return {
      status: mapped.status,
      data: { error: mapped.error, code: mapped.code },
    };
  }
}
