/**
 * Multi-language (i18n) Engine for Vietnam Travel, Food & Culture
 * Hỗ trợ chuyển đổi ngôn ngữ toàn diện:
 * - 🇻🇳 Tiếng Việt (vi)
 * - 🇬🇧 English (en)
 * - 🇫🇷 Français (fr)
 * - 🇯🇵 日本語 (ja)
 * - 🇨🇳 中文 (zh)
 * - 🇰🇷 한국어 (ko)
 */

import { PHRASES, PATTERNS } from "./i18n-phrases.js";

export const SUPPORTED_LANGS = {
  vi: { code: "vi", name: "Tiếng Việt", nativeName: "Tiếng Việt", flag: "VN" },
  en: { code: "en", name: "English", nativeName: "English", flag: "EN" },
  fr: { code: "fr", name: "French", nativeName: "Français", flag: "FR" },
  ja: { code: "ja", name: "Japanese", nativeName: "日本語", flag: "JA" },
  zh: { code: "zh", name: "Chinese", nativeName: "中文", flag: "ZH" },
  ko: { code: "ko", name: "Korean", nativeName: "한국어", flag: "KO" }
};

export const translations = {
  vi: {
    // Brand
    brand_title: "VietExplore",
    brand_tagline: "Du Lịch • Ẩm Thực • Văn Hóa",

    // Navigation
    nav_home: "Trang chủ",
    nav_destinations: "Điểm đến",
    nav_foods: "Ẩm thực",
    nav_restaurants: "Quán ăn",
    nav_culture: "Văn hóa",
    nav_itinerary: "Lịch trình",
    nav_map: "Bản đồ",
    nav_blog: "Góc chia sẻ",
    nav_account_profile: "Xem hồ sơ tài khoản",
    nav_login: "Đăng nhập",
    nav_register: "Đăng ký",
    nav_logout: "Đăng xuất",
    nav_admin: "Quản trị",
    nav_my_profile: "Xem hồ sơ tài khoản",

    // Theme & Lang
    theme_toggle_title: "Đổi giao diện Sáng / Tối",
    theme_light: "Sáng",
    theme_dark: "Tối",
    theme_switched_light: "Đã chuyển sang giao diện Sáng",
    theme_switched_dark: "Đã chuyển sang giao diện Tối",
    lang_widget_title: "Chọn ngôn ngữ",
    lang_switched: "Đã chuyển đổi ngôn ngữ sang",
    ai_chat_btn: "Tư vấn AI",
    ai_chat_tooltip: "Trợ lý Du lịch AI VietExplore",

    // Common actions & buttons
    btn_search: "Tìm kiếm",
    btn_explore: "Khám phá ngay",
    btn_explore_now: "Khám phá ngay",
    btn_view_all: "Xem tất cả",
    btn_details: "Xem chi tiết",
    btn_add_itinerary: "Thêm vào Lịch Trình",
    btn_save_favorite: "Lưu Yêu thích",
    btn_saved_favorite: "Đã lưu Yêu thích",
    btn_directions: "Chỉ đường Google Maps",
    btn_open_gmap: "Xem trên Google Maps",
    btn_reset: "Làm mới",
    btn_save: "Lưu lại",
    btn_close: "Đóng",
    btn_delete: "Xóa",
    btn_edit: "Sửa",
    btn_add: "Thêm mới",
    btn_filter: "Lọc",
    btn_share: "Chia sẻ",
    btn_read_more: "Đọc tiếp",
    btn_back: "Quay lại",

    // Hero & Home Section Tags
    hero_badge: "Cẩm Nang Du Lịch Số 1 Việt Nam",
    search_placeholder: "Hạ Long, Hội An, Phở bò, Tràng An...",
    search_label_dest: "Điểm đến hoặc món ăn",
    search_label_region: "Vùng miền",
    search_label_exp: "Trải nghiệm",
    search_region_all: "Toàn bộ 3 miền",
    trending_label: "Điểm đến thịnh hành:",
    filter_all_regions: "Tất cả vùng miền",
    filter_north: "Miền Bắc",
    filter_central: "Miền Trung",
    filter_south: "Miền Nam",
    filter_all_cats: "Tất cả danh mục",
    cat_destinations: "Điểm đến du lịch",
    cat_foods: "Ẩm thực đặc sản",
    cat_restaurants: "Quán ăn ngon",
    cat_culture: "Văn hóa & Di sản",

    // Hero Slider Slides
    hero_s1_tag: "Vịnh Hạ Long, Quảng Ninh • Kỳ quan thiên nhiên thế giới",
    hero_s1_title: "Khám Phá Vẻ Đẹp Kỳ Vĩ Non Sông Việt Nam",
    hero_s1_desc: "Hàng ngàn hòn đảo đá vôi nhấp nhô giữa vịnh biển ngọc bích, cùng nét đẹp văn hóa và ẩm thực 63 tỉnh thành đang chờ đón bạn.",
    hero_s2_tag: "Phố Cổ Hội An, Quảng Nam • Di sản văn hóa UNESCO",
    hero_s2_title: "Đèn Lồng Phố Cổ & Hương Vị Xứ Quảng",
    hero_s2_desc: "Thả hồn bên dòng sông Hoài thơ mộng, dạo bước qua những ngõ rêu phong và thưởng thức mì Quảng, cao lầu nức tiếng.",
    hero_s3_tag: "Mù Cang Chải & Sa Pa • Mùa vàng Tây Bắc",
    hero_s3_title: "Bản Hòa Ca Núi Rừng Kỳ Vĩ",
    hero_s3_desc: "Chiêm ngưỡng dải sóng lúa bậc thang tầng tầng lớp lớp uốn lượn lưng chừng mây và sắc màu thổ cẩm đồng bào vùng cao.",
    hero_s4_tag: "Cầu Vàng Bà Nà Hills, Đà Nẵng • Điểm đến biểu tượng",
    hero_s4_title: "Thành Phố Đáng Sống Bên Bờ Biển Đông",
    hero_s4_desc: "Sự kết hợp hoàn hảo giữa những công trình kiến trúc ấn tượng, bãi biển Mỹ Khê trong xanh và nhịp sống hiện đại hiền hòa.",
    hero_s5_tag: "Tràng An – Tam Cốc, Ninh Bình • Di sản hỗn hợp thế giới",
    hero_s5_title: "Bức Tranh Thủy Mặc Cố Đô Ngàn Năm",
    hero_s5_desc: "Thong dong trên chiếc thuyền nan xuôi dòng sông Ngô Đồng qua các hang động kỳ ảo và trầm tích lịch sử triều Đinh - Lê.",

    // 3 Regions Home Section
    sec_regions_tag: "Khám Phá Theo Vùng Miền",
    sec_regions_title: "Ba Miền Tinh Hoa – Hội Tụ Bản Sắc",
    sec_regions_subtitle: "Mỗi vùng miền mang một dáng vẻ, hương vị ẩm thực và câu chuyện văn hóa độc đáo riêng biệt.",
    region_north_title: "Miền Bắc – Cội Nguồn Di Sản",
    region_north_desc: "Thủ đô nghìn năm văn hiến, non nước Tràng An, vịnh Hạ Long kỳ vĩ và những cung đường ruộng bậc thang Tây Bắc thơ mộng.",
    region_north_btn: "Xem 25+ Điểm đến",
    region_central_title: "Miền Trung – Con Đường Di Sản",
    region_central_desc: "Cố đô Huế trầm mặc, phố cổ Hội An rực rỡ đèn lồng, hang động Phong Nha kỳ ảo và bờ biển xanh ngọc trải dài tít tắp.",
    region_central_btn: "Xem 20+ Điểm đến",
    region_south_title: "Miền Nam – Năng Động & Hào Sảng",
    region_south_desc: "Sài Gòn hoa lệ hiện đại, sông nước miền Tây miệt vườn cây trái sum suê, và thiên đường đảo ngọc Phú Quốc biển xanh cát trắng.",
    region_south_btn: "Xem 18+ Điểm đến",

    // Featured Sections
    sec_destinations_tag: "Đi Đâu?",
    sec_destinations_title: "Điểm Đến Du Lịch Hàng Đầu",
    sec_destinations_btn: "Xem tất cả địa điểm →",
    sec_foods_tag: "Ăn Gì?",
    sec_foods_title: "Tinh Hoa Ẩm Thực Việt",
    sec_foods_subtitle: "Được vinh danh trên bản đồ ẩm thực thế giới với hương vị cân bằng âm dương tinh tế.",
    sec_foods_btn: "Xem tất cả món ngon →",
    sec_culture_tag: "Hiểu Gì?",
    sec_culture_title: "Di Sản & Bản Sắc Dân Tộc",
    sec_culture_subtitle: "Khám phá chiều sâu ngàn năm lịch sử, lễ hội truyền thống và làng nghề tài hoa.",
    sec_culture_btn: "Xem di sản văn hóa →",
    sec_blog_tag: "Góc Chia Sẻ",
    sec_blog_title: "Cẩm Nang & Trải Nghiệm Du Lịch",
    sec_blog_btn: "Tất cả bài viết →",

    // Google Maps Home Section (Matches User's Screen)
    sec_map_tag: "Bản Đồ Google Maps",
    sec_map_title: "Bản Đồ Trực Quan 63 Tỉnh Thành",
    sec_map_desc: "Định vị chính xác danh lam thắng cảnh, di sản thế giới và quán ăn ngon trên nền tảng Google Maps thực tế. Dễ dàng đổi góc nhìn, phóng to chi tiết từng con phố hoặc xem ảnh chụp vệ tinh.",
    quick_dest_title: "CHỌN NHANH ĐIỂM ĐẾN:",
    sec_map_open: "Mở bản đồ Google Maps toàn màn hình →",
    sec_map_app: "Xem trên Google Maps App ↗",

    // Quick Destination Chips
    dest_ha_long: "Vịnh Hạ Long",
    dest_hoi_an: "Hội An",
    dest_ninh_binh: "Ninh Bình",
    dest_da_nang: "Đà Nẵng",
    dest_ha_noi: "Hà Nội",
    dest_hcm: "TP. Hồ Chí Minh",
    dest_phu_quoc: "Phú Quốc",
    dest_sa_pa: "Sa Pa",
    dest_hue: "Huế",

    // Smart Planner Callout Banner
    banner_itinerary_badge: "Lên Kế Hoạch Thông Minh",
    banner_itinerary_title: "Lên Kế Hoạch Chuyến Đi Dễ Dàng",
    banner_itinerary_desc: "Tự do thiết kế lịch trình theo ngày, chọn lọc các điểm tham quan đặc sắc, quán ăn ngon và tính toán chi phí chuyến đi phù hợp nhất với bạn.",
    banner_itinerary_btn: "Bắt đầu lên lịch trình",
    banner_popular_routes: "Lộ trình phổ biến",
    banner_routes_stats: "Cẩm nang tuyển chọn từ kinh nghiệm thực tế của người dân bản địa 3 miền.",

    // Destinations Page
    dest_page_title: "Điểm Đến Du Lịch Việt Nam",
    dest_page_sub: "Khám phá trọn vẹn non sông gấm vóc từ đỉnh Fansipan kỳ vĩ, vịnh Hạ Long kỳ quan đến miền sông nước Cửu Long thơ mộng.",
    dest_search_placeholder: "Tìm theo tên điểm đến, tỉnh thành (Hà Nội, Đà Nẵng, Phú Quốc...)",
    pill_all_types: "Tất cả loại hình",
    pill_danh_lam: "Danh lam thắng cảnh",
    pill_di_tich: "Di tích lịch sử",
    pill_bien_dao: "Biển đảo",
    pill_nui_rung: "Núi rừng Tây Bắc",
    pill_check_in: "Điểm Check-in đẹp",
    pill_vui_choi: "Khu vui chơi",
    sort_highest_rating: "Đánh giá cao nhất",
    sort_most_popular: "Lượt quan tâm nhiều",
    sort_price_asc: "Giá vé: Thấp → Cao",
    sort_price_desc: "Giá vé: Cao → Thấp",

    // Foods Page
    food_page_title: "Tinh Hoa Ẩm Thực Việt Nam",
    food_page_sub: "Hành trình vị giác đậm đà bản sắc: từ phong vị thanh tao miền Bắc, vị cay nồng đậm đà miền Trung đến sự ngọt ngào phóng khoáng của miền Nam.",
    food_search_placeholder: "Tìm tên món ăn, đặc sản (Phở, Cơm tấm, Mì Quảng...)",
    pill_all_foods: "Tất cả món",
    pill_traditional: "Món truyền thống",
    pill_street_food: "Ẩm thực đường phố",
    pill_famous_specialty: "Đặc sản nức tiếng",
    pill_coffee_drinks: "Cà phê & Đồ uống",
    pill_seasonal_foods: "Món ngon theo mùa",

    // Restaurants Page
    restaurant_badge: "Địa Điểm Ăn Uống",
    restaurant_page_title: "Quán Ăn Ngon & Địa Chỉ Chuẩn Vị",
    restaurant_page_sub: "Địa chỉ những quán ăn gia truyền lâu đời, tiệm ăn vỉa hè nức tiếng và không gian ẩm thực đậm nét văn hóa Việt.",
    restaurant_search_placeholder: "Tìm tên quán, món chuyên hoặc địa chỉ (Phở Thìn, Bát Đàn, Hội An...)",
    all_provinces: "Tất cả tỉnh thành",
    all_ratings: "Tất cả đánh giá",
    from_rating_45: "Từ 4.5 ⭐ trở lên",
    from_rating_40: "Từ 4.0 ⭐ trở lên",
    sort_nearest: "Gần tôi nhất",
    sort_most_voted: "Lượt bình chọn nhiều",

    // Culture Page
    culture_page_title: "Di Sản & Bản Sắc Văn Hóa Việt Nam",
    culture_page_sub: "Tôn vinh hồn cốt dân tộc: từ làn điệu quan họ, nhã nhạc cung đình, không gian cồng chiêng Tây Nguyên đến các làng nghề gốm, lụa hàng trăm năm tuổi.",
    culture_search_placeholder: "Tìm kiếm lễ hội, làng nghề, di sản (Bát Tràng, Giỗ Tổ, Quan họ...)",
    pill_festivals: "Lễ hội truyền thống",
    pill_craft_villages: "Làng nghề thủ công",
    pill_folk_arts: "Nghệ thuật dân gian",
    pill_world_heritage: "Di sản thế giới",
    pill_customs: "Phong tục & Tập quán",
    pill_costumes: "Trang phục truyền thống",
    pill_beliefs: "Tín ngưỡng",

    // Map Page
    map_page_heading: "Bản Đồ Khám Phá Việt Nam",
    map_page_sub: "Định vị danh thắng, ẩm thực chuẩn vị và di sản văn hóa 63 tỉnh thành trên nền tảng bản đồ tương tác siêu tốc & Google Maps thực tế",
    map_cat_all: "Tất cả (3 miền)",
    map_cat_dest: "Điểm du lịch",
    map_cat_food: "Quán ăn ngon",
    map_cat_cult: "Di sản văn hóa",
    map_search_placeholder: "Tìm tên điểm đến, quán ăn, tỉnh thành...",
    map_region_all: "Toàn quốc",
    map_list_title: "Danh sách địa điểm",
    map_loading: "Đang tải dữ liệu bản đồ...",
    map_mode_label: "Chế độ bản đồ:",
    map_mode_fast: "Bản đồ Siêu Tốc",
    map_mode_satellite: "Google Maps Vệ Tinh",

    // Itinerary Page
    itinerary_page_badge: "Đi Thế Nào?",
    itinerary_page_title: "Lập Kế Hoạch & Lịch Trình Du Lịch",
    itinerary_page_sub: "Tự do sắp xếp điểm đến, ẩm thực và trải nghiệm văn hóa theo từng ngày, tự động tính tổng ngân sách hoặc nhờ Trợ lý AI lên kế hoạch chỉ với 1 chạm.",
    trip_name_label: "Tên chuyến đi",
    trip_dest_label: "Điểm đến chính",
    total_cost_label: "Tổng chi phí dự kiến",
    itinerary_reset: "Làm mới",
    itinerary_save: "Lưu lịch trình",
    itinerary_days_title: "Các ngày trong hành trình",
    add_day_btn: "Thêm ngày mới",
    ai_plan_btn: "Lên kế hoạch với AI",

    // Blog Page
    blog_page_title: "Cẩm Nang & Trải Nghiệm Du Lịch",
    blog_page_sub: "Những câu chuyện hành trình, kinh nghiệm du lịch tự túc, đánh giá thực tế và bí quyết khám phá Việt Nam trọn vẹn nhất.",
    blog_search_placeholder: "Tìm kiếm bài viết, cẩm nang, bí kíp du lịch...",

    // Auth & Accounts
    auth_login_title: "Đăng Nhập",
    auth_login_subtitle: "Chào mừng bạn quay trở lại với nền tảng VietExplore",
    auth_register_title: "Đăng Ký Tài Khoản",
    auth_register_subtitle: "Khởi đầu hành trình cùng VietExplore – Khám phá dải đất chữ S",
    auth_email: "Email",
    auth_password: "Mật khẩu",
    auth_password_hint: "Mật khẩu (tối thiểu 6 ký tự)",
    auth_full_name: "Họ và tên của bạn",
    auth_btn_login: "Đăng nhập ngay",
    auth_btn_register: "Tạo tài khoản ngay",
    auth_no_account: "Chưa có tài khoản?",
    auth_register_free: "Đăng ký miễn phí",
    auth_has_account: "Đã có tài khoản?",
    auth_login_here: "Đăng nhập tại đây",
    auth_show_pass: "Hiện/ẩn mật khẩu",
    auth_view_guest: "Khách",

    // Profile & Guest vs User
    profile_title: "Trang Cá Nhân & Bộ Sưu Tập",
    profile_guest_title: "Thông Tin Khách Thăm Quan",
    profile_guest_badge: "Khách Vãng Lai",
    profile_member_badge: "Thành viên",
    profile_admin_badge: "Quản trị viên",
    profile_tab_fav: "Yêu thích đã lưu",
    profile_tab_itin: "Lịch trình của tôi",
    profile_tab_compare: "Xem hồ sơ tài khoản",
    profile_preview_guest: "Góc nhìn Khách vãng lai",
    profile_preview_member: "Chế độ Thành viên",
    compare_title: "Bảng So Sánh Quyền Lợi: Khách vs Thành Viên",

    // Dynamic Item Card Labels
    card_explore_btn: "Khám phá →",
    card_food_btn: "Xem quán ngon →",
    card_culture_btn: "Xem chi tiết →",
    price_free: "Miễn phí",
    all_year_round: "Quanh năm",
    loading_dest_text: "Đang cập nhật địa điểm nổi bật...",
    loading_food_text: "Đang cập nhật món ngon đặc sản...",
    loading_cult_text: "Đang cập nhật di sản văn hóa...",
    loading_post_text: "Đang cập nhật bài viết mới...",

    // Footer
    footer_desc: "Nền tảng cẩm nang du lịch, ẩm thực và văn hóa Việt Nam toàn diện, kết nối du khách đến với vẻ đẹp của 63 tỉnh thành.",
    footer_quick_links: "Khám Phá Nhanh",
    footer_regions: "Vùng Miền Du Lịch",
    footer_community: "Cộng Đồng & Tiện Ích",
    footer_copyright: "© 2026 VietExplore. Tôn vinh danh lam thắng cảnh và di sản văn hóa Việt Nam."
  },

  en: {
    // Brand
    brand_title: "VietExplore",
    brand_tagline: "Travel • Cuisine • Culture",

    // Navigation
    nav_home: "Home",
    nav_destinations: "Destinations",
    nav_foods: "Cuisine",
    nav_restaurants: "Restaurants",
    nav_culture: "Culture",
    nav_itinerary: "Itinerary",
    nav_map: "Maps",
    nav_blog: "Travel Stories",
    nav_login: "Sign In",
    nav_register: "Register",
    nav_logout: "Sign Out",
    nav_admin: "Admin",
    nav_my_profile: "Profile",

    // Theme & Lang
    theme_toggle_title: "Toggle Light / Dark theme",
    theme_light: "Light",
    theme_dark: "Dark",
    theme_switched_light: "Switched to Light mode",
    theme_switched_dark: "Switched to Dark mode",
    lang_widget_title: "Select Language",
    lang_switched: "Language changed to",
    ai_chat_btn: "AI Assistant",
    ai_chat_tooltip: "VietExplore AI Travel Assistant",

    // Common actions & buttons
    btn_search: "Search",
    btn_explore: "Explore Now",
    btn_explore_now: "Explore Now",
    btn_view_all: "View All",
    btn_details: "View Details",
    btn_add_itinerary: "Add to Itinerary",
    btn_save_favorite: "Save Favorite",
    btn_saved_favorite: "Saved to Favorites",
    btn_directions: "Google Maps Directions",
    btn_open_gmap: "Open in Google Maps",
    btn_reset: "Reset",
    btn_save: "Save",
    btn_close: "Close",
    btn_delete: "Delete",
    btn_edit: "Edit",
    btn_add: "Add New",
    btn_filter: "Filter",
    btn_share: "Share",
    btn_read_more: "Read More",
    btn_back: "Back",

    // Hero & Home Section Tags
    hero_badge: "#1 Vietnam Travel & Heritage Guide",
    search_placeholder: "Ha Long, Hoi An, Pho bo, Trang An...",
    search_label_dest: "Destination or food",
    search_label_region: "Region",
    search_label_exp: "Experience",
    search_region_all: "All 3 Regions",
    trending_label: "Trending destinations:",
    filter_all_regions: "All Regions",
    filter_north: "North Vietnam",
    filter_central: "Central Vietnam",
    filter_south: "South Vietnam",
    filter_all_cats: "All Categories",
    cat_destinations: "Destinations",
    cat_foods: "Specialty Foods",
    cat_restaurants: "Restaurants",
    cat_culture: "Culture & Heritage",

    // Hero Slider Slides
    hero_s1_tag: "Ha Long Bay, Quang Ninh • World Natural Wonder",
    hero_s1_title: "Discover the Majestic Beauty of Vietnam",
    hero_s1_desc: "Thousands of towering limestone karsts emerging from emerald waters, with vibrant culture and cuisine across 63 provinces awaiting you.",
    hero_s2_tag: "Hoi An Ancient Town, Quang Nam • UNESCO World Heritage",
    hero_s2_title: "Lanterns in Ancient Alleys & Central Flavors",
    hero_s2_desc: "Stroll along the poetic Hoai River, explore mossy historic alleys, and savor world-famous Mi Quang noodles and Cao Lau.",
    hero_s3_tag: "Mu Cang Chai & Sa Pa • Golden Northwest Season",
    hero_s3_title: "Majestic Mountain & Forest Harmony",
    hero_s3_desc: "Gaze upon endless terraced rice fields rippling like waves amidst mist and the vibrant textiles of highland ethnic groups.",
    hero_s4_tag: "Golden Bridge Ba Na Hills, Da Nang • Iconic Landmark",
    hero_s4_title: "The Most Livable City by the East Sea",
    hero_s4_desc: "A stunning blend of iconic architecture, crystal-clear beaches like My Khe, and a welcoming, peaceful modern rhythm.",
    hero_s5_tag: "Trang An – Tam Coc, Ninh Binh • World Mixed Heritage",
    hero_s5_title: "A Living Ink-Wash Painting of the Ancient Capital",
    hero_s5_desc: "Glide peacefully on a traditional sampan down the Ngo Dong River through mystical caves and historic royal relics.",

    // 3 Regions Home Section
    sec_regions_tag: "Explore by Region",
    sec_regions_title: "Three Regions of Vietnam – Converging Identities",
    sec_regions_subtitle: "Each region features a distinctive landscape, flavorful culinary identity, and rich cultural tapestry.",
    region_north_title: "North Vietnam – The Cradle of Heritage",
    region_north_desc: "A thousand-year-old capital, Trang An landscapes, majestic Ha Long Bay, and poetic terraced rice fields in the Northwest.",
    region_north_btn: "Explore 25+ Places",
    region_central_title: "Central Vietnam – The Heritage Road",
    region_central_desc: "Poetic imperial Hue, lantern-lit Hoi An, mythical Phong Nha caves, and endless stretches of turquoise coastline.",
    region_central_btn: "Explore 20+ Places",
    region_south_title: "South Vietnam – Dynamic & Generous",
    region_south_desc: "Vibrant modern Saigon, lush fruit orchards of the Mekong Delta, and paradise island Phu Quoc with crystal waters.",
    region_south_btn: "Explore 18+ Places",

    // Featured Sections
    sec_destinations_tag: "Where to Go?",
    sec_destinations_title: "Top Travel Destinations",
    sec_destinations_btn: "View All Places →",
    sec_foods_tag: "What to Eat?",
    sec_foods_title: "Essence of Vietnamese Cuisine",
    sec_foods_subtitle: "Acclaimed on the global culinary stage with its exquisite yin-yang balance and fresh herbs.",
    sec_foods_btn: "Explore All Dishes →",
    sec_culture_tag: "Heritage",
    sec_culture_title: "National Heritage & Identity",
    sec_culture_subtitle: "Uncover thousand-year traditions, vibrant historic festivals, and renowned artisan handicraft villages.",
    sec_culture_btn: "Explore Culture Treasury →",
    sec_blog_tag: "Community",
    sec_blog_title: "Travel Experiences & Insights",
    sec_blog_btn: "View All Articles →",

    // Google Maps Home Section (Matches User's Screen)
    sec_map_tag: "Google Maps Explorer",
    sec_map_title: "Interactive Visual Map of 63 Provinces",
    sec_map_desc: "Accurately locate famous landscapes, world heritage sites, and authentic local eateries on live Google Maps. Easily rotate views, zoom into individual streets, or switch to satellite imagery.",
    quick_dest_title: "QUICK DESTINATION SELECT:",
    sec_map_open: "Open Fullscreen Google Maps →",
    sec_map_app: "View on Google Maps App ↗",

    // Quick Destination Chips
    dest_ha_long: "Ha Long Bay",
    dest_hoi_an: "Hoi An",
    dest_ninh_binh: "Ninh Binh",
    dest_da_nang: "Da Nang",
    dest_ha_noi: "Hanoi",
    dest_hcm: "Ho Chi Minh City",
    dest_phu_quoc: "Phu Quoc",
    dest_sa_pa: "Sa Pa",
    dest_hue: "Hue",

    // Smart Planner Callout Banner
    banner_itinerary_badge: "Smart Travel Planner",
    banner_itinerary_title: "Create Your Vietnam Trip Easily",
    banner_itinerary_desc: "Design daily itineraries, handpick top attractions, authentic local dishes, and manage estimated budgets easily.",
    banner_itinerary_btn: "Start Planning Itinerary Now",
    banner_popular_routes: "Popular Itineraries",
    banner_routes_stats: "Curated guides based on real local recommendations across all 3 regions.",

    // Destinations Page
    dest_page_title: "Vietnam Travel Destinations",
    dest_page_sub: "Experience the breadth of Vietnam from Fansipan peak to Ha Long Bay and the serene Mekong River Delta.",
    dest_search_placeholder: "Search by destination name, province (Hanoi, Da Nang, Phu Quoc...)",
    pill_all_types: "All Types",
    pill_danh_lam: "Scenic Landscapes",
    pill_di_tich: "Historical Sites",
    pill_bien_dao: "Islands & Beaches",
    pill_nui_rung: "Northwest Mountains",
    pill_check_in: "Top Photo Spots",
    pill_vui_choi: "Theme Parks & Fun",
    sort_highest_rating: "Highest Rated",
    sort_most_popular: "Most Popular",
    sort_price_asc: "Ticket Price: Low → High",
    sort_price_desc: "Ticket Price: High → Low",

    // Foods Page
    food_page_title: "Essence of Vietnamese Food",
    food_page_sub: "A rich culinary odyssey: subtle northern broths, spicy vibrant central feasts, and sweet comforting southern flavors.",
    food_search_placeholder: "Search dishes or specialties (Pho, Com Tam, Mi Quang...)",
    pill_all_foods: "All Dishes",
    pill_traditional: "Traditional Dishes",
    pill_street_food: "Street Food",
    pill_famous_specialty: "Famous Specialties",
    pill_coffee_drinks: "Coffee & Drinks",
    pill_seasonal_foods: "Seasonal Delicacies",

    // Restaurants Page
    restaurant_badge: "Dining Locations",
    restaurant_page_title: "Authentic Restaurants & Eateries",
    restaurant_page_sub: "Historic family-owned eateries, legendary street food spots, and authentic Vietnamese dining atmospheres.",
    restaurant_search_placeholder: "Search restaurant name, dish, or address...",
    all_provinces: "All Provinces",
    all_ratings: "All Ratings",
    from_rating_45: "From 4.5 ⭐ and up",
    from_rating_40: "From 4.0 ⭐ and up",
    sort_nearest: "Nearest to Me",
    sort_most_voted: "Most Reviewed",

    // Culture Page
    culture_page_title: "Vietnam Culture & Living Heritage",
    culture_page_sub: "Celebrating national soul: Quan Ho folk songs, Hue royal music, Central Highlands gongs, and century-old ceramic villages.",
    culture_search_placeholder: "Search festivals, craft villages, heritage sites...",
    pill_festivals: "Traditional Festivals",
    pill_craft_villages: "Craft Villages",
    pill_folk_arts: "Folk Arts",
    pill_world_heritage: "World Heritage",
    pill_customs: "Customs & Traditions",
    pill_costumes: "Traditional Costumes",
    pill_beliefs: "Folk Beliefs",

    // Map Page
    map_page_heading: "Vietnam Discovery Map",
    map_page_sub: "Locate landmarks, authentic cuisine, and cultural heritage across 63 provinces on live interactive maps and Google Maps.",
    map_cat_all: "All (3 Regions)",
    map_cat_dest: "Attractions",
    map_cat_food: "Food & Dining",
    map_cat_cult: "Heritage",
    map_search_placeholder: "Search destination, restaurant, or city...",
    map_region_all: "Nationwide",
    map_list_title: "Locations List",
    map_loading: "Loading map data...",
    map_mode_label: "Display Mode:",
    map_mode_fast: "Ultra-Fast Map",
    map_mode_satellite: "Google Maps Satellite",

    // Itinerary Page
    itinerary_page_badge: "How to Travel?",
    itinerary_page_title: "Trip Planner & Daily Itinerary",
    itinerary_page_sub: "Organize sights, food, and culture by day, automatically estimate trip costs, or generate an AI itinerary with 1 click.",
    trip_name_label: "Trip Name",
    trip_dest_label: "Primary Destination",
    total_cost_label: "Estimated Total Cost",
    itinerary_reset: "Reset",
    itinerary_save: "Save Itinerary",
    itinerary_days_title: "Itinerary Days",
    add_day_btn: "Add Day",
    ai_plan_btn: "Plan with AI",

    // Blog Page
    blog_page_title: "Travel Guides & Experiences",
    blog_page_sub: "Travel stories, self-guided trip itineraries, genuine reviews, and practical tips for exploring Vietnam.",
    blog_search_placeholder: "Search travel articles and guidebooks...",

    // Auth & Accounts
    auth_login_title: "Sign In",
    auth_login_subtitle: "Welcome back to the VietExplore platform",
    auth_register_title: "Create Account",
    auth_register_subtitle: "Start your journey with VietExplore – Discover Vietnam",
    auth_email: "Email",
    auth_password: "Password",
    auth_password_hint: "Password (min 6 characters)",
    auth_full_name: "Your Full Name",
    auth_btn_login: "Sign In Now",
    auth_btn_register: "Create Account Now",
    auth_no_account: "Don't have an account?",
    auth_register_free: "Register for free",
    auth_has_account: "Already have an account?",
    auth_login_here: "Sign in here",
    auth_show_pass: "Show/hide password",
    auth_view_guest: "Guest",

    // Profile & Guest vs User
    profile_title: "Profile & Collections",
    profile_guest_title: "Visitor Information",
    profile_guest_badge: "Guest Visitor",
    profile_member_badge: "Official Member",
    profile_admin_badge: "Administrator (Admin)",
    profile_tab_fav: "Saved Favorites",
    profile_tab_itin: "My Itineraries",
    profile_tab_compare: "Guest vs User Info",
    profile_preview_guest: "Guest View Preview",
    profile_preview_member: "Member Mode",
    compare_title: "Privilege Comparison: Guest vs Registered Member",

    // Dynamic Item Card Labels
    card_explore_btn: "Explore →",
    card_food_btn: "View Eateries →",
    card_culture_btn: "View Details →",
    price_free: "Free",
    all_year_round: "All Year",
    loading_dest_text: "Loading top destinations...",
    loading_food_text: "Loading culinary dishes...",
    loading_cult_text: "Loading cultural heritage...",
    loading_post_text: "Loading travel articles...",

    // Footer
    footer_desc: "A comprehensive guide to Vietnam's travel, food, and culture, connecting explorers to the beauty of all 63 provinces.",
    footer_quick_links: "Quick Links",
    footer_regions: "Travel Regions",
    footer_community: "Community & Tools",
    footer_copyright: "© 2026 VietExplore. Honoring Vietnamese heritage, beauty, and cuisine."
  },

  fr: {
    brand_title: "VietExplore",
    brand_tagline: "Voyage • Gastronomie • Culture",
    nav_home: "Accueil",
    nav_destinations: "Destinations",
    nav_foods: "Gastronomie",
    nav_restaurants: "Restaurants",
    nav_culture: "Culture",
    nav_itinerary: "Itinéraire",
    nav_map: "Carte",
    nav_blog: "Récits",
    nav_login: "Connexion",
    nav_register: "Inscription",
    nav_logout: "Déconnexion",
    nav_admin: "Admin",
    nav_my_profile: "Profil",

    theme_toggle_title: "Mode Clair / Sombre",
    theme_light: "Clair",
    theme_dark: "Sombre",
    theme_switched_light: "Mode Clair activé",
    theme_switched_dark: "Mode Sombre activé",
    lang_widget_title: "Choisir la langue",
    lang_switched: "Langue changée en",

    btn_search: "Rechercher",
    btn_explore: "Explorer",
    btn_explore_now: "Explorer",
    btn_view_all: "Voir tout",
    btn_details: "Voir les détails",
    btn_add_itinerary: "Ajouter à l'itinéraire",
    btn_save_favorite: "Sauvegarder",
    btn_saved_favorite: "Dans vos favoris",
    btn_directions: "Itinéraire Google Maps",
    btn_open_gmap: "Ouvrir dans Google Maps",
    btn_reset: "Réinitialiser",
    btn_save: "Enregistrer",
    btn_close: "Fermer",
    btn_delete: "Supprimer",
    btn_edit: "Modifier",
    btn_add: "Ajouter",
    btn_filter: "Filtrer",
    btn_share: "Partager",
    btn_read_more: "Lire plus",
    btn_back: "Retour",

    hero_badge: "Guide N°1 du Voyage au Vietnam",
    search_placeholder: "Ha Long, Hoi An, Pho bo, Trang An...",
    search_label_dest: "Destination ou plat",
    search_label_region: "Région",
    search_label_exp: "Expérience",
    search_region_all: "Toutes les 3 régions",
    trending_label: "Destinations tendance:",
    filter_all_regions: "Toutes les régions",
    filter_north: "Nord Vietnam",
    filter_central: "Centre Vietnam",
    filter_south: "Sud Vietnam",
    filter_all_cats: "Toutes les catégories",
    cat_destinations: "Destinations",
    cat_foods: "Spécialités culinaires",
    cat_restaurants: "Restaurants",
    cat_culture: "Culture & Patrimoine",

    hero_s1_tag: "Baie d'Ha Long, Quang Ninh • Merveille naturelle mondiale",
    hero_s1_title: "Découvrez la Beauté Majestueuse du Vietnam",
    hero_s1_desc: "Des milliers de pics karstiques émergeant des eaux émeraude et les richesses de 63 provinces vous attendent.",
    hero_s2_tag: "Vieille ville de Hoi An, Quang Nam • Patrimoine UNESCO",
    hero_s2_title: "Lanternes des Ruelles & Saveurs du Centre",
    hero_s2_desc: "Flânez le long de la rivière Hoai, explorez les ruelles moussues et savourez le fameux Mi Quang et Cao Lau.",
    hero_s3_tag: "Mu Cang Chai & Sa Pa • Saison dorée du Nord-Ouest",
    hero_s3_title: "Harmonie Majestueuse des Montagnes",
    hero_s3_desc: "Admirez les vagues infinies des rizières en terrasses et les couleurs vives des costumes traditionnels.",
    hero_s4_tag: "Pont d'Or Ba Na Hills, Da Nang • Monument emblématique",
    hero_s4_title: "La Ville la Plus Agréable au Bord de la Mer",
    hero_s4_desc: "Une harmonie parfaite entre architecture audacieuse, plage de My Khe et douceur de vivre moderne.",
    hero_s5_tag: "Trang An – Tam Coc, Ninh Binh • Patrimoine mixte mondial",
    hero_s5_title: "Estampe Vivante de l'Ancienne Capitale",
    hero_s5_desc: "Glissez doucement sur une barque le long de la rivière Ngo Dong à travers grottes féeriques et vestiges royaux.",

    sec_regions_tag: "Explorer par Région",
    sec_regions_title: "Trois Régions du Vietnam – Identités Unies",
    sec_regions_subtitle: "Chaque région dévoile des paysages grandioses, des recettes raffinées et une histoire unique.",
    region_north_title: "Nord Vietnam – Berceau du Patrimoine",
    region_north_desc: "Capitale millénaire, paysages de Trang An, baie d'Ha Long et rizières en terrasses poétiques du Nord-Ouest.",
    region_north_btn: "Découvrir 25+ Lieux",
    region_central_title: "Centre Vietnam – La Route du Patrimoine",
    region_central_desc: "Huế impériale, Hoi An aux mille lanternes, grottes de Phong Nha et longues plages turquoise.",
    region_central_btn: "Découvrir 20+ Lieux",
    region_south_title: "Sud Vietnam – Dynamique & Chaleureux",
    region_south_desc: "Saïgon effervescente, vergers luxuriants du delta du Mékong et île paradisiaque de Phu Quoc.",
    region_south_btn: "Découvrir 18+ Lieux",

    sec_destinations_tag: "Où aller?",
    sec_destinations_title: "Meilleures Destinations",
    sec_destinations_btn: "Toutes les destinations →",
    sec_foods_tag: "Que manger?",
    sec_foods_title: "Saveurs d'Exception du Vietnam",
    sec_foods_subtitle: "Célébrée mondialement pour son équilibre parfait entre fraîcheur, herbes aromatiques et tradition.",
    sec_foods_btn: "Tous les délices →",
    sec_culture_tag: "Patrimoine",
    sec_culture_title: "Héritage Culturel Éternel",
    sec_culture_subtitle: "Découvrez des millénaires d'histoire, des fêtes traditionnelles et des villages d'artisans réputés.",
    sec_culture_btn: "Découvrir la culture →",
    sec_blog_tag: "Partages",
    sec_blog_title: "Conseils et Carnets de Voyage",
    sec_blog_btn: "Tous les récits →",

    sec_map_tag: "Carte Google Maps",
    sec_map_title: "Carte Visuelle Interactive des 63 Provinces",
    sec_map_desc: "Localisez précisément les sites remarquables, merveilles UNESCO et adresses gourmandes sur Google Maps en direct.",
    quick_dest_title: "SÉLECTION RAPIDE:",
    sec_map_open: "Ouvrir Google Maps plein écran →",
    sec_map_app: "Voir sur l'application Google Maps ↗",

    dest_ha_long: "Baie d'Ha Long",
    dest_hoi_an: "Hoi An",
    dest_ninh_binh: "Ninh Binh",
    dest_da_nang: "Da Nang",
    dest_ha_noi: "Hanoï",
    dest_hcm: "Hô Chi Minh-Ville",
    dest_phu_quoc: "Phu Quoc",
    dest_sa_pa: "Sa Pa",
    dest_hue: "Huê",

    banner_itinerary_badge: "Planificateur Intelligent",
    banner_itinerary_title: "Créez votre voyage au Vietnam",
    banner_itinerary_desc: "Organisez vos journées, sélectionnez monuments et spécialités culinaires, et maîtrisez votre budget.",
    banner_itinerary_btn: "Planifier mon itinéraire",
    banner_popular_routes: "Itinéraires Populaires",
    banner_routes_stats: "Sélection élaborée à partir des conseils authentiques des habitants des 3 régions.",

    dest_page_title: "Destinations Touristiques au Vietnam",
    dest_page_sub: "Du sommet du Fansipan à la baie d'Ha Long jusqu'aux canaux paisibles du delta du Mékong.",
    dest_search_placeholder: "Rechercher par destination, province (Hanoï, Da Nang, Phu Quoc...)",
    pill_all_types: "Tous types",
    pill_danh_lam: "Sites Naturels",
    pill_di_tich: "Monuments Historiques",
    pill_bien_dao: "Îles & Plages",
    pill_nui_rung: "Montagnes du Nord",
    pill_check_in: "Lieux Photos",
    pill_vui_choi: "Parcs & Loisirs",
    sort_highest_rating: "Mieux Notés",
    sort_most_popular: "Plus Populaires",
    sort_price_asc: "Prix : Croissant",
    sort_price_desc: "Prix : Décroissant",

    food_page_title: "Gastronomie Vietnamienne d'Exception",
    food_page_sub: "Une épopée gustative : bouillons subtils du Nord, saveurs épicées du Centre et douceur du Sud.",
    food_search_placeholder: "Rechercher un plat ou une spécialité (Pho, Banh mi...)",
    pill_all_foods: "Tous les plats",
    pill_traditional: "Plats traditionnels",
    pill_street_food: "Cuisine de rue",
    pill_famous_specialty: "Spécialités renommées",
    pill_coffee_drinks: "Café & Boissons",
    pill_seasonal_foods: "Saveurs de saison",

    restaurant_badge: "Où Manger",
    restaurant_page_title: "Restaurants Authentiques & Bonnes Adresses",
    restaurant_page_sub: "Tables familiales historiques, échoppes de rue réputées et ambiances culinaires authentiques.",
    restaurant_search_placeholder: "Rechercher un restaurant, plat ou adresse...",
    all_provinces: "Toutes les provinces",
    all_ratings: "Toutes les notes",
    from_rating_45: "4.5 ⭐ et plus",
    from_rating_40: "4.0 ⭐ et plus",
    sort_nearest: "Plus proche de moi",
    sort_most_voted: "Plus commentés",

    culture_page_title: "Culture & Patrimoine Vivant du Vietnam",
    culture_page_sub: "Célébration des chants Quan Ho, de la musique de cour de Huê et des villages d'artisans séculaires.",
    culture_search_placeholder: "Rechercher fêtes, artisanat, patrimoine...",
    pill_festivals: "Fêtes traditionnelles",
    pill_craft_villages: "Villages d'artisans",
    pill_folk_arts: "Arts folkloriques",
    pill_world_heritage: "Patrimoine mondial",
    pill_customs: "Coutumes & Traditions",
    pill_costumes: "Costumes traditionnels",
    pill_beliefs: "Croyances populaires",

    map_page_heading: "Carte de Découverte du Vietnam",
    map_page_sub: "Repérez sites naturels, adresses gourmandes et trésors culturels à travers 63 provinces sur carte interactive.",
    map_cat_all: "Tout (3 régions)",
    map_cat_dest: "Monuments & Sites",
    map_cat_food: "Restaurants",
    map_cat_cult: "Patrimoine",
    map_search_placeholder: "Rechercher un site, restaurant ou ville...",
    map_region_all: "Tout le pays",
    map_list_title: "Liste des adresses",
    map_loading: "Chargement de la carte...",
    map_mode_label: "Mode d'affichage :",
    map_mode_fast: "Carte Ultra-Rapide",
    map_mode_satellite: "Google Maps Satellite",

    itinerary_page_badge: "Comment voyager ?",
    itinerary_page_title: "Planificateur & Itinéraire Quotidien",
    itinerary_page_sub: "Organisez vos visites au jour le jour, calculez votre budget prévisionnel ou générez un circuit avec l'IA.",
    trip_name_label: "Nom du voyage",
    trip_dest_label: "Destination principale",
    total_cost_label: "Budget estimé",
    itinerary_reset: "Réinitialiser",
    itinerary_save: "Enregistrer l'itinéraire",
    itinerary_days_title: "Journées du voyage",
    add_day_btn: "Ajouter un jour",
    ai_plan_btn: "Créer avec l'IA",

    blog_page_title: "Guides & Carnets de Voyage",
    blog_page_sub: "Récits captivants, itinéraires détaillés, avis sincères et conseils précieux pour sillonner le Vietnam.",
    blog_search_placeholder: "Rechercher articles et guides...",

    auth_login_title: "Connexion",
    auth_login_subtitle: "Bienvenue à nouveau sur VietExplore",
    auth_register_title: "Créer un compte",
    auth_register_subtitle: "Commencez votre voyage avec VietExplore – Explorez le Vietnam",
    auth_email: "E-mail",
    auth_password: "Mot de passe",
    auth_password_hint: "Mot de passe (6 caractères min)",
    auth_full_name: "Votre nom complet",
    auth_btn_login: "Se connecter maintenant",
    auth_btn_register: "Créer un compte maintenant",
    auth_no_account: "Pas encore de compte ?",
    auth_register_free: "Inscription gratuite",
    auth_has_account: "Déjà un compte ?",
    auth_login_here: "Connectez-vous ici",
    auth_show_pass: "Afficher/masquer le mot de passe",
    auth_view_guest: "Visiteur",

    profile_title: "Profil & Collections",
    profile_guest_title: "Espace Visiteur",
    profile_guest_badge: "Visiteur Invité",
    profile_member_badge: "Membre Officiel",
    profile_admin_badge: "Administrateur (Admin)",
    profile_tab_fav: "Favoris enregistrés",
    profile_tab_itin: "Mes itinéraires",
    profile_tab_compare: "Comparatif Visiteur & Membre",
    profile_preview_guest: "Aperçu mode Visiteur",
    profile_preview_member: "Mode Membre",
    compare_title: "Comparatif des avantages : Visiteur vs Membre",

    card_explore_btn: "Explorer →",
    card_food_btn: "Voir les adresses →",
    card_culture_btn: "Voir les détails →",
    price_free: "Gratuit",
    all_year_round: "Toute l'année",
    loading_dest_text: "Mise à jour des destinations...",
    loading_food_text: "Mise à jour des spécialités...",
    loading_cult_text: "Mise à jour du patrimoine...",
    loading_post_text: "Mise à jour des articles...",

    footer_desc: "Plateforme complète pour explorer la richesse culturelle, culinaire et naturelle du Vietnam dans ses 63 provinces.",
    footer_quick_links: "Accès Rapide",
    footer_regions: "Régions",
    footer_community: "Communauté & Outils",
    footer_copyright: "© 2026 VietExplore. Célébration du patrimoine et des merveilles du Vietnam."
  },

  ja: {
    brand_title: "VietExplore",
    brand_tagline: "観光 • グルメ • 伝統文化",
    nav_home: "ホーム",
    nav_destinations: "観光地",
    nav_foods: "グルメ",
    nav_restaurants: "飲食店",
    nav_culture: "伝統文化",
    nav_itinerary: "日程プラン",
    nav_map: "地図",
    nav_blog: "旅行記",
    nav_login: "ログイン",
    nav_register: "登録",
    nav_logout: "ログアウト",
    nav_admin: "管理",
    nav_my_profile: "プロフィール",

    theme_toggle_title: "ライト / ダークモード切替",
    theme_light: "ライト",
    theme_dark: "ダーク",
    theme_switched_light: "ライトモードに切り替えました",
    theme_switched_dark: "ダークモードに切り替えました",
    lang_widget_title: "言語を選択",
    lang_switched: "言語を変更しました：",

    btn_search: "検索",
    btn_explore: "今すぐ探す",
    btn_explore_now: "今すぐ探す",
    btn_view_all: "すべて見る",
    btn_details: "詳細を見る",
    btn_add_itinerary: "日程に追加",
    btn_save_favorite: "お気に入り保存",
    btn_saved_favorite: "お気に入り済み",
    btn_directions: "Google Mapsでルート案内",
    btn_open_gmap: "Google Mapsで開く",
    btn_reset: "リセット",
    btn_save: "保存する",
    btn_close: "閉じる",
    btn_delete: "削除",
    btn_edit: "編集",
    btn_add: "新規追加",
    btn_filter: "絞り込み",
    btn_share: "共有",
    btn_read_more: "続きを読む",
    btn_back: "戻る",

    hero_badge: "ベトナム観光・文化総合ガイド",
    search_placeholder: "ハロン湾、ホイアン、フォー、チャンアン...",
    search_label_dest: "目的地または料理",
    search_label_region: "地域",
    search_label_exp: "体験",
    search_region_all: "全3地域",
    trending_label: "人気の旅行先:",
    filter_all_regions: "全地域",
    filter_north: "北部",
    filter_central: "中部",
    filter_south: "南部",
    filter_all_cats: "全カテゴリー",
    cat_destinations: "観光スポット",
    cat_foods: "名物料理",
    cat_restaurants: "飲食店",
    cat_culture: "伝統と文化遺産",

    hero_s1_tag: "ハロン湾（クアンニン省）• 世界自然遺産",
    hero_s1_title: "雄大で美しいベトナムの山河を体感",
    hero_s1_desc: "エメラルド色の海に浮かぶ無数の奇岩群、63省の奥深い文化とグルメがあなたを迎えます。",
    hero_s2_tag: "ホイアン旧市街（クアンナム省）• ユネスコ世界遺産",
    hero_s2_title: "古街のランタンと中部伝統の味",
    hero_s2_desc: "情緒あるホアイ川のほとりを歩き、苔むす小路で名物のミークアンやカオラウを堪能。",
    hero_s3_tag: "ムーカンチャイ＆サパ • 北西部の黄金の収穫期",
    hero_s3_title: "雄大な山々と棚田のシンフォニー",
    hero_s3_desc: "雲間に重なり連なる黄金色の棚田と山岳民族の美しい伝統織物文化。",
    hero_s4_tag: "バーナーヒルズ・ゴールデンブリッジ（ダナン）• 象徴的スポット",
    hero_s4_title: "東海に面した最も住みやすい街",
    hero_s4_desc: "モダンで独創的な建築美、透明なミーケービーチ、温かなもてなしが融合。",
    hero_s5_tag: "チャンアン・タムコック（ニンビン省）• 世界複合遺産",
    hero_s5_title: "千年の古都に広がる水墨画の世界",
    hero_s5_desc: "手漕ぎ舟に揺られ、ゴードン川を下りながら神秘的な洞窟と歴史的寺院を巡る旅。",

    sec_regions_tag: "地域別ガイド",
    sec_regions_title: "ベトナム縦断 – 三大地域の個性と魅力",
    sec_regions_subtitle: "地域ごとに異なる豊かな自然美、独自の食文化、悠久の歴史をお楽しみください。",
    region_north_title: "北部 – 悠久の文化と遺産の発祥地",
    region_north_desc: "千年の都ハノイ、チャンアンの景勝、ハロン湾、北西部の壮大な棚田風景。",
    region_north_btn: "25+のスポットを見る",
    region_central_title: "中部 – 世界遺産の回廊",
    region_central_desc: "古都フエの風情、ランタン揺れるホイアン、フォンニャの鍾乳洞、青く輝く海岸線。",
    region_central_btn: "20+のスポットを見る",
    region_south_title: "南部 – 活気あふれる開放的な大地",
    region_south_desc: "エネルギッシュな大都市サイゴン、果樹園広がるメコンデルタ、楽園フーコック島。",
    region_south_btn: "18+のスポットを見る",

    sec_destinations_tag: "観光地",
    sec_destinations_title: "おすすめ人気スポット",
    sec_destinations_btn: "すべてのスポット →",
    sec_foods_tag: "グルメ",
    sec_foods_title: "世界が認めるベトナム料理",
    sec_foods_subtitle: "ハーブと調和が織りなす繊細な味わいとヘルシーな食文化。",
    sec_foods_btn: "グルメ一覧 →",
    sec_culture_tag: "文化遺産",
    sec_culture_title: "息づく悠久の文化",
    sec_culture_subtitle: "千年の歴史、伝統的な祝祭、熟練の職人技が光る工芸村の探求。",
    sec_culture_btn: "文化遺産を見る →",
    sec_blog_tag: "旅行記",
    sec_blog_title: "リアルな旅の体験談",
    sec_blog_btn: "すべての記事 →",

    sec_map_tag: "Google Maps地図",
    sec_map_title: "63省ビジュアルインタラクティブマップ",
    sec_map_desc: "世界遺産、景勝地、地元の名店を最新のGoogle Mapsで正確にナビゲート。地図の拡大縮小やストリートビュー、航空写真もスムーズに表示。",
    quick_dest_title: "おすすめの目的地:",
    sec_map_open: "Google Mapsを全画面で開く →",
    sec_map_app: "Google Mapsアプリで見る ↗",

    dest_ha_long: "ハロン湾",
    dest_hoi_an: "ホイアン",
    dest_ninh_binh: "ニンビン",
    dest_da_nang: "ダナン",
    dest_ha_noi: "ハノイ",
    dest_hcm: "ホーチミン市",
    dest_phu_quoc: "フーコック島",
    dest_sa_pa: "サパ",
    dest_hue: "フエ",

    banner_itinerary_badge: "スマート旅行計画",
    banner_itinerary_title: "ベトナム旅行の日程を簡単に作成",
    banner_itinerary_desc: "お好みのスポットや料理を選び、日程ごとの費用を把握して最高の旅を。",
    banner_itinerary_btn: "日程プランを作成する",
    banner_popular_routes: "人気ルート",
    banner_routes_stats: "現地に詳しい地元の人々の実体験に基づく厳選ルート。",

    dest_page_title: "ベトナムおすすめ観光地一覧",
    dest_page_sub: "ファンシーパン山頂からハロン湾、メコンデルタまで、美しい山河を巡る旅。",
    dest_search_placeholder: "スポット名や省・市を検索（ハノイ、ダナン、フーコック...）",
    pill_all_types: "全タイプ",
    pill_danh_lam: "名勝・自然",
    pill_di_tich: "歴史遺産",
    pill_bien_dao: "島・ビーチ",
    pill_nui_rung: "山岳・高原",
    pill_check_in: "絶景フォトスポット",
    pill_vui_choi: "テーマパーク",
    sort_highest_rating: "評価の高い順",
    sort_most_popular: "人気の順",
    sort_price_asc: "入場料：安い順",
    sort_price_desc: "入場料：高い順",

    food_page_title: "ベトナム伝統グルメの神髄",
    food_page_sub: "北部の繊細なスープ、中部のスパイシーな風味、南部の甘くコクのある味覚の旅。",
    food_search_placeholder: "料理名や特産品を検索（フォー、コムタム、ミークアン...）",
    pill_all_foods: "全メニュー",
    pill_traditional: "伝統料理",
    pill_street_food: "屋台・ストリートフード",
    pill_famous_specialty: "有名な郷土名物",
    pill_coffee_drinks: "カフェ＆ドリンク",
    pill_seasonal_foods: "季節の味覚",

    restaurant_badge: "グルメスポット",
    restaurant_page_title: "名店＆ローカルおすすめ飲食店",
    restaurant_page_sub: "代々受け継がれる老舗店から人気屋台、洗練されたレストランまで。",
    restaurant_search_placeholder: "店名、看板メニュー、住所を検索...",
    all_provinces: "すべての省・市",
    all_ratings: "すべての評価",
    from_rating_45: "4.5 ⭐ 以上",
    from_rating_40: "4.0 ⭐ 以上",
    sort_nearest: "現在地から近い順",
    sort_most_voted: "口コミの多い順",

    culture_page_title: "ベトナムの伝統文化と世界遺産",
    culture_page_sub: "クアンホ民謡、フエの宮廷音楽、中部高原の銅鑼の響き、歴史ある陶芸・絹織物の村々。",
    culture_search_placeholder: "祭り、工芸村、世界遺産を検索...",
    pill_festivals: "伝統的な祭り",
    pill_craft_villages: "伝統工芸村",
    pill_folk_arts: "民俗芸能",
    pill_world_heritage: "世界遺産",
    pill_customs: "風習と伝統",
    pill_costumes: "民族衣装",
    pill_beliefs: "民間信仰",

    map_page_heading: "ベトナム探訪マップ",
    map_page_sub: "最新のGoogle Maps上で63省の景勝地、グルメ、歴史文化を瞬時にピンポイント案内。",
    map_cat_all: "すべて（三大地域）",
    map_cat_dest: "観光名所",
    map_cat_food: "グルメ・名店",
    map_cat_cult: "文化遺産",
    map_search_placeholder: "目的地、店舗、都市名を検索...",
    map_region_all: "全国",
    map_list_title: "登録スポット一覧",
    map_loading: "地図データを読み込み中...",
    map_mode_label: "表示モード：",
    map_mode_fast: "超高速インタラクティブ地図",
    map_mode_satellite: "Google Maps 航空写真",

    itinerary_page_badge: "旅行プラン",
    itinerary_page_title: "ベトナム旅行日程プランナー",
    itinerary_page_sub: "日ごとの訪問先と食事を自由に組み立て、予算を自動試算。AIアシスタントでワンタッチ生成も可能。",
    trip_name_label: "旅程のタイトル",
    trip_dest_label: "主な目的地",
    total_cost_label: "概算旅行費用",
    itinerary_reset: "リセット",
    itinerary_save: "旅程を保存",
    itinerary_days_title: "日程一覧",
    add_day_btn: "日を追加",
    ai_plan_btn: "AIでプラン作成",

    blog_page_title: "旅行ガイド＆旅の体験記",
    blog_page_sub: "旅行者のリアルな体験談、お得な旅のヒント、ベトナムを深く楽しむ秘訣。",
    blog_search_placeholder: "記事、ガイド、旅のコツを検索...",

    auth_login_title: "ログイン",
    auth_login_subtitle: "VietExploreへようこそ",
    auth_register_title: "新規アカウント登録",
    auth_register_subtitle: "VietExploreと一緒にベトナムの旅へ出発しましょう",
    auth_email: "メールアドレス",
    auth_password: "パスワード",
    auth_password_hint: "パスワード（6文字以上）",
    auth_full_name: "お名前",
    auth_btn_login: "今すぐログイン",
    auth_btn_register: "今すぐアカウント作成",
    auth_no_account: "アカウントをお持ちでないですか？",
    auth_register_free: "無料登録",
    auth_has_account: "すでにアカウントをお持ちですか？",
    auth_login_here: "こちらからログイン",
    auth_show_pass: "パスワードの表示/非表示",
    auth_view_guest: "ゲスト",

    profile_title: "マイページ＆コレクション",
    profile_guest_title: "ゲスト案内",
    profile_guest_badge: "ゲスト閲覧中",
    profile_member_badge: "公式メンバー",
    profile_admin_badge: "管理者（Admin）",
    profile_tab_fav: "保存したお気に入り",
    profile_tab_itin: "マイ旅程プラン",
    profile_tab_compare: "ゲストと会員の機能比較",
    profile_preview_guest: "ゲスト視点で表示",
    profile_preview_member: "会員モードに戻る",
    compare_title: "権限比較：ゲスト閲覧 vs 正式会員",

    card_explore_btn: "詳細を見る →",
    card_food_btn: "お店を見る →",
    card_culture_btn: "詳細を見る →",
    price_free: "無料",
    all_year_round: "通年",
    loading_dest_text: "スポット情報を読み込み中...",
    loading_food_text: "グルメ情報を読み込み中...",
    loading_cult_text: "文化遺産情報を読み込み中...",
    loading_post_text: "最新記事を読み込み中...",

    footer_desc: "ベトナム全63省の観光・文化・食の魅力を世界に発信するガイドプラットフォーム。",
    footer_quick_links: "クイックリンク",
    footer_regions: "地域別ガイド",
    footer_community: "コミュニティ＆ツール",
    footer_copyright: "© 2026 VietExplore. ベトナムの美しい自然と文化遺産を讃えて。"
  },

  zh: {
    brand_title: "VietExplore",
    brand_tagline: "旅游 • 美食 • 文化",
    nav_home: "首页",
    nav_destinations: "去哪儿",
    nav_foods: "吃什么",
    nav_restaurants: "特色餐厅",
    nav_culture: "懂文化",
    nav_itinerary: "行程助手",
    nav_map: "电子地图",
    nav_blog: "经验分享",
    nav_login: "登录",
    nav_register: "注册",
    nav_logout: "退出",
    nav_admin: "管理",
    nav_my_profile: "个人中心",

    theme_toggle_title: "切换浅色 / 深色模式",
    theme_light: "浅色",
    theme_dark: "深色",
    theme_switched_light: "已切换至浅色模式",
    theme_switched_dark: "已切换至深色模式",
    lang_widget_title: "选择语言",
    lang_switched: "语言已切换为：",

    btn_search: "搜索",
    btn_explore: "立即探索",
    btn_explore_now: "立即探索",
    btn_view_all: "查看全部",
    btn_details: "查看详情",
    btn_add_itinerary: "添加到行程",
    btn_save_favorite: "收藏",
    btn_saved_favorite: "已收藏",
    btn_directions: "Google地图路线导航",
    btn_open_gmap: "在Google地图中打开",
    btn_reset: "重置",
    btn_save: "保存",
    btn_close: "关闭",
    btn_delete: "删除",
    btn_edit: "编辑",
    btn_add: "新增",
    btn_filter: "筛选",
    btn_share: "分享",
    btn_read_more: "阅读全文",
    btn_back: "返回",

    hero_badge: "越南旅游与文化首选指南",
    search_placeholder: "下龙湾、会安、牛肉粉、长安...",
    search_label_dest: "目的地或美食",
    search_label_region: "地区",
    search_label_exp: "体验类型",
    search_region_all: "全部三大区",
    trending_label: "热门旅行地：",
    filter_all_regions: "所有地区",
    filter_north: "北部",
    filter_central: "中部",
    filter_south: "南部",
    filter_all_cats: "全部类别",
    cat_destinations: "旅游景点",
    cat_foods: "特色美食",
    cat_restaurants: "特色餐厅",
    cat_culture: "文化与遗产",

    hero_s1_tag: "广宁省下龙湾 • 世界自然奇观",
    hero_s1_title: "领略越南壮美山河秀色",
    hero_s1_desc: "翡翠碧波之上矗立着数以千计的奇峰异石，63个省市的浓郁风情与佳肴静候您的到来。",
    hero_s2_tag: "广南省会安古镇 • 联合国教科文组织世界文化遗产",
    hero_s2_title: "古街灯笼与广南风味",
    hero_s2_desc: "漫步在诗意的淮河之畔，探访青苔石板巷，细细品味著名的广南面与高楼面。",
    hero_s3_tag: "木江界与沙坝 • 西北金色梯田丰收季",
    hero_s3_title: "壮阔森林与万重山峦的交响",
    hero_s3_desc: "层层叠叠的金色稻浪宛若绿波在云海中穿梭，高山少数民族刺绣绚烂夺目。",
    hero_s4_tag: "岘港巴拿山金桥 • 标志性地标景点",
    hero_s4_title: "东海之滨最宜居的城市",
    hero_s4_desc: "巧夺天工的现代建筑与清澈的美溪海滩完美交织，展现平和宁静的生活节奏。",
    hero_s5_tag: "宁平长安–三谷 • 世界混合双重遗产",
    hero_s5_title: "千年古都的水墨画卷",
    hero_s5_desc: "乘坐木舟顺着五洞江泛舟，穿梭在神秘钟乳石洞与丁朝、黎朝历史遗迹之间。",

    sec_regions_tag: "区域探索",
    sec_regions_title: "纵览越南三大区域 – 汇聚特色精粹",
    sec_regions_subtitle: "每个区域都有独特的自然风光、地道风味与深厚的文化故事。",
    region_north_title: "北部 – 千年文化遗存之源",
    region_north_desc: "千年文明古都河内、宛若仙境的长安与下龙湾、西北诗情画意的梯田风光。",
    region_north_btn: "探索 25+ 处景点",
    region_central_title: "中部 – 世界遗产之路",
    region_central_desc: "古意盎然的顺化皇城、彩灯璀璨的会安古城、奇幻的风牙洞窟与绵延碧海。",
    region_central_btn: "探索 20+ 处景点",
    region_south_title: "南部 – 活力繁华与热情好客",
    region_south_desc: "现代摩登的大都市西贡、瓜果飘香的湄公河水乡以及度假胜地富国岛。",
    region_south_btn: "探索 18+ 处景点",

    sec_destinations_tag: "去哪儿？",
    sec_destinations_title: "热门旅游目的地",
    sec_destinations_btn: "查看所有景点 →",
    sec_foods_tag: "吃什么？",
    sec_foods_title: "越南美食精粹",
    sec_foods_subtitle: "融合阴阳调和之美与丰富香草，享誉世界的风味殿堂。",
    sec_foods_btn: "探索所有美食 →",
    sec_culture_tag: "懂文化",
    sec_culture_title: "源远流长的文化宝藏",
    sec_culture_subtitle: "感受千年底蕴、盛大民间节日与巧夺天工的手工艺村。",
    sec_culture_btn: "了解文化遗产 →",
    sec_blog_tag: "经验分享",
    sec_blog_title: "真实旅行体验与指南",
    sec_blog_btn: "阅读全部游记 →",

    sec_map_tag: "Google电子地图",
    sec_map_title: "63省市直观交互地图",
    sec_map_desc: "在实时谷歌地图上精确定位名胜古迹、世界遗产与地道老字号餐厅。轻松切换街景、卫星视图与高清缩放。",
    quick_dest_title: "快速选择目的地：",
    sec_map_open: "打开全屏Google地图 →",
    sec_map_app: "在Google地图应用中查看 ↗",

    dest_ha_long: "下龙湾",
    dest_hoi_an: "会安",
    dest_ninh_binh: "宁平",
    dest_da_nang: "岘港",
    dest_ha_noi: "河内",
    dest_hcm: "胡志明市",
    dest_phu_quoc: "富国岛",
    dest_sa_pa: "沙坝",
    dest_hue: "顺化",

    banner_itinerary_badge: "智能行程规划",
    banner_itinerary_title: "轻松定制您的越南之旅",
    banner_itinerary_desc: "按天自由规划行程，收藏心仪景点与美食，预算费用一目了然。",
    banner_itinerary_btn: "立即定制旅行行程",
    banner_popular_routes: "热门经典路线",
    banner_routes_stats: "汇聚三地当地居民亲历总结的实用旅行指南。",

    dest_page_title: "越南热门旅游目的地一览",
    dest_page_sub: "从番西邦峰之巅到下龙湾奇观，再到宁静诗意的湄公河水乡，尽情探索锦绣山河。",
    dest_search_placeholder: "按景点名称或省市搜索（河内、岘港、富国岛...）",
    pill_all_types: "全部类型",
    pill_danh_lam: "名胜自然",
    pill_di_tich: "历史古迹",
    pill_bien_dao: "海岛沙滩",
    pill_nui_rung: "西北山脉",
    pill_check_in: "热门打卡点",
    pill_vui_choi: "主题游乐",
    sort_highest_rating: "评分最高",
    sort_most_popular: "关注最多",
    sort_price_asc: "门票：从低到高",
    sort_price_desc: "门票：从高到低",

    food_page_title: "越南传统美食精华",
    food_page_sub: "舌尖上的风味之旅：北部的清鲜高汤、中部的香浓辛辣与南部的温润甘甜。",
    food_search_placeholder: "搜索菜品或特产（河粉、碎米饭、广南面...）",
    pill_all_foods: "全部菜品",
    pill_traditional: "传统风味",
    pill_street_food: "街头小吃",
    pill_famous_specialty: "知名特产",
    pill_coffee_drinks: "咖啡饮品",
    pill_seasonal_foods: "当季时令",

    restaurant_badge: "餐饮打卡",
    restaurant_page_title: "地道餐厅与老字号名店",
    restaurant_page_sub: "收录代代相传的百年老字号、口碑街头食肆与特色餐饮空间。",
    restaurant_search_placeholder: "搜索餐厅名、招牌菜或地址...",
    all_provinces: "全部省市",
    all_ratings: "所有评分",
    from_rating_45: "4.5 ⭐ 以上",
    from_rating_40: "4.0 ⭐ 以上",
    sort_nearest: "离我最近",
    sort_most_voted: "好评最多",

    culture_page_title: "越南非物质文化遗产与民俗",
    culture_page_sub: "弘扬民族瑰宝：官贺民歌、顺化宫廷雅乐、西原铜锣文化以及传统手工村落。",
    culture_search_placeholder: "搜索节日、手工艺村、文化遗产...",
    pill_festivals: "传统节日",
    pill_craft_villages: "手工艺村",
    pill_folk_arts: "民间艺术",
    pill_world_heritage: "世界遗产",
    pill_customs: "风俗民俗",
    pill_costumes: "传统服饰",
    pill_beliefs: "民间信仰",

    map_page_heading: "越南全景探索地图",
    map_page_sub: "在超快交互地图与真实Google Maps上精确定位63省市的名胜古迹与美食。",
    map_cat_all: "全部（三大区域）",
    map_cat_dest: "旅游景点",
    map_cat_food: "特色餐厅",
    map_cat_cult: "文化遗产",
    map_search_placeholder: "搜索景点、餐厅或省市名称...",
    map_region_all: "全国范围",
    map_list_title: "景点名录",
    map_loading: "正在加载地图数据...",
    map_mode_label: "显示模式：",
    map_mode_fast: "极速交互地图",
    map_mode_satellite: "Google卫星航拍",

    itinerary_page_badge: "行程助手",
    itinerary_page_title: "越南旅行日程规划工具",
    itinerary_page_sub: "按日自由添加景点与美食，自动核算费用，亦可一键调用AI智能规划。",
    trip_name_label: "行程标题",
    trip_dest_label: "核心目的地",
    total_cost_label: "预计总花销",
    itinerary_reset: "重置",
    itinerary_save: "保存行程",
    itinerary_days_title: "行程日程",
    add_day_btn: "添加一天",
    ai_plan_btn: "AI一键规划",

    blog_page_title: "旅行指南与游记分享",
    blog_page_sub: "真实旅行心得、自由行干货攻略、深度点评与省钱秘籍。",
    blog_search_placeholder: "搜索游记、攻略与心得...",

    auth_login_title: "登录",
    auth_login_subtitle: "欢迎重返 VietExplore 探索平台",
    auth_register_title: "注册新账号",
    auth_register_subtitle: "开启您的 VietExplore 越南探索之旅",
    auth_email: "电子邮箱",
    auth_password: "密码",
    auth_password_hint: "密码（至少6位）",
    auth_full_name: "您的真实姓名",
    auth_btn_login: "立即登录",
    auth_btn_register: "立即创建账号",
    auth_no_account: "还没有账号？",
    auth_register_free: "免费注册",
    auth_has_account: "已有账号？",
    auth_login_here: "在此登录",
    auth_show_pass: "显示/隐藏密码",
    auth_view_guest: "访客",

    profile_title: "个人中心与我的收藏",
    profile_guest_title: "访客信息",
    profile_guest_badge: "游客模式",
    profile_member_badge: "正式会员",
    profile_admin_badge: "管理员（Admin）",
    profile_tab_fav: "我的收藏",
    profile_tab_itin: "我的行程",
    profile_tab_compare: "游客与会员权益对比",
    profile_preview_guest: "切换至游客视角",
    profile_preview_member: "返回会员模式",
    compare_title: "权益对比一览：游客 vs 正式注册会员",

    card_explore_btn: "探索 →",
    card_food_btn: "查看店铺 →",
    card_culture_btn: "查看详情 →",
    price_free: "免费",
    all_year_round: "四季皆宜",
    loading_dest_text: "正在更新推荐景点...",
    loading_food_text: "正在更新精选美食...",
    loading_cult_text: "正在更新文化遗产...",
    loading_post_text: "正在更新最新游记...",

    footer_desc: "全方位的越南旅游、文化与美食指南，带领旅客领略63个省市的魅力。",
    footer_quick_links: "快速导航",
    footer_regions: "旅游大区",
    footer_community: "旅行社区与工具",
    footer_copyright: "© 2026 VietExplore. 颂扬越南壮美山河与文化瑰宝."
  },

  ko: {
    brand_title: "VietExplore",
    brand_tagline: "여행 • 미식 • 문화",
    nav_home: "홈",
    nav_destinations: "여행지",
    nav_foods: "맛집",
    nav_restaurants: "식당",
    nav_culture: "문화",
    nav_itinerary: "일정",
    nav_map: "지도",
    nav_blog: "여행기",
    nav_login: "로그인",
    nav_register: "회원가입",
    nav_logout: "로그아웃",
    nav_admin: "관리자",
    nav_my_profile: "마이페이지",

    theme_toggle_title: "라이트 / 다크 모드 전환",
    theme_light: "라이트",
    theme_dark: "다크",
    theme_switched_light: "라이트 모드로 전환되었습니다",
    theme_switched_dark: "다크 모드로 전환되었습니다",
    lang_widget_title: "언어 선택",
    lang_switched: "언어가 다음으로 변경되었습니다: ",

    btn_search: "검색",
    btn_explore: "지금 탐색",
    btn_explore_now: "지금 탐색",
    btn_view_all: "전체 보기",
    btn_details: "상세 보기",
    btn_add_itinerary: "일정에 추가",
    btn_save_favorite: "즐겨찾기 저장",
    btn_saved_favorite: "즐겨찾기 완료",
    btn_directions: "Google Maps 길찾기",
    btn_open_gmap: "Google Maps로 열기",
    btn_reset: "초기화",
    btn_save: "저장",
    btn_close: "닫기",
    btn_delete: "삭제",
    btn_edit: "수정",
    btn_add: "추가",
    btn_filter: "필터",
    btn_share: "공유",
    btn_read_more: "더 보기",
    btn_back: "뒤로 가기",

    hero_badge: "베트남 여행 & 헤리티지 종합 가이드",
    search_placeholder: "하롱베이, 호이안, 쌀국수, 짱안...",
    search_label_dest: "여행지 또는 음식",
    search_label_region: "권역",
    search_label_exp: "체험 구분",
    search_region_all: "3대 권역 전체",
    trending_label: "인기 여행지:",
    filter_all_regions: "전체 지역",
    filter_north: "북부 베트남",
    filter_central: "중부 베트남",
    filter_south: "남부 베트남",
    filter_all_cats: "전체 카테고리",
    cat_destinations: "추천 여행지",
    cat_foods: "대표 미식",
    cat_restaurants: "로컬 맛집",
    cat_culture: "문화 유산",

    hero_s1_tag: "하롱베이(꽝닌성) • 세계 자연 경관",
    hero_s1_title: "웅장한 베트남의 대자연을 만나다",
    hero_s1_desc: "에메랄드빛 바다 위에 솟아오른 수천 개의 석회암 기암괴석과 63개 성시의 풍요로운 문화가 펼쳐집니다.",
    hero_s2_tag: "호이안 고도시(꽝남성) • 유네스코 세계문화유산",
    hero_s2_title: "고즈넉한 등불과 중부의 별미",
    hero_s2_desc: "투본강을 거닐며 이끼 낀 고풍스러운 골목길을 걷고, 명물 미꽝과 까오라우를 맛보세요.",
    hero_s3_tag: "무깡짜이 & 사파 • 북서부 황금빛 다랭이논",
    hero_s3_title: "장엄한 산림과 황금빛 물결의 향연",
    hero_s3_desc: "구름을 가로지르는 계단식 논의 황금빛 파도와 고산족의 전통 직물 문화를 감상하세요.",
    hero_s4_tag: "다낭 바나힐 골든브릿지 • 상징적 랜드마크",
    hero_s4_title: "동해 바다 곁 살기 좋은 도시",
    hero_s4_desc: "경이로운 건축미, 맑고 투명한 미케 비치, 현대적이면서도 여유로운 도심의 조화.",
    hero_s5_tag: "짱안 – 땀꼭(닌빈성) • 세계 복합 유산",
    hero_s5_title: "천년 고도에 펼쳐진 수묵화 풍경",
    hero_s5_desc: "나룻배를 타고 응오동강을 따라 신비로운 석회암 동굴과 역사적인 왕조 유적지를 탐방하세요.",

    sec_regions_tag: "권역별 탐방",
    sec_regions_title: "베트남 3대 권역 – 고유한 매력의 조화",
    sec_regions_subtitle: "권역마다 뚜렷한 자연 풍광, 미식 문화, 깊이 있는 역사를 품고 있습니다.",
    region_north_title: "북부 – 유구한 문화와 역사의 요람",
    region_north_desc: "천년 고도 하노이, 짱안의 수려한 산수, 하롱베이, 낭만적인 북서부 계단식 논.",
    region_north_btn: "25+개 명소 탐색",
    region_central_title: "중부 – 세계유산의 길",
    region_central_desc: "고풍스러운 후에 황도, 등불 가득한 호이안, 퐁냐 동굴, 에메랄드빛 해변.",
    region_central_btn: "20+개 명소 탐색",
    region_south_title: "남부 – 활력과 풍요의 땅",
    region_south_desc: "역동적인 메가시티 사이공, 과일 풍성한 메콩델타 수향마을, 에메랄드 섬 푸꾸옥.",
    region_south_btn: "18+개 명소 탐색",

    sec_destinations_tag: "어디로 갈까?",
    sec_destinations_title: "베스트 추천 여행지",
    sec_destinations_btn: "모든 명소 보기 →",
    sec_foods_tag: "무엇을 먹을까?",
    sec_foods_title: "베트남 미식의 정수",
    sec_foods_subtitle: "신선함과 균형 잡힌 맛, 향긋한 허브로 전 세계를 사로잡은 맛의 세계.",
    sec_foods_btn: "모든 요리 탐색 →",
    sec_culture_tag: "문화 유산",
    sec_culture_title: "살아 숨 쉬는 역사와 문화",
    sec_culture_subtitle: "천년의 역사, 다채로운 전통 축제, 장인 정신이 깃든 공예 마을.",
    sec_culture_btn: "문화 유산 보기 →",
    sec_blog_tag: "여행기",
    sec_blog_title: "생생한 여행 후기와 팁",
    sec_blog_btn: "모든 글 보기 →",

    sec_map_tag: "Google Maps 지도",
    sec_map_title: "63개 성시 직관적 인터랙티브 지도",
    sec_map_desc: "유네스코 유산, 대표 명소 및 로컬 맛집을 실제 Google Maps에서 정밀하게 탐색하세요. 위성 사진 및 거리 뷰 전환 가능.",
    quick_dest_title: "빠른 목적지 선택:",
    sec_map_open: "전체 화면 Google Maps 열기 →",
    sec_map_app: "Google Maps 앱에서 보기 ↗",

    dest_ha_long: "하롱베이",
    dest_hoi_an: "호이안",
    dest_ninh_binh: "닌빈",
    dest_da_nang: "다낭",
    dest_ha_noi: "하노이",
    dest_hcm: "호치민시",
    dest_phu_quoc: "푸꾸옥",
    dest_sa_pa: "사파",
    dest_hue: "후에",

    banner_itinerary_badge: "스마트 여행 플래너",
    banner_itinerary_title: "간편한 베트남 여행 일정 계획",
    banner_itinerary_desc: "방문 장소를 구성하고, 대표 음식을 담고, 예산을 효율적으로 관리하세요.",
    banner_itinerary_btn: "지금 일정 만들기",
    banner_popular_routes: "인기 추천 코스",
    banner_routes_stats: "3개 권역 현지인들의 실제 경험을 토대로 엄선한 가이드.",

    dest_page_title: "베트남 추천 여행지 총람",
    dest_page_sub: "판시판 산봉우리부터 하롱베이, 고즈넉한 메콩강 삼각주까지 아름다운 산하를 탐방하세요.",
    dest_search_placeholder: "여행지 이름, 성·시 검색 (하노이, 다낭, 푸꾸옥...)",
    pill_all_types: "전체 유형",
    pill_danh_lam: "자연 명승지",
    pill_di_tich: "역사 유적",
    pill_bien_dao: "섬 & 해변",
    pill_nui_rung: "산림 & 고원",
    pill_check_in: "포토존 명소",
    pill_vui_choi: "테마파크 & 액티비티",
    sort_highest_rating: "평점 높은 순",
    sort_most_popular: "인기순",
    sort_price_asc: "입장료: 낮은 순",
    sort_price_desc: "입장료: 높은 순",

    food_page_title: "베트남 전통 미식의 세계",
    food_page_sub: "북부의 담백하고 깊은 육수, 중부의 매콤한 풍미, 남부의 달콤한 감칠맛 여행.",
    food_search_placeholder: "요리명 또는 특산물 검색 (쌀국수, 껌땀, 미꽝...)",
    pill_all_foods: "전체 요리",
    pill_traditional: "전통 요리",
    pill_street_food: "길거리 음식",
    pill_famous_specialty: "유명 향토 특산물",
    pill_coffee_drinks: "커피 & 음료",
    pill_seasonal_foods: "제철 별미",

    restaurant_badge: "맛집 가이드",
    restaurant_page_title: "로컬 맛집 & 전통 음식점",
    restaurant_page_sub: "오랜 전통의 노포 식당부터 인기 길거리 맛집, 베트남 정취가 담긴 식당까지.",
    restaurant_search_placeholder: "식당 이름, 대표 메뉴, 주소 검색...",
    all_provinces: "전체 성·시",
    all_ratings: "모든 평점",
    from_rating_45: "4.5 ⭐ 이상",
    from_rating_40: "4.0 ⭐ 이상",
    sort_nearest: "가까운 순",
    sort_most_voted: "리뷰 많은 순",

    culture_page_title: "베트남의 문화와 살아 숨 쉬는 유산",
    culture_page_sub: "꽌호 민요, 후에 궁중 음악, 중부 고원 징소리, 수백 년 전통 도자기 및 비단 마을.",
    culture_search_placeholder: "축제, 공예 마을, 문화 유산 검색...",
    pill_festivals: "전통 축제",
    pill_craft_villages: "전통 공예 마을",
    pill_folk_arts: "민속 예술",
    pill_world_heritage: "세계 유산",
    pill_customs: "풍습과 전통",
    pill_costumes: "전통 의상",
    pill_beliefs: "민간 신앙",

    map_page_heading: "베트남 탐방 지도",
    map_page_sub: "인터랙티브 지도와 실시간 Google Maps를 통해 63개 성시의 명소와 맛집을 한눈에 확인하세요.",
    map_cat_all: "전체 (3대 권역)",
    map_cat_dest: "관광 명소",
    map_cat_food: "맛집 탐방",
    map_cat_cult: "문화 유산",
    map_search_placeholder: "장소명, 식당, 도시 검색...",
    map_region_all: "전국",
    map_list_title: "장소 목록",
    map_loading: "지도 데이터 불러오는 중...",
    map_mode_label: "지도 모드:",
    map_mode_fast: "초고속 인터랙티브 지도",
    map_mode_satellite: "Google Maps 위성뷰",

    itinerary_page_badge: "여행 방법",
    itinerary_page_title: "스마트 여행 일정 플래너",
    itinerary_page_sub: "일자별 방문지와 맛집을 자유롭게 계획하고 예산을 자동 산출하거나 AI로 자동 생성하세요.",
    trip_name_label: "여행 제목",
    trip_dest_label: "주요 목적지",
    total_cost_label: "예상 여행 경비",
    itinerary_reset: "초기화",
    itinerary_save: "일정 저장",
    itinerary_days_title: "일자별 일정",
    add_day_btn: "일정 추가",
    ai_plan_btn: "AI 자동 생성",

    blog_page_title: "여행 가이드 & 생생한 후기",
    blog_page_sub: "자유여행 코스, 알뜰 여행 팁, 현지인 추천 명소 등 알찬 베트남 여행 정보.",
    blog_search_placeholder: "글 제목, 가이드북 검색...",

    auth_login_title: "로그인",
    auth_login_subtitle: "VietExplore에 오신 것을 환영합니다",
    auth_register_title: "회원가입",
    auth_register_subtitle: "VietExplore와 함께 베트남 탐방을 시작하세요",
    auth_email: "이메일",
    auth_password: "비밀번호",
    auth_password_hint: "비밀번호 (6자 이상)",
    auth_full_name: "이름",
    auth_btn_login: "로그인하기",
    auth_btn_register: "회원가입하기",
    auth_no_account: "계정이 없으신가요?",
    auth_register_free: "무료 회원가입",
    auth_has_account: "이미 계정이 있으신가요?",
    auth_login_here: "여기서 로그인",
    auth_show_pass: "비밀번호 표시/숨기기",
    auth_view_guest: "게스트",

    profile_title: "마이페이지 & 컬렉션",
    profile_guest_title: "게스트 안내",
    profile_guest_badge: "게스트 모드",
    profile_member_badge: "정식 회원",
    profile_admin_badge: "관리자 (Admin)",
    profile_tab_fav: "저장한 즐겨찾기",
    profile_tab_itin: "나의 여행 일정",
    profile_tab_compare: "게스트 vs 회원 혜택 비교",
    profile_preview_guest: "게스트 모드로 보기",
    profile_preview_member: "회원 모드로 복귀",
    compare_title: "혜택 비교: 게스트 방문자 vs 정식 회원",

    card_explore_btn: "탐색하기 →",
    card_food_btn: "맛집 보기 →",
    card_culture_btn: "자세히 보기 →",
    price_free: "무료",
    all_year_round: "연중무휴",
    loading_dest_text: "추천 여행지를 불러오는 중...",
    loading_food_text: "대표 미식을 불러오는 중...",
    loading_cult_text: "문화 유산을 불러오는 중...",
    loading_post_text: "최신 글을 불러오는 중...",

    footer_desc: "베트남 63개 성시의 자연, 음식, 문화를 하나로 잇는 종합 여행 플랫폼.",
    footer_quick_links: "빠른 링크",
    footer_regions: "권역별 가이드",
    footer_community: "커뮤니티 & 도구",
    footer_copyright: "© 2026 VietExplore. All rights reserved."
  }
};

/**
 * Lấy ngôn ngữ hiện tại
 */
export function getCurrentLanguage() {
  const saved = localStorage.getItem("site_lang");
  if (saved && SUPPORTED_LANGS[saved]) {
    return saved;
  }
  return "vi";
}

/**
 * Lấy chuỗi dịch theo key
 */
export function t(key, defaultVal = "") {
  const lang = getCurrentLanguage();
  if (translations[lang] && translations[lang][key]) {
    return translations[lang][key];
  }
  if (translations.vi && translations.vi[key]) {
    return translations.vi[key];
  }
  return defaultVal || key;
}

/**
 * Đặt ngôn ngữ mới và áp dụng
 */
export function setLanguage(langCode) {
  if (!SUPPORTED_LANGS[langCode]) return;
  localStorage.setItem("site_lang", langCode);
  document.documentElement.setAttribute("lang", langCode);
  
  applyTranslations();

  // Bắn sự kiện để các trang động có thể bắt và cập nhật
  document.dispatchEvent(new CustomEvent("app:language-changed", { detail: { lang: langCode } }));
}

/**
 * Ánh xạ chuẩn hóa từ các cụm từ tiếng Việt gốc sang Translation Key
 * để công cụ tự động quét và dịch toàn bộ nội dung HTML mà không bị sót
 */
const VIETNAMESE_PHRASE_DICTIONARY = {
  // Navigation & Brand
  "Trang chủ": "nav_home",
  "Đi đâu?": "nav_destinations",
  "Đi đâu": "nav_destinations",
  "Ăn gì?": "nav_foods",
  "Ăn gì": "nav_foods",
  "Quán ăn": "nav_restaurants",
  "Hiểu gì?": "nav_culture",
  "Hiểu gì": "nav_culture",
  "Lịch trình": "nav_itinerary",
  "Bản đồ": "nav_map",
  "Góc chia sẻ": "nav_blog",
  "Đăng nhập": "nav_login",
  "Đăng nhập ngay": "auth_btn_login",
  "Đăng ký": "nav_register",
  "Đăng ký miễn phí": "auth_register_free",
  "Đăng ký tài khoản": "auth_register_title",
  "Tạo tài khoản ngay": "auth_btn_register",
  "Thoát": "nav_logout",
  "Đăng xuất": "nav_logout",
  "Quản trị": "nav_admin",
  "Sáng": "theme_light",
  "Tối": "theme_dark",
  "Xem hồ sơ tài khoản": "nav_account_profile",
  "Khách": "auth_view_guest",
  "Khách vãng lai": "profile_guest_badge",
  "Thành viên": "profile_member_badge",
  "Quản trị viên (Admin)": "profile_admin_badge",

  // Common buttons
  "Khám phá ngay": "btn_explore_now",
  "Tìm kiếm": "btn_search",
  "Xem chi tiết": "btn_details",
  "Xem tất cả": "btn_view_all",
  "Xem tất cả địa điểm →": "sec_destinations_btn",
  "Xem tất cả món ngon →": "sec_foods_btn",
  "Xem di sản văn hóa →": "sec_culture_btn",
  "Tất cả bài viết →": "sec_blog_btn",
  "Lưu Yêu thích": "btn_save_favorite",
  "Đã lưu Yêu thích": "btn_saved_favorite",
  "Thêm vào Lịch Trình": "btn_add_itinerary",
  "Chỉ đường Google Maps": "btn_directions",
  "Xem trên Google Maps": "btn_open_gmap",
  "Làm mới": "btn_reset",
  "Lưu lại": "btn_save",
  "Lưu lịch trình": "itinerary_save",
  "Đóng": "btn_close",
  "Xóa": "btn_delete",
  "Tìm": "btn_search",
  "Quay lại": "btn_back",

  // Google Maps Section (User Screenshot)
  "Bản Đồ Google Maps": "sec_map_tag",
  "Bản Đồ Trực Quan 63 Tỉnh Thành": "sec_map_title",
  "Định vị chính xác danh lam thắng cảnh, di sản thế giới và quán ăn ngon trên nền tảng Google Maps thực tế. Dễ dàng đổi góc nhìn, phóng to chi tiết từng con phố hoặc xem ảnh chụp vệ tinh.": "sec_map_desc",
  "CHỌN NHANH ĐIỂM ĐẾN:": "quick_dest_title",
  "Chọn nhanh điểm đến:": "quick_dest_title",
  "Mở bản đồ Google Maps toàn màn hình →": "sec_map_open",
  "Xem trên Google Maps App ↗": "sec_map_app",

  // Quick destinations
  "Vịnh Hạ Long": "dest_ha_long",
  "Hội An": "dest_hoi_an",
  "Ninh Bình": "dest_ninh_binh",
  "Đà Nẵng": "dest_da_nang",
  "Hà Nội": "dest_ha_noi",
  "TP. Hồ Chí Minh": "dest_hcm",
  "Phú Quốc": "dest_phu_quoc",
  "Sa Pa": "dest_sa_pa",
  "Huế": "dest_hue",

  // Hero & Search
  "Cẩm Nang Du Lịch Số 1 Việt Nam": "hero_badge",
  "Điểm đến hoặc món ăn": "search_label_dest",
  "Vùng miền": "search_label_region",
  "Trải nghiệm": "search_label_exp",
  "Toàn bộ 3 miền": "search_region_all",
  "Điểm đến thịnh hành:": "trending_label",
  "Tất cả vùng miền": "filter_all_regions",
  "Miền Bắc": "filter_north",
  "Miền Trung": "filter_central",
  "Miền Nam": "filter_south",
  "Điểm du lịch": "map_cat_dest",
  "Món ăn đặc sản": "cat_foods",
  "Văn hóa di sản": "cat_culture",

  // 3 Regions
  "Khám Phá Theo Vùng Miền": "sec_regions_tag",
  "Ba Miền Tinh Hoa – Hội Tụ Bản Sắc": "sec_regions_title",
  "Mỗi vùng miền mang một dáng vẻ, hương vị ẩm thực và câu chuyện văn hóa độc đáo riêng biệt.": "sec_regions_subtitle",
  "Miền Bắc – Cội Nguồn Di Sản": "region_north_title",
  "Thủ đô nghìn năm văn hiến, non nước Tràng An, vịnh Hạ Long kỳ vĩ và những cung đường ruộng bậc thang Tây Bắc thơ mộng.": "region_north_desc",
  "Xem 25+ Điểm đến": "region_north_btn",
  "Miền Trung – Con Đường Di Sản": "region_central_title",
  "Cố đô Huế trầm mặc, phố cổ Hội An rực rỡ đèn lồng, hang động Phong Nha kỳ ảo và bờ biển xanh ngọc trải dài tít tắp.": "region_central_desc",
  "Xem 20+ Điểm đến": "region_central_btn",
  "Miền Nam – Năng Động & Hào Sảng": "region_south_title",
  "Sài Gòn hoa lệ hiện đại, sông nước miền Tây miệt vườn cây trái sum suê, và thiên đường đảo ngọc Phú Quốc biển xanh cát trắng.": "region_south_desc",
  "Xem 18+ Điểm đến": "region_south_btn",

  // Featured sections
  "Điểm Đến Du Lịch Hàng Đầu": "sec_destinations_title",
  "Tinh Hoa Ẩm Thực Việt": "sec_foods_title",
  "Được vinh danh trên bản đồ ẩm thực thế giới với hương vị cân bằng âm dương tinh tế.": "sec_foods_subtitle",
  "Di Sản & Bản Sắc Dân Tộc": "sec_culture_title",
  "Khám phá chiều sâu ngàn năm lịch sử, lễ hội truyền thống và làng nghề tài hoa.": "sec_culture_subtitle",
  "Cẩm Nang & Trải Nghiệm Du Lịch": "sec_blog_title",

  // Itinerary Banner
  "Lên Kế Hoạch Thông Minh": "banner_itinerary_badge",
  "Lên Kế Hoạch Chuyến Đi Dễ Dàng": "banner_itinerary_title",
  "Tự do thiết kế lịch trình theo ngày, chọn lọc các điểm tham quan đặc sắc, quán ăn ngon và tính toán chi phí chuyến đi phù hợp nhất với bạn.": "banner_itinerary_desc",
  "Bắt đầu lên lịch trình": "banner_itinerary_btn",
  "Khám phá điểm đến": "sec_destinations_btn",
  "Lộ trình phổ biến": "banner_popular_routes",
  "Cẩm nang tuyển chọn từ kinh nghiệm thực tế của người dân bản địa 3 miền.": "banner_routes_stats",

  // Destinations page
  "Điểm Đến Du Lịch Việt Nam": "dest_page_title",
  "Khám phá trọn vẹn non sông gấm vóc từ đỉnh Fansipan kỳ vĩ, vịnh Hạ Long kỳ quan đến miền sông nước Cửu Long thơ mộng.": "dest_page_sub",
  "Tất cả miền": "filter_all_regions",
  "Tất cả loại hình": "pill_all_types",
  "Danh lam thắng cảnh": "pill_danh_lam",
  "Di tích lịch sử": "pill_di_tich",
  "Biển đảo": "pill_bien_dao",
  "Núi rừng Tây Bắc": "pill_nui_rung",
  "Điểm Check-in đẹp": "pill_check_in",
  "Khu vui chơi": "pill_vui_choi",
  "Đánh giá cao nhất": "sort_highest_rating",
  "Lượt quan tâm nhiều": "sort_most_popular",
  "Giá vé: Thấp → Cao": "sort_price_asc",
  "Giá vé: Cao → Thấp": "sort_price_desc",

  // Foods page
  "Tinh Hoa Ẩm Thực Việt Nam": "food_page_title",
  "Hành trình vị giác đậm đà bản sắc: từ phong vị thanh tao miền Bắc, vị cay nồng đậm đà miền Trung đến sự ngọt ngào phóng khoáng của miền Nam.": "food_page_sub",
  "Tất cả món": "pill_all_foods",
  "Món truyền thống": "pill_traditional",
  "Ẩm thực đường phố": "pill_street_food",
  "Đặc sản nức tiếng": "pill_famous_specialty",
  "Cà phê & Đồ uống": "pill_coffee_drinks",
  "Món ngon theo mùa": "pill_seasonal_foods",
  "Được yêu thích nhất": "sort_highest_rating",
  "Giá: Thấp → Cao": "sort_price_asc",
  "Giá: Cao → Thấp": "sort_price_desc",

  // Restaurants page
  "Địa Điểm Ăn Uống": "restaurant_badge",
  "Quán Ăn Ngon & Địa Chỉ Chuẩn Vị": "restaurant_page_title",
  "Địa chỉ những quán ăn gia truyền lâu đời, tiệm ăn vỉa hè nức tiếng và không gian ẩm thực đậm nét văn hóa Việt.": "restaurant_page_sub",
  "Tất cả tỉnh thành": "all_provinces",
  "Tất cả đánh giá": "all_ratings",
  "Từ 4.5 ⭐ trở lên": "from_rating_45",
  "Từ 4.0 ⭐ trở lên": "from_rating_40",
  "Gần tôi nhất": "sort_nearest",
  "Lượt bình chọn nhiều": "sort_most_voted",

  // Culture page
  "Di Sản & Bản Sắc Văn Hóa Việt Nam": "culture_page_title",
  "Tôn vinh hồn cốt dân tộc: từ làn điệu quan họ, nhã nhạc cung đình, không gian cồng chiêng Tây Nguyên đến các làng nghề gốm, lụa hàng trăm năm tuổi.": "culture_page_sub",
  "Lễ hội truyền thống": "pill_festivals",
  "Làng nghề thủ công": "pill_craft_villages",
  "Nghệ thuật dân gian": "pill_folk_arts",
  "Di sản thế giới": "pill_world_heritage",
  "Phong tục & Tập quán": "pill_customs",
  "Trang phục truyền thống": "pill_costumes",
  "Tín ngưỡng": "pill_beliefs",

  // Map page
  "Bản Đồ Khám Phá Việt Nam": "map_page_heading",
  "Định vị danh thắng, ẩm thực chuẩn vị và di sản văn hóa 63 tỉnh thành trên nền tảng bản đồ tương tác siêu tốc & Google Maps thực tế": "map_page_sub",
  "Tất cả (3 miền)": "map_cat_all",
  "Toàn quốc": "map_region_all",
  "Danh sách địa điểm": "map_list_title",
  "Đang tải dữ liệu bản đồ...": "map_loading",
  "Chế độ hiển thị:": "map_mode_label",
  "Bản đồ Siêu Tốc": "map_mode_fast",
  "Google Maps Vệ Tinh": "map_mode_satellite",

  // Itinerary page
  "Đi Thế Nào?": "itinerary_page_badge",
  "Lập Kế Hoạch & Lịch Trình Du Lịch": "itinerary_page_title",
  "Tự do sắp xếp điểm đến, ẩm thực và trải nghiệm văn hóa theo từng ngày, tự động tính tổng ngân sách hoặc nhờ Trợ lý AI lên kế hoạch chỉ với 1 chạm.": "itinerary_page_sub",
  "Tên chuyến đi": "trip_name_label",
  "Điểm đến chính": "trip_dest_label",
  "Tổng chi phí dự kiến": "total_cost_label",
  "Các ngày trong hành trình": "itinerary_days_title",
  "Thêm ngày mới": "add_day_btn",
  "Lên kế hoạch với AI": "ai_plan_btn",

  // Card labels
  "Khám phá →": "card_explore_btn",
  "Xem quán ngon →": "card_food_btn",
  "Miễn phí": "price_free",
  "Quanh năm": "all_year_round",

  // Profile tabs & comparison
  "Lịch trình của tôi": "profile_tab_itin",
  "Yêu thích đã lưu": "profile_tab_fav",
  "Xem hồ sơ tài khoản": "profile_tab_compare",
  "Bảng So Sánh Quyền Lợi: Khách vs Thành Viên": "compare_title",
  "Xem góc nhìn Khách": "profile_preview_guest",
  "Quay lại quyền Thành viên": "profile_preview_member",

  // Footer
  "Nền tảng cẩm nang du lịch, ẩm thực và văn hóa Việt Nam toàn diện, kết nối du khách đến với vẻ đẹp của 63 tỉnh thành.": "footer_desc",
  "Khám Phá Nhanh": "footer_quick_links",
  "Vùng Miền Du Lịch": "footer_regions",
  "Cộng Đồng & Tiện Ích": "footer_community",
  "© 2026 VietExplore. Tôn vinh danh lam thắng cảnh và di sản văn hóa Việt Nam.": "footer_copyright"
};

/* =====================================================================
 * BỘ MÁY DỊCH TỰ ĐỘNG
 * - Dịch mọi text node, placeholder, title, aria-label, tiêu đề trang
 * - Tự dịch nội dung do JS sinh ra sau đó (thẻ, hộp thoại, thông báo)
 *   nhờ MutationObserver, không cần gọi lại thủ công
 * - Câu có giá trị động (tên, số lượng) dịch bằng mẫu {0}, {1}
 * - Lưu văn bản tiếng Việt gốc để chuyển ngược về Tiếng Việt chính xác
 * ===================================================================== */
const LANG_INDEX = { en: 1, fr: 2, ja: 3, zh: 4, ko: 5 };
const normalizeText = (str) => String(str || "").replace(/\s+/g, " ").trim();

let phraseMap = null;   // tiếng Việt chuẩn hóa → [vi, en, fr, ja, zh, ko] hoặc key trong translations
let patternList = null; // [{ re, rows }]

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildDictionaries() {
  if (phraseMap) return;
  phraseMap = new Map();

  // 1. Giá trị tiếng Việt của bảng translations (key → câu tiếng Việt)
  Object.entries(translations.vi).forEach(([key, viText]) => {
    const n = normalizeText(viText);
    if (n && !phraseMap.has(n)) phraseMap.set(n, { key });
  });

  // 2. Từ điển cụm từ cũ
  Object.entries(VIETNAMESE_PHRASE_DICTIONARY).forEach(([viText, key]) => {
    phraseMap.set(normalizeText(viText), { key });
  });

  // 3. Bảng cụm từ đầy đủ 6 ngôn ngữ (ưu tiên cao nhất)
  PHRASES.forEach(row => {
    phraseMap.set(normalizeText(row[0]), { row });
  });

  // 4. Mẫu câu có giá trị động: "Đã lưu \"{0}\" vào mục Yêu thích!"
  patternList = PATTERNS.map(row => {
    // {0} = giá trị bất kỳ, {0:n} = chỉ nhận số (tránh dịch nhầm "Ngày lễ" thành "Day lễ")
    const viPattern = normalizeText(row[0]);
    const parts = viPattern.split(/(\{\d(?::n)?\})/);
    const order = [];
    const reSource = parts.map(part => {
      const m = part.match(/^\{(\d)(:n)?\}$/);
      if (m) { order.push(Number(m[1])); return m[2] ? "(\\d[\\d.,]*)" : "(.+?)"; }
      return escapeRegExp(part);
    }).join("");
    return { re: new RegExp("^" + reSource + "$"), order, row, fixedLen: viPattern.replace(/\{\d(?::n)?\}/g, "").length };
  }).sort((a, b) => b.fixedLen - a.fixedLen); // mẫu cụ thể hơn được thử trước
}

function lookupExact(normalized, lang) {
  const entry = phraseMap.get(normalized);
  if (!entry) return null;
  if (entry.row) return entry.row[LANG_INDEX[lang]] || null;
  const dict = translations[lang];
  return (dict && dict[entry.key]) || null;
}

// Ký tự trang trí ở đầu / cuối câu được giữ nguyên khi tra từ điển
const LEADING_DECOR = /^([☆★•●✓✔✕×←→↗›»\-–:·(（\[\s]+)/;
const TRAILING_DECOR = /([\s:：!！?？.…→↗›»·\-–)）\]]+)$/;

/**
 * Dịch một câu tiếng Việt sang ngôn ngữ đích. Trả về null nếu không có bản dịch.
 */
export function translatePhrase(text, lang = getCurrentLanguage()) {
  if (lang === "vi" || !LANG_INDEX[lang]) return null;
  buildDictionaries();
  const normalized = normalizeText(text);
  if (!normalized) return null;

  // a. Khớp nguyên câu
  let hit = lookupExact(normalized, lang);
  if (hit) return hit;

  // b. Bỏ ký tự trang trí đầu/cuối (☆, •, :, …, →) rồi khớp lại
  const lead = (normalized.match(LEADING_DECOR) || ["", ""])[1];
  let core = normalized.slice(lead.length);
  const trail = (core.match(TRAILING_DECOR) || ["", ""])[1];
  core = core.slice(0, core.length - trail.length);
  if (core && (lead || trail)) {
    hit = lookupExact(core, lang);
    if (hit) return lead + hit + trail;
  }

  // c. Mẫu câu có giá trị động
  for (const pattern of patternList) {
    const m = normalized.match(pattern.re);
    if (!m) continue;
    let out = pattern.row[LANG_INDEX[lang]];
    if (!out) continue;
    pattern.order.forEach((idx, i) => {
      const value = m[i + 1];
      const translatedValue = lookupExact(normalizeText(value), lang) || value;
      out = out.split("{" + idx + "}").join(translatedValue);
    });
    return out;
  }
  return null;
}

/** Dịch một chuỗi bất kỳ, trả lại chuỗi gốc nếu không có bản dịch */
export function tr(text) {
  return translatePhrase(text) || text;
}

const SKIP_TAGS = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "TEXTAREA", "CODE", "PRE", "SVG"]);
// Thẻ chỉ dịch thuộc tính (placeholder, title), không đụng tới nội dung người dùng nhập
const ATTR_ONLY_TAGS = new Set(["TEXTAREA", "IFRAME"]);
const TRANSLATABLE_ATTRS = ["placeholder", "title", "aria-label"];
const textState = new WeakMap();  // TextNode → { orig, written }
const attrState = new WeakMap();  // Element → { attr: { orig, written } }

function isSkipped(el) {
  for (let cur = el; cur && cur !== document.body; cur = cur.parentElement) {
    if (SKIP_TAGS.has(cur.tagName) || cur.isContentEditable || cur.hasAttribute("data-no-translate")) return true;
  }
  return false;
}

function translateTextNode(node, lang) {
  const value = node.nodeValue;
  if (!value || !value.trim()) return;
  let state = textState.get(node);
  // Nội dung đã bị JS thay đổi sau lần dịch trước → coi là văn bản gốc mới
  if (!state || value !== state.written) {
    state = { orig: value, written: value };
    textState.set(node, state);
  }
  if (lang === "vi") {
    if (node.nodeValue !== state.orig) { node.nodeValue = state.orig; state.written = state.orig; }
    return;
  }
  const translated = translatePhrase(state.orig, lang);
  const lead = state.orig.match(/^\s*/)[0];
  const trail = state.orig.match(/\s*$/)[0];
  const next = translated ? lead + translated + trail : state.orig;
  if (node.nodeValue !== next) node.nodeValue = next;
  state.written = next;
}

function translateAttributes(el, lang) {
  for (const attr of TRANSLATABLE_ATTRS) {
    if (!el.hasAttribute(attr)) continue;
    const value = el.getAttribute(attr);
    let all = attrState.get(el);
    if (!all) { all = {}; attrState.set(el, all); }
    let state = all[attr];
    if (!state || value !== state.written) {
      state = { orig: value, written: value };
      all[attr] = state;
    }
    const next = lang === "vi" ? state.orig : (translatePhrase(state.orig, lang) || state.orig);
    if (value !== next) el.setAttribute(attr, next);
    state.written = next;
  }
}

function translateSubtree(root, lang) {
  if (!root) return;
  if (root.nodeType === Node.TEXT_NODE) {
    if (root.parentElement && !isSkipped(root.parentElement)) translateTextNode(root, lang);
    return;
  }
  if (root.nodeType !== Node.ELEMENT_NODE) return;
  if (ATTR_ONLY_TAGS.has(root.tagName)) { translateAttributes(root, lang); return; }
  if (isSkipped(root)) return;

  translateAttributes(root, lang);
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      if (node.nodeType === Node.ELEMENT_NODE) {
        if (ATTR_ONLY_TAGS.has(node.tagName)) {
          translateAttributes(node, lang);
          return NodeFilter.FILTER_REJECT;
        }
        if (SKIP_TAGS.has(node.tagName) || node.hasAttribute("data-no-translate") || node.isContentEditable) {
          return NodeFilter.FILTER_REJECT;
        }
      }
      return NodeFilter.FILTER_ACCEPT;
    }
  });
  let node;
  while ((node = walker.nextNode())) {
    if (node.nodeType === Node.TEXT_NODE) translateTextNode(node, lang);
    else translateAttributes(node, lang);
  }
}

let originalDocTitle = null;
let writtenDocTitle = null;
function translateDocumentTitle(lang) {
  if (originalDocTitle === null || document.title !== writtenDocTitle) {
    originalDocTitle = document.title;
  }
  const next = lang === "vi" ? originalDocTitle : (translatePhrase(originalDocTitle, lang) || originalDocTitle);
  if (document.title !== next) document.title = next;
  writtenDocTitle = next;
}

let observer = null;
let observerScheduled = false;
const pendingRoots = new Set();

function flushPending() {
  observerScheduled = false;
  const lang = getCurrentLanguage();
  const roots = [...pendingRoots];
  pendingRoots.clear();
  roots.forEach(root => { if (root.isConnected) translateSubtree(root, lang); });
  translateDocumentTitle(lang);
  observer?.takeRecords(); // bỏ qua các thay đổi do chính bộ dịch tạo ra
}

function startObserver() {
  if (observer || typeof MutationObserver === "undefined" || !document.body) return;
  observer = new MutationObserver(records => {
    for (const r of records) {
      if (r.type === "childList") r.addedNodes.forEach(n => pendingRoots.add(n));
      else if (r.type === "characterData") pendingRoots.add(r.target);
      else if (r.type === "attributes") pendingRoots.add(r.target);
    }
    if (!observerScheduled && pendingRoots.size) {
      observerScheduled = true;
      // Microtask: dịch trước khi trình duyệt vẽ khung hình → không thấy chữ tiếng Việt nhấp nháy
      queueMicrotask(flushPending);
    }
  });
  observer.observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: TRANSLATABLE_ATTRS
  });
  const titleEl = document.querySelector("head > title");
  if (titleEl) {
    new MutationObserver(() => {
      if (document.title !== writtenDocTitle) translateDocumentTitle(getCurrentLanguage());
    }).observe(titleEl, { childList: true, characterData: true, subtree: true });
  }
}

// Hộp thoại gốc của trình duyệt (alert / confirm / prompt) cũng được dịch
function patchNativeDialogs() {
  if (window.__i18nDialogsPatched) return;
  window.__i18nDialogsPatched = true;
  ["alert", "confirm", "prompt"].forEach(fn => {
    const original = window[fn];
    if (typeof original !== "function") return;
    window[fn] = function (message, ...rest) {
      return original.call(window, typeof message === "string" ? tr(message) : message, ...rest);
    };
  });
}

/**
 * Áp dụng bản dịch lên toàn bộ trang
 */
export function applyTranslations() {
  const lang = getCurrentLanguage();
  const dict = translations[lang] || translations.vi;
  document.documentElement.setAttribute("lang", lang);
  buildDictionaries();
  patchNativeDialogs();

  // 1. Phần tử gắn key rõ ràng: data-i18n, data-i18n-placeholder, data-i18n-title
  document.querySelectorAll("[data-i18n]").forEach(elem => {
    const key = elem.getAttribute("data-i18n");
    const value = dict[key] || translations.vi[key];
    if (value && elem.textContent !== value) elem.textContent = value;
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach(elem => {
    const value = dict[elem.getAttribute("data-i18n-placeholder")];
    if (value) elem.setAttribute("placeholder", value);
  });
  document.querySelectorAll("[data-i18n-title]").forEach(elem => {
    const value = dict[elem.getAttribute("data-i18n-title")];
    if (value) elem.setAttribute("title", value);
  });

  // 2. Toàn bộ văn bản & thuộc tính còn lại trên trang
  if (document.body) translateSubtree(document.body, lang);
  translateDocumentTitle(lang);
  observer?.takeRecords();
  startObserver();

  // 6. Tự động đồng bộ ngôn ngữ cho các iframe Google Maps trên trang
  const mapLang = lang === "zh" ? "zh-CN" : (lang === "ko" ? "ko" : (lang === "ja" ? "ja" : (lang === "fr" ? "fr" : (lang === "en" ? "en" : "vi"))));
  document.querySelectorAll('iframe[src*="google.com/maps"]').forEach(iframe => {
    const currentSrc = iframe.getAttribute("src");
    if (currentSrc && currentSrc.includes("hl=")) {
      const updatedSrc = currentSrc.replace(/hl=[a-zA-Z-]+/, `hl=${mapLang}`);
      if (updatedSrc !== currentSrc) {
        iframe.src = updatedSrc;
      }
    }
  });

  // 7. Cập nhật floating widget UI nếu có
  const currentFlag = document.getElementById("current-flag-icon");
  const currentCode = document.getElementById("current-lang-code");
  const activeLangConfig = SUPPORTED_LANGS[lang];
  if (currentFlag && activeLangConfig) {
    currentFlag.textContent = activeLangConfig.flag;
  }
  if (currentCode && activeLangConfig) {
    currentCode.textContent = activeLangConfig.code.toUpperCase();
  }

  // Active state trong panel ngôn ngữ
  document.querySelectorAll(".lang-option-btn").forEach(btn => {
    if (btn.getAttribute("data-lang") === lang) {
      btn.classList.add("active");
    } else {
      btn.classList.remove("active");
    }
  });
}
