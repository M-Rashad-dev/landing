/**
 * The «تيكنو» showcase store: what a merchant sees on the theme's «معاينة» before buying it — the approved home
 * image (docs/plans/tekno) with its sections, texts and numbers. Pictures in public/themes/store/tekno/demo are free
 * Unsplash photos without visible brands; the brand names are made up. Shown only on the theme's demo page, never saved.
 */
import type { DesignData, ProductCard } from "@/themes/store/shared/types";
import { TEKNO_CARD_DEFAULTS, TEKNO_CART_DEFAULTS, TEKNO_LISTING_DEFAULTS, TEKNO_PAGE_DEFAULTS, type TeknoDesign, type TeknoSection } from "./types";

const IMAGES = ["laptop", "desk", "headphones", "headphones-orange", "headphones-white", "headphones-wired", "earbuds", "phone", "phone-hand", "tablet", "watch", "watch-sport", "keyboard", "keyboard-white", "mouse", "cable"] as const;
type Pic = (typeof IMAGES)[number];

const src = (name: Pic) => `/themes/store/tekno/demo/${name}.jpg`;
const id = (name: Pic) => IMAGES.indexOf(name) + 1;
const urls = (name: Pic) => ({ thumb: src(name), medium: src(name), large: src(name) });
const image = (name: Pic) => ({ id: id(name), alt: null, width: null, height: null, urls: urls(name) });

const all = { type: "all_products" as const, target_id: null, url: null };
const none = { type: "none" as const, target_id: null, url: null };
const search = (word: string) => ({ type: "search" as const, target_id: null, url: word });

type Chip = [label: string, value: string];

function item(n: number, name: string, price: number, compare: number | null, pic: Pic, chips: Chip[], rating: [number, number] | null = null, stock: number | null = null): ProductCard {
  return {
    id: n,
    slug: `demo-${n}`,
    name,
    short_description: null,
    price,
    compare_at_price: compare,
    discount_percent: compare ? Math.round(((compare - price) / compare) * 100) : null,
    image: image(pic),
    available: true,
    needs_options: false,
    max_quantity: stock,
    rating: rating ? { average: rating[0], count: rating[1] } : null,
    spec_chips: chips.map(([label, value]) => ({ label, value })),
  };
}

const PRODUCTS: ProductCard[] = [
  item(1, "موبايل 6.7\" بكاميرا 108 ميجا", 18499, 20999, "phone", [["الرامات", "8GB"], ["التخزين", "256GB"], ["الشبكة", "5G"]], [4.8, 312]),
  item(2, "لابتوب 14\" خفيف للشغل والدراسة", 24999, null, "laptop", [["المعالج", "Core i5"], ["الرامات", "16GB"], ["التخزين", "512GB"]], [4.6, 97]),
  item(3, "سماعة لاسلكي بعزل ضوضاء", 1499, 1999, "earbuds", [["العزل", "ANC"], ["البطارية", "30 ساعة"], ["البلوتوث", "Bluetooth 5.3"]], [4.9, 540], 3),
  item(4, "تابلت 11\" مع قلم", 12750, 15900, "tablet", [["الرامات", "8GB"], ["التخزين", "128GB"], ["الشبكة", "Wi-Fi"], ["الحالة", "كسر زيرو"]], [4.5, 41]),
  item(5, "كيبورد ميكانيكال لاسلكي RGB", 2350, null, "keyboard", [["السويتشات", "Hot-swap"], ["اللغة", "عربي/إنجليزي"]], [4.7, 128]),
  item(6, "ساعة ذكية بشاشة AMOLED ومتابعة صحية", 2599, 3999, "watch", [["البطارية", "بطارية 7 أيام"], ["الموقع", "GPS"], ["المية", "مقاومة للمية"], ["الدفع", "NFC للدفع"]], [4.8, 206], 14),
  item(7, "لابتوب برو 15 للشغل والجيمنج", 32999, 38500, "desk", [["المعالج", "Core i7"], ["الرامات", "16GB RAM"], ["التخزين", "512GB SSD"]], [4.7, 64]),
  item(8, "ماوس لاسلكي صامت", 450, null, "mouse", [["الاتصال", "لاسلكي"]], [4.6, 88]),
  item(9, "سماعة رأس بعزل ضوضاء", 1499, 2499, "headphones", [["العزل", "ANC"], ["البطارية", "40 ساعة"]], [4.8, 133]),
  item(10, "لابتوب ماكس 15", 36500, null, "desk", [["المعالج", "Core i7"], ["الرامات", "32GB"], ["التخزين", "1TB SSD"]], [4.9, 52]),
  item(11, "لابتوب إير 13", 19999, 21999, "laptop", [["المعالج", "Core i5"], ["الرامات", "8GB"], ["التخزين", "256GB SSD"]], [4.5, 77]),
  item(12, "سماعة رأس سلكية للمكالمات", 650, null, "headphones-wired", [["الميكروفون", "مايك مدمج"]], [4.4, 39]),
  item(13, "كابل شحن سريع USB-C 65W", 450, 550, "cable", [["القدرة", "65W"], ["الطول", "1.5 متر"]], [4.7, 210]),
  item(14, "موبايل 6.1\" خفيف", 12999, null, "phone-hand", [["الرامات", "6GB"], ["التخزين", "128GB"]], [4.5, 58]),
  item(15, "ساعة رياضية بشاشة دايرية", 1899, 2299, "watch-sport", [["البطارية", "10 أيام"], ["المية", "مقاومة للمية"]], [4.6, 71]),
  item(16, "سماعة رأس بيضا لاسلكي", 2199, null, "headphones-white", [["العزل", "ANC"]], [4.7, 45]),
  item(17, "كيبورد لاسلكي نحيف", 1250, null, "keyboard-white", [["اللغة", "عربي/إنجليزي"]], [4.5, 60]),
];
const by = (...ids: number[]) => ids.map((n) => PRODUCTS[n - 1]!);

const s = (sectionId: string, section: Omit<TeknoSection, "id" | "visible">): TeknoSection => ({ id: sectionId, visible: true, ...section }) as TeknoSection;

const CATEGORIES = [
  { id: 1, name: "موبايلات", slug: "demo-phones", pic: "phone" as Pic, count: 64 },
  { id: 2, name: "لابتوبات", slug: "demo-laptops", pic: "laptop" as Pic, count: 38 },
  { id: 3, name: "تابلت", slug: "demo-tablets", pic: "tablet" as Pic, count: 21 },
  { id: 4, name: "سماعات", slug: "demo-audio", pic: "headphones" as Pic, count: 56 },
  { id: 5, name: "ساعات ذكية", slug: "demo-watches", pic: "watch" as Pic, count: 27 },
  { id: 6, name: "جيمنج", slug: "demo-gaming", pic: "keyboard" as Pic, count: 33 },
  { id: 7, name: "كيبوردات", slug: "demo-keyboards", pic: "keyboard-white" as Pic, count: 19 },
  { id: 8, name: "ماوس", slug: "demo-mice", pic: "mouse" as Pic, count: 24 },
];

export const TEKNO_DEMO_DESIGN: TeknoDesign = {
  settings: {
    colors: { primary: "#2563eb", secondary: "#22d3ee", background: "#f2f4f8", text: "#0b1220", dark: "#0f1a2e", deal: "#a3e635" },
    font: "cairo",
    font_size: "medium",
    logo_media_id: null,
    favicon_media_id: null,
    display_font: true,
    button: "rounded",
    header: { sticky: true, search: true, announcement: "شحن مجاني فوق 2000 ج · ضمان الوكيل على كل الأجهزة", hotline: "19999", track_link: true, search_categories: true },
    footer: {
      about: "أجهزة أصلية بضمان الوكيل، وتقسيط من غير مقدم، وتوصيل لكل المحافظات.",
      show_pages: true,
      phone: "19999",
      whatsapp: "01000000000",
      email: null,
      address: "القاهرة",
      social: { facebook: "https://facebook.com", instagram: "https://instagram.com", tiktok: null, x: null, youtube: "https://youtube.com", snapchat: null },
      help_links: [1, 2, 3],
    },
    general: { whatsapp_button: false, show_out_of_stock: true, products_per_page: 24 },
    mega_menu: {
      enabled: true,
      items: [
        {
          category_id: 2,
          columns: [
            { title: "حسب الاستخدام", links: ["للدراسة", "للشغل", "للجيمنج", "للتصميم"].map((label) => ({ label, link: search(label) })) },
            { title: "حسب السعر", links: ["أقل من 15 ألف", "15 – 30 ألف", "30 – 50 ألف", "أكتر من 50 ألف"].map((label) => ({ label, link: all })) },
          ],
          promo: { media_id: id("laptop"), title: "لابتوبات الطلبة", text: "خصم لحد 20%", link: all },
        },
        { category_id: 1, columns: [], promo: null },
        { category_id: 4, columns: [], promo: null },
        { category_id: 6, columns: [], promo: null },
        { category_id: 8, columns: [], promo: null },
      ],
    },
    product_card: { ...TEKNO_CARD_DEFAULTS, badge_label: "الحالة" },
    installments: { enabled: true, months: [6, 12, 18, 24], card_months: 12, interest_percent: 0, min_price: 2000, providers: ["شركة تقسيط 1", "شركة تقسيط 2", "كروت البنوك"], note: null },
    product_page: { ...TEKNO_PAGE_DEFAULTS, brand_label: "البراند", model_label: "الموديل", box_table: "في العلبة", warranty_table: "الضمان", promises: [{ icon: "badge-check", text: "ضمان الوكيل سنتين" }, { icon: "return", text: "استبدال 14 يوم" }, { icon: "wrench", text: "صيانة معتمدة" }] },
    listing: TEKNO_LISTING_DEFAULTS,
    cart: TEKNO_CART_DEFAULTS,
  },
  sections: [
    s("demo-hero", {
      type: "tech_hero",
      props: {
        slides: [
          { kicker: "وصل حديثًا", title: "لابتوب بأداء يجري معاك في الشغل واللعب", highlight: "يجري", subtitle: null, media_id: id("desk"), chips: ["Core i7", "16GB RAM", "512GB SSD", "شاشة 15.6\""], product_id: 7, button_label: "اشتري دلوقتي", link: all, second_label: "المواصفات كاملة", second_link: all },
          { kicker: "سماعات", title: "صوت نقي وعزل ضوضاء في كل مكان", highlight: "نقي", subtitle: null, media_id: id("headphones-white"), chips: ["ANC", "40 ساعة", "Bluetooth 5.3"], product_id: 9, button_label: "اشتري دلوقتي", link: all, second_label: null, second_link: none },
        ],
        tiles: [
          { media_id: id("headphones-orange"), kicker: "سماعات", title: "صوت نقي وعزل ضوضاء", text: "من 1,499 ج.م", color: "#0e7490", link: search("سماعات") },
          { media_id: id("keyboard"), kicker: "جيمنج", title: "كل اللي محتاجه للعب", text: "خصم 15%", color: "#3730a3", link: search("جيمنج") },
        ],
      },
    }),
    s("demo-trust", {
      type: "features",
      props: {
        title: null,
        items: [
          { icon: "badge-check", title: "ضمان الوكيل", text: "سنة على الأقل" },
          { icon: "return", title: "استبدال 14 يوم", text: "لو فيه عيب صناعة" },
          { icon: "tag", title: "تقسيط بدون مقدم", text: "لحد 24 شهر" },
          { icon: "truck", title: "توصيل سريع", text: "لكل المحافظات" },
          { icon: "cash", title: "الدفع عند الاستلام", text: "أو كارت ومحفظة" },
        ],
      },
    }),
    s("demo-categories", { type: "categories", props: { title: "تسوّق حسب القسم", description: null, category_ids: [], shape: "circle", layout: "grid", columns_desktop: 8, columns_mobile: 4 } }),
    s("demo-deal", { type: "deal_of_day", props: { kicker: "عرض اليوم · بيخلص بالليل", product_id: 6, title: null, chips: null, ends: "midnight", ends_at: null, stock_start: 50, button_label: "الحق العرض", show_installment: true } }),
    s("demo-tabs", {
      type: "product_tabs",
      props: {
        kicker: "الأكثر طلبًا",
        title: "اختار جهازك",
        description: null,
        limit: 10,
        tabs: [
          { label: "الأكثر مبيعًا", source: "best_sellers", category_id: null, product_ids: [] },
          { label: "وصل حديثًا", source: "latest", category_id: null, product_ids: [] },
          { label: "عروض", source: "offers", category_id: null, product_ids: [] },
          { label: "جيمنج", source: "category", category_id: 6, product_ids: [] },
        ],
      },
    }),
    s("demo-finder", {
      type: "device_finder",
      props: {
        kicker: "مش متأكد إيه المناسب؟",
        title: "لاقي الإكسسوار المناسب لجهازك",
        text: "اختار البراند والموديل، ونطلّعلك الجرابات والشواحن والإسكرينات اللي بتركب عليه بالظبط.",
        type_label: "النوع",
        types: [],
        brands: [
          { name: "نوفا", models: [{ name: "نوفا X 12 برو", product_ids: [3, 13, 12, 8], link: all }, { name: "نوفا X 10", product_ids: [13, 16], link: all }] },
          { name: "زينترو", models: [{ name: "زينترو Z5", product_ids: [9, 13, 8], link: all }] },
        ],
      },
    }),
    s("demo-compare", { type: "compare_table", props: { kicker: "محتار بين أكتر من جهاز؟", title: "قارن قبل ما تشتري", product_ids: [2, 10, 11], recommended_id: 10, rows: [{ label: "المعالج", best_id: 10 }, { label: "الرامات", best_id: 10 }, { label: "التخزين", best_id: 10 }, { label: "البطارية", best_id: 2 }, { label: "الوزن", best_id: 11 }], show_price: true, show_add: true } }),
    s("demo-together", { type: "buy_together", props: { kicker: "بيتشتروا مع بعض", title: "كمّل جهازك ووفّر", product_id: 2, accessory_ids: [8, 9], button_label: "أضف التلاتة للسلة" } }),
    s("demo-installments", { type: "installments", props: { kicker: "من غير مقدم ومن غير فوايد", title: "قسّط جهازك على راحتك", text: "اختار عدد الشهور وشوف القسط قبل ما تطلب. بنقبل شركات التقسيط وكروت البنوك.", product_id: 2, providers: null, note: null } }),
    s("demo-brands", { type: "brands", props: { title: "براندات بنتعامل معاها", items: ["NOVA", "ZENTRO", "PIXELO", "VOLTX", "ORBIT", "KAIRO", "SONIQ", "GRID"].map((name) => ({ media_id: null, name, link: search(name) })) } }),
    s("demo-trade", { type: "trade_in", props: { kicker: "Trade-in", title: "بدّل جهازك القديم بخصم على الجديد", text: "قولنا جهازك وحالته، ونكلمك بسعره ونخصمه من الجهاز الجديد.", steps: ["ابعت بيانات جهازك", "نقيّمه ونكلمك", "خصم على الجديد"], device_types: ["موبايل", "لابتوب", "تابلت", "ساعة"], conditions: ["ممتاز", "كويس", "فيه عيوب"], button_label: "ابعت على واتساب" } }),
    s("demo-services", {
      type: "services",
      props: {
        title: "الضمان وخدمة ما بعد البيع",
        items: [
          { icon: "badge-check", title: "ضمان الوكيل الرسمي", text: "على كل الأجهزة، والمدة مكتوبة في صفحة كل منتج." },
          { icon: "wrench", title: "مراكز صيانة", text: "في القاهرة والإسكندرية والمنصورة." },
          { icon: "return", title: "استبدال 14 يوم", text: "لو فيه عيب صناعة، من غير أسئلة." },
          { icon: "headset", title: "دعم فني", text: "واتساب من 10 الصبح لـ 10 بالليل." },
        ],
      },
    }),
    s("demo-reviews", {
      type: "testimonials",
      props: {
        title: "آراء العملاء",
        source: "manual",
        items: [
          { name: "أحمد · القاهرة", rating: 5, text: "اللابتوب وصل متغلّف وبضمان الوكيل، والتقسيط كان سهل جدًا.", product: "لابتوب 14\"" },
          { name: "منة · الجيزة", rating: 5, text: "قارنت بين 3 لابتوبات في الموقع واخترت الأنسب، شكرًا.", product: "لابتوب ماكس 15" },
          { name: "كريم · المنصورة", rating: 4, text: "السماعة ممتازة والعزل قوي. التوصيل خد يومين.", product: "سماعة لاسلكي" },
          { name: "سارة · الإسكندرية", rating: 5, text: "بدّلت موبايلي القديم وأخدت خصم محترم على الجديد.", product: "موبايل 6.7\"" },
        ],
      },
    }),
  ],
};

export const TEKNO_DEMO_DATA: DesignData = {
  products: {
    "demo-hero:0": by(7),
    "demo-hero:1": by(9),
    "demo-deal": by(6),
    "demo-tabs:0": by(1, 2, 3, 4, 5, 7, 9, 6, 13, 15),
    "demo-tabs:1": by(10, 11, 14, 16, 17, 12, 15, 13, 8, 4),
    "demo-tabs:2": PRODUCTS.filter((p) => p.compare_at_price).slice(0, 10),
    "demo-tabs:3": by(5, 17, 9, 16, 8),
    "demo-finder:0:0": by(3, 13, 12, 8),
    "demo-finder:0:1": by(13, 16),
    "demo-finder:1:0": by(9, 13, 8),
    "demo-together": by(2, 8, 9),
    "demo-installments": by(2),
  },
  view_all: {},
  links: {
    "demo-hero:0": "/products",
    "demo-hero:0:second": "/products",
    "demo-hero:1": "/products",
    "demo-hero:1:second": null,
    "demo-hero:tile:0": "/products?q=سماعات",
    "demo-hero:tile:1": "/products?q=جيمنج",
    "demo-finder:0:0": "/products",
    "demo-finder:0:1": "/products",
    "demo-finder:1:0": "/products",
    "mega:0:0:0": "/products?q=للدراسة",
    "mega:0:0:1": "/products?q=للشغل",
    "mega:0:0:2": "/products?q=للجيمنج",
    "mega:0:0:3": "/products?q=للتصميم",
    "mega:0:1:0": "/products",
    "mega:0:1:1": "/products",
    "mega:0:1:2": "/products",
    "mega:0:1:3": "/products",
    "mega:0:promo": "/products",
  },
  media: Object.fromEntries(IMAGES.map((name) => [String(id(name)), urls(name)])),
  categories: [
    ...CATEGORIES.map((c) => ({ id: c.id, parent_id: null, name: c.name, slug: c.slug })),
    { id: 21, parent_id: 2, name: "لابتوبات الطلبة", slug: "demo-student" },
    { id: 22, parent_id: 2, name: "لابتوبات للشغل", slug: "demo-work" },
    { id: 23, parent_id: 1, name: "موبايلات أندرويد", slug: "demo-android" },
    { id: 24, parent_id: 4, name: "سماعات لاسلكي", slug: "demo-wireless" },
  ],
  pages: [
    { id: 1, title: "الضمان والصيانة", slug: "demo-warranty" },
    { id: 2, title: "الاستبدال", slug: "demo-returns" },
    { id: 3, title: "التقسيط", slug: "demo-installments" },
  ],
  reviews: [],
  ...{
    category_tiles: { "demo-categories": CATEGORIES.map((c) => ({ id: c.id, name: c.name, slug: c.slug, image: image(c.pic), products_count: c.count })) },
    compare: {
      "demo-compare": {
        products: by(2, 10, 11),
        rows: [
          { label: "المعالج", group: "الأداء", values: { "2": "Core i5", "10": "Core i7", "11": "Core i5" } },
          { label: "الرامات", group: "الأداء", values: { "2": "16GB", "10": "32GB", "11": "8GB" } },
          { label: "التخزين", group: "الأداء", values: { "2": "512GB SSD", "10": "1TB SSD", "11": "256GB SSD" } },
          { label: "البطارية", group: "البطارية والوزن", values: { "2": "12 ساعة", "10": "9 ساعات", "11": "12 ساعة" } },
          { label: "الوزن", group: "البطارية والوزن", values: { "2": "1.4 كجم", "10": "1.9 كجم", "11": "1.2 كجم" } },
        ],
      },
    },
    product_categories: {},
  },
};
