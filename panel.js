/**
 * 沪游圈 - 筛选栏和城市详情面板
 * 
 * 提供以下模块：
 * - FilterPanel: 筛选栏模块
 * - DetailPanel: 城市详情面板模块
 * - CircleTooltip: 距离圈悬停提示模块
 */

// ============================================================
// 工具函数
// ============================================================

// HTML转义函数（防止XSS）
function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

// ============================================================
// 筛选配置
// ============================================================

const FILTER_CONFIG = {
  distance: [
    { label: "全部", min: 0, max: 99999 },
    { label: "100km内", min: 0, max: 100 },
    { label: "100-300km", min: 100, max: 300 },
    { label: "300-500km", min: 300, max: 500 },
    { label: "500-800km", min: 500, max: 800 },
    { label: "800km+", min: 800, max: 99999 },
  ],
  price: [
    { label: "全部", min: 0, max: 99999 },
    { label: "¥100以下", min: 0, max: 100 },
    { label: "¥100-300", min: 100, max: 300 },
    { label: "¥300-500", min: 300, max: 500 },
    { label: "¥500+", min: 500, max: 99999 },
  ],
  heat: [
    { label: "全部", value: "all" },
    { label: "🔴超热门", value: "superhot" },
    { label: "🟠热门", value: "hot" },
    { label: "🟡小众", value: "warm" },
    { label: "🟢冷门", value: "cool" },
  ],
};

// ============================================================
// 样式常量
// ============================================================

const PANEL_STYLES = `
  /* ---------- FilterPanel 样式 ---------- */
  .filter-panel {
    display: flex;
    gap: 16px;
    padding: 12px 20px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border-radius: 12px;
    box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);
    flex-wrap: wrap;
    align-items: center;
  }

  .filter-group {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .filter-label {
    color: rgba(255, 255, 255, 0.9);
    font-weight: 600;
    font-size: 14px;
    min-width: 48px;
  }

  .filter-buttons {
    display: flex;
    gap: 4px;
    flex-wrap: wrap;
  }

  .filter-btn {
    padding: 6px 12px;
    border: none;
    border-radius: 20px;
    background: rgba(255, 255, 255, 0.2);
    color: rgba(255, 255, 255, 0.9);
    font-size: 13px;
    cursor: pointer;
    transition: all 0.2s ease;
    white-space: nowrap;
  }

  .filter-btn:hover {
    background: rgba(255, 255, 255, 0.35);
    transform: translateY(-1px);
  }

  .filter-btn.active {
    background: #fff;
    color: #667eea;
    font-weight: 600;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  }

  /* ---------- DetailPanel 样式 ---------- */
  .detail-panel {
    position: fixed;
    top: 50%;
    right: -420px;
    transform: translateY(-50%);
    width: 380px;
    max-height: 85vh;
    background: #fff;
    border-radius: 16px 0 0 16px;
    box-shadow: -4px 0 25px rgba(0, 0, 0, 0.15);
    overflow: hidden;
    transition: right 0.4s cubic-bezier(0.4, 0, 0.2, 1);
    z-index: 1000;
    display: flex;
    flex-direction: column;
  }

  .detail-panel.open {
    right: 0;
  }

  .detail-header {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    padding: 24px;
    color: #fff;
    position: relative;
  }

  .detail-close {
    position: absolute;
    top: 12px;
    right: 12px;
    width: 32px;
    height: 32px;
    border: none;
    background: rgba(255, 255, 255, 0.2);
    color: #fff;
    border-radius: 50%;
    font-size: 20px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: background 0.2s;
  }

  .detail-close:hover {
    background: rgba(255, 255, 255, 0.35);
  }

  .detail-city-name {
    font-size: 32px;
    font-weight: 700;
    margin: 0 0 8px 0;
    text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  }

  .detail-route {
    font-size: 14px;
    opacity: 0.9;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .detail-route-arrow {
    color: #ffd700;
  }

  .detail-body {
    padding: 20px;
    overflow-y: auto;
    flex: 1;
  }

  .detail-stats {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
    margin-bottom: 20px;
  }

  .stat-card {
    background: #f8f9fa;
    border-radius: 12px;
    padding: 16px;
    text-align: center;
  }

  .stat-icon {
    font-size: 24px;
    margin-bottom: 4px;
  }

  .stat-value {
    font-size: 20px;
    font-weight: 700;
    color: #333;
  }

  .stat-unit {
    font-size: 12px;
    color: #888;
  }

  .stat-label {
    font-size: 12px;
    color: #666;
    margin-top: 4px;
  }

  .detail-section {
    margin-bottom: 20px;
  }

  .section-title {
    font-size: 14px;
    font-weight: 600;
    color: #333;
    margin-bottom: 10px;
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .heat-tags {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
  }

  .heat-tag {
    padding: 6px 12px;
    border-radius: 20px;
    font-size: 13px;
    font-weight: 500;
  }

  .heat-superhot {
    background: linear-gradient(135deg, #ff6b6b, #ee5a5a);
    color: #fff;
  }

  .heat-hot {
    background: linear-gradient(135deg, #ffa94d, #ff922b);
    color: #fff;
  }

  .heat-warm {
    background: linear-gradient(135deg, #ffd43b, #fab005);
    color: #333;
  }

  .heat-cool {
    background: linear-gradient(135deg, #69db7c, #51cf66);
    color: #fff;
  }

  .feature-tags {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
  }

  .feature-tag {
    padding: 6px 12px;
    border-radius: 8px;
    font-size: 12px;
    background: #e9ecef;
    color: #495057;
    border: 1px solid #dee2e6;
  }

  .detail-action {
    padding: 20px;
    border-top: 1px solid #eee;
    background: #fafafa;
  }

  .buy-ticket-btn {
    width: 100%;
    padding: 14px 24px;
    border: none;
    border-radius: 10px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: #fff;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    transition: all 0.3s ease;
    text-decoration: none;
  }

  .buy-ticket-btn:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
  }

  /* ---------- CircleTooltip 样式 ---------- */
  .circle-tooltip {
    position: fixed;
    background: rgba(255, 255, 255, 0.98);
    border-radius: 12px;
    padding: 16px;
    min-width: 240px;
    box-shadow: 0 8px 30px rgba(0, 0, 0, 0.2);
    z-index: 900;
    pointer-events: none;
    opacity: 0;
    transform: translateY(10px);
    transition: opacity 0.2s, transform 0.2s;
  }

  .circle-tooltip.visible {
    opacity: 1;
    transform: translateY(0);
  }

  .tooltip-title {
    font-size: 15px;
    font-weight: 700;
    color: #333;
    margin-bottom: 10px;
    padding-bottom: 8px;
    border-bottom: 1px solid #eee;
  }

  .tooltip-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 4px 0;
    font-size: 13px;
  }

  .tooltip-label {
    color: #666;
  }

  .tooltip-value {
    color: #333;
    font-weight: 500;
  }

  .tooltip-cities {
    margin-top: 10px;
    padding-top: 10px;
    border-top: 1px solid #eee;
    font-size: 12px;
    color: #888;
  }

  .tooltip-cities-list {
    margin-top: 4px;
    color: #667eea;
    font-weight: 500;
  }
`;

// ============================================================
// FilterPanel 模块
// ============================================================

const FilterPanel = {
  container: null,
  activeFilters: {
    distance: FILTER_CONFIG.distance[0],
    price: FILTER_CONFIG.price[0],
    heat: FILTER_CONFIG.heat[0],
  },
  filterCallbacks: [],

  /**
   * 初始化筛选栏
   * @param {string} containerSelector - 容器选择器
   */
  init(containerSelector) {
    this.injectStyles();
    this.container = document.querySelector(containerSelector);
    if (!this.container) {
      console.error(`FilterPanel: 未找到容器 ${containerSelector}`);
      return;
    }
    this.render();
  },

  /**
   * 注入CSS样式
   */
  injectStyles() {
    if (document.getElementById("panel-styles")) return;
    const styleEl = document.createElement("style");
    styleEl.id = "panel-styles";
    styleEl.textContent = PANEL_STYLES;
    document.head.appendChild(styleEl);
  },

  /**
   * 渲染筛选栏UI
   */
  render() {
    this.container.innerHTML = `
      <div class="filter-panel">
        ${this.renderFilterGroup("distance", "距离", FILTER_CONFIG.distance)}
        ${this.renderFilterGroup("price", "票价", FILTER_CONFIG.price)}
        ${this.renderFilterGroup("heat", "热度", FILTER_CONFIG.heat)}
      </div>
    `;
    this.bindEvents();
  },

  /**
   * 渲染单个筛选组
   */
  renderFilterGroup(type, label, options) {
    return `
      <div class="filter-group">
        <span class="filter-label">${label}</span>
        <div class="filter-buttons" data-type="${type}">
          ${options
            .map((opt, idx) => `
              <button class="filter-btn ${
                idx === 0 ? "active" : ""
              }" data-index="${idx}">
                ${opt.label}
              </button>
            `)
            .join("")}
        </div>
      </div>
    `;
  },

  /**
   * 绑定事件
   */
  bindEvents() {
    const groups = this.container.querySelectorAll(".filter-buttons");
    groups.forEach((group) => {
      const type = group.dataset.type;
      const buttons = group.querySelectorAll(".filter-btn");
      buttons.forEach((btn) => {
        btn.addEventListener("click", () => {
          this.setActive(type, parseInt(btn.dataset.index));
        });
      });
    });
  },

  /**
   * 设置激活状态
   */
  setActive(type, index) {
    const options =
      type === "distance"
        ? FILTER_CONFIG.distance
        : type === "price"
        ? FILTER_CONFIG.price
        : FILTER_CONFIG.heat;

    // 更新按钮状态
    const group = this.container.querySelector(
      `.filter-buttons[data-type="${type}"]`
    );
    group.querySelectorAll(".filter-btn").forEach((btn, idx) => {
      btn.classList.toggle("active", idx === index);
    });

    // 更新激活的筛选条件
    this.activeFilters[type] = options[index];

    // 触发回调
    this.notifyCallbacks();
  },

  /**
   * 注册筛选变化回调
   * @param {Function} callback - 回调函数，接收当前筛选条件
   */
  onFilter(callback) {
    if (typeof callback === "function") {
      this.filterCallbacks.push(callback);
    }
  },

  /**
   * 通知所有回调
   */
  notifyCallbacks() {
    const filters = this.getActiveFilters();
    this.filterCallbacks.forEach((cb) => {
      try {
        cb(filters);
      } catch (e) {
        console.error("Filter callback error:", e);
      }
    });
  },

  /**
   * 获取当前筛选条件
   * @returns {Object} 当前激活的筛选条件
   */
  getActiveFilters() {
    return { ...this.activeFilters };
  },

  /**
   * 重置所有筛选条件
   */
  reset() {
    this.setActive("distance", 0);
    this.setActive("price", 0);
    this.setActive("heat", 0);
  },
};

// ============================================================
// DetailPanel 模块
// ============================================================

const DetailPanel = {
  panel: null,

  /**
   * 初始化详情面板（延迟创建DOM）
   */
  init() {
    this.injectStyles();
    this.createPanel();
  },

  /**
   * 创建面板DOM
   */
  createPanel() {
    // 检查是否已存在
    let existingPanel = document.querySelector(".detail-panel");
    if (existingPanel) {
      this.panel = existingPanel;
      return;
    }

    this.panel = document.createElement("div");
    this.panel.className = "detail-panel";
    this.panel.innerHTML = `
      <div class="detail-header">
        <button class="detail-close" title="关闭">×</button>
        <h2 class="detail-city-name">城市名</h2>
        <div class="detail-route">
          <span>上海</span>
          <span class="detail-route-arrow">→</span>
          <span class="detail-dest">目的地</span>
        </div>
      </div>
      <div class="detail-body">
        <div class="detail-stats">
          <div class="stat-card">
            <div class="stat-icon">📍</div>
            <div class="stat-value"><span class="stat-distance">0</span></div>
            <div class="stat-label">直线距离(km)</div>
          </div>
          <div class="stat-card">
            <div class="stat-icon">🚄</div>
            <div class="stat-value"><span class="stat-duration">0</span></div>
            <div class="stat-label">高铁时长</div>
          </div>
          <div class="stat-card">
            <div class="stat-icon">💰</div>
            <div class="stat-value"><span class="stat-price-min">0</span></div>
            <div class="stat-label">最低票价</div>
          </div>
          <div class="stat-card">
            <div class="stat-icon">💳</div>
            <div class="stat-value"><span class="stat-price-max">0</span></div>
            <div class="stat-label">最高票价</div>
          </div>
        </div>
        <div class="detail-section">
          <div class="section-title">🔥 热度</div>
          <div class="heat-tags" id="detail-heat-tags"></div>
        </div>
        <div class="detail-section">
          <div class="section-title">🎯 特色标签</div>
          <div class="feature-tags" id="detail-feature-tags"></div>
        </div>
      </div>
      <div class="detail-action">
        <a class="buy-ticket-btn" href="https://www.ctrip.com/trains/" target="_blank" rel="noopener">
          <span>🚄</span>
          <span>去携程购票</span>
        </a>
      </div>
    `;

    // 绑定关闭事件
    this.panel.querySelector(".detail-close").addEventListener("click", () => {
      this.hide();
    });

    document.body.appendChild(this.panel);
  },

  /**
   * 显示城市详情
   * @param {Object} cityData - 城市数据对象
   */
  show(cityData) {
    if (!this.panel) this.init();

    const {
      name = "未知城市",
      distance = 0,
      duration = "0",
      priceMin = 0,
      priceMax = 0,
      heatLevel = "warm",
      heatLabel = "小众",
      features = [],
    } = cityData;

    // 更新头部
    this.panel.querySelector(".detail-city-name").textContent = name;
    this.panel.querySelector(".detail-dest").textContent = name;

    // 更新统计数据
    this.panel.querySelector(".stat-distance").textContent = distance.toFixed(0);
    this.panel.querySelector(".stat-duration").textContent = duration;
    this.panel.querySelector(".stat-price-min").textContent = `¥${priceMin}`;
    this.panel.querySelector(".stat-price-max").textContent = `¥${priceMax}`;

    // 更新热度标签
    const heatContainer = this.panel.querySelector("#detail-heat-tags");
    heatContainer.innerHTML = `
      <span class="heat-tag heat-${heatLevel}">${heatLabel}</span>
    `;

    // 更新特色标签
    const featureContainer = this.panel.querySelector("#detail-feature-tags");
    if (features && features.length > 0) {
      featureContainer.innerHTML = features
        .map((f) => `<span class="feature-tag">${escapeHtml(f)}</span>`)
        .join("");
    } else {
      featureContainer.innerHTML = '<span class="feature-tag">暂无特色标签</span>';
    }

    // 更新购票链接
    const buyBtn = this.panel.querySelector(".buy-ticket-btn");
    const searchUrl = `https://www.ctrip.com/trains/search.html?searchkey=${encodeURIComponent(
      name
    )}`;
    buyBtn.href = searchUrl;

    // 显示面板
    this.panel.classList.add("open");
  },

  /**
   * 隐藏详情面板
   */
  hide() {
    if (this.panel) {
      this.panel.classList.remove("open");
    }
  },

  /**
   * 检查面板是否可见
   * @returns {boolean}
   */
  isVisible() {
    return this.panel && this.panel.classList.contains("open");
  },
};

// ============================================================
// CircleTooltip 模块 - 距离圈悬停提示
// ============================================================

const CircleTooltip = {
  tooltip: null,
  currentCircle: null,
  hideTimeout: null,

  /**
   * 初始化
   */
  init() {
    this.createTooltip();
    this.injectStyles();
  },

  /**
   * 创建tooltip元素
   */
  createTooltip() {
    let existing = document.querySelector(".circle-tooltip");
    if (existing) {
      this.tooltip = existing;
      return;
    }

    this.tooltip = document.createElement("div");
    this.tooltip.className = "circle-tooltip";
    this.tooltip.innerHTML = `
      <div class="tooltip-title"></div>
      <div class="tooltip-content"></div>
      <div class="tooltip-cities">
        <div class="tooltip-label">本圈城市：</div>
        <div class="tooltip-cities-list"></div>
      </div>
    `;
    document.body.appendChild(this.tooltip);
  },

  /**
   * 注入样式
   */
  injectStyles() {
    // 样式已在 PANEL_STYLES 中定义
  },

  /**
   * 显示提示
   * @param {number} distance - 距离(km)
   * @param {MouseEvent} event - 鼠标事件
   * @param {string[]} cities - 本圈城市列表
   */
  show(distance, event, cities = []) {
    // 清除隐藏超时
    if (this.hideTimeout) {
      clearTimeout(this.hideTimeout);
      this.hideTimeout = null;
    }

    // 计算耗时估算
    const driveHours = (distance / 100).toFixed(1);
    const trainHours = (distance / 250).toFixed(1);
    const priceRef = this.getPriceReference(distance);

    // 更新内容
    this.tooltip.querySelector(".tooltip-title").textContent = `距离上海约 ${distance}km 圈`;

    const content = this.tooltip.querySelector(".tooltip-content");
    content.innerHTML = `
      <div class="tooltip-row">
        <span class="tooltip-label">自驾</span>
        <span class="tooltip-value">约 ${driveHours} 小时</span>
      </div>
      <div class="tooltip-row">
        <span class="tooltip-label">高铁</span>
        <span class="tooltip-value">约 ${trainHours} 小时</span>
      </div>
      <div class="tooltip-row">
        <span class="tooltip-label">票价参考</span>
        <span class="tooltip-value">${priceRef}</span>
      </div>
    `;

    // 更新城市列表
    const citiesList = this.tooltip.querySelector(".tooltip-cities-list");
    if (cities.length > 0) {
      citiesList.textContent = cities.join("、");
      this.tooltip.querySelector(".tooltip-cities").style.display = "block";
    } else {
      this.tooltip.querySelector(".tooltip-cities").style.display = "none";
    }

    // 定位并显示
    this.positionTooltip(event);
    this.tooltip.classList.add("visible");
  },

  /**
   * 定位tooltip
   */
  positionTooltip(event) {
    const padding = 15;
    const tooltipRect = this.tooltip.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    let x = event.clientX + padding;
    let y = event.clientY + padding;

    // 边界检测
    if (x + tooltipRect.width > viewportWidth) {
      x = event.clientX - tooltipRect.width - padding;
    }
    if (y + tooltipRect.height > viewportHeight) {
      y = event.clientY - tooltipRect.height - padding;
    }

    this.tooltip.style.left = `${x}px`;
    this.tooltip.style.top = `${y}px`;
  },

  /**
   * 隐藏提示
   */
  hide() {
    this.hideTimeout = setTimeout(() => {
      this.tooltip.classList.remove("visible");
    }, 100);
  },

  /**
   * 获取票价参考
   */
  getPriceReference(distance) {
    // 简单估算：每公里约0.4-0.5元
    const minPrice = Math.round(distance * 0.35);
    const maxPrice = Math.round(distance * 0.55);
    return `¥${minPrice}-${maxPrice}`;
  },

  /**
   * 绑定悬停事件到距离圈元素
   * @param {HTMLElement|NodeList} circles - 距离圈元素或选择器
   */
  bindToCircles(circles) {
    const circleElements =
      typeof circles === "string"
        ? document.querySelectorAll(circles)
        : circles;

    circleElements.forEach((circle) => {
      circle.addEventListener("mouseenter", (e) => {
        const distance = parseInt(circle.dataset.distance) || 0;
        const cities = (circle.dataset.cities || "").split(",").filter(Boolean);
        this.show(distance, e, cities);
      });

      circle.addEventListener("mousemove", (e) => {
        this.positionTooltip(e);
      });

      circle.addEventListener("mouseleave", () => {
        this.hide();
      });
    });
  },
};

// ============================================================
// 便捷函数
// ============================================================

/**
 * 获取当前激活的筛选条件
 * @returns {Object} 当前筛选条件
 */
function getActiveFilters() {
  return FilterPanel.getActiveFilters();
}

/**
 * 检查城市是否符合筛选条件
 * @param {Object} cityData - 城市数据
 * @param {Object} filters - 筛选条件
 * @returns {boolean} 是否符合
 */
function filterCity(cityData, filters) {
  const { distance, price, heat } = filters;

  // 检查距离
  if (cityData.distance < distance.min || cityData.distance > distance.max) {
    return false;
  }

  // 检查票价
  if (cityData.priceMin < price.min || cityData.priceMax > price.max) {
    return false;
  }

  // 检查热度
  if (heat.value !== "all" && cityData.heatLevel !== heat.value) {
    return false;
  }

  return true;
}

// ============================================================
// 导出模块
// ============================================================

// 如果使用 ES Module，可以这样导出
// export { FilterPanel, DetailPanel, CircleTooltip, getActiveFilters, filterCity, FILTER_CONFIG };

// 如果使用全局变量（供 HTML 直接引入使用），已通过 window 对象暴露
window.FilterPanel = FilterPanel;
window.DetailPanel = DetailPanel;
window.CircleTooltip = CircleTooltip;
window.getActiveFilters = getActiveFilters;
window.filterCity = filterCity;
window.FILTER_CONFIG = FILTER_CONFIG;
