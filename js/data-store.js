/**
 * Vietnam Travel, Food & Culture - Data Store & Repository (js/data-store.js)
 * Cung cấp dữ liệu phong phú về Du lịch, Ẩm thực, Quán ăn, Văn hóa Việt Nam
 * và cơ chế đồng bộ linh hoạt giữa Cloud Firestore và LocalStorage Fallback.
 */

import { db, isPlaceholderConfig } from "./firebase-config.js";
import { 
  collection, 
  getDocs, 
  getDoc, 
  doc, 
  setDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where,
  writeBatch
} from "firebase/firestore";

// Danh mục Tỉnh / Thành phố tiêu biểu
export const PROVINCES = [
  { id: "hanoi", name: "Hà Nội", region: "Bắc" },
  { id: "quangninh", name: "Quảng Ninh", region: "Bắc" },
  { id: "laocai", name: "Lào Cai (Sa Pa)", region: "Bắc" },
  { id: "ninhbinh", name: "Ninh Bình", region: "Bắc" },
  { id: "hagiang", name: "Hà Giang", region: "Bắc" },
  { id: "hue", name: "Thừa Thiên Huế", region: "Trung" },
  { id: "danang", name: "Đà Nẵng", region: "Trung" },
  { id: "quangnam", name: "Quảng Nam (Hội An)", region: "Trung" },
  { id: "lamdong", name: "Lâm Đồng (Đà Lạt)", region: "Tây Nguyên" },
  { id: "hcm", name: "TP. Hồ Chí Minh", region: "Nam" },
  { id: "cantho", name: "Cần Thơ", region: "Nam" },
  { id: "kiengiang", name: "Kiên Giang (Phú Quốc)", region: "Nam" }
];

// Dữ liệu mẫu Địa điểm du lịch (Đi đâu?)
export const INITIAL_DESTINATIONS = [
  {
    id: "dest-1",
    name: "Vịnh Hạ Long",
    province: "Quảng Ninh",
    region: "Bắc",
    category: "danh-lam", // danh-lam, di-tich, bien-dao, nui-rung, check-in, vui-choi
    image: "https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=1200&q=80",
    description: "Kỳ quan thiên nhiên thế giới được UNESCO công nhận, nổi tiếng với hàng ngàn hòn đảo đá vôi kỳ vĩ nổi trên làn nước xanh ngọc bích tuyệt đẹp.",
    highlights: ["Chèo thuyền kayak qua hang Luồn", "Ngắm hoàng hôn từ du thuyền 5 sao", "Thăm hang Sửng Sốt hùng vĩ", "Tắm biển đảo Ti Tốp"],
    location: "Thành phố Hạ Long, Quảng Ninh",
    lat: 20.9101,
    lng: 107.1839,
    ticketPrice: 290000,
    priceDisplay: "290.000 VNĐ / vé tham quan",
    openingHours: "07:00 - 17:30 hằng ngày",
    bestTime: "Tháng 4 - Tháng 6 & Tháng 9 - Tháng 11",
    rating: 4.9,
    reviewsCount: 1420,
    isFeatured: true
  },
  {
    id: "dest-2",
    name: "Phố cổ Hội An",
    province: "Quảng Nam",
    region: "Trung",
    category: "check-in",
    image: "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=1200&q=80",
    description: "Đô thị cổ được bảo tồn nguyên vẹn với những dãy nhà sơn vàng phủ rêu phong, hoa giấy rực rỡ và muôn sắc đèn lồng lung linh bên bờ sông Hoài.",
    highlights: ["Check-in Chùa Cầu cổ kính", "Thả hoa đăng trên sông Hoài", "Thưởng thức Cao Lầu & Bánh mì Phượng", "May đo áo dài lấy ngay trong ngày"],
    location: "Thành phố Hội An, Quảng Nam",
    lat: 15.8801,
    lng: 108.3380,
    ticketPrice: 120000,
    priceDisplay: "120.000 VNĐ / vé tham quan di tích",
    openingHours: "Mở cửa tự do cả ngày",
    bestTime: "Tháng 2 - Tháng 4 (tiết trời mát mẻ)",
    rating: 4.8,
    reviewsCount: 2310,
    isFeatured: true
  },
  {
    id: "dest-3",
    name: "Quần thể danh thắng Tràng An",
    province: "Ninh Bình",
    region: "Bắc",
    category: "danh-lam",
    image: "https://images.unsplash.com/photo-1509356843151-3e7d96241e11?auto=format&fit=crop&w=1200&q=80",
    description: "Di sản thế giới kép đầu tiên tại Đông Nam Á với non nước hữu tình, hệ thống hang động xuyên thủy và những thung lũng ngập nước bình yên.",
    highlights: ["Đi thuyền nan ngắm phong cảnh 'Hạ Long trên cạn'", "Thăm bối cảnh phim Kong Skull Island", "Hành hương đền Trình, đền Trần", "Chụp ảnh tại Hang Múa"],
    location: "Huyện Hoa Lư, Ninh Bình",
    lat: 20.2506,
    lng: 105.9080,
    ticketPrice: 250000,
    priceDisplay: "250.000 VNĐ / người (bao gồm thuyền)",
    openingHours: "07:00 - 17:00",
    bestTime: "Tháng 1 - Tháng 3 (mùa lễ hội) & Tháng 5 - 6 (mùa lúa chín)",
    rating: 4.8,
    reviewsCount: 980,
    isFeatured: true
  },
  {
    id: "dest-4",
    name: "Quần thể Di tích Cố đô Huế",
    province: "Thừa Thiên Huế",
    region: "Trung",
    category: "di-tich",
    image: "https://images.unsplash.com/photo-1569154941061-e231b4725ef1?auto=format&fit=crop&w=1200&q=80",
    description: "Biểu tượng lịch sử triều Nguyễn với Đại Nội nguy nga, Ngọ Môn tráng lệ, lăng tẩm các vị vua và nét trầm mặc thi vị bên dòng sông Hương thơ mộng.",
    highlights: ["Khám phá Hoàng thành & Tử Cấm Thành", "Chiêm bái lăng Khải Định lộng lẫy", "Thưởng thức ca Huế trên thuyền rồng sông Hương", "Thăm Chùa Thiên Mụ cổ kính"],
    location: "Thành phố Huế, Thừa Thiên Huế",
    lat: 16.4699,
    lng: 107.5779,
    ticketPrice: 200000,
    priceDisplay: "200.000 VNĐ / vé Đại Nội",
    openingHours: "07:30 - 17:30",
    bestTime: "Tháng 1 - Tháng 4 (khí hậu dịu mát)",
    rating: 4.7,
    reviewsCount: 1120,
    isFeatured: true
  },
  {
    id: "dest-5",
    name: "Đèo Mã Pí Lèng & Sông Nho Quế",
    province: "Hà Giang",
    region: "Bắc",
    category: "nui-rung",
    image: "https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=1200&q=80",
    description: "Một trong 'Tứ đại đỉnh đèo' hiểm trở và hùng vĩ bậc nhất Việt Nam, nhìn xuống hẻm vực Tu Sản sâu thăm thẳm và dòng sông Nho Quế màu xanh ngọc bích.",
    highlights: ["Đi thuyền máy xuôi dòng sông Nho Quế", "Chinh phục cung đường Hạnh Phúc", "Check-in mỏm đá tử thần Mã Pí Lèng", "Ngắm mùa hoa tam giác mạch"],
    location: "Huyện Mèo Vạc & Đồng Văn, Hà Giang",
    lat: 23.2389,
    lng: 105.4194,
    ticketPrice: 120000,
    priceDisplay: "120.000 VNĐ / vé thuyền sông Nho Quế",
    openingHours: "Mở cửa tự do cả ngày",
    bestTime: "Tháng 10 - Tháng 12 (mùa hoa tam giác mạch)",
    rating: 4.9,
    reviewsCount: 890,
    isFeatured: true
  },
  {
    id: "dest-6",
    name: "Bà Nà Hills & Cầu Vàng Đà Nẵng",
    province: "Đà Nẵng",
    region: "Trung",
    category: "vui-choi",
    image: "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=1200&q=80",
    description: "Tổ hợp giải trí trên đỉnh núi Chúa nổi tiếng toàn cầu với Cầu Vàng được nâng đỡ bởi đôi bàn tay khổng lồ, khí hậu 4 mùa trong 1 ngày và Làng Pháp cổ kính.",
    highlights: ["Sải bước trên Cầu Vàng biểu tượng", "Trải nghiệm hệ thống cáp treo đạt kỷ lục thế giới", "Khám phá Làng Pháp và Fantasy Park", "Thưởng thức hầm rượu cổ Debay"],
    location: "Huyện Hòa Vang, Đà Nẵng",
    lat: 15.9988,
    lng: 107.9942,
    ticketPrice: 900000,
    priceDisplay: "900.000 VNĐ / người lớn (cáp treo)",
    openingHours: "08:00 - 21:00",
    bestTime: "Tháng 3 - Tháng 9",
    rating: 4.8,
    reviewsCount: 3100,
    isFeatured: true
  },
  {
    id: "dest-7",
    name: "Quần đảo Phú Quốc & Bãi Sao",
    province: "Kiên Giang",
    region: "Nam",
    category: "bien-dao",
    image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
    description: "Đảo Ngọc Tây Nam với bờ cát trắng mịn màng như kem, rạn san hô rực rỡ, hoàng hôn đỏ rực tại Sunset Sanato và những khu nghỉ dưỡng hàng đầu thế giới.",
    highlights: ["Tắm biển tại Bãi Sao nước trong vắt", "Lặn ngắm san hô tại quần đảo An Thới", "Đi cáp treo Hòn Thơm vượt biển dài nhất", "Thưởng thức ghẹ Hàm Ninh tươi sống"],
    location: "Thành phố Phú Quốc, Kiên Giang",
    lat: 10.2899,
    lng: 103.9840,
    ticketPrice: 0,
    priceDisplay: "Miễn phí bãi biển / Tour đảo từ 500.000 VNĐ",
    openingHours: "Tự do cả ngày",
    bestTime: "Tháng 11 - Tháng 4 (mùa khô biển êm)",
    rating: 4.8,
    reviewsCount: 1850,
    isFeatured: true
  },
  {
    id: "dest-8",
    name: "Dinh Độc Lập & Bưu điện Sài Gòn",
    province: "TP. Hồ Chí Minh",
    region: "Nam",
    category: "di-tich",
    image: "https://images.unsplash.com/photo-1583417319070-4a69db38a482?auto=format&fit=crop&w=1200&q=80",
    description: "Dấu ấn kiến trúc lịch sử giữa lòng trung tâm Sài Gòn sôi động, chứng kiến những thời khắc trọng đại của dân tộc và nét giao thoa văn hóa Đông Dương.",
    highlights: ["Thăm các phòng họp nội các và boongke ngầm Dinh Độc Lập", "Chụp ảnh tại Bưu điện Trung tâm kiến trúc Pháp cổ", "Check-in Nhà thờ Đức Bà cổ kính", "Thưởng thức cà phê bệt công viên 30/4"],
    location: "Quận 1, Thành phố Hồ Chí Minh",
    lat: 10.7770,
    lng: 106.6953,
    ticketPrice: 65000,
    priceDisplay: "65.000 VNĐ / vé tham quan Dinh",
    openingHours: "08:00 - 16:30",
    bestTime: "Quanh năm (đẹp nhất từ Tháng 12 - Tháng 4)",
    rating: 4.7,
    reviewsCount: 1680,
    isFeatured: false
  },
  {
    id: "dest-9",
    name: "Đỉnh Fansipan & Bản Cát Cát (Sa Pa)",
    province: "Lào Cai (Sa Pa)",
    region: "Bắc",
    category: "nui-rung",
    image: "https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=1200&q=80",
    description: "Nóc nhà Đông Dương cao 3.143m ẩn hiện giữa biển mây bồng bềnh, kết hợp vẻ đẹp mộc mạc của những thửa ruộng bậc thang và bản làng người H'Mông.",
    highlights: ["Đi cáp treo chinh phục đỉnh Fansipan 3.143m", "Dạo bước bản Cát Cát bên suối Mường Hoa", "Săn mây bình minh trên đèo Ô Quy Hồ", "Thưởng thức lẩu cá tầm nóng hổi"],
    location: "Thị xã Sa Pa, Lào Cai",
    lat: 22.3033,
    lng: 103.7751,
    ticketPrice: 800000,
    priceDisplay: "800.000 VNĐ / vé cáp treo Fansipan",
    openingHours: "07:30 - 17:30",
    bestTime: "Tháng 9 - Tháng 11 & Tháng 3 - Tháng 5",
    rating: 4.9,
    reviewsCount: 2450,
    isFeatured: true
  },
  {
    id: "dest-10",
    name: "Hồ Hoàn Kiếm & Phố Cổ Hà Nội",
    province: "Hà Nội",
    region: "Bắc",
    category: "di-tich",
    image: "https://images.unsplash.com/photo-1569154941061-e231b4725ef1?auto=format&fit=crop&w=1200&q=80",
    description: "Trái tim văn hóa nghìn năm của Thủ đô Hà Nội với Tháp Rùa cổ kính, cầu Thê Húc son đỏ dẫn vào đền Ngọc Sơn và 36 phố phường nhộn nhịp.",
    highlights: ["Dạo phố đi bộ Hồ Gươm cuối tuần", "Thăm đền Ngọc Sơn và cầu Thê Húc", "Khám phá ẩm thực 36 phố phường", "Thưởng thức cà phê trứng nhìn ra hồ"],
    location: "Quận Hoàn Kiếm, Hà Nội",
    lat: 21.0288,
    lng: 105.8525,
    ticketPrice: 30000,
    priceDisplay: "Miễn phí quanh hồ / 30.000 VNĐ vé đền Ngọc Sơn",
    openingHours: "Cả ngày (Đền Ngọc Sơn: 08:00 - 18:00)",
    bestTime: "Tháng 9 - Tháng 11 (mùa thu Hà Nội)",
    rating: 4.8,
    reviewsCount: 3890,
    isFeatured: true
  },
  {
    id: "dest-11",
    name: "Thác Bản Giốc (Cao Bằng)",
    province: "Cao Bằng",
    region: "Bắc",
    category: "danh-lam",
    image: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80",
    description: "Thác nước tự nhiên lớn nhất Đông Nam Á đổ xuống từng tầng đá vôi trắng xóa giữa thung lũng xanh mướt vùng biên viễn Đông Bắc.",
    highlights: ["Đi bè tre tiếp cận chân thác tung bọt trắng", "Thăm động Ngườm Ngao kỳ ảo", "Viếng chùa Phật Tích Trúc Lâm Bản Giốc", "Ngắm mùa lúa chín vàng dưới chân thác"],
    location: "Huyện Trùng Khánh, Cao Bằng",
    lat: 22.8557,
    lng: 106.7235,
    ticketPrice: 45000,
    priceDisplay: "45.000 VNĐ / vé tham quan",
    openingHours: "07:00 - 17:30",
    bestTime: "Tháng 9 - Tháng 10",
    rating: 4.9,
    reviewsCount: 1120,
    isFeatured: false
  },
  {
    id: "dest-12",
    name: "Đảo Cát Bà & Vịnh Lan Hạ",
    province: "Hải Phòng",
    region: "Bắc",
    category: "bien-dao",
    image: "https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=1200&q=80",
    description: "Hòn ngọc xanh của vịnh Bắc Bộ với hàng trăm bãi tắm hoang sơ, rừng quốc gia đa dạng sinh học và làng chài Cái Bèo cổ kính.",
    highlights: ["Chèo kayak khám phá hang Sáng Tối vịnh Lan Hạ", "Tắm biển bãi Cát Cò 1, 2, 3", "Trekking đỉnh Ngự Lâm Vườn quốc gia Cát Bà", "Thăm làng chài cổ Cái Bèo"],
    location: "Huyện Cát Hải, Hải Phòng",
    lat: 20.7278,
    lng: 107.0482,
    ticketPrice: 80000,
    priceDisplay: "80.000 VNĐ / vé vịnh hoặc Vườn quốc gia",
    openingHours: "Cả ngày",
    bestTime: "Tháng 5 - Tháng 9",
    rating: 4.8,
    reviewsCount: 1340,
    isFeatured: false
  },
  {
    id: "dest-13",
    name: "Mù Cang Chải (Yên Bái)",
    province: "Yên Bái",
    region: "Bắc",
    category: "nui-rung",
    image: "https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=1200&q=80",
    description: "Tuyệt tác ruộng bậc thang kỳ vĩ do bàn tay người Mông kiến tạo qua nhiều thế kỷ, rực rỡ sắc vàng vào mùa lúa chín và óng ánh mùa nước đổ.",
    highlights: ["Ngắm đồi Mâm Xôi La Pán Tẩn", "Chinh phục đèo Khau Phạ - Tứ đại đỉnh đèo", "Trải nghiệm dù lượn bay trên mùa vàng", "Check-in rừng trúc Mồ Dề"],
    location: "Huyện Mù Cang Chải, Yên Bái",
    lat: 21.8492,
    lng: 104.0867,
    ticketPrice: 20000,
    priceDisplay: "20.000 - 50.000 VNĐ / điểm tham quan",
    openingHours: "06:00 - 18:00",
    bestTime: "Tháng 5 - 6 (nước đổ) & Tháng 9 - 10 (lúa chín)",
    rating: 4.9,
    reviewsCount: 980,
    isFeatured: false
  },
  {
    id: "dest-14",
    name: "Vườn Quốc Gia Phong Nha - Kẻ Bàng",
    province: "Quảng Bình",
    region: "Trung",
    category: "danh-lam",
    image: "https://images.unsplash.com/photo-1509356843151-3e7d96241e11?auto=format&fit=crop&w=1200&q=80",
    description: "Vương quốc hang động kỳ vĩ được UNESCO công nhận di sản thiên nhiên thế giới với động Thiên Đường, động Phong Nha và sông Chày - hang Tối.",
    highlights: ["Đi thuyền trên sông Son vào động Phong Nha", "Chiêm ngưỡng thạch nhũ tráng lệ động Thiên Đường", "Đu zipline và tắm bùn hang Tối", "Tắm suối Nước Moọc xanh ngọc bích"],
    location: "Huyện Bố Trạch, Quảng Bình",
    lat: 17.5908,
    lng: 106.2833,
    ticketPrice: 250000,
    priceDisplay: "150.000 - 250.000 VNĐ / vé hang động",
    openingHours: "07:30 - 16:30",
    bestTime: "Tháng 3 - Tháng 8",
    rating: 4.9,
    reviewsCount: 1540,
    isFeatured: false
  },
  {
    id: "dest-15",
    name: "Bán Đảo Sơn Trà & Chùa Linh Ứng",
    province: "Đà Nẵng",
    region: "Trung",
    category: "danh-lam",
    image: "https://images.unsplash.com/photo-1578637387939-43c525550085?auto=format&fit=crop&w=1200&q=80",
    description: "Lá phổi xanh của thành phố Đà Nẵng ôm trọn bờ biển quyến rũ, nổi bật với tượng Phật Quan Thế Âm cao 67m hướng ra Biển Đông.",
    highlights: ["Chiêm bái chùa Linh Ứng Bãi Bụt", "Lên đỉnh Bàn Cờ ngắm toàn cảnh Đà Nẵng", "Ngắm voọc chà vá chân nâu quý hiếm", "Check-in cây đa ngàn năm tuổi"],
    location: "Quận Sơn Trà, Đà Nẵng",
    lat: 16.1003,
    lng: 108.2775,
    ticketPrice: 0,
    priceDisplay: "Miễn phí tham quan",
    openingHours: "06:00 - 21:00",
    bestTime: "Tháng 2 - Tháng 8",
    rating: 4.8,
    reviewsCount: 2150,
    isFeatured: false
  },
  {
    id: "dest-16",
    name: "Thánh Địa Mỹ Sơn",
    province: "Quảng Nam",
    region: "Trung",
    category: "di-tich",
    image: "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=1200&q=80",
    description: "Quần thể đền tháp Chăm Pa cổ kính hơn 1.000 năm tuổi ẩn mình giữa thung lũng xanh yên bình, mang đậm dấu ấn kiến trúc Ấn Độ giáo.",
    highlights: ["Tham quan cụm tháp cổ kỹ thuật xây gạch bí ẩn", "Thưởng thức vũ điệu Apsara truyền thống", "Khám phá bảo tàng văn hóa Chăm Pa", "Chụp ảnh bình minh giữa thung lũng di sản"],
    location: "Huyện Duy Xuyên, Quảng Nam",
    lat: 15.7646,
    lng: 108.1243,
    ticketPrice: 150000,
    priceDisplay: "150.000 VNĐ / vé vào cổng",
    openingHours: "06:00 - 17:00",
    bestTime: "Tháng 2 - Tháng 8",
    rating: 4.7,
    reviewsCount: 1210,
    isFeatured: false
  },
  {
    id: "dest-17",
    name: "Kỳ Co - Eo Gió (Quy Nhơn)",
    province: "Bình Định",
    region: "Trung",
    category: "bien-dao",
    image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
    description: "Thiên đường biển đảo miền Trung với làn nước hai màu xanh ngọc bích trong vắt tại bãi Kỳ Co và cung đường đi bộ ven vách đá Eo Gió.",
    highlights: ["Đi bộ trên cung đường ven biển Eo Gió", "Tắm biển và lặn san hô bãi Dứa - Kỳ Co", "Check-in cầu Tình Yêu và thác nước tự nhiên", "Thưởng thức hải sản tươi ngon Nhơn Lý"],
    location: "Xã Nhơn Lý, TP. Quy Nhơn, Bình Định",
    lat: 13.8689,
    lng: 109.2889,
    ticketPrice: 100000,
    priceDisplay: "25.000 VNĐ Eo Gió / 100.000 VNĐ Kỳ Co",
    openingHours: "07:00 - 18:00",
    bestTime: "Tháng 3 - Tháng 9",
    rating: 4.8,
    reviewsCount: 1470,
    isFeatured: false
  },
  {
    id: "dest-18",
    name: "VinWonders & Hòn Tre (Nha Trang)",
    province: "Khánh Hòa",
    region: "Trung",
    category: "vui-choi",
    image: "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=1200&q=80",
    description: "Tổ hợp vui chơi giải trí đẳng cấp trên đảo Hòn Tre giữa vịnh Nha Trang xinh đẹp, nổi bật với cáp treo vượt biển, công viên nước và Tata Show.",
    highlights: ["Đi cáp treo vượt vịnh Nha Trang ngắm biển xanh", "Khám phá Tata Show thực cảnh hoành tráng", "Vui chơi công viên nước trên vịnh", "Check-in đồi Vạn Hoa rực rỡ sắc màu"],
    location: "Đảo Hòn Tre, TP. Nha Trang, Khánh Hòa",
    lat: 12.2236,
    lng: 109.2428,
    ticketPrice: 950000,
    priceDisplay: "950.000 VNĐ / vé trọn gói",
    openingHours: "08:00 - 21:00",
    bestTime: "Tháng 1 - Tháng 8",
    rating: 4.7,
    reviewsCount: 2890,
    isFeatured: false
  },
  {
    id: "dest-19",
    name: "Hồ Xuân Hương & Quảng Trường Lâm Viên (Đà Lạt)",
    province: "Lâm Đồng (Đà Lạt)",
    region: "Trung",
    category: "check-in",
    image: "https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=1200&q=80",
    description: "Trái tim của thành phố ngàn hoa với tiết trời se lạnh quanh năm, nụ hoa dã quỳ kính khổng lồ và mặt hồ phẳng lặng soi bóng thông xanh.",
    highlights: ["Check-in nụ hoa Atiso và dã quỳ Quảng trường Lâm Viên", "Đạp vịt và dạo bộ quanh Hồ Xuân Hương", "Ngắm bình minh săn mây đồi chè Cầu Đất", "Thưởng thức sữa đậu nành nóng chợ đêm Đà Lạt"],
    location: "Phường 1, TP. Đà Lạt, Lâm Đồng",
    lat: 11.9404,
    lng: 108.4446,
    ticketPrice: 0,
    priceDisplay: "Miễn phí tham quan",
    openingHours: "Cả ngày",
    bestTime: "Tháng 10 - Tháng 4",
    rating: 4.8,
    reviewsCount: 3420,
    isFeatured: false
  },
  {
    id: "dest-20",
    name: "Đồi Cát Bay Mũi Né (Phan Thiết)",
    province: "Bình Thuận",
    region: "Trung",
    category: "check-in",
    image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
    description: "Tiểu sa mạc độc đáo bên bờ biển với những triền cát đỏ, cát trắng đổi hình dáng liên tục theo gió cùng Suối Tiên rực rỡ sắc cam.",
    highlights: ["Trượt cát và đi xe địa hình tại Bàu Trắng", "Đón bình minh rực rỡ trên đồi cát", "Lội bộ khám phá Suối Tiên Mũi Né", "Ngắm làng chài Mũi Né buổi sáng sớm"],
    location: "Phường Mũi Né, TP. Phan Thiết, Bình Thuận",
    lat: 10.9498,
    lng: 108.2933,
    ticketPrice: 0,
    priceDisplay: "Miễn phí (thuê ván trượt ~30.000 VNĐ)",
    openingHours: "05:00 - 18:30",
    bestTime: "Tháng 11 - Tháng 4",
    rating: 4.6,
    reviewsCount: 1620,
    isFeatured: false
  },
  {
    id: "dest-21",
    name: "Chợ Nổi Cái Răng (Cần Thơ)",
    province: "Cần Thơ",
    region: "Nam",
    category: "check-in",
    image: "https://images.unsplash.com/photo-1509356843151-3e7d96241e11?auto=format&fit=crop&w=1200&q=80",
    description: "Nét văn hóa thương hồ đặc trưng bậc nhất Đồng bằng sông Cửu Long, nơi hàng trăm ghe xuồng tấp nập mua bán nông sản ngay trên sông từ tờ mờ sáng.",
    highlights: ["Ngồi thuyền ăn hủ tiếu lắc, uống cà phê trên sông", "Chiêm ngưỡng cây bẹo treo trái cây đặc sản", "Ghé thăm lò hủ tiếu truyền thống ven rạch", "Kết hợp tham quan vườn trái cây miệt vườn"],
    location: "Quận Cái Răng, TP. Cần Thơ",
    lat: 10.0042,
    lng: 105.7445,
    ticketPrice: 100000,
    priceDisplay: "100.000 - 150.000 VNĐ / người (thuê ghe)",
    openingHours: "05:00 - 09:00 hằng ngày",
    bestTime: "Quanh năm (nhộn nhịp nhất dịp giáp Tết)",
    rating: 4.8,
    reviewsCount: 1930,
    isFeatured: false
  },
  {
    id: "dest-22",
    name: "Quần Đảo Côn Đảo",
    province: "Bà Rịa - Vũng Tàu",
    region: "Nam",
    category: "bien-dao",
    image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
    description: "Hòn đảo linh thiêng vừa mang dấu ấn lịch sử hào hùng vừa sở hữu những bãi biển hoang sơ tuyệt mỹ như bãi Đầm Trầu và Hòn Bảy Cạnh.",
    highlights: ["Viếng Nghĩa trang Hàng Dương và di tích Nhà tù Côn Đảo", "Tắm biển bãi Đầm Trầu ngắm máy bay hạ cánh", "Xem rùa biển đẻ trứng tại Hòn Bảy Cạnh", "Đi cung đường ven biển Bãi Nhát ngắm hoàng hôn"],
    location: "Huyện Côn Đảo, Bà Rịa - Vũng Tàu",
    lat: 8.6833,
    lng: 106.6000,
    ticketPrice: 50000,
    priceDisplay: "50.000 VNĐ / vé cụm di tích",
    openingHours: "07:30 - 17:00",
    bestTime: "Tháng 3 - Tháng 9 (biển êm)",
    rating: 4.9,
    reviewsCount: 1380,
    isFeatured: false
  },
  {
    id: "dest-23",
    name: "Rừng Tràm Trà Sư (An Giang)",
    province: "An Giang",
    region: "Nam",
    category: "nui-rung",
    image: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80",
    description: "Khu rừng ngập nước xanh mướt phủ đầy bèo tấm mùa nước nổi, nơi sinh sống của hàng trăm loài chim quý và cây cầu tre vạn bước xuyên rừng.",
    highlights: ["Đi xuồng chèo tay rẽ thảm bèo xanh ngát", "Dạo bộ trên cầu tre dài nhất Việt Nam xuyên rừng tràm", "Lên đài quan sát ngắm toàn cảnh rừng ngập mặn", "Thưởng thức cá lóc nướng trui và gỏi sầu đâu"],
    location: "Thị xã Tịnh Biên, An Giang",
    lat: 10.5764,
    lng: 105.0517,
    ticketPrice: 100000,
    priceDisplay: "100.000 VNĐ / vé vào cổng",
    openingHours: "07:00 - 17:00",
    bestTime: "Tháng 9 - Tháng 11 (mùa nước nổi)",
    rating: 4.8,
    reviewsCount: 1260,
    isFeatured: false
  }
];

// Dữ liệu mẫu Ẩm thực (Ăn gì?)
export const INITIAL_FOODS = [
  {
    id: "food-1",
    name: "Phở Bò Hà Nội",
    category: "truyen-thong", // truyen-thong, street-food, do-uong, dac-san, theo-mua
    region: "Bắc",
    province: "Hà Nội",
    origin: "Nam Định & Hà Nội đầu thế kỷ 20",
    priceRange: "45.000 - 85.000 VNĐ",
    minPrice: 45000,
    image: "https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?auto=format&fit=crop&w=800&q=80",
    description: "Món ăn quốc hồn quốc túy của Việt Nam với nước dùng ninh xương ống bò trong vắt ngọt thanh, bánh phở mềm mịn, thịt bò tái lăn đậm đà hòa quyện cùng gừng, hành hoa và hồi quế nướng.",
    season: "Quanh năm (đặc biệt tuyệt vời vào mùa thu đông)",
    rating: 4.9,
    recommendedRestaurantIds: ["rest-1", "rest-5"]
  },
  {
    id: "food-2",
    name: "Bún Bò Huế",
    category: "dac-san",
    region: "Trung",
    province: "Thừa Thiên Huế",
    origin: "Cố đô Huế",
    priceRange: "40.000 - 70.000 VNĐ",
    minPrice: 40000,
    image: "https://images.unsplash.com/photo-1594041680534-e8c8cdebd659?auto=format&fit=crop&w=800&q=80",
    description: "Nét tinh hoa ẩm thực xứ Thần Kinh với vị cay nồng đặc trưng của ớt sa tế, hương thơm quyến rũ của sả và mắm ruốc, sợi bún to tròn ăn kèm bắp bò hoa, chả cua và tiết luộc mềm.",
    season: "Quanh năm",
    rating: 4.9,
    recommendedRestaurantIds: ["rest-3"]
  },
  {
    id: "food-3",
    name: "Cơm Tấm Sườn Bì Chả",
    category: "truyen-thong",
    region: "Nam",
    province: "TP. Hồ Chí Minh",
    origin: "Sài Gòn - Gia Định",
    priceRange: "50.000 - 95.000 VNĐ",
    minPrice: 50000,
    image: "https://images.unsplash.com/photo-1541518763669-27fef04b14ea?auto=format&fit=crop&w=800&q=80",
    description: "Món ăn đường phố biểu tượng của người Sài Gòn từ hạt gạo tấm thơm dẻo, miếng sườn cốt lết nướng than hồng thơm nức mũi, bì heo trộn thính vàng óng, chả trứng bùi béo chan nước mắm tỏi ớt kẹo sệt.",
    season: "Quanh năm",
    rating: 4.8,
    recommendedRestaurantIds: ["rest-2"]
  },
  {
    id: "food-4",
    name: "Bánh Mì Hội An (Phượng / Madam Khánh)",
    category: "street-food",
    region: "Trung",
    province: "Quảng Nam",
    origin: "Phố cổ Hội An",
    priceRange: "30.000 - 45.000 VNĐ",
    minPrice: 30000,
    image: "https://images.unsplash.com/photo-1626804475297-41608ea09aeb?auto=format&fit=crop&w=800&q=80",
    description: "Được mệnh danh là 'ổ bánh mì ngon nhất hành tinh' với vỏ bánh giòn rụm, đầy ắp pa-tê gan béo ngậy, thịt xá xíu rim đậm đà, bơ trứng tươi và các loại rau thơm Trà Quế nức tiếng.",
    season: "Quanh năm",
    rating: 4.9,
    recommendedRestaurantIds: ["rest-4"]
  },
  {
    id: "food-5",
    name: "Chả Cá Lã Vọng",
    category: "dac-san",
    region: "Bắc",
    province: "Hà Nội",
    origin: "Gia đình họ Đoàn phố Hàng Sơn cuối thế kỷ 19",
    priceRange: "150.000 - 220.000 VNĐ",
    minPrice: 150000,
    image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80",
    description: "Món chọc giòn tao nhã làm từ cá lăng tươi ướp riềng mẻ nướng vàng trên than hoa, đảo trực tiếp trên chảo dầu sôi cùng thì là, hành hoa ngập lối, ăn kèm bún rối và mắm tôm đánh sủi bọt.",
    season: "Mùa đông và mùa xuân",
    rating: 4.7,
    recommendedRestaurantIds: ["rest-5"]
  },
  {
    id: "food-6",
    name: "Cà Phê Trứng Hà Nội",
    category: "do-uong",
    region: "Bắc",
    province: "Hà Nội",
    origin: "Cà phê Giảng (năm 1946)",
    priceRange: "35.000 - 55.000 VNĐ",
    minPrice: 35000,
    image: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80",
    description: "Thức uống sáng tạo kinh điển với lớp kem lòng đỏ trứng gà đánh bông mịn màng ngọt béo như kem zabaglione phủ lên lớp cà phê Robusta đen nguyên chất thơm lừng và đậm đà.",
    season: "Quanh năm (tuyệt nhất trong tiết trời se lạnh)",
    rating: 4.9,
    recommendedRestaurantIds: ["rest-1"]
  },
  {
    id: "food-7",
    name: "Bánh Xèo Miền Tây",
    category: "truyen-thong",
    region: "Nam",
    province: "Cần Thơ",
    origin: "Đồng bằng sông Cửu Long",
    priceRange: "40.000 - 80.000 VNĐ",
    minPrice: 40000,
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80",
    description: "Chiếc bánh khổng lồ vàng ruộm viền giòn tan thơm nước cốt dừa, nhân tôm sông, thịt ba rọi và củ hủ dừa, cuộn cùng hơn 20 loại rau rừng sông nước và chấm nước mắm chua ngọt thanh tao.",
    season: "Mùa nước nổi (Tháng 8 - 11)",
    rating: 4.8,
    recommendedRestaurantIds: ["rest-6"]
  },
  {
    id: "food-8",
    name: "Bún Chả Hà Nội",
    category: "truyen-thong",
    region: "Bắc",
    province: "Hà Nội",
    origin: "Kinh kỳ Hà Nội",
    priceRange: "45.000 - 75.000 VNĐ",
    minPrice: 45000,
    image: "https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?auto=format&fit=crop&w=800&q=80",
    description: "Chả viên và thịt ba chỉ tẩm ướp khéo léo nướng trên than hoa thơm nức, ngâm trong bát nước chấm chua ngọt thanh mát có đu đủ xanh giòn sần sật, ăn cùng bún rối và nem cua bể.",
    season: "Quanh năm",
    rating: 4.9,
    recommendedRestaurantIds: ["rest-7"]
  },
  {
    id: "food-9",
    name: "Mì Quảng Xứ Quảng",
    category: "truyen-thong",
    region: "Trung",
    province: "Quảng Nam",
    origin: "Quảng Nam - Đà Nẵng",
    priceRange: "35.000 - 65.000 VNĐ",
    minPrice: 35000,
    image: "https://images.unsplash.com/photo-1594041680534-e8c8cdebd659?auto=format&fit=crop&w=800&q=80",
    description: "Sợi mì vàng óng từ bột gạo xay mịn, chan vừa đủ nước dùng nhưn tôm thịt, gà ta hoặc cá lóc, phủ thêm đậu phộng rang giòn, hành phi và bẻ kèm bánh tráng mè nướng thơm lừng.",
    season: "Quanh năm",
    rating: 4.9,
    recommendedRestaurantIds: ["rest-8", "rest-14"]
  },
  {
    id: "food-10",
    name: "Cao Lầu Hội An",
    category: "dac-san",
    region: "Trung",
    province: "Quảng Nam",
    origin: "Phố cổ Hội An thế kỷ 17",
    priceRange: "40.000 - 65.000 VNĐ",
    minPrice: 40000,
    image: "https://images.unsplash.com/photo-1541518763669-27fef04b14ea?auto=format&fit=crop&w=800&q=80",
    description: "Món mì đặc sản độc nhất vô nhị dùng nước giếng Bá Lễ và tro củi Cù Lao Chàm để tạo độ dai giòn cho sợi mì, ăn kèm thịt xá xíu rim ngũ vị, da heo chiên giòn và rau sống Trà Quế.",
    season: "Quanh năm",
    rating: 4.8,
    recommendedRestaurantIds: ["rest-9"]
  },
  {
    id: "food-11",
    name: "Chả Mực Giã Tay Hạ Long",
    category: "dac-san",
    region: "Bắc",
    province: "Quảng Ninh",
    origin: "Thành phố Hạ Long",
    priceRange: "50.000 - 120.000 VNĐ",
    minPrice: 50000,
    image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80",
    description: "Làm từ mực nang tươi vùng biển Quảng Ninh giã tay bằng cối đá giữ nguyên độ sần sật ngọt tự nhiên, chiên vàng ruộm ăn cùng bánh cuốn nóng hoặc xôi trắng dẻo thơm.",
    season: "Quanh năm",
    rating: 4.9,
    recommendedRestaurantIds: ["rest-10"]
  },
  {
    id: "food-12",
    name: "Bún Đậu Mắm Tôm Hà Thành",
    category: "street-food",
    region: "Bắc",
    province: "Hà Nội",
    origin: "Ẩm thực dân dã Bắc Bộ",
    priceRange: "45.000 - 80.000 VNĐ",
    minPrice: 45000,
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80",
    description: "Mẹt bún lá ép trắng tinh ăn kèm đậu phụ Mơ rán giòn rụm ngoài vỏ mềm mịn bên trong, chả cốm thơm dẻo, thịt chân giò luộc, dồi rán và bát mắm tôm đánh quất tắc dậy mùi.",
    season: "Quanh năm",
    rating: 4.8,
    recommendedRestaurantIds: ["rest-11"]
  },
  {
    id: "food-13",
    name: "Bánh Cuốn Nóng Thanh Trì",
    category: "street-food",
    region: "Bắc",
    province: "Hà Nội",
    origin: "Làng Thanh Trì, Hà Nội",
    priceRange: "30.000 - 55.000 VNĐ",
    minPrice: 30000,
    image: "https://images.unsplash.com/photo-1626804475297-41608ea09aeb?auto=format&fit=crop&w=800&q=80",
    description: "Lớp bánh tráng mỏng tang như lụa từ gạo ngon ngâm ủ kỹ, cuốn nhân thịt băm mộc nhĩ thơm hành phi vàng rộm, ăn nóng cùng chả quế Ước Lễ và nước mắm cà cuống thanh tao.",
    season: "Quanh năm",
    rating: 4.7,
    recommendedRestaurantIds: ["rest-10"]
  },
  {
    id: "food-14",
    name: "Hủ Tiếu Nam Vang Sài Gòn",
    category: "truyen-thong",
    region: "Nam",
    province: "TP. Hồ Chí Minh",
    origin: "Sài Gòn - Nam Bộ",
    priceRange: "50.000 - 90.000 VNĐ",
    minPrice: 50000,
    image: "https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?auto=format&fit=crop&w=800&q=80",
    description: "Sợi hủ tiếu dai thanh hòa cùng nước lèo ninh từ xương ống và khô mực ngọt lịm, đầy đủ tôm sú, thịt băm, tim gan, trứng cút và tỏi phi thơm phức, ngon cả phiên bản khô lẫn nước.",
    season: "Quanh năm",
    rating: 4.8,
    recommendedRestaurantIds: ["rest-12"]
  },
  {
    id: "food-15",
    name: "Bún Cá Sứa Nha Trang",
    category: "dac-san",
    region: "Trung",
    province: "Khánh Hòa",
    origin: "Thành phố biển Nha Trang",
    priceRange: "35.000 - 60.000 VNĐ",
    minPrice: 35000,
    image: "https://images.unsplash.com/photo-1594041680534-e8c8cdebd659?auto=format&fit=crop&w=800&q=80",
    description: "Nước dùng nấu từ cá cờ và xương cá biển trong veo ngọt thanh không tanh, ăn kèm chả cá thu chiên dai ngọt và những miếng sứa biển giòn sần sật mát lành.",
    season: "Mùa hè và quanh năm",
    rating: 4.8,
    recommendedRestaurantIds: ["rest-13"]
  },
  {
    id: "food-16",
    name: "Bánh Tráng Cuốn Thịt Heo Đà Nẵng",
    category: "dac-san",
    region: "Trung",
    province: "Đà Nẵng",
    origin: "Đà Nẵng - Đại Lộc",
    priceRange: "60.000 - 120.000 VNĐ",
    minPrice: 60000,
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80",
    description: "Thịt ba chỉ hai đầu da thái mỏng luộc vừa chín tới cuộn cùng bánh tráng phơi sương, bánh ướt mềm, hơn chục loại rau sống tươi xanh và chấm mắm nêm dứa băm đậm đà.",
    season: "Quanh năm",
    rating: 4.9,
    recommendedRestaurantIds: ["rest-14"]
  },
  {
    id: "food-17",
    name: "Cơm Hến Cồn Hến (Huế)",
    category: "street-food",
    region: "Trung",
    province: "Thừa Thiên Huế",
    origin: "Vỹ Dạ - Cồn Hến, Huế",
    priceRange: "20.000 - 35.000 VNĐ",
    minPrice: 20000,
    image: "https://images.unsplash.com/photo-1541518763669-27fef04b14ea?auto=format&fit=crop&w=800&q=80",
    description: "Món ăn dân dã bình dị mà tinh tế từ cơm nguội trộn hến sông Hương xào thơm, tóp mỡ giòn, đậu phộng, khế chua, bắp chuối bào và chan nước luộc hến nóng cay nồng.",
    season: "Quanh năm",
    rating: 4.8,
    recommendedRestaurantIds: ["rest-15"]
  },
  {
    id: "food-18",
    name: "Lẩu Gà Lá É Đà Lạt",
    category: "theo-mua",
    region: "Trung",
    province: "Lâm Đồng (Đà Lạt)",
    origin: "Phú Yên & Cao nguyên Lâm Viên",
    priceRange: "200.000 - 350.000 VNĐ / nồi",
    minPrice: 200000,
    image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80",
    description: "Món ngon ấm lòng giữa tiết trời se lạnh Đà Lạt với gà ta chắc thịt, măng tươi giòn ngọt, nấm bào ngư và hương thơm the dịu rất riêng của lá é trắng.",
    season: "Mùa mưa & mùa đông se lạnh",
    rating: 4.8,
    recommendedRestaurantIds: ["rest-16"]
  },
  {
    id: "food-19",
    name: "Gỏi Cá Trích Phú Quốc",
    category: "dac-san",
    region: "Nam",
    province: "Kiên Giang",
    origin: "Đảo Ngọc Phú Quốc",
    priceRange: "120.000 - 180.000 VNĐ",
    minPrice: 120000,
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80",
    description: "Cá trích tươi rói đánh bắt trong ngày phi lê tái chanh trộn dừa nạo bùi ngậy, hành tây và ớt, cuốn bánh tráng cùng rau rừng và chấm nước mắm nhĩ Phú Quốc giã đậu phộng.",
    season: "Mùa khô (Tháng 11 - Tháng 4)",
    rating: 4.8,
    recommendedRestaurantIds: ["rest-17"]
  },
  {
    id: "food-20",
    name: "Bánh Căn Đà Lạt",
    category: "street-food",
    region: "Trung",
    province: "Lâm Đồng (Đà Lạt)",
    origin: "Cao nguyên Đà Lạt",
    priceRange: "30.000 - 50.000 VNĐ",
    minPrice: 30000,
    image: "https://images.unsplash.com/photo-1626804475297-41608ea09aeb?auto=format&fit=crop&w=800&q=80",
    description: "Bánh bột gạo nướng trong khuôn đất nung nóng hổi với nhân trứng cút, trứng gà hoặc hải sản, chấm ngập trong chén xíu mại nóng hổi thơm hành lá.",
    season: "Quanh năm (ngon nhất buổi sáng lạnh)",
    rating: 4.7,
    recommendedRestaurantIds: ["rest-18"]
  },
  {
    id: "food-21",
    name: "Cà Phê Muối Cố Đô Huế",
    category: "do-uong",
    region: "Trung",
    province: "Thừa Thiên Huế",
    origin: "Thành phố Huế",
    priceRange: "20.000 - 40.000 VNĐ",
    minPrice: 20000,
    image: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80",
    description: "Sự kết hợp gây thương nhớ giữa cà phê phin đậm đà, sữa đặc ngọt dịu và lớp kem muối đánh bông mằn mặn béo ngậy làm tôn bật hương cà phê rang mộc.",
    season: "Quanh năm",
    rating: 4.9,
    recommendedRestaurantIds: ["rest-19"]
  },
  {
    id: "food-22",
    name: "Cốm Làng Vòng & Chè Sen",
    category: "theo-mua",
    region: "Bắc",
    province: "Hà Nội",
    origin: "Làng Vòng, Cầu Giấy, Hà Nội",
    priceRange: "35.000 - 90.000 VNĐ",
    minPrice: 35000,
    image: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80",
    description: "Thức quà mùa thu thanh tao gói trong lá sen thơm ngát từ những hạt nếp cái hoa vàng non xanh mướt, thường thưởng thức kèm chuối tiêu trứng cuốc hoặc nấu chè cốm thanh mát.",
    season: "Mùa thu (Tháng 8 - Tháng 11)",
    rating: 4.9,
    recommendedRestaurantIds: ["rest-20", "rest-21"]
  }
];

// Dữ liệu Quán ăn tiêu biểu
export const INITIAL_RESTAURANTS = [
  {
    id: "rest-1",
    name: "Phở Bát Đàn & Cà phê Giảng",
    province: "Hà Nội",
    region: "Bắc",
    address: "49 Bát Đàn, Quận Hoàn Kiếm, Hà Nội",
    foodIds: ["food-1", "food-6"],
    priceRange: "50.000 - 90.000 VNĐ",
    rating: 4.8,
    reviewsCount: 1850,
    openTime: "06:00 - 10:00 & 18:00 - 20:30",
    phone: "024 3828 5678",
    lat: 21.0345,
    lng: 105.8471,
    distanceKm: 0.8,
    image: "https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?auto=format&fit=crop&w=800&q=80",
    specialty: "Phở bò tái nạm gia truyền hơn 70 năm"
  },
  {
    id: "rest-2",
    name: "Cơm Tấm Ba Ghiền",
    province: "TP. Hồ Chí Minh",
    region: "Nam",
    address: "84 Đặng Văn Ngữ, Phường 10, Quận Phú Nhuận, TP. HCM",
    foodIds: ["food-3"],
    priceRange: "75.000 - 130.000 VNĐ",
    rating: 4.7,
    reviewsCount: 2200,
    openTime: "07:00 - 21:00",
    phone: "028 3846 1073",
    lat: 10.7932,
    lng: 106.6698,
    distanceKm: 3.5,
    image: "https://images.unsplash.com/photo-1541518763669-27fef04b14ea?auto=format&fit=crop&w=800&q=80",
    specialty: "Miếng sườn nướng siêu to khổng lồ đậm vị Sài Gòn"
  },
  {
    id: "rest-3",
    name: "Bún Bò Huế O Cương Chú Điệp",
    province: "Thừa Thiên Huế",
    region: "Trung",
    address: "6 Trần Thúc Nhẫn, Vĩnh Ninh, TP. Huế",
    foodIds: ["food-2"],
    priceRange: "40.000 - 65.000 VNĐ",
    rating: 4.8,
    reviewsCount: 890,
    openTime: "06:30 - 11:00",
    phone: "090 512 3456",
    lat: 16.4589,
    lng: 107.5912,
    distanceKm: 1.2,
    image: "https://images.unsplash.com/photo-1594041680534-e8c8cdebd659?auto=format&fit=crop&w=800&q=80",
    specialty: "Nước dùng ruốc sả chuẩn vị Huế, thịt mềm ngọt"
  },
  {
    id: "rest-4",
    name: "Bánh Mì Phượng Hội An",
    province: "Quảng Nam",
    region: "Trung",
    address: "2B Phan Chu Trinh, Cẩm Châu, Hội An",
    foodIds: ["food-4"],
    priceRange: "30.000 - 45.000 VNĐ",
    rating: 4.8,
    reviewsCount: 4500,
    openTime: "06:30 - 21:30",
    phone: "090 574 3773",
    lat: 15.8791,
    lng: 108.3345,
    distanceKm: 0.3,
    image: "https://images.unsplash.com/photo-1626804475297-41608ea09aeb?auto=format&fit=crop&w=800&q=80",
    specialty: "Sốt bơ pa-tê độc quyền, thập cẩm xá xíu"
  },
  {
    id: "rest-5",
    name: "Chả Cá Thăng Long Hà Nội",
    province: "Hà Nội",
    region: "Bắc",
    address: "19-21-2D Đường Thành, Hoàn Kiếm, Hà Nội",
    foodIds: ["food-5"],
    priceRange: "160.000 - 200.000 VNĐ",
    rating: 4.7,
    reviewsCount: 1300,
    openTime: "10:30 - 21:30",
    phone: "024 3828 6007",
    lat: 21.0331,
    lng: 105.8459,
    distanceKm: 1.0,
    image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80",
    specialty: "Chả cá lăng nướng vàng rộm, không ngấy"
  },
  {
    id: "rest-6",
    name: "Bánh Xèo Mười Xiềm",
    province: "Cần Thơ",
    region: "Nam",
    address: "Đường Trương Định, Ninh Kiều, Cần Thơ",
    foodIds: ["food-7"],
    priceRange: "50.000 - 90.000 VNĐ",
    rating: 4.6,
    reviewsCount: 750,
    openTime: "09:00 - 21:00",
    phone: "029 2382 1234",
    lat: 10.0371,
    lng: 105.7882,
    distanceKm: 2.1,
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80",
    specialty: "Bánh xèo củ hủ dừa nấm mối miền Tây trứ danh"
  },
  {
    id: "rest-7",
    name: "Bún Chả Hương Liên (Bún Chả Obama)",
    province: "Hà Nội",
    region: "Bắc",
    address: "24 Lê Văn Hưu, Quận Hai Bà Trưng, Hà Nội",
    foodIds: ["food-8"],
    priceRange: "50.000 - 95.000 VNĐ",
    rating: 4.7,
    reviewsCount: 3120,
    openTime: "08:00 - 20:30",
    phone: "024 3943 4106",
    lat: 21.0184,
    lng: 105.8535,
    distanceKm: 1.8,
    image: "https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?auto=format&fit=crop&w=800&q=80",
    specialty: "Bún chả nướng than hoa & nem cua bể giòn tan"
  },
  {
    id: "rest-8",
    name: "Mì Quảng Bà Mua Đà Nẵng",
    province: "Đà Nẵng",
    region: "Trung",
    address: "95A Nguyễn Tri Phương, Thanh Khê, Đà Nẵng",
    foodIds: ["food-9"],
    priceRange: "40.000 - 70.000 VNĐ",
    rating: 4.7,
    reviewsCount: 1940,
    openTime: "06:30 - 21:30",
    phone: "090 500 5773",
    lat: 16.0598,
    lng: 108.2041,
    distanceKm: 1.5,
    image: "https://images.unsplash.com/photo-1594041680534-e8c8cdebd659?auto=format&fit=crop&w=800&q=80",
    specialty: "Mì Quảng ếch, mì Quảng cá lóc đậm đà xứ Quảng"
  },
  {
    id: "rest-9",
    name: "Cao Lầu Không Gian Xanh",
    province: "Quảng Nam",
    region: "Trung",
    address: "687 Hai Bà Trưng, Minh An, Hội An",
    foodIds: ["food-10"],
    priceRange: "40.000 - 65.000 VNĐ",
    rating: 4.8,
    reviewsCount: 1120,
    openTime: "09:00 - 21:00",
    phone: "023 5386 1420",
    lat: 15.8825,
    lng: 108.3292,
    distanceKm: 0.6,
    image: "https://images.unsplash.com/photo-1541518763669-27fef04b14ea?auto=format&fit=crop&w=800&q=80",
    specialty: "Cao lầu truyền thống nước giếng Bá Lễ chuẩn vị"
  },
  {
    id: "rest-10",
    name: "Bánh Cuốn Chả Mực Bà Ngân",
    province: "Quảng Ninh",
    region: "Bắc",
    address: "34 Đoàn Thị Điểm, Bạch Đằng, TP. Hạ Long",
    foodIds: ["food-11", "food-13"],
    priceRange: "45.000 - 75.000 VNĐ",
    rating: 4.8,
    reviewsCount: 1460,
    openTime: "06:00 - 13:30",
    phone: "020 3382 9085",
    lat: 20.9514,
    lng: 107.0785,
    distanceKm: 1.4,
    image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80",
    specialty: "Bánh cuốn tráng tay nóng ăn cùng chả mực giã tay"
  },
  {
    id: "rest-11",
    name: "Bún Đậu Ngõ Trạm (Trung Hương)",
    province: "Hà Nội",
    region: "Bắc",
    address: "49 Ngõ Phất Lộc, Hoàn Kiếm, Hà Nội",
    foodIds: ["food-12"],
    priceRange: "45.000 - 75.000 VNĐ",
    rating: 4.7,
    reviewsCount: 1590,
    openTime: "09:00 - 21:00",
    phone: "024 3824 5511",
    lat: 21.0338,
    lng: 105.8534,
    distanceKm: 0.5,
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80",
    specialty: "Đậu Mơ rán giòn, chả cốm dẻo & mắm tôm pha chuẩn vị"
  },
  {
    id: "rest-12",
    name: "Hủ Tiếu Nam Vang Nhân Quán",
    province: "TP. Hồ Chí Minh",
    region: "Nam",
    address: "A68 Nguyễn Trãi, Quận 1, TP. HCM",
    foodIds: ["food-14"],
    priceRange: "65.000 - 110.000 VNĐ",
    rating: 4.8,
    reviewsCount: 2340,
    openTime: "06:00 - 23:00",
    phone: "028 3925 2299",
    lat: 10.7689,
    lng: 106.6887,
    distanceKm: 1.9,
    image: "https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?auto=format&fit=crop&w=800&q=80",
    specialty: "Hủ tiếu khô sốt xì dầu đặc biệt & tôm thịt tươi"
  },
  {
    id: "rest-13",
    name: "Bún Cá Sứa Nguyên Loan Nha Trang",
    province: "Khánh Hòa",
    region: "Trung",
    address: "123 Ngô Gia Tự, Tân Lập, TP. Nha Trang",
    foodIds: ["food-15"],
    priceRange: "35.000 - 60.000 VNĐ",
    rating: 4.8,
    reviewsCount: 1720,
    openTime: "06:00 - 22:00",
    phone: "025 8351 4466",
    lat: 12.2448,
    lng: 109.1885,
    distanceKm: 0.9,
    image: "https://images.unsplash.com/photo-1594041680534-e8c8cdebd659?auto=format&fit=crop&w=800&q=80",
    specialty: "Bún cá dầm, chả cá thu chiên & sứa giòn Nha Trang"
  },
  {
    id: "rest-14",
    name: "Đặc Sản Trần Đà Nẵng",
    province: "Đà Nẵng",
    region: "Trung",
    address: "4 Lê Duẩn, Hải Châu, TP. Đà Nẵng",
    foodIds: ["food-16", "food-9"],
    priceRange: "90.000 - 160.000 VNĐ",
    rating: 4.7,
    reviewsCount: 2810,
    openTime: "09:00 - 22:00",
    phone: "023 6375 2779",
    lat: 16.0715,
    lng: 108.2212,
    distanceKm: 0.7,
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80",
    specialty: "Bánh tráng cuốn thịt heo 2 đầu da & mắm nêm trứ danh"
  },
  {
    id: "rest-15",
    name: "Cơm Hến Hoa Đông",
    province: "Thừa Thiên Huế",
    region: "Trung",
    address: "64 Kiệt 7 Ưng Bình, Vỹ Dạ, TP. Huế",
    foodIds: ["food-17"],
    priceRange: "20.000 - 35.000 VNĐ",
    rating: 4.8,
    reviewsCount: 1180,
    openTime: "06:30 - 19:00",
    phone: "023 4384 8359",
    lat: 16.4792,
    lng: 107.6031,
    distanceKm: 2.3,
    image: "https://images.unsplash.com/photo-1541518763669-27fef04b14ea?auto=format&fit=crop&w=800&q=80",
    specialty: "Cơm hến, bún hến & chè bắp Cồn Hến lâu đời"
  },
  {
    id: "rest-16",
    name: "Lẩu Gà Lá É Tao Ngộ",
    province: "Lâm Đồng",
    region: "Trung",
    address: "5 Đường 3/4, Phường 3, TP. Đà Lạt",
    foodIds: ["food-18"],
    priceRange: "200.000 - 350.000 VNĐ",
    rating: 4.7,
    reviewsCount: 3250,
    openTime: "08:00 - 22:00",
    phone: "097 714 4238",
    lat: 11.9331,
    lng: 108.4452,
    distanceKm: 1.1,
    image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80",
    specialty: "Lẩu gà ta lá é măng tươi chuẩn vị Đà Lạt"
  },
  {
    id: "rest-17",
    name: "Nhà Hàng Xin Chào Phú Quốc",
    province: "Kiên Giang",
    region: "Nam",
    address: "66 Trần Hưng Đạo, Dương Đông, Phú Quốc",
    foodIds: ["food-19"],
    priceRange: "150.000 - 350.000 VNĐ",
    rating: 4.8,
    reviewsCount: 2150,
    openTime: "10:00 - 23:00",
    phone: "029 7399 9919",
    lat: 10.2145,
    lng: 103.9598,
    distanceKm: 1.0,
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80",
    specialty: "Gỏi cá trích tươi & hải sản ngắm hoàng hôn trên biển"
  },
  {
    id: "rest-18",
    name: "Bánh Căn Lệ Đà Lạt",
    province: "Lâm Đồng",
    region: "Trung",
    address: "27/44 Yersin, Phường 10, TP. Đà Lạt",
    foodIds: ["food-20"],
    priceRange: "30.000 - 50.000 VNĐ",
    rating: 4.7,
    reviewsCount: 1640,
    openTime: "07:00 - 11:00 & 15:00 - 18:00",
    phone: "093 318 9596",
    lat: 11.9437,
    lng: 108.4561,
    distanceKm: 1.6,
    image: "https://images.unsplash.com/photo-1626804475297-41608ea09aeb?auto=format&fit=crop&w=800&q=80",
    specialty: "Bánh căn trứng lòng đào chấm xíu mại nóng hổi"
  },
  {
    id: "rest-19",
    name: "Cà Phê Muối 142 Đặng Thái Thân",
    province: "Thừa Thiên Huế",
    region: "Trung",
    address: "142 Đặng Thái Thân, Thuận Hòa, TP. Huế",
    foodIds: ["food-21"],
    priceRange: "20.000 - 35.000 VNĐ",
    rating: 4.9,
    reviewsCount: 1920,
    openTime: "06:30 - 22:00",
    phone: "090 588 1234",
    lat: 16.4732,
    lng: 107.5798,
    distanceKm: 0.7,
    image: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80",
    specialty: "Quán cà phê muối đầu tiên tại cố đô Huế"
  },
  {
    id: "rest-20",
    name: "Quán Ăn Ngon Phan Bội Châu",
    province: "Hà Nội",
    region: "Bắc",
    address: "18 Phan Bội Châu, Hoàn Kiếm, Hà Nội",
    foodIds: ["food-1", "food-8", "food-22"],
    priceRange: "80.000 - 200.000 VNĐ",
    rating: 4.7,
    reviewsCount: 4120,
    openTime: "07:00 - 22:00",
    phone: "090 212 6963",
    lat: 21.0268,
    lng: 105.8442,
    distanceKm: 0.9,
    image: "https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?auto=format&fit=crop&w=800&q=80",
    specialty: "Hội tụ tinh hoa ẩm thực 3 miền trong biệt thự Pháp cổ"
  },
  {
    id: "rest-21",
    name: "Cục Gạch Quán Sài Gòn",
    province: "TP. Hồ Chí Minh",
    region: "Nam",
    address: "10 Đặng Tất, Tân Định, Quận 1, TP. HCM",
    foodIds: ["food-3", "food-7"],
    priceRange: "150.000 - 300.000 VNĐ",
    rating: 4.7,
    reviewsCount: 2890,
    openTime: "09:00 - 23:00",
    phone: "028 3848 0144",
    lat: 10.7905,
    lng: 106.6901,
    distanceKm: 2.2,
    image: "https://images.unsplash.com/photo-1541518763669-27fef04b14ea?auto=format&fit=crop&w=800&q=80",
    specialty: "Cơm nhà Việt Nam chuẩn vị truyền thống trong không gian cổ"
  }
];

// Dữ liệu Văn hóa & Di sản (Hiểu gì?)
export const INITIAL_CULTURE = [
  {
    id: "cult-1",
    title: "Lễ Hội Đền Hùng & Giỗ Tổ Hùng Vương",
    type: "le-hoi", // le-hoi, lang-nghe, nghe-thuat, phong-tuc, trang-phuc, tin-nguong, di-san, bao-tang
    province: "Phú Thọ",
    region: "Bắc",
    timeOfYear: "Mùng 10 tháng 3 Âm lịch hằng năm",
    image: "https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=1000&q=80",
    description: "Quốc giỗ thiêng liêng tưởng nhớ công lao dựng nước của các Vua Hùng, quy tụ hàng triệu đồng bào cả nước trong nghi lễ rước kiệu, dâng bánh chưng bánh giầy và hát Xoan.",
    highlights: ["Nghi lễ dâng hương tưởng niệm trên núi Nghĩa Lĩnh", "Hội thi gói bánh chưng, giã bánh giầy", "Trình diễn Di sản Hát Xoan Phú Thọ", "Lễ rước kiệu truyền thống của các xã vùng ven"],
    location: "Khu Di tích Lịch sử Đền Hùng, Việt Trì, Phú Thọ",
    lat: 21.3654,
    lng: 105.3248
  },
  {
    id: "cult-2",
    title: "Làng Gốm Cổ Bát Tràng",
    type: "lang-nghe",
    province: "Hà Nội",
    region: "Bắc",
    timeOfYear: "Quanh năm",
    image: "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=1000&q=80",
    description: "Làng nghề gốm sứ hơn 700 năm tuổi ven bờ sông Hồng, nơi lưu giữ tinh hoa vuốt gốm thủ công, men lam, men rạn độc bản và Bảo tàng Gốm Bát Tràng kiến trúc xoáy ốc độc đáo.",
    highlights: ["Tự tay chuốt gốm và nung tác phẩm lưu niệm", "Check-in Bảo tàng Gốm Bát Tràng kiến trúc ấn tượng", "Khám phá chợ gốm cổ với hàng ngàn chế tác tinh xảo", "Thưởng thức món canh măng mực truyền thống làng Bát Tràng"],
    location: "Xã Bát Tràng, Huyện Gia Lâm, Hà Nội",
    lat: 20.9782,
    lng: 105.9126
  },
  {
    id: "cult-3",
    title: "Nhã Nhạc Cung Đình Huế",
    type: "nghe-thuat",
    province: "Thừa Thiên Huế",
    region: "Trung",
    timeOfYear: "Biểu diễn định kỳ hằng đêm",
    image: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=1000&q=80",
    description: "Di sản văn hóa phi vật thể đầu tiên của Việt Nam được UNESCO ghi danh, là dòng âm nhạc bác học biểu đạt sự uy nghi, thịnh vượng của vương triều phong kiến qua nhạc cụ cổ truyền.",
    highlights: ["Thưởng thức tại Nhà hát Duyệt Thị Đường Đại Nội", "Dàn nhạc tam âm, ngũ âm cổ truyền kỳ ảo", "Trang phục cung đình lộng lẫy được phục chế tỉ mỉ", "Kết hợp múa Lục cúng hoa đăng tráng lệ"],
    location: "Đại Nội Huế, TP. Huế",
    lat: 16.4699,
    lng: 107.5779
  },
  {
    id: "cult-4",
    title: "Làng Hương Trầm Thủy Xuân",
    type: "lang-nghe",
    province: "Thừa Thiên Huế",
    region: "Trung",
    timeOfYear: "Quanh năm",
    image: "https://images.unsplash.com/photo-1508672019048-805b876b67e2?auto=format&fit=crop&w=1000&q=80",
    description: "Làng hương trầm cổ xứ Huế rực rỡ sắc màu như những đóa hoa khổng lồ tỏa ngát hương thơm thảo mộc tự nhiên, trở thành điểm dừng chân check-in cổ phục tuyệt đẹp.",
    highlights: ["Chụp ảnh cùng hàng ngàn bó chông hương rực rỡ", "Thử nghiệm nghệ thuật se hương thủ công", "Mua quà trầm hương nguyên chất thượng hạng", "Thuê cổ phục Nhật Bình, Áo Tấc chụp ảnh kỷ niệm"],
    location: "Đường Huyền Trân Công Chúa, Thủy Xuân, TP. Huế",
    lat: 16.4385,
    lng: 107.5682
  },
  {
    id: "cult-5",
    title: "Nghệ Thuật Đờn Ca Tài Tử Nam Bộ",
    type: "nghe-thuat",
    province: "Cần Thơ",
    region: "Nam",
    timeOfYear: "Quanh năm",
    image: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=1000&q=80",
    description: "Loại hình nghệ thuật đàn và ca mang đậm tính dân dã, phản ánh tâm hồn khoáng đạt, nghĩa tình của người dân phương Nam trên sông nước hữu tình.",
    highlights: ["Thưởng thức giao lưu đờn ca tài tử tại cồn Sơn Cần Thơ", "Âm hưởng đàn kìm, đàn tranh, đàn bầu hòa quyện", "Trải nghiệm cùng trái cây miệt vườn và trà nóng", "Tìm hiểu xuất xứ 20 bản tổ cổ nhạc Nam Bộ"],
    location: "Cồn Sơn & Bến Ninh Kiều, Cần Thơ",
    lat: 10.0543,
    lng: 105.7725
  },
  {
    id: "cult-6",
    title: "Áo Dài Truyền Thống & Việt Phục",
    type: "trang-phuc",
    province: "Hà Nội",
    region: "Toàn quốc",
    timeOfYear: "Quanh năm (đặc biệt vào dịp Tết & Lễ hội)",
    image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1000&q=80",
    description: "Trang phục dân tộc tôn vinh vẻ đẹp kín đáo, thanh thoát và duyên dáng của người phụ nữ Việt Nam, cùng trào lưu phục dựng cổ phục triều Nguyễn (Áo Tấc, Nhật Bình, Giao Lĩnh).",
    highlights: ["Tìm hiểu sự tiến hóa của Áo dài qua các thời kỳ", "Trải nghiệm chụp ảnh Việt Phục tại Hoàng Thành Thăng Long", "Ghé thăm làng lụa Vạn Phúc - cái nôi tơ lụa thủ công", "Tôn vinh văn hóa bản sắc trên các sàn diễn quốc tế"],
    location: "Bảo tàng Phụ nữ Việt Nam & Làng lụa Vạn Phúc, Hà Nội",
    lat: 21.0252,
    lng: 105.8519
  },
  {
    id: "cult-7",
    title: "Dân Ca Quan Họ Bắc Ninh",
    type: "nghe-thuat",
    province: "Bắc Ninh",
    region: "Bắc",
    timeOfYear: "Hội Lim (13 tháng Giêng Âm lịch) & cuối tuần",
    image: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=1000&q=80",
    description: "Di sản văn hóa phi vật thể đại diện của nhân loại với lối hát giao duyên mộc mạc, tình tứ của liền anh áo the khăn xếp và liền chị áo mớ ba mớ bảy nón quai thao.",
    highlights: ["Nghe hát quan họ trên thuyền rồng hồ Nguyên Phi Ỷ Lan", "Trải nghiệm mời trầu têm cánh phượng truyền thống", "Tham dự Lễ hội Lim mùa xuân xứ Kinh Bắc", "Thăm Nhà hát Dân ca Quan họ Bắc Ninh"],
    location: "Đồi Lim, Huyện Tiên Du, Bắc Ninh",
    lat: 21.1444,
    lng: 106.0389
  },
  {
    id: "cult-8",
    title: "Múa Rối Nước Thăng Long",
    type: "nghe-thuat",
    province: "Hà Nội",
    region: "Bắc",
    timeOfYear: "Biểu diễn hằng ngày",
    image: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=1000&q=80",
    description: "Loại hình nghệ thuật sân khấu dân gian độc đáo có từ thời nhà Lý, tái hiện sinh động đời sống đồng quê Bắc Bộ qua những con rối gỗ điều khiển dưới mặt nước.",
    highlights: ["Thưởng thức các tích trò Chú Tễu, Đánh Cáo, Múa Rồng", "Hòa âm trực tiếp từ dàn nhạc chèo truyền thống", "Tìm hiểu kỹ thuật điều khiển sào máy dưới nước", "Tham quan hậu trường chế tác con rối gỗ mít"],
    location: "57B Đinh Tiên Hoàng, Hoàn Kiếm, Hà Nội",
    lat: 21.0315,
    lng: 105.8533
  },
  {
    id: "cult-9",
    title: "Không Gian Văn Hóa Cồng Chiêng Tây Nguyên",
    type: "di-san",
    province: "Đắk Lắk",
    region: "Trung",
    timeOfYear: "Tháng 3 (Lễ hội Cà phê & Đua voi) & quanh năm",
    image: "https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=1000&q=80",
    description: "Kiệt tác truyền khẩu và di sản văn hóa phi vật thể của nhân loại, gắn bó mật thiết với vòng đời, lễ hội nhà rông và tín ngưỡng của đồng bào Ê Đê, Gia Rai, Ba Na.",
    highlights: ["Quây quần bên ánh lửa bập bùng nghe dàn chiêng đồng", "Thưởng thức rượu cần ủ men lá truyền thống", "Khám phá kiến trúc Nhà Dài người Ê Đê", "Hòa mình vào vũ điệu xoang cộng đồng"],
    location: "Buôn Ako Dhong, TP. Buôn Ma Thuột, Đắk Lắk",
    lat: 12.6878,
    lng: 108.0469
  },
  {
    id: "cult-10",
    title: "Tranh Dân Gian Đông Hồ",
    type: "lang-nghe",
    province: "Bắc Ninh",
    region: "Bắc",
    timeOfYear: "Quanh năm (nhộn nhịp nhất dịp Tết)",
    image: "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=1000&q=80",
    description: "Dòng tranh khắc gỗ dân gian nổi tiếng bên bờ sông Đuống, sử dụng giấy dó quét điệp óng ánh và màu sắc hoàn toàn từ tự nhiên như hoa hòe, lá chàm, than rơm.",
    highlights: ["Tự tay in bức tranh Đám cưới chuột trên giấy điệp", "Tìm hiểu cách pha chế màu từ nguyên liệu thiên nhiên", "Gặp gỡ nghệ nhân cao niên lưu giữ ván khắc cổ", "Mua tranh chúc phúc treo Tết truyền thống"],
    location: "Làng Đông Hồ, Thị xã Thuận Thành, Bắc Ninh",
    lat: 21.0575,
    lng: 106.0912
  },
  {
    id: "cult-11",
    title: "Làng Lụa Vạn Phúc",
    type: "lang-nghe",
    province: "Hà Nội",
    region: "Bắc",
    timeOfYear: "Quanh năm",
    image: "https://images.unsplash.com/photo-1508672019048-805b876b67e2?auto=format&fit=crop&w=1000&q=80",
    description: "Cái nôi nghề dệt lụa tơ tằm hơn 1.000 năm tuổi, nổi tiếng với lụa Vân mềm mịn, hoa văn tinh xảo và con đường ô sắc màu rực rỡ giữa lòng Hà Đông.",
    highlights: ["Nghe tiếng khung cửi dệt lụa truyền thống", "Check-in con đường ô rực rỡ làng Vạn Phúc", "Chọn mua lụa tơ tằm nguyên chất may Áo dài", "Thăm miếu thờ Tổ nghề dệt lụa"],
    location: "Phường Vạn Phúc, Quận Hà Đông, Hà Nội",
    lat: 20.9806,
    lng: 105.7745
  },
  {
    id: "cult-12",
    title: "Lễ Hội Đèn Lồng & Rằm Phố Cổ Hội An",
    type: "le-hoi",
    province: "Quảng Nam",
    region: "Trung",
    timeOfYear: "Đêm 14 Âm lịch hằng tháng & Rằm Trung Thu",
    image: "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=1000&q=80",
    description: "Đêm hội huyền ảo khi toàn bộ phố cổ tắt đèn điện, nhường chỗ cho hàng ngàn chiếc đèn lồng lụa thủ công và hoa đăng lung linh trôi trên sông Hoài.",
    highlights: ["Thả đèn hoa đăng cầu bình an trên sông Hoài", "Nghe hát Bài Chòi dân gian khu vực Chùa Cầu", "Tham quan phố cổ không tiếng động cơ", "Học làm đèn lồng tre dán lụa thủ công"],
    location: "Khu Phố Cổ Hội An, Quảng Nam",
    lat: 15.8777,
    lng: 108.3279
  },
  {
    id: "cult-13",
    title: "Nghệ Thuật Bài Chòi Trung Bộ",
    type: "nghe-thuat",
    province: "Bình Định",
    region: "Trung",
    timeOfYear: "Tết Nguyên Đán & cuối tuần tại phố cổ",
    image: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=1000&q=80",
    description: "Di sản văn hóa phi vật thể UNESCO kết hợp khéo léo giữa thơ ca, âm nhạc dân gian và trò chơi hô bài vui nhộn trên những chiếc chòi tre đặc trưng xứ Nẫu và xứ Quảng.",
    highlights: ["Tham gia trò chơi hô Bài Chòi nhận thẻ bài gỗ", "Nghe nghệ nhân ứng tác câu hò đối đáp duyên dáng", "Thưởng thức không khí lễ hội dân gian miền Trung", "Tìm hiểu bộ bài tới 30 quân độc đáo"],
    location: "TP. Quy Nhơn, Bình Định & Hội An",
    lat: 13.7829,
    lng: 109.2196
  },
  {
    id: "cult-14",
    title: "Tín Ngưỡng Thờ Mẫu Tam Phủ",
    type: "tin-nguong",
    province: "Nam Định",
    region: "Bắc",
    timeOfYear: "Lễ hội Phủ Dầy (Tháng 3 Âm lịch)",
    image: "https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=1000&q=80",
    description: "Tín ngưỡng bản địa tôn vinh Thánh Mẫu Liễu Hạnh cùng các vị thần cai quản thiên nhiên, nổi bật với nghi thức Hầu đồng và âm nhạc Chầu văn trang trọng.",
    highlights: ["Chiêm bái quần thể Phủ Dầy cổ kính tại Nam Định", "Tìm hiểu nghệ thuật hát Chầu văn sâu lắng", "Chiêm ngưỡng trang phục khăn chầu áo ngự rực rỡ", "Khám phá tinh thần uống nước nhớ nguồn của người Việt"],
    location: "Xã Kim Thái, Huyện Vụ Bản, Nam Định",
    lat: 20.3694,
    lng: 106.0772
  },
  {
    id: "cult-15",
    title: "Làng Gốm Bàu Trúc (Ninh Thuận)",
    type: "lang-nghe",
    province: "Ninh Thuận",
    region: "Trung",
    timeOfYear: "Quanh năm",
    image: "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=1000&q=80",
    description: "Một trong những làng gốm cổ xưa nhất Đông Nam Á của người Chăm, hoàn toàn không dùng bàn xoay mà người thợ đi giật lùi quanh khối đất để nặn gốm.",
    highlights: ["Xem nghệ nhân Chăm đi vòng quanh nặn gốm bằng tay", "Tìm hiểu kỹ thuật nung gốm lộ thiên tạo màu hỏa biến", "Trải nghiệm làm bình hoa, ấm đất thủ công", "Kết hợp tham quan tháp Pô Klong Garai"],
    location: "Thị trấn Phước Dân, Huyện Ninh Phước, Ninh Thuận",
    lat: 11.5318,
    lng: 108.9325
  },
  {
    id: "cult-16",
    title: "Hoàng Thành Thăng Long",
    type: "di-san",
    province: "Hà Nội",
    region: "Bắc",
    timeOfYear: "Quanh năm",
    image: "https://images.unsplash.com/photo-1569154941061-e231b4725ef1?auto=format&fit=crop&w=1000&q=80",
    description: "Di sản văn hóa thế giới ghi dấu lịch sử hơn 13 thế kỷ của kinh đô Thăng Long - Hà Nội qua các triều đại Lý, Trần, Lê, Nguyễn với Đoan Môn, Điện Kính Thiên.",
    highlights: ["Tham quan khu khảo cổ 18 Hoàng Diệu", "Khám phá hầm chỉ huy tác chiến D67", "Chụp ảnh Đoan Môn và Cột cờ Hà Nội", "Trải nghiệm tour đêm Giải mã Hoàng thành Thăng Long"],
    location: "19C Hoàng Diệu, Ba Đình, Hà Nội",
    lat: 21.0352,
    lng: 105.8403
  },
  {
    id: "cult-17",
    title: "Lễ Hội Đua Ghe Ngo Sóc Trăng (Oóc Om Bóc)",
    type: "le-hoi",
    province: "Sóc Trăng",
    region: "Nam",
    timeOfYear: "Rằm tháng 10 Âm lịch hằng năm",
    image: "https://images.unsplash.com/photo-1509356843151-3e7d96241e11?auto=format&fit=crop&w=1000&q=80",
    description: "Lễ hội lớn nhất của đồng bào Khmer Nam Bộ tạ ơn thần Mặt Trăng mùa màng bội thu, sôi động với màn tranh tài của hàng chục đội ghe ngo dài hơn 30m.",
    highlights: ["Cổ vũ giải đua ghe Ngo rộn ràng trên sông Maspéro", "Xem lễ cúng Trăng và ăn cốm dẹp truyền thống", "Thả đèn nước (Lôiprotip) lung linh đêm hội", "Tham quan chùa Dơi và chùa Som Rong"],
    location: "Khán đài Đua Ghe Ngo, TP. Sóc Trăng",
    lat: 9.6025,
    lng: 105.9739
  },
  {
    id: "cult-18",
    title: "Phong Tục Tết Nguyên Đán & Gói Bánh Chưng",
    type: "phong-tuc",
    province: "Hà Nội",
    region: "Toàn quốc",
    timeOfYear: "Tháng Chạp & Mùng 1 - Mùng 3 Tết Âm lịch",
    image: "https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=1000&q=80",
    description: "Nét đẹp sum vầy thiêng liêng nhất trong năm của người Việt với mâm ngũ quả, hoa đào hoa mai, tục lì xì đầu năm và nồi bánh chưng xanh thức canh bên bếp lửa.",
    highlights: ["Tục gói bánh chưng vuông miền Bắc & bánh tét miền Nam", "Đi chợ hoa Tết Hàng Lược hoặc bến Bình Đông", "Lễ cúng giao thừa và hái lộc đầu xuân", "Chúc Tết họ hàng và mừng tuổi đầu năm"],
    location: "Khắp 63 tỉnh thành Việt Nam",
    lat: 21.0285,
    lng: 105.8542
  },
  {
    id: "cult-19",
    title: "Văn Hóa Chợ Nổi Sông Nước Cửu Long",
    type: "phong-tuc",
    province: "Cần Thơ",
    region: "Nam",
    timeOfYear: "Quanh năm (từ 05:00 - 09:00 sáng)",
    image: "https://images.unsplash.com/photo-1509356843151-3e7d96241e11?auto=format&fit=crop&w=1000&q=80",
    description: "Phương thức giao thương độc đáo hình thành từ tập quán sống trên ghe xuồng của cư dân Tây Nam Bộ, nổi bật với nghệ thuật 'cây bẹo' treo hàng hóa lên sào tre.",
    highlights: ["Giải mã ngôn ngữ 'cây bẹo' trên mũi ghe", "Thưởng thức bữa sáng bồng bềnh trên sông nước", "Giao lưu cùng bà con thương hồ hiền hậu mến khách", "Mua trái cây tươi hái trực tiếp từ vườn"],
    location: "Sông Cần Thơ, Quận Cái Răng, Cần Thơ",
    lat: 10.0042,
    lng: 105.7445
  },
  {
    id: "cult-20",
    title: "Lễ Hội Cầu Ngư Vùng Biển Miền Trung",
    type: "tin-nguong",
    province: "Đà Nẵng",
    region: "Trung",
    timeOfYear: "Tháng Giêng - Tháng 3 Âm lịch",
    image: "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=1000&q=80",
    description: "Nghi lễ truyền thống lâu đời của ngư dân ven biển nhằm tôn vinh Cá Ông (Nam Hải Cự Tộc) và cầu mong một năm trời yên biển lặng, tôm cá đầy khoang.",
    highlights: ["Xem nghi lễ Nghinh Ông trang nghiêm trên biển", "Thưởng thức hát Bả Trạo mô phỏng chèo thuyền vượt sóng", "Các trò chơi dân gian kéo co, lắc thúng chai", "Tìm hiểu đời sống văn hóa làng chài ven biển"],
    location: "Bãi biển Mân Thái & Thanh Khê, Đà Nẵng",
    lat: 16.0912,
    lng: 108.2485
  },
  {
    id: "cult-21",
    title: "Áo Bà Ba & Khăn Rằn Nam Bộ",
    type: "trang-phuc",
    province: "Bến Tre",
    region: "Nam",
    timeOfYear: "Quanh năm",
    image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1000&q=80",
    description: "Trang phục giản dị, thanh lịch gắn liền với hình ảnh người phụ nữ và nông dân vùng đồng bằng sông Cửu Long, mang nét duyên đằm thắm giữa miền sông nước.",
    highlights: ["Trải nghiệm mặc áo bà ba chèo xuồng ba lá dưới rặng dừa", "Tìm hiểu làng dệt khăn rằn truyền thống Long Khánh", "Tôn vinh vẻ đẹp mộc mạc trong văn học nghệ thuật Nam Bộ", "Phối hợp cùng nón lá bài thơ duyên dáng"],
    location: "Khu du lịch Cồn Phụng & Làng nghề Bến Tre",
    lat: 10.2735,
    lng: 106.3514
  }
];

// Dữ liệu Bài viết Blog (Chia sẻ trải nghiệm)
export const INITIAL_POSTS = [
  {
    id: "post-1",
    title: "Kinh nghiệm du lịch Sa Pa 3 ngày 2 đêm: Săn mây và chinh phục Fansipan",
    excerpt: "Lịch trình chi tiết từ cách di chuyển bằng tàu hỏa, lựa chọn homestay bản Tả Van đến trải nghiệm tàu hỏa leo núi Mường Hoa tuyệt đẹp.",
    content: "Sa Pa luôn quyến rũ du khách bằng vẻ đẹp hoang sơ của ruộng bậc thang và mây mù giăng lối...",
    category: "Cẩm nang du lịch",
    authorName: "Kỳ Duyên",
    authorAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80",
    date: "25/08/2026",
    readTime: "5 phút đọc",
    image: "https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=800&q=80",
    likes: 124,
    commentsCount: 18
  },
  {
    id: "post-2",
    title: "Bản đồ 10 món ăn đường phố Sài Gòn nhất định phải thử một lần trong đời",
    excerpt: "Từ hẻm 200 Xóm Chiếu đến chợ hoa Hồ Thị Kỷ: Hướng dẫn ăn sập Sài Gòn với chi phí dưới 200.000 VNĐ.",
    content: "Sài Gòn là thiên đường ẩm thực đường phố không ngủ với hàng trăm món ngon hấp dẫn...",
    category: "Ẩm thực phố phường",
    authorName: "Hoàng Nam",
    authorAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80",
    date: "18/08/2026",
    readTime: "7 phút đọc",
    image: "https://images.unsplash.com/photo-1541518763669-27fef04b14ea?auto=format&fit=crop&w=800&q=80",
    likes: 215,
    commentsCount: 32
  },
  {
    id: "post-3",
    title: "Hành trình tìm lại ký ức Cố đô qua những làng nghề trăm tuổi xứ Huế",
    excerpt: "Dành một ngày lang thang qua làng nón Tây Hồ, làng hương Thủy Xuân và ngắm hoàng hôn chùa Thiên Mụ.",
    content: "Huế không chỉ có Đại Nội nguy nga mà còn ẩn chứa hồn quê qua từng thế hệ nghệ nhân giữ lửa...",
    category: "Văn hóa & Di sản",
    authorName: "Minh Anh",
    authorAvatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80",
    date: "10/08/2026",
    readTime: "6 phút đọc",
    image: "https://images.unsplash.com/photo-1508672019048-805b876b67e2?auto=format&fit=crop&w=800&q=80",
    likes: 168,
    commentsCount: 14
  },
  {
    id: "post-4",
    title: "3 ngày 2 đêm ở Tràng An - Ninh Bình: Lịch trình trọn vẹn cho người đi lần đầu",
    excerpt: "Kết hợp đi thuyền Tràng An buổi sáng sớm, leo 500 bậc Hang Múa đón hoàng hôn và đạp xe xuyên qua cánh đồng Tam Cốc.",
    content: "Ninh Bình chỉ cách Hà Nội chưa đầy 2 giờ di chuyển nhưng mang lại cảm giác yên bình tách biệt hoàn toàn với phố thị...",
    category: "Cẩm nang du lịch",
    authorName: "Quốc Bảo",
    authorAvatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80",
    date: "02/09/2026",
    readTime: "6 phút đọc",
    image: "https://images.unsplash.com/photo-1509356843151-3e7d96241e11?auto=format&fit=crop&w=800&q=80",
    likes: 192,
    commentsCount: 25
  },
  {
    id: "post-5",
    title: "Review 12 tiếng ăn sập khu phố cổ Hà Nội từ sáng sớm đến đêm khuya",
    excerpt: "Bắt đầu ngày mới với phở Bát Đàn, trưa bún chả Hàng Quạt, chiều cà phê trứng Giảng và kết thúc bằng nộm bò khô Hoàn Kiếm.",
    content: "Phố cổ Hà Nội là bảo tàng sống của ẩm thực Bắc Bộ với hàng trăm hàng quán gia truyền nép mình trong ngõ nhỏ...",
    category: "Ẩm thực phố phường",
    authorName: "Thanh Trúc",
    authorAvatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=150&q=80",
    date: "05/09/2026",
    readTime: "8 phút đọc",
    image: "https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?auto=format&fit=crop&w=800&q=80",
    likes: 276,
    commentsCount: 41
  },
  {
    id: "post-6",
    title: "Cung đường phượt Hà Giang 4 ngày 3 đêm: Vượt đèo Mã Pí Lèng ngắm sông Nho Quế",
    excerpt: "Những lưu ý an toàn khi chạy xe máy qua dốc Thẩm Mã, đèo Mã Pí Lèng và gợi ý homestay view thung lũng tại Đồng Văn.",
    content: "Hà Giang luôn nằm trong danh sách những cung đường phải đi ít nhất một lần của tuổi trẻ Việt Nam...",
    category: "Kinh nghiệm phượt",
    authorName: "Tuấn Kiệt",
    authorAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80",
    date: "12/09/2026",
    readTime: "9 phút đọc",
    image: "https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=800&q=80",
    likes: 310,
    commentsCount: 47
  },
  {
    id: "post-7",
    title: "Đêm rằm phố cổ Hội An: Khi ánh đèn lồng thắp sáng dòng sông Hoài",
    excerpt: "Kinh nghiệm chọn góc chụp ảnh Chùa Cầu không đông đúc, trải nghiệm thả hoa đăng và thưởng thức Cao lầu đúng điệu.",
    content: "Vào tối 14 Âm lịch mỗi tháng, Hội An tắt hết đèn điện và khoác lên mình vẻ đẹp hoài niệm hiếm có...",
    category: "Văn hóa & Di sản",
    authorName: "Lan Anh",
    authorAvatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80",
    date: "15/09/2026",
    readTime: "5 phút đọc",
    image: "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=800&q=80",
    likes: 184,
    commentsCount: 22
  },
  {
    id: "post-8",
    title: "Bí kíp săn mây Đà Lạt và 5 quán cà phê view thung lũng đẹp mê mẩn",
    excerpt: "Nên dậy từ mấy giờ để lên đồi Đa Phú, Cầu Đất săn biển mây và danh sách các tiệm cà phê gỗ mộc ấm cúng.",
    content: "Săn mây sớm ở Đà Lạt đòi hỏi chút kiên nhẫn nhưng khoảnh khắc mặt trời ló dạng trên biển mây trắng xóa sẽ khiến bạn vỡ òa...",
    category: "Cẩm nang du lịch",
    authorName: "Ngọc Hân",
    authorAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80",
    date: "20/09/2026",
    readTime: "6 phút đọc",
    image: "https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=800&q=80",
    likes: 238,
    commentsCount: 29
  },
  {
    id: "post-9",
    title: "Food tour Đà Nẵng - Hội An: Mì Quảng, Bánh tráng cuốn thịt heo và hơn thế nữa",
    excerpt: "Tổng hợp 8 quán ngon được người bản địa Đà Nẵng yêu thích, giá bình dân và hương vị đậm đà khó quên.",
    content: "Ẩm thực miền Trung chinh phục thực khách bằng sự hài hòa giữa vị mặn mòi của biển và rau thơm tươi mát...",
    category: "Ẩm thực phố phường",
    authorName: "Minh Trí",
    authorAvatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80",
    date: "24/09/2026",
    readTime: "7 phút đọc",
    image: "https://images.unsplash.com/photo-1594041680534-e8c8cdebd659?auto=format&fit=crop&w=800&q=80",
    likes: 205,
    commentsCount: 19
  },
  {
    id: "post-10",
    title: "Một ngày làm nghệ nhân gốm ở Bát Tràng: Từ khối đất sét đến tác phẩm tự tay nặn",
    excerpt: "Chi phí workshop chuốt gốm, kinh nghiệm tham quan Bảo tàng Gốm Bát Tràng và mua quà lưu niệm giá xưởng.",
    content: "Chỉ cách trung tâm Hà Nội hơn 10km, làng gốm Bát Tràng là điểm trốn phố cuối tuần đầy thú vị cho gia đình và bạn trẻ...",
    category: "Văn hóa & Di sản",
    authorName: "Thu Hà",
    authorAvatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=150&q=80",
    date: "28/09/2026",
    readTime: "5 phút đọc",
    image: "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=800&q=80",
    likes: 149,
    commentsCount: 16
  },
  {
    id: "post-11",
    title: "Khám phá Phú Quốc mùa biển êm: Lặn ngắm san hô Nam Đảo và ăn hải sản Hàm Ninh",
    excerpt: "Kinh nghiệm chọn thời điểm đẹp nhất từ tháng 11 đến tháng 4, lịch trình đi cáp treo Hòn Thơm và Bãi Sao.",
    content: "Khi mùa khô về trên Đảo Ngọc, mặt biển phía Tây và Nam đảo phẳng lặng như gương và trong vắt tận đáy...",
    category: "Cẩm nang du lịch",
    authorName: "Gia Huy",
    authorAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80",
    date: "03/10/2026",
    readTime: "6 phút đọc",
    image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80",
    likes: 264,
    commentsCount: 31
  },
  {
    id: "post-12",
    title: "Đón bình minh trên Chợ Nổi Cái Răng: Trải nghiệm ăn sáng bồng bềnh giữa sông Cần Thơ",
    excerpt: "5 giờ sáng xuống ghe máy ra chợ nổi, thưởng thức tô hủ tiếu lắc nóng hổi và ly cà phê sữa đá đậm tình miền Tây.",
    content: "Chợ nổi Cái Răng nhộn nhịp nhất từ 5h30 đến 7h30 sáng khi các ghe hàng tụ về từ khắp các ngả sông...",
    category: "Văn hóa & Di sản",
    authorName: "Phương Vy",
    authorAvatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80",
    date: "07/10/2026",
    readTime: "5 phút đọc",
    image: "https://images.unsplash.com/photo-1509356843151-3e7d96241e11?auto=format&fit=crop&w=800&q=80",
    likes: 187,
    commentsCount: 21
  },
  {
    id: "post-13",
    title: "Phượt cung đường ven biển Quy Nhơn - Phú Yên: Từ Eo Gió đến Gành Đá Đĩa",
    excerpt: "Lịch trình xe máy 3 ngày dọc miền duyên hải Nam Trung Bộ ngắm biển xanh ngắt và thưởng thức hải sản giá siêu rẻ.",
    content: "Cung đường ven biển nối Bình Định và Phú Yên đẹp như tranh với một bên là vách núi đá, bên kia là đại dương xanh thẳm...",
    category: "Kinh nghiệm phượt",
    authorName: "Đức Anh",
    authorAvatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80",
    date: "11/10/2026",
    readTime: "8 phút đọc",
    image: "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=800&q=80",
    likes: 229,
    commentsCount: 27
  },
  {
    id: "post-14",
    title: "Mùa vàng Mù Cang Chải: Chụp ảnh ruộng bậc thang ở đâu đẹp nhất?",
    excerpt: "Gợi ý các điểm săn ảnh huyền thoại như đồi Mâm Xôi, đồi Móng Ngựa, Sáng Nhù và thời điểm lúa chín rộ trong năm.",
    content: "Mỗi độ thu về tháng 9 - tháng 10, cả núi rừng Tây Bắc lại rực sáng sắc vàng óng ả của lúa chín...",
    category: "Kinh nghiệm phượt",
    authorName: "Hải Đăng",
    authorAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80",
    date: "14/10/2026",
    readTime: "6 phút đọc",
    image: "https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=800&q=80",
    likes: 251,
    commentsCount: 34
  },
  {
    id: "post-15",
    title: "Cà phê muối Huế & câu chuyện sáng tạo từ thức uống vỉa hè thành xu hướng cả nước",
    excerpt: "Hành trình tìm về quán nhỏ trên đường Đặng Thái Thân nơi món cà phê muối trứ danh ra đời cách đây hơn một thập kỷ.",
    content: "Ít ai ngờ một chút muối tinh lại có thể làm dậy lên vị béo ngậy và giảm bớt độ gắt của cà phê rang mộc đến vậy...",
    category: "Ẩm thực phố phường",
    authorName: "Khánh Linh",
    authorAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80",
    date: "18/10/2026",
    readTime: "4 phút đọc",
    image: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80",
    likes: 198,
    commentsCount: 15
  },
  {
    id: "post-16",
    title: "Du thuyền Vịnh Hạ Long 2 ngày 1 đêm: Kinh nghiệm chọn tàu và trải nghiệm chèo kayak",
    excerpt: "So sánh tuyến vịnh Hạ Long và vịnh Lan Hạ, cách chọn cabin ban công ngắm bình minh và các hoạt động trên tàu.",
    content: "Ngủ đêm trên vịnh di sản mang lại trải nghiệm tĩnh lặng kỳ diệu khi hàng ngàn đảo đá vôi chìm vào ánh hoàng hôn...",
    category: "Cẩm nang du lịch",
    authorName: "Bảo Ngọc",
    authorAvatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=150&q=80",
    date: "22/10/2026",
    readTime: "7 phút đọc",
    image: "https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=800&q=80",
    likes: 243,
    commentsCount: 28
  },
  {
    id: "post-17",
    title: "Thưởng thức Nhã nhạc cung đình và Việt phục cổ tại Đại Nội Huế",
    excerpt: "Gợi ý thuê trang phục Nhật Bình, Áo Tấc dạo bước Ngọ Môn và lịch biểu diễn Nhã nhạc tại Nhà hát Duyệt Thị Đường.",
    content: "Khoác lên mình bộ cổ phục triều Nguyễn giữa không gian rêu phong Hoàng Thành là cách tuyệt vời để chạm vào lịch sử...",
    category: "Văn hóa & Di sản",
    authorName: "Thảo Nguyên",
    authorAvatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80",
    date: "25/10/2026",
    readTime: "5 phút đọc",
    image: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=800&q=80",
    likes: 176,
    commentsCount: 20
  },
  {
    id: "post-18",
    title: "Bản đồ ăn vặt miền Tây: Bánh xèo củ hủ dừa, hủ tiếu Mỹ Tho và gỏi sầu đâu An Giang",
    excerpt: "Chuyến hành trình ẩm thực dọc sông Tiền sông Hậu dành cho những tín đồ mê đồ ăn ngọt thanh, dân dã miền Tây.",
    content: "Ẩm thực Đồng bằng sông Cửu Long hào sảng như chính con người nơi đây với vô vàn sản vật tươi ngon theo mùa nước nổi...",
    category: "Ẩm thực phố phường",
    authorName: "Trung Hiếu",
    authorAvatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80",
    date: "29/10/2026",
    readTime: "6 phút đọc",
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80",
    likes: 211,
    commentsCount: 23
  }
];

function mergeInitialCollection(key, initialItems) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(initialItems));
      return;
    }
    const existing = JSON.parse(raw);
    if (!Array.isArray(existing)) {
      localStorage.setItem(key, JSON.stringify(initialItems));
      return;
    }
    const existingMap = new Map(existing.map(item => [item.id, item]));
    let changed = false;
    initialItems.forEach(item => {
      if (!existingMap.has(item.id)) {
        existing.push(item);
        changed = true;
      } else if (!existingMap.get(item.id).region && item.region) {
        existingMap.get(item.id).region = item.region;
        changed = true;
      }
    });
    if (changed) {
      localStorage.setItem(key, JSON.stringify(existing));
    }
  } catch (e) {
    localStorage.setItem(key, JSON.stringify(initialItems));
  }
}

// Khởi tạo LocalStorage với dữ liệu ban đầu nếu chưa có (và tự động bổ sung dữ liệu mẫu mới)
function initStorage() {
  mergeInitialCollection("vn_destinations", INITIAL_DESTINATIONS);
  mergeInitialCollection("vn_foods", INITIAL_FOODS);
  mergeInitialCollection("vn_restaurants", INITIAL_RESTAURANTS);
  mergeInitialCollection("vn_culture", INITIAL_CULTURE);
  mergeInitialCollection("vn_posts", INITIAL_POSTS);
  if (!localStorage.getItem("vn_reviews")) {
    localStorage.setItem("vn_reviews", JSON.stringify([
      {
        id: "rev-1",
        targetType: "destination",
        targetId: "dest-1",
        userId: "demo-user",
        userName: "Nguyễn Văn Kiên",
        userAvatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80",
        rating: 5,
        content: "Vịnh Hạ Long quá đỗi hùng vĩ! Chèo thuyền kayak qua hang Luồn lúc sáng sớm thật sự là một trong những khoảnh khắc đáng nhớ nhất.",
        createdAt: "2026-08-15"
      },
      {
        id: "rev-2",
        targetType: "food",
        targetId: "food-1",
        userId: "demo-user-2",
        userName: "Thanh Trúc",
        userAvatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=100&q=80",
        rating: 5,
        content: "Phở Bát Đàn nước dùng thơm lừng hương gừng nướng, thịt bò mềm ngọt tự nhiên, ăn kèm quẩy giòn không thể chê vào đâu được!",
        createdAt: "2026-08-20"
      }
    ]));
  }
  if (!localStorage.getItem("vn_favorites")) {
    localStorage.setItem("vn_favorites", JSON.stringify([]));
  }
  // Không tự tạo lịch trình mẫu: danh sách lịch trình ban đầu để trống
  if (!localStorage.getItem("vn_itineraries")) {
    localStorage.setItem("vn_itineraries", JSON.stringify([]));
  } else {
    // Gỡ lịch trình mẫu "itin-1" từng được tạo tự động ở phiên bản trước
    try {
      const list = JSON.parse(localStorage.getItem("vn_itineraries") || "[]");
      const cleaned = list.filter(it => it && it.id !== "itin-1");
      if (cleaned.length !== list.length) {
        localStorage.setItem("vn_itineraries", JSON.stringify(cleaned));
      }
    } catch (e) {}
  }
}

// Khởi chạy lưu trữ ban đầu
initStorage();

// ==============================================================================
// ĐỒNG BỘ FIRESTORE
// Firestore là nguồn dữ liệu chung cho mọi người dùng; LocalStorage chỉ là bản dự phòng.
// ==============================================================================
const FIRESTORE_READ_TIMEOUT = 8000;

const DEFAULT_COLLECTIONS = {
  destinations: INITIAL_DESTINATIONS,
  foods: INITIAL_FOODS,
  restaurants: INITIAL_RESTAURANTS,
  culture: INITIAL_CULTURE,
  posts: INITIAL_POSTS
};

function withTimeout(promise, ms, label) {
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error(label || "Firestore timeout")), ms))
  ]);
}

const FIRESTORE_WRITE_TIMEOUT = 15000;
function writeWithTimeout(promise) {
  return withTimeout(promise, FIRESTORE_WRITE_TIMEOUT, "Firestore không phản hồi khi ghi (kiểm tra mạng / Rules)");
}

function isFirestoreReady() {
  return !isPlaceholderConfig && !!db;
}

function readLocalList(collectionName) {
  try {
    const raw = localStorage.getItem(`vn_${collectionName}`);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (_) {}
  return null;
}

function writeLocalList(collectionName, list) {
  try {
    localStorage.setItem(`vn_${collectionName}`, JSON.stringify(list));
  } catch (_) {}
}

/** Bỏ các trường undefined (Firestore không nhận undefined) và trường id */
function toFirestoreData(item) {
  const out = {};
  Object.keys(item || {}).forEach(k => {
    if (k !== "id" && item[k] !== undefined) out[k] = item[k];
  });
  return out;
}

/** Báo cho quản trị viên biết khi thay đổi KHÔNG lưu được lên Firebase */
function notifySyncError(action, err) {
  const reason = (err && (err.code || err.message)) || "không rõ nguyên nhân";
  console.error(`[Firestore] ${action} thất bại:`, err);
  import("./ui.js")
    .then(m => m.showToast?.(`Chưa lưu được lên Firebase (${reason}). Thay đổi mới chỉ có trên trình duyệt này.`, "error"))
    .catch(() => {});
}

/**
 * Nếu collection trên Firestore còn trống (dữ liệu đang là dữ liệu mẫu trong code),
 * đẩy toàn bộ dữ liệu hiện có lên Firestore trước khi thêm/sửa/xóa,
 * để mọi người dùng đều đọc cùng một bộ dữ liệu.
 */
const seededCollections = new Set();
async function ensureFirestoreSeeded(collectionName) {
  if (seededCollections.has(collectionName)) return;
  const snap = await withTimeout(getDocs(collection(db, collectionName)), FIRESTORE_READ_TIMEOUT);
  if (snap.empty) {
    const items = readLocalList(collectionName) || DEFAULT_COLLECTIONS[collectionName] || [];
    for (let i = 0; i < items.length; i += 400) {
      const batch = writeBatch(db);
      items.slice(i, i + 400).forEach((item, j) => {
        if (item && item.id) {
          batch.set(doc(db, collectionName, String(item.id)), { ...toFirestoreData(item), sortOrder: i + j });
        }
      });
      await writeWithTimeout(batch.commit());
      console.info(`[Firestore] Đã đưa ${Math.min(i + 400, items.length)}/${items.length} mục "${collectionName}" lên Firestore`);
    }
  }
  seededCollections.add(collectionName);
}

/** Mục mới thêm (chưa có sortOrder) lên đầu theo thời gian, còn lại giữ thứ tự gốc */
function compareItems(a, b) {
  const ao = typeof a.sortOrder === "number", bo = typeof b.sortOrder === "number";
  if (ao && bo) return a.sortOrder - b.sortOrder;
  if (ao !== bo) return ao ? 1 : -1;
  return String(b.createdAt || "").localeCompare(String(a.createdAt || ""));
}

// Bộ nhớ đệm trong phiên: chuyển trang / bấm Back không phải đọc lại Firestore
const CACHE_TTL = 60 * 1000;
const memoryCache = new Map();   // collectionName -> { data, time }
const inflightReads = new Map(); // gộp các lần đọc trùng lúc

function invalidateCache(collectionName) {
  memoryCache.delete(collectionName);
}

/**
 * Lấy danh sách tài liệu từ Collection (Firestore trước, LocalStorage dự phòng)
 */
export async function getCollectionData(collectionName) {
  const cached = memoryCache.get(collectionName);
  if (cached && Date.now() - cached.time < CACHE_TTL) return cached.data.slice();
  if (inflightReads.has(collectionName)) return (await inflightReads.get(collectionName)).slice();

  const req = loadCollectionData(collectionName)
    .then(data => {
      memoryCache.set(collectionName, { data, time: Date.now() });
      return data;
    })
    .finally(() => inflightReads.delete(collectionName));
  inflightReads.set(collectionName, req);
  return (await req).slice();
}

async function loadCollectionData(collectionName) {
  if (isFirestoreReady()) {
    try {
      const snap = await withTimeout(getDocs(collection(db, collectionName)), FIRESTORE_READ_TIMEOUT, "Firestore fetch timeout");
      if (snap && !snap.empty) {
        // id của tài liệu Firestore luôn được ưu tiên (đặt sau dữ liệu)
        const list = snap.docs.map(d => ({ ...d.data(), id: d.id }));
        list.sort(compareItems);
        writeLocalList(collectionName, list); // cập nhật bản dự phòng theo dữ liệu chung
        console.info(`[Firestore] Đọc "${collectionName}" từ Firestore: ${list.length} mục`);
        return list;
      }
      console.info(`[Firestore] Collection "${collectionName}" trên Firestore đang trống → dùng dữ liệu mẫu/trình duyệt`);
    } catch (err) {
      console.warn(`[Firestore] Không đọc được "${collectionName}" (${err.code || err.message}) → dùng dữ liệu trong trình duyệt`);
    }
  }

  // Fallback từ LocalStorage hoặc dữ liệu mẫu
  const local = readLocalList(collectionName);
  if (local) return local;

  const defaultItems = DEFAULT_COLLECTIONS[collectionName] || [];
  if (defaultItems.length > 0) writeLocalList(collectionName, defaultItems);
  return defaultItems;
}

/**
 * Lấy một mục theo ID
 */
export async function getItemById(collectionName, id) {
  const list = await getCollectionData(collectionName);
  return list.find(item => item.id === id) || null;
}

/**
 * Thêm một mục vào Collection
 */
export async function addCollectionItem(collectionName, itemData) {
  const newItem = {
    ...itemData,
    id: itemData.id || `custom-${Date.now()}`,
    createdAt: new Date().toISOString()
  };

  if (isFirestoreReady()) {
    try {
      await ensureFirestoreSeeded(collectionName);
      await writeWithTimeout(setDoc(doc(db, collectionName, String(newItem.id)), toFirestoreData(newItem)));
      console.info(`[Firestore] Đã thêm "${collectionName}/${newItem.id}"`);
    } catch (err) {
      notifySyncError("Thêm dữ liệu", err);
    }
  }

  const list = readLocalList(collectionName) || [...(DEFAULT_COLLECTIONS[collectionName] || [])];
  list.unshift(newItem);
  writeLocalList(collectionName, list);
  invalidateCache(collectionName);
  window.dispatchEvent(new CustomEvent("vietnam_data_changed", { detail: { collectionName, action: "add", item: newItem } }));
  return newItem;
}

/**
 * Cập nhật một mục trong Collection
 */
export async function updateCollectionItem(collectionName, id, updateData) {
  const list = readLocalList(collectionName) || [...(DEFAULT_COLLECTIONS[collectionName] || [])];
  const index = list.findIndex(i => i.id === id);
  const merged = { ...(index !== -1 ? list[index] : {}), ...updateData, id, updatedAt: new Date().toISOString() };

  if (isFirestoreReady()) {
    try {
      await ensureFirestoreSeeded(collectionName);
      // merge: true -> tạo mới nếu tài liệu chưa tồn tại, không báo lỗi "No document to update"
      await writeWithTimeout(setDoc(doc(db, collectionName, String(id)), toFirestoreData(merged), { merge: true }));
      console.info(`[Firestore] Đã cập nhật "${collectionName}/${id}"`);
    } catch (err) {
      notifySyncError("Cập nhật dữ liệu", err);
    }
  }

  if (index !== -1) list[index] = merged; else list.unshift(merged);
  writeLocalList(collectionName, list);
  invalidateCache(collectionName);
  window.dispatchEvent(new CustomEvent("vietnam_data_changed", { detail: { collectionName, action: "update", item: merged } }));
  return merged;
}

/**
 * Xóa một mục khỏi Collection
 */
export async function deleteCollectionItem(collectionName, id) {
  if (isFirestoreReady()) {
    try {
      await ensureFirestoreSeeded(collectionName);
      await writeWithTimeout(deleteDoc(doc(db, collectionName, String(id))));
      console.info(`[Firestore] Đã xóa "${collectionName}/${id}"`);
    } catch (err) {
      notifySyncError("Xóa dữ liệu", err);
    }
  }

  let list = readLocalList(collectionName) || [...(DEFAULT_COLLECTIONS[collectionName] || [])];
  list = list.filter(i => i.id !== id);
  writeLocalList(collectionName, list);
  invalidateCache(collectionName);
  window.dispatchEvent(new CustomEvent("vietnam_data_changed", { detail: { collectionName, action: "delete", id } }));
  return true;
}

/**
 * Quản lý Yêu thích (Favorites)
 */
export async function toggleFavorite(itemType, itemId, itemTitle) {
  const favorites = JSON.parse(localStorage.getItem("vn_favorites") || "[]");
  const existsIndex = favorites.findIndex(f => f.itemType === itemType && f.itemId === itemId);
  let isSaved = false;

  if (existsIndex !== -1) {
    favorites.splice(existsIndex, 1);
    isSaved = false;
  } else {
    favorites.unshift({
      id: `fav-${Date.now()}`,
      itemType,
      itemId,
      itemTitle: itemTitle || "",
      addedAt: new Date().toLocaleDateString("vi-VN")
    });
    isSaved = true;
  }

  localStorage.setItem("vn_favorites", JSON.stringify(favorites));

  // Nếu đã kết nối Firestore, đồng bộ favorites
  if (!isPlaceholderConfig && db) {
    try {
      const favRef = doc(db, "favorites", `${itemType}_${itemId}`);
      if (isSaved) {
        await setDoc(favRef, { itemType, itemId, itemTitle, addedAt: new Date().toISOString() });
      } else {
        await deleteDoc(favRef);
      }
    } catch (err) {
      console.warn("Firestore favorite sync error:", err.message);
    }
  }

  return isSaved;
}

export function isItemFavorited(itemType, itemId) {
  const favorites = JSON.parse(localStorage.getItem("vn_favorites") || "[]");
  return favorites.some(f => f.itemType === itemType && f.itemId === itemId);
}

export function getFavorites() {
  const favorites = JSON.parse(localStorage.getItem("vn_favorites") || "[]");
  return favorites.map(f => ({
    id: f.itemId || f.id,
    type: f.itemType || f.type || "destination",
    title: f.itemTitle || f.title || "Địa điểm khám phá",
    addedAt: f.addedAt
  }));
}