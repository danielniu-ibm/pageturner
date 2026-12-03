// Sparse on-screen captions. `mark` is a named moment logged by record.mjs (raw/timeline.json),
// `dt` seconds after it, shown `for` seconds. pos: "title" (centre card), "bottom", or "left"
// (beside the framed tablet/phone).
export const captions = [
  { mark: "s1", dt: 1.2, for: 6.5, pos: "title",
    en: ["Pageturner", "A responsive bookstore · React 19 · Vite 8 · Tailwind CSS 4"],
    zh: ["Pageturner", "响应式在线书店 · React 19 · Vite 8 · Tailwind CSS 4"] },
  { mark: "covers", dt: 0.6, for: 8, pos: "bottom",
    en: "Every cover is drawn in CSS from a single hue value. No image files.",
    zh: "每个封面都由 CSS 根据一个色相值生成，没有任何图片文件" },

  { mark: "desktop", dt: 0.4, for: 3.7, pos: "bottom",
    en: "One codebase, three layouts",
    zh: "同一套代码，三种布局" },
  { mark: "targets", dt: 1.6, for: 6.5, pos: "left",
    en: "Every touch target is at least 40 px",
    zh: "所有触控目标不小于 40 px" },

  { mark: "filters", dt: 0.6, for: 8, pos: "left",
    en: "Filter by category, sort by price",
    zh: "按分类筛选，按价格排序" },
  { mark: "search", dt: 1, for: 7, pos: "bottom",
    en: "Search by title or author",
    zh: "按书名或作者搜索" },
  { mark: "cart", dt: 0.5, for: 4.6, pos: "bottom",
    en: "Slide-out cart with live subtotal, shipping and tax",
    zh: "侧滑购物车，小计、运费、税费实时更新" },
  { mark: "free-shipping", dt: 0.4, for: 7.5, pos: "bottom",
    en: "Free shipping unlocks at $35",
    zh: "满 $35 自动免运费" },

  { mark: "errors", dt: 0.5, for: 5.5, pos: "bottom",
    en: "Submit an empty form: all 5 field errors appear at once",
    zh: "提交空表单：5 个字段同时给出错误提示" },
  { mark: "confirmed", dt: 0.6, for: 7.5, pos: "bottom",
    en: "Order confirmed, cart cleared",
    zh: "下单成功，购物车清空" },

  { mark: "unit-tests", dt: 1.3, for: 3.6, pos: "bottom",
    en: "11 unit tests: catalog, cart, checkout rules",
    zh: "11 个单元测试：目录、购物车、结账规则" },
  { mark: "e2e-done", dt: 0.8, for: 12, pos: "bottom",
    en: "Playwright runs the full purchase flow on phone, tablet and desktop",
    zh: "Playwright 在手机、平板、桌面三种宽度下跑完整购买流程" },

  { mark: "s6", dt: 5.5, for: 13.5, pos: "title",
    en: ["Pageturner", "Fast, accessible, responsive"],
    zh: ["Pageturner", "快速 · 无障碍 · 响应式"] },
];
