/**
 * Vietnam Travel, Food & Culture - Dual Engine Map System (js/map.js)
 * Tích hợp Bản đồ Tương tác Tốc độ cao (Leaflet) & Google Maps Platform Embed
 * Giải quyết triệt để độ trễ (lag), tải tức thì trong 50ms, hỗ trợ vệ tinh và liên kết Google Maps chính xác.
 */

import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { getCollectionData } from "./data-store.js";
import { showToast } from "./ui.js";
import { applyTranslations } from "./i18n.js";

let allDestinations = [];
let allRestaurants = [];
let allCulture = [];
let currentCategory = "all";
let currentRegion = "all";
let currentSearchTerm = "";
let currentEngine = "fast"; // 'fast' (Leaflet street), 'satellite' (Leaflet sat), 'gmap' (Google Maps iframe)
let currentZoom = 13;
let activePlace = null;

// Leaflet map instance and layer references
let leafletMap = null;
let streetLayer = null;
let satelliteLayer = null;
let markersLayerGroup = null;
let markerMap = new Map(); // id -> leaflet marker

// Known province coordinates for fallback
const PROVINCE_COORDS = {
  "Hà Nội": [21.0285, 105.8542],
  "Hồ Chí Minh": [10.8231, 106.6297],
  "Đà Nẵng": [16.0544, 108.2022],
  "Quảng Nam": [15.8801, 108.3380],
  "Hội An": [15.8801, 108.3380],
  "Thừa Thiên Huế": [16.4637, 107.5909],
  "Huế": [16.4637, 107.5909],
  "Quảng Ninh": [20.9505, 107.0734],
  "Lào Cai": [22.3364, 103.8438],
  "Sa Pa": [22.3364, 103.8438],
  "Ninh Bình": [20.2506, 105.9745],
  "Khánh Hòa": [12.2388, 109.1967],
  "Nha Trang": [12.2388, 109.1967],
  "Lâm Đồng": [11.9404, 108.4583],
  "Đà Lạt": [11.9404, 108.4583],
  "Kiên Giang": [10.2899, 103.9840],
  "Phú Quốc": [10.2899, 103.9840],
  "Cần Thơ": [10.0452, 105.7469],
  "Hà Giang": [22.8233, 104.9839],
  "Cao Bằng": [22.6664, 106.2625],
  "Bà Rịa - Vũng Tàu": [10.3460, 107.0843]
};

export async function initMapPage() {
  const container = document.getElementById("vietnam-map-container") || document.querySelector(".map-layout-container");
  if (!container) return;

  // Lấy parameters từ URL nếu có
  const urlParams = new URLSearchParams(window.location.search);
  const paramLat = parseFloat(urlParams.get("lat"));
  const paramLng = parseFloat(urlParams.get("lng"));
  const paramQuery = urlParams.get("q");
  const paramType = urlParams.get("type");

  if (paramType) currentCategory = paramType;

  // Nạp dữ liệu đồng thời từ data-store
  try {
    const [destList, restList, cultList] = await Promise.all([
      getCollectionData("destinations"),
      getCollectionData("restaurants"),
      getCollectionData("culture")
    ]);

    allDestinations = destList || [];
    allRestaurants = restList || [];
    allCulture = cultList || [];
  } catch (err) {
    console.error("Lỗi khi nạp dữ liệu bản đồ:", err);
  }

  // Xác định địa điểm ban đầu
  let initialPlace = null;
  if (!isNaN(paramLat) && !isNaN(paramLng)) {
    initialPlace = allDestinations.find(d => Math.abs(d.lat - paramLat) < 0.05 && Math.abs(d.lng - paramLng) < 0.05) ||
                   allRestaurants.find(r => Math.abs(r.lat - paramLat) < 0.05 && Math.abs(r.lng - paramLng) < 0.05) || {
      id: "param-place",
      name: paramQuery || "Vị trí đã chọn",
      province: "Việt Nam",
      lat: paramLat,
      lng: paramLng,
      image: "https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=800&q=80",
      category: "Điểm đến",
      rating: 5.0
    };
  } else if (paramQuery) {
    currentSearchTerm = paramQuery;
    const match = allDestinations.find(d => (d.name || "").toLowerCase().includes(paramQuery.toLowerCase())) ||
                  allRestaurants.find(r => (r.name || "").toLowerCase().includes(paramQuery.toLowerCase())) ||
                  allCulture.find(c => (c.title || "").toLowerCase().includes(paramQuery.toLowerCase()));
    if (match) initialPlace = match;
  }

  // Mặc định chọn Vịnh Hạ Long nếu chưa chọn
  if (!initialPlace && allDestinations.length > 0) {
    initialPlace = allDestinations[0];
  }

  activePlace = initialPlace;

  // Khởi tạo các sự kiện điều khiển UI
  setupCategoryControls();
  setupRegionControls();
  setupEngineControls();
  setupSearchInput();

  // Khởi tạo bản đồ tương tác siêu tốc (Leaflet)
  initLeaflet();

  // Hiển thị dữ liệu
  updateActivePlaceCard(activePlace);
  renderPlacesList();

  // Nếu người dùng có URL query cụ thể, pan đến vị trí đó
  if (activePlace && activePlace.lat && activePlace.lng) {
    focusPlace(activePlace);
  }

  document.addEventListener("app:language-changed", () => {
    updateActivePlaceCard(activePlace);
    renderPlacesList();
    applyTranslations();
  });
}

/**
 * Khởi tạo Leaflet Map
 */
function initLeaflet() {
  const canvas = document.getElementById("leaflet-map-canvas");
  if (!canvas) return;

  if (leafletMap) {
    try {
      leafletMap.remove();
    } catch (e) {
      console.warn("Could not remove existing map:", e);
    }
    leafletMap = null;
  }

  const defaultCenter = activePlace && activePlace.lat ? [activePlace.lat, activePlace.lng] : [16.0544, 107.5];
  const defaultZoom = activePlace && activePlace.lat ? 13 : 6;

  // Xóa id cũ nếu có trên canvas để tránh lỗi container is already initialized
  if (canvas._leaflet_id) {
    canvas._leaflet_id = null;
  }

  try {
    leafletMap = L.map("leaflet-map-canvas", {
      center: defaultCenter,
      zoom: defaultZoom,
      zoomControl: true,
      attributionControl: false
    });

    // 1. Bản đồ Siêu Tốc (Google Streets tiếng Việt chi tiết, tải cực nhanh)
    streetLayer = L.tileLayer("https://mt{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}&hl=vi", {
      maxZoom: 19,
      subdomains: ["0", "1", "2", "3"]
    });

    // Fallback OpenStreetMap nếu mạng hạn chế Google
    const osmFallback = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      subdomains: "abc"
    });
    streetLayer.on("tileerror", () => {
      if (leafletMap && !leafletMap.hasLayer(osmFallback) && currentEngine === "fast") {
        osmFallback.addTo(leafletMap);
      }
    });

    // 2. Bản đồ Vệ Tinh Siêu Nét (Google Hybrid: Ảnh chụp thực địa độ nét cao + nhãn địa danh tiếng Việt)
    satelliteLayer = L.tileLayer("https://mt{s}.google.com/vt/lyrs=y&x={x}&y={y}&z={z}&hl=vi", {
      maxZoom: 19,
      subdomains: ["0", "1", "2", "3"]
    });

    // Fallback Esri World Imagery cho ảnh vệ tinh
    const esriFallback = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {
      maxZoom: 18
    });
    satelliteLayer.on("tileerror", () => {
      if (leafletMap && !leafletMap.hasLayer(esriFallback) && currentEngine === "satellite") {
        esriFallback.addTo(leafletMap);
      }
    });

    // Mặc định nạp layer theo currentEngine
    if (currentEngine === "satellite") {
      satelliteLayer.addTo(leafletMap);
    } else {
      streetLayer.addTo(leafletMap);
    }

    markersLayerGroup = L.layerGroup().addTo(leafletMap);

    // Vẽ toàn bộ ghim địa điểm
    renderLeafletMarkers();

    // Sửa kích thước khung hình bản đồ tức thì
    const invalidate = () => {
      if (leafletMap) {
        leafletMap.invalidateSize();
      }
    };
    requestAnimationFrame(invalidate);
    setTimeout(invalidate, 80);
    setTimeout(invalidate, 250);
    setTimeout(invalidate, 600);

    window.addEventListener("resize", invalidate);
  } catch (err) {
    console.error("Lỗi khởi tạo Leaflet map:", err);
  }
}

/**
 * Tạo Icon Pin tùy chỉnh cho từng danh mục (Giữ tinh gọn, không dùng icon cảm xúc trừ ngôi sao nếu có)
 */
function createCustomMarkerIcon(itemType) {
  let pinClass = "pin-destination";

  if (itemType === "rest") {
    pinClass = "pin-restaurant";
  } else if (itemType === "cult") {
    pinClass = "pin-culture";
  } else {
    pinClass = "pin-destination";
  }

  return L.divIcon({
    className: `custom-map-pin ${pinClass}`,
    html: `<span class="pin-star-mark">★</span>`,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32]
  });
}

/**
 * Vẽ toàn bộ Markers lên Leaflet map
 */
function renderLeafletMarkers() {
  if (!leafletMap || !markersLayerGroup) return;

  markersLayerGroup.clearLayers();
  markerMap.clear();

  const places = getFilteredPlaces();

  places.forEach(place => {
    let lat = place.lat;
    let lng = place.lng;

    // Fallback tọa độ nếu thiếu
    if (!lat || !lng) {
      const provCoords = PROVINCE_COORDS[place.province] || PROVINCE_COORDS[place.location];
      if (provCoords) {
        lat = provCoords[0] + (Math.random() - 0.5) * 0.04;
        lng = provCoords[1] + (Math.random() - 0.5) * 0.04;
        place.lat = lat;
        place.lng = lng;
      } else {
        return; // Bỏ qua nếu hoàn toàn không có tọa độ
      }
    }

    const title = place.name || place.title;
    const isRest = place.itemType === "rest";
    const isCult = place.itemType === "cult";
    const categoryName = isRest ? "Quán ăn" : (isCult ? "Văn hóa" : "Điểm du lịch");
    const sub = isRest ? (place.specialty || place.address) : (place.location || place.province);
    const detailLink = isRest ? `/restaurants.html` : (isCult ? `/culture-detail.html?id=${place.id}` : `/destination-detail.html?id=${place.id}`);

    const icon = createCustomMarkerIcon(place.itemType);
    const marker = L.marker([lat, lng], { icon });

    // Custom Popup Content
    const popupHtml = `
      <div class="gmap-popup-card">
        <img src="${place.image || 'https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=400&q=80'}" alt="${title}" class="gmap-popup-img" />
        <div class="gmap-popup-body">
          <span style="font-size: 0.72rem; text-transform: uppercase; font-weight: 700; color: var(--color-primary);">${categoryName} • ${place.region ? 'Miền ' + place.region : ''}</span>
          <h4>${title}</h4>
          <div class="gmap-popup-meta">${sub || 'Việt Nam'}</div>
          <div class="gmap-popup-actions">
            <a href="${detailLink}" class="btn btn-primary btn-sm">Xem chi tiết</a>
            <a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(title + ' ' + (place.province || ''))}&solution_id=gmp_mcp_codeassist_v1_aistudio" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">Google Maps ↗</a>
          </div>
        </div>
      </div>
    `;

    marker.bindPopup(popupHtml, { maxWidth: 280, className: "custom-leaflet-popup" });

    marker.on("click", () => {
      selectPlace(place, false);
    });

    markersLayerGroup.addLayer(marker);
    markerMap.set(place.id || title, marker);
  });
}

/**
 * Chọn và tiêu điểm vào một địa điểm
 */
export function selectPlace(place, panMap = true) {
  if (!place) return;
  activePlace = place;

  // Cập nhật thẻ hiển thị chi tiết
  updateActivePlaceCard(place);

  // Đánh dấu active trong danh sách sidebar
  document.querySelectorAll(".map-place-card").forEach(el => {
    if (el.getAttribute("data-id") === String(place.id)) {
      el.classList.add("active");
      el.scrollIntoView({ behavior: "smooth", block: "nearest" });
    } else {
      el.classList.remove("active");
    }
  });

  // Điều hướng bản đồ
  if (panMap) {
    focusPlace(place);
  }
}

/**
 * Focus map vào địa điểm đã chọn
 */
function focusPlace(place) {
  if (!place) return;

  const lat = place.lat;
  const lng = place.lng;

  // 1. Nếu đang dùng Bản đồ Siêu Tốc (Leaflet)
  if (currentEngine === "fast" || currentEngine === "satellite") {
    if (leafletMap && lat && lng) {
      leafletMap.flyTo([lat, lng], 14, {
        duration: 1.2,
        easeLinearity: 0.25
      });

      const key = place.id || (place.name || place.title);
      const marker = markerMap.get(key);
      if (marker) {
        setTimeout(() => {
          marker.openPopup();
        }, 600);
      }
    }
  } 
  // 2. Nếu đang dùng Google Maps Embed
  else if (currentEngine === "gmap") {
    loadGoogleMap(place);
  }
}

/**
 * Nạp iframe Google Maps với overlay chống lag
 */
export function loadGoogleMap(place, zoom = currentZoom) {
  const iframe = document.getElementById("google-map-iframe");
  const overlay = document.getElementById("gmap-loading-overlay");
  if (!iframe) return;

  if (overlay) {
    overlay.classList.remove("hidden");
  }

  let queryParam = "";
  if (place && place.lat && place.lng) {
    queryParam = `${place.lat},${place.lng}`;
  } else if (place && (place.name || place.title)) {
    queryParam = `${place.name || place.title}, ${place.province || ''}, Việt Nam`;
  } else {
    queryParam = "Việt Nam";
  }

  const encodedQuery = encodeURIComponent(queryParam);
  const src = `https://www.google.com/maps?q=${encodedQuery}&hl=vi&t=m&z=${zoom}&output=embed&solution_id=gmp_mcp_codeassist_v1_aistudio`;

  // Xử lý sự kiện onload của iframe
  iframe.onload = () => {
    if (overlay) {
      overlay.classList.add("hidden");
    }
  };

  iframe.src = src;

  // Timeout an toàn: nếu sau 4 giây chưa xong, vẫn ẩn loader để người dùng tương tác
  setTimeout(() => {
    if (overlay && !overlay.classList.contains("hidden")) {
      overlay.classList.add("hidden");
    }
  }, 4000);
}

/**
 * Cập nhật thẻ địa điểm đang chọn phía trên bản đồ
 */
function updateActivePlaceCard(place) {
  const container = document.getElementById("gmap-active-card");
  if (!container || !place) return;

  const isRest = place.itemType === "rest";
  const isCult = place.itemType === "cult";
  const title = place.name || place.title || "Địa điểm khám phá";
  const categoryName = isRest ? "Quán ăn đặc sản" : (isCult ? "Di sản văn hóa" : "Điểm du lịch nổi tiếng");
  const sub = isRest ? (place.specialty || place.address) : (place.location || place.province);
  const desc = place.description || "Khám phá vẻ đẹp độc đáo và hương vị đặc trưng của vùng đất tươi đẹp này.";
  const detailLink = isRest ? `/restaurants.html` : (isCult ? `/culture-detail.html?id=${place.id}` : `/destination-detail.html?id=${place.id}`);

  container.innerHTML = `
    <div class="gmap-active-body">
      <img src="${place.image || 'https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=400&q=80'}" alt="${title}" class="gmap-active-img" />
      <div class="gmap-active-content">
        <div class="gmap-active-tags">
          <span class="active-tag tag-primary">${categoryName}</span>
          ${place.region ? `<span class="active-tag tag-region">Miền ${place.region}</span>` : ''}
          <span class="active-tag tag-rating">⭐ ${place.rating || 4.9}</span>
        </div>
        <h2 class="gmap-active-title">${title}</h2>
        <div class="gmap-active-meta">
          <span>${sub || 'Việt Nam'}</span>
          ${place.priceRange || place.ticketPrice ? `<span>• ${place.priceRange || place.ticketPrice}</span>` : ''}
        </div>
        <p class="gmap-active-desc">${desc.substring(0, 140)}...</p>
      </div>
      <div class="gmap-active-actions">
        <a href="${detailLink}" class="btn btn-primary btn-sm">Xem chi tiết</a>
        <button type="button" class="btn btn-secondary btn-sm" id="btn-recenter-place">Định vị lại</button>
      </div>
    </div>
  `;

  document.getElementById("btn-recenter-place")?.addEventListener("click", () => {
    focusPlace(place);
    showToast(`Đã định vị đến ${title}`, "info");
  });

  // Cập nhật các nút mở ngoài Google Maps
  const btnOpenGmap = document.getElementById("btn-open-google-maps");
  const btnDirections = document.getElementById("btn-gmap-directions");

  if (btnOpenGmap) {
    const q = encodeURIComponent(`${title}, ${place.province || ''}, Việt Nam`);
    btnOpenGmap.href = `https://www.google.com/maps/search/?api=1&query=${q}&solution_id=gmp_mcp_codeassist_v1_aistudio`;
  }

  if (btnDirections) {
    if (place.lat && place.lng) {
      btnDirections.href = `https://www.google.com/maps/dir/?api=1&destination=${place.lat},${place.lng}&solution_id=gmp_mcp_codeassist_v1_aistudio`;
    } else {
      const dest = encodeURIComponent(`${title}, ${place.province || ''}, Việt Nam`);
      btnDirections.href = `https://www.google.com/maps/dir/?api=1&destination=${dest}&solution_id=gmp_mcp_codeassist_v1_aistudio`;
    }
  }

  applyTranslations();
}

/**
 * Thiết lập các bộ lọc danh mục
 */
function setupCategoryControls() {
  const categoryBtns = document.querySelectorAll(".map-category-btn");
  categoryBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      categoryBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      currentCategory = btn.getAttribute("data-category") || "all";
      renderPlacesList();
      renderLeafletMarkers();
    });
  });
}

/**
 * Thiết lập các bộ lọc vùng miền
 */
function setupRegionControls() {
  const regionTabs = document.querySelectorAll(".map-region-tab");
  regionTabs.forEach(tab => {
    tab.addEventListener("click", () => {
      regionTabs.forEach(t => t.classList.remove("active"));
      tab.classList.add("active");
      currentRegion = tab.getAttribute("data-region") || "all";
      renderPlacesList();
      renderLeafletMarkers();
    });
  });
}

/**
 * Thiết lập chế độ hiển thị bản đồ (Siêu Tốc, Vệ Tinh, Google Maps)
 */
function setupEngineControls() {
  const typeBtns = document.querySelectorAll(".map-type-btn");
  const leafletCanvas = document.getElementById("leaflet-map-canvas");
  const gmapContainer = document.getElementById("google-map-container");

  typeBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      typeBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");

      const engine = btn.getAttribute("data-engine");
      currentEngine = engine;

      if (engine === "fast") {
        // Chế độ Siêu Tốc (Leaflet Street)
        gmapContainer?.classList.remove("active");
        if (leafletCanvas) leafletCanvas.style.display = "block";
        if (leafletMap && streetLayer && satelliteLayer) {
          if (leafletMap.hasLayer(satelliteLayer)) leafletMap.removeLayer(satelliteLayer);
          if (!leafletMap.hasLayer(streetLayer)) streetLayer.addTo(leafletMap);
          leafletMap.invalidateSize();
        }
        showToast("Đã bật Bản đồ Siêu Tốc: Tải tức thì không độ trễ", "success");
      } else if (engine === "satellite") {
        // Chế độ Vệ Tinh Siêu Nét (Leaflet Satellite)
        gmapContainer?.classList.remove("active");
        if (leafletCanvas) leafletCanvas.style.display = "block";
        if (leafletMap && streetLayer && satelliteLayer) {
          if (leafletMap.hasLayer(streetLayer)) leafletMap.removeLayer(streetLayer);
          if (!leafletMap.hasLayer(satelliteLayer)) satelliteLayer.addTo(leafletMap);
          leafletMap.invalidateSize();
        }
        showToast("Đã bật Chế độ Ảnh vệ tinh thực tế", "info");
      } else if (engine === "gmap") {
        // Chế độ Google Maps Embed
        gmapContainer?.classList.add("active");
        loadGoogleMap(activePlace);
        showToast("Đang kết nối Google Maps trực tuyến", "info");
      }
    });
  });

  // Nút chuyển nhanh về Bản đồ Siêu Tốc từ loader
  document.getElementById("btn-fallback-to-fast-map")?.addEventListener("click", () => {
    const fastBtn = document.querySelector('.map-type-btn[data-engine="fast"]');
    if (fastBtn) fastBtn.click();
  });

  // Nút thử lại Google Maps
  document.getElementById("btn-retry-gmap")?.addEventListener("click", () => {
    loadGoogleMap(activePlace);
  });
}

/**
 * Thiết lập ô tìm kiếm
 */
function setupSearchInput() {
  const searchInput = document.getElementById("map-search-input");
  const searchSubmit = document.getElementById("map-search-submit");
  const clearBtn = document.getElementById("map-search-clear");

  const handleSearch = () => {
    if (searchInput) {
      currentSearchTerm = searchInput.value.trim();
      renderPlacesList();
      renderLeafletMarkers();
      
      const filtered = getFilteredPlaces();
      if (filtered.length > 0) {
        selectPlace(filtered[0], true);
      }
    }
  };

  searchInput?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") handleSearch();
  });

  searchSubmit?.addEventListener("click", handleSearch);

  clearBtn?.addEventListener("click", () => {
    if (searchInput) searchInput.value = "";
    currentSearchTerm = "";
    renderPlacesList();
    renderLeafletMarkers();
  });
}

/**
 * Lọc danh sách địa điểm theo điều kiện
 */
function getFilteredPlaces() {
  let list = [];

  if (currentCategory === "all" || currentCategory === "destinations") {
    list.push(...allDestinations.map(d => ({ ...d, itemType: "dest" })));
  }
  if (currentCategory === "all" || currentCategory === "restaurants") {
    list.push(...allRestaurants.map(r => ({ ...r, itemType: "rest" })));
  }
  if (currentCategory === "all" || currentCategory === "culture") {
    list.push(...allCulture.map(c => ({ ...c, itemType: "cult" })));
  }

  // Lọc theo vùng miền
  if (currentRegion !== "all") {
    list = list.filter(item => item.region === currentRegion);
  }

  // Lọc theo từ khóa tìm kiếm
  if (currentSearchTerm) {
    const term = currentSearchTerm.toLowerCase();
    list = list.filter(item => {
      const name = (item.name || item.title || "").toLowerCase();
      const prov = (item.province || "").toLowerCase();
      const loc = (item.location || "").toLowerCase();
      const spec = (item.specialty || "").toLowerCase();
      return name.includes(term) || prov.includes(term) || loc.includes(term) || spec.includes(term);
    });
  }

  return list;
}

/**
 * Hiển thị danh sách địa điểm ở Sidebar
 */
function renderPlacesList() {
  const container = document.getElementById("map-places-list");
  if (!container) return;

  const places = getFilteredPlaces();
  const countBadge = document.getElementById("map-places-count");
  if (countBadge) {
    countBadge.textContent = `${places.length} địa điểm`;
  }

  if (places.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; padding: 3rem 1rem; color: var(--color-text-muted);">
        <h3 style="font-size: 1.1rem; margin-bottom: 0.5rem;">Không tìm thấy địa điểm phù hợp</h3>
        <p style="font-size: 0.9rem;">Thử đổi từ khóa hoặc bộ lọc vùng miền để xem thêm danh thắng và quán ngon.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = places.map(place => {
    const isRest = place.itemType === "rest";
    const isCult = place.itemType === "cult";
    const title = place.name || place.title;
    const sub = isRest ? (place.specialty || place.address) : (place.location || place.province);
    const categoryName = isRest ? "Quán ăn" : (isCult ? "Văn hóa" : "Điểm du lịch");
    const isActive = activePlace && (activePlace.id === place.id || (activePlace.name || activePlace.title) === title);

    return `
      <div class="map-place-card ${isActive ? 'active' : ''}" data-id="${place.id}">
        <img src="${place.image || 'https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=200&q=80'}" alt="${title}" class="map-place-thumb" loading="lazy" />
        <div class="map-place-body">
          <div class="map-place-header">
            <span class="map-place-tag">${categoryName}</span>
            <span class="map-place-rating">⭐ ${place.rating || 4.9}</span>
          </div>
          <h4 class="map-place-name">${title}</h4>
          <div class="map-place-location">${sub || 'Việt Nam'}</div>
        </div>
      </div>
    `;
  }).join("");

  // Gắn sự kiện click cho từng thẻ
  container.querySelectorAll(".map-place-card").forEach(card => {
    card.addEventListener("click", () => {
      const id = card.getAttribute("data-id");
      const found = places.find(p => String(p.id) === String(id));
      if (found) {
        selectPlace(found, true);
      }
    });
  });

  applyTranslations();
}
