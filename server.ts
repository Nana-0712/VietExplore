import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const PORT = 3000;

async function startServer() {
  const app = express();
  app.use(express.json());

  // API Routes FIRST
  app.use("/images", express.static(path.join(process.cwd(), "images")));
  app.use("/images", express.static(path.join(process.cwd(), "public", "images")));

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // AI Travel Assistant Route
  app.post("/api/ai-itinerary", async (req, res) => {
    try {
      const { destination, days = 3, budget = "vừa phải", preference = "ẩm thực & văn hóa" } = req.body;

      if (!process.env.GEMINI_API_KEY) {
        return res.status(200).json(generateFallbackItinerary(destination, days, budget, preference));
      }

      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const prompt = `Bạn là chuyên gia tư vấn du lịch Việt Nam am hiểu sâu sắc về địa lý, ẩm thực 3 miền và văn hóa di sản.
Hãy lập lịch trình chi tiết cho chuyến đi:
- Điểm đến: ${destination}
- Thời gian: ${days} ngày
- Ngân sách: ${budget}
- Sở thích chính: ${preference}

Trả về định dạng JSON thuần túy (không dùng markdown code blocks) theo đúng cấu trúc sau:
{
  "title": "Tên lịch trình hấp dẫn",
  "destination": "${destination}",
  "daysCount": ${days},
  "estimatedCost": 3500000,
  "summary": "Tóm tắt ngắn gọn 2 câu về điểm đặc biệt của chuyến đi",
  "days": [
    {
      "day": 1,
      "title": "Tiêu đề ngày 1",
      "activities": [
        { "time": "08:00 - 09:30", "activity": "Tên hoạt động", "desc": "Mô tả trải nghiệm", "cost": 50000 }
      ]
    }
  ]
}`;

      const response = await ai.models.generateContent({
        model: "gemini-3.8-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json"
        }
      });

      const responseText = response.text?.trim() || "";
      let jsonResult;
      try {
        jsonResult = JSON.parse(responseText);
      } catch (err) {
        // Trích xuất JSON nếu có format markdown
        const match = responseText.match(/\{[\s\S]*\}/);
        if (match) {
          jsonResult = JSON.parse(match[0]);
        } else {
          throw new Error("Invalid AI JSON output");
        }
      }

      return res.json(jsonResult);
    } catch (error: any) {
      console.error("AI Generation error:", error?.message);
      // Fallback nếu API gặp trục trặc
      const { destination, days, budget, preference } = req.body;
      return res.json(generateFallbackItinerary(destination || "Việt Nam", Number(days) || 3, budget || "vừa phải", preference || "ẩm thực"));
    }
  });

  // AI Chatbot Assistant for Vietnam Travel
  app.post("/api/ai-chat", async (req, res) => {
    try {
      const { messages = [], userContext = {} } = req.body;
      const LANGUAGE_NAMES: Record<string, string> = {
        vi: "Tiếng Việt", en: "English", fr: "Français", ja: "日本語 (Japanese)", zh: "简体中文 (Simplified Chinese)", ko: "한국어 (Korean)"
      };
      const replyLang = LANGUAGE_NAMES[userContext.language] ? userContext.language : "vi";
      const GUARD_REPLIES: Record<string, string> = {
        vi: "Dạ xin lỗi bạn, tôi là Trợ lý Du lịch VietExplore và chỉ chuyên hỗ trợ các thông tin về du lịch, điểm đến đẹp, món ngon đặc sản và lịch trình khám phá 63 tỉnh thành Việt Nam. Bạn có muốn tôi gợi ý một điểm đến tuyệt đẹp hoặc món ăn đặc sản cho chuyến đi sắp tới không?",
        en: "Sorry, I'm the VietExplore travel assistant and can only help with travel in Vietnam: destinations, local food and itineraries across its 63 provinces. Would you like a suggestion for a beautiful destination or a specialty dish for your next trip?",
        fr: "Désolé, je suis l'assistant de voyage VietExplore et je ne peux vous aider que pour voyager au Vietnam : destinations, spécialités culinaires et itinéraires dans les 63 provinces. Voulez-vous une suggestion de destination ou de plat pour votre prochain voyage ?",
        ja: "申し訳ありません。私は VietExplore の旅行アシスタントで、ベトナム63省の観光地・名物料理・旅程に関するご相談のみお受けしています。次の旅行におすすめの観光地や名物料理をご提案しましょうか？",
        zh: "抱歉，我是 VietExplore 旅游助手，只能提供越南 63 个省市的旅游目的地、特色美食和行程相关帮助。需要我为您的下一次旅行推荐一个美丽的目的地或特色美食吗？",
        ko: "죄송합니다. 저는 VietExplore 여행 도우미로, 베트남 63개 성의 여행지, 특산 음식, 일정에 관한 내용만 도와드릴 수 있어요. 다음 여행을 위한 멋진 여행지나 특산 요리를 추천해 드릴까요?"
      };
      const lastUserMessage = [...messages].reverse().find((m: any) => m.role === "user")?.text || "";

      // Kiểm tra guardrails cơ bản trước
      if (isOffTopicQuery(lastUserMessage)) {
        return res.json({
          reply: GUARD_REPLIES[replyLang],
          isGuarded: true
        });
      }

      if (process.env.GEMINI_API_KEY) {
        const ai = new GoogleGenAI({
          apiKey: process.env.GEMINI_API_KEY,
          httpOptions: {
            headers: {
              'User-Agent': 'aistudio-build'
            }
          }
        });

        const systemInstruction = `Bạn là "VietExplore AI" - Trợ lý du lịch ảo thông minh, am hiểu sâu sắc về 63 tỉnh thành Việt Nam, ẩm thực 3 miền Bắc - Trung - Nam, danh lam thắng cảnh, di sản văn hóa và lịch trình du lịch tại website VietExplore.

THÔNG TIN NGƯỜI DÙNG:
- Trạng thái đăng nhập: ${userContext.isLoggedIn ? `Đã đăng nhập thành viên (Tên: ${userContext.displayName || 'Thành viên'}, Email: ${userContext.email || 'N/A'})` : 'Khách thăm quan chưa đăng nhập'}
- Trang web người dùng đang duyệt: ${userContext.currentPageTitle || userContext.currentPath || 'Trang chủ VietExplore'}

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

        // Chuẩn bị contents gửi lên Gemini
        const formattedContents = messages.map((m: any) => ({
          role: m.role === "assistant" || m.role === "model" ? "model" : "user",
          parts: [{ text: m.text || m.content || "" }]
        }));

        const response = await ai.models.generateContent({
          model: "gemini-3.8-flash",
          contents: formattedContents,
          config: {
            systemInstruction,
            temperature: 0.7,
          }
        });

        const replyText = response.text?.trim() || "";
        if (replyText) {
          return res.json({ reply: replyText });
        }
      }

      // Fallback thông minh nếu không có key hoặc lỗi mạng
      const fallbackReply = generateFallbackChatReply(lastUserMessage, userContext);
      return res.json({ reply: fallbackReply });
    } catch (error: any) {
      console.error("AI Chatbot Error:", error?.message);
      const lastUserMessage = req.body?.messages?.slice(-1)[0]?.text || "";
      const fallbackReply = generateFallbackChatReply(lastUserMessage, req.body?.userContext || {});
      return res.json({ reply: fallbackReply });
    }
  });

  // Kiểm tra câu hỏi lạc đề / ngoài phạm vi du lịch Việt Nam
  function isOffTopicQuery(query: string): boolean {
    const q = (query || "").toLowerCase().trim();
    if (!q) return false;

    // Danh sách từ khóa ngoài luồng rõ ràng
    const offTopicKeywords = [
      "viết code", "lập trình", "python", "javascript", "java", "c++", "c#", "html", "css",
      "react", "vue", "angular", "node", "sql", "bug", "git", "linux", "function", "class",
      "giải toán", "phương trình", "tích phân", "đạo hàm", "vật lý", "hóa học",
      "chính trị", "bầu cử", "tổng thống", "chiến tranh", "vũ khí",
      "tiền ảo", "bitcoin", "crypto", "forex", "chứng khoán", "cổ phiếu",
      "bệnh viện", "chữa bệnh", "thuốc kháng sinh", "khám bệnh", "pháp luật", "kiện tụng"
    ];

    return offTopicKeywords.some(keyword => q.includes(keyword));
  }

  // Phản hồi dự phòng khi ngoại tuyến hoặc không có API key
  function generateFallbackChatReply(query: string, userContext: any): string {
    const q = (query || "").toLowerCase().trim();
    const userName = userContext?.displayName || (userContext?.isLoggedIn ? "bạn" : "Quý khách");

    if (!q || q === "xin chào" || q === "hello" || q === "hi") {
      return `Xin chào ${userName}! Tôi là VietExplore AI - Trợ lý du lịch Việt Nam của bạn.

Tôi có thể hỗ trợ bạn:
- Gợi ý điểm đến đẹp: Tùy theo ngân sách (tiết kiệm, vừa phải hay nghỉ dưỡng cao cấp) và sở thích.
- Tư vấn lịch trình chi tiết: Các hành trình 2N1Đ, 3N2Đ, 4N3Đ tối ưu cung đường khám phá.
- Món ngon đặc sản: Những món ăn nhất định phải thử và địa chỉ quán chuẩn vị bản xứ.

Hôm nay bạn đang lên kế hoạch du lịch cho điểm đến nào, hoặc với mức ngân sách bao nhiêu?`;
    }

    if (isOffTopicQuery(q)) {
      return `Dạ xin lỗi ${userName}, tôi là Trợ lý Du lịch VietExplore và chỉ có thể hỗ trợ các thông tin chuyên sâu về du lịch, danh lam thắng cảnh, món ngon đặc sản và lịch trình khám phá 63 tỉnh thành Việt Nam.

Bạn có muốn tôi gợi ý một điểm đến tuyệt đẹp hoặc lên lịch trình cho chuyến đi sắp tới không?`;
    }

    // Tư vấn theo giá tiền / ngân sách
    if (q.includes("giá") || q.includes("tiền") || q.includes("ngân sách") || q.includes("triệu") || q.includes("tiết kiệm") || q.includes("chi phí")) {
      if (q.includes("2 triệu") || q.includes("tiết kiệm") || q.includes("rẻ") || q.includes("sinh viên")) {
        return `Chào ${userName}, với ngân sách tiết kiệm (khoảng 1.5 - 2.5 triệu VNĐ/người), đây là những điểm đến tuyệt đẹp và tối ưu chi phí:

1. Ninh Bình (2N1Đ):
   - Điểm đến: Tràng An, Tam Cốc - Bích Động, Hang Múa.
   - Chi phí ước tính: Vé xe khứ hồi (~300k), Homestay (~350k/đêm), Vé tham quan Tràng An (~250k), Ăn uống (~500k).
   - Món ngon: Cơm cháy sốt dê, Dê núi nướng tảng, Ốc núi Tam Điệp.

2. Huế mộng mơ (3N2Đ):
   - Điểm đến: Đại Nội Huế, Chùa Thiên Mụ, Lăng Khải Định, Đồi Vọng Cảnh.
   - Chi phí: Huế có giá dịch vụ và ẩm thực rất bình dân, chỉ khoảng 2 triệu nếu đi tàu hỏa hoặc xe giường nằm.
   - Món ngon: Bún bò Huế O Cương, Cơm hến Hoa Đông, Bánh bèo - nậm - lọc bà Đỏ.

Bạn có muốn tôi lập lịch trình chi tiết theo từng ngày cho một trong các điểm đến này không?`;
      }

      if (q.includes("cao cấp") || q.includes("nghỉ dưỡng") || q.includes("sang trọng") || q.includes("5 triệu") || q.includes("10 triệu")) {
        return `Chào ${userName}, với mức ngân sách nghỉ dưỡng cao cấp (trên 5 triệu VNĐ/người), những điểm đến sau đây sẽ mang lại trải nghiệm tiện nghi vượt trội:

1. Đảo Ngọc Phú Quốc (3N2Đ - 4N3Đ):
   - Trải nghiệm: Nghỉ dưỡng resort ven biển Bãi Dài / Bãi Khem, ngắm hoàng hôn Sunset Sanato, cáp treo Hòn Thơm vượt biển, tour cano 4 đảo lặn ngắm san hô.
   - Món ngon: Gỏi cá trích tươi sống, Nhum biển nướng mỡ hành, Ghẹ Hàm Ninh hấp bia.

2. Vịnh Hạ Long trên du thuyền 5 sao (2N1Đ):
   - Trải nghiệm: Phòng nghỉ ban công riêng view kỳ quan, chèo kayak hang Sáng Tối, tiệc trà chiều hoàng hôn trên sundeck.
   - Món ngon: Chả mực giã tay Hạ Long, Tu hài nướng, Sam biển 7 món.

Bạn muốn tập trung vào nghỉ dưỡng biển đảo hay khám phá thiên nhiên sang trọng?`;
      }

      return `Chào ${userName}, để gợi ý điểm đến phù hợp nhất với giá tiền, bạn dự kiến chi khoảng bao nhiêu cho chuyến đi?
- Dưới 2.5 triệu: Phù hợp đi Ninh Bình, Tam Đảo, Ba Vì, Sa Pa (đi xe), Huế, Quy Nhơn.
- Từ 3 - 5 triệu: Phù hợp khám phá Đà Nẵng - Hội An, Nha Trang, Đà Lạt, Miền Tây sông nước.
- Trên 5 triệu: Thích hợp nghỉ dưỡng Phú Quốc, Côn Đảo hoặc du thuyền Vịnh Hạ Long 5 sao.

Hãy cho tôi biết số ngày và số lượng người đi cùng để tôi lên dự toán chuẩn xác nhất nhé!`;
    }

    // Tư vấn lịch trình
    if (q.includes("lịch trình") || q.includes("hành trình") || q.includes("ngày") || q.includes("kế hoạch") || q.includes("tour")) {
      return `Chào ${userName}, VietExplore AI có thể lên lịch trình chi tiết từng buổi sáng - trưa - chiều - tối:

Gợi ý Lịch trình Tiêu chuẩn Đà Nẵng - Hội An (3N2Đ):
- Ngày 1: Đón sân bay Đà Nẵng -> Bán đảo Sơn Trà & Chùa Linh Ứng -> Tắm biển Mỹ Khê -> Tối ngắm Cầu Rồng phun lửa, ăn Bánh tráng cuốn thịt heo.
- Ngày 2: Sáng đi Ngũ Hành Sơn -> Trưa di chuyển về Phố cổ Hội An -> Chiều dạo phố lồng đèn, Chùa Cầu, thả hoa đăng sông Hoài -> Thưởng thức Cao lầu Thanh, Bánh mì Phượng.
- Ngày 3: Khám phá Làng gốm Thanh Hà hoặc Rừng dừa Bảy Mẫu -> Mua đặc sản Chả bò Đà Nẵng làm quà -> Kết thúc hành trình.

Bạn có thể dùng công cụ tự động tại trang Lập Lịch Trình (/itinerary.html) hoặc nói cho tôi biết bạn muốn đi tỉnh thành nào nhé!`;
    }

    // Tư vấn món ăn / ẩm thực
    if (q.includes("ăn") || q.includes("món") || q.includes("đặc sản") || q.includes("quán") || q.includes("ngon") || q.includes("ẩm thực")) {
      return `Chào ${userName}, ẩm thực Việt Nam là tinh hoa nức tiếng thế giới! Dưới đây là gợi ý món ngon theo từng vùng miền:

Miền Bắc:
- Hà Nội: Phở bò Bát Đàn, Bún chả Hàng Quạt, Chả cá Lã Vọng, Bánh cuốn Thanh Trì, Cà phê trứng Giảng.
- Hạ Long: Chả mực giã tay, Bánh cuốn chả mực bà Ngân.
- Sa Pa: Lẩu cá tầm, Thắng cố bản, Thịt trâu gác bếp, Xiên nướng chợ đêm.

Miền Trung:
- Huế: Bún bò Huế O Cương, Cơm hến bờ sông Hương, Bánh bèo - nậm - lọc, Chè bột lọc heo quay.
- Đà Nẵng & Hội An: Mì Quảng ếch, Bánh tráng cuốn thịt heo Đại Lộc, Cơm gà Bà Buội, Bánh mì Phượng.

Miền Nam & Tây Nam Bộ:
- TP.HCM: Cơm tấm sườn bì chả Ba Ghiền, Hủ tiếu Nam Vang, Bánh mì kẹp pate.
- Cần Thơ & Miền Tây: Lẩu mắm bông điên điển, Bánh xèo củ hủ dừa giòn rụm, Cá lóc nướng trui cuốn lá sen non.

Bạn đang tìm kiếm món ngon của tỉnh thành cụ thể nào? Tôi sẽ chỉ bạn quán ăn chuẩn vị nhất!`;
    }

    // Phản hồi mặc định gắn liền trọng tâm
    return `Chào ${userName}! Tôi là VietExplore AI - Chuyên gia tư vấn du lịch và ẩm thực 63 tỉnh thành Việt Nam.

Tôi có thể giải đáp ngay cho bạn:
1. Địa điểm đẹp theo ngân sách: Gợi ý nơi đến lý tưởng phù hợp túi tiền và thời điểm đẹp nhất.
2. Lập lịch trình: Thiết kế tour từ 1 ngày đến 5 ngày tối ưu thời gian di chuyển.
3. Món ăn đặc sản: Khám phá tinh hoa ẩm thực địa phương và danh sách quán ăn ngon.

Bạn hãy đặt câu hỏi cụ thể, ví dụ: "Tư vấn lịch trình Đà Nẵng 3 ngày", "Đi đâu đẹp dưới 3 triệu?", hoặc "Đặc sản Sa Pa có gì ngon?" nhé!`;
  }


  // Helper Fallback
  function generateFallbackItinerary(destination: string, days: number, budget: string, preference: string) {
    const costPerDay = budget.includes("tiết kiệm") ? 600000 : (budget.includes("cao cấp") ? 2200000 : 1200000);
    const totalCost = costPerDay * days;

    const daysData = [];
    for (let i = 1; i <= days; i++) {
      daysData.push({
        day: i,
        title: `Ngày ${i}: Khám phá tinh hoa ${destination.split(" - ")[0]}`,
        activities: [
          { time: "08:00 - 09:30", activity: "Thưởng thức điểm tâm truyền thống", desc: "Món ngon đậm vị bản xứ", cost: 50000 },
          { time: "09:30 - 12:00", activity: "Tham quan danh thắng biểu tượng", desc: "Khám phá di sản và chụp ảnh check-in", cost: 150000 },
          { time: "12:30 - 14:00", activity: "Bữa trưa ẩm thực địa phương", desc: "Món ăn đặc sản ba miền", cost: 120000 },
          { time: "15:00 - 17:30", activity: "Trải nghiệm văn hóa & làng nghề", desc: "Giao lưu nghệ nhân và tìm hiểu lịch sử", cost: 50000 },
          { time: "18:30 - 21:00", activity: "Tour ẩm thực chợ đêm phố cổ", desc: "Dạo chơi phố đêm và thưởng thức quà vặt", cost: 100000 }
        ]
      });
    }

    return {
      title: `Hành Trình ${days}N${days - 1}Đ Khám Phá ${destination}`,
      destination,
      daysCount: days,
      estimatedCost: totalCost,
      summary: `Hành trình được thiết kế hài hòa cho phong cách ${preference}, kết hợp trọn vẹn giữa thưởng ngoạn cảnh sắc, nếm trọn tinh hoa ẩm thực và tìm hiểu di sản văn hóa.`,
      days: daysData
    };
  }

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

  app.listen(PORT, "localhost", () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

startServer();
