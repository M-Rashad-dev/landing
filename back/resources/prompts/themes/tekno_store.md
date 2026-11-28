# Theme Document: `tekno_store` («تيكنو» — Electronics Store Theme)

- **Kind:** `store`
- **Theme Key:** `tekno_store`
- **Audience:** phones, laptops, tablets, headphones, smart watches, gaming and accessories stores (Egyptian Arabic copy addresses the customer in the masculine: «اختار جهازك»، «أضف للسلة»). Buyers decide by specs, price, installments and warranty.
- **Look:** a dark navy frame (`dark`) with the store's electric blue (`primary`) and cyan (`secondary`), lime (`deal`) for installments and savings, titles in Readex Pro, cards of 16px corners on a light grey page.
- **`MAX_SECTIONS`:** `30`
- **Built-in Section Types (`SECTION_TYPES`):** `tech_hero`, `features`, `categories`, `deal_of_day`, `product_tabs`, `products`, `banners`, `countdown`, `video`, `brands`, `services`, `testimonials`, `faq`, `cta`, `device_finder`, `compare_table`, `buy_together`, `installments`, `trade_in` (plus `ai` for approved custom AI sections)
- **Allowed Fonts (`settings.font`):** `cairo`, `tajawal`, `almarai`, `ibm_plex_arabic`, `noto_kufi`, `readex_pro`
- **Never type prices or brands into texts.** Prices, old prices, discounts and monthly amounts always come from the products; real brand names or logos only when the merchant gives them.

## 1. Settings (`settings`)
- `colors`: `{ "primary": "#rrggbb", "secondary": "#rrggbb", "background": "#rrggbb", "text": "#rrggbb", "dark": "#rrggbb", "deal": "#rrggbb" }` (`dark` = header, opening and «عرض اليوم»; `deal` = the lime of installments and savings)
- `font`: required string in the allowed fonts; `font_size`: `"small" | "medium" | "large"`
- `display_font`: required boolean (Readex Pro titles); `button`: `"rounded" | "pill" | "square"`
- `logo_media_id`, `favicon_media_id`: nullable integer
- `header`: `sticky`, `search`, `track_link`, `search_categories` (required booleans), `announcement` (nullable `<= 200`), `hotline` (nullable phone `<= 30`)
- `footer`: `about` (nullable `<= 500`), `show_pages` (bool), `phone`, `whatsapp` (nullable `<= 30`), `email` (nullable email), `address` (nullable `<= 200`), `social` (`{ facebook, instagram, tiktok, x, youtube, snapchat }`, each null or url), `help_links` (array `0..4` of store page ids)
- `general`: `whatsapp_button`, `show_out_of_stock` (required booleans), `products_per_page` (`[12, 16, 24, 32, 48]`)
- `mega_menu`: `{ "enabled": bool, "items": [ (0..10) { "category_id": int, "columns": [ (0..2) { "title" <= 30, "links": [ (1..8) { "label" <= 30, "link" } ] } ], "promo": null | { "media_id": int|null, "title" <= 40, "text" <= 40, "link" } } ] }`; with no items the menu shows the categories and their sub-categories.
- `product_card`: `{ "show_specs": bool, "show_compare": bool, "show_rating": bool, "show_installment": bool, "low_stock": 0..20, "badge_label": string|null (<= 30, the spec row drawn as a badge: «الحالة»), "radius": 0..24 }`
- `installments`: display only, never a way to pay: `{ "enabled": bool, "months": int[] (1..6 of [3, 6, 9, 12, 18, 24, 36]), "card_months": one of months, "interest_percent": 0..100, "min_price": int, "providers": string[] (<= 6, each <= 30), "note": string|null (<= 120) }`
- `product_page`: `{ "gallery": "thumbs | slider", "zoom": bool, "description": bool, "reviews": bool, "whatsapp_ask": bool, "related_enabled": bool, "related": "category | similar", "sticky_bar": bool, "sticky_buttons": "cart | both | buy", "viewers": { "enabled": bool, "min": int, "max": int, "every": 3..300 }, "delivery": bool, "promises": [ (0..3) { "icon", "text" <= 40 } ], "brand_label", "model_label" (<= 30, the spec rows read as brand and model), "box_table", "warranty_table" (<= 60, the spec tables with their own tab) }`
- `listing`: `{ "columns_desktop": 2..5, "columns_mobile": 1..2, "banner": bool, "subcategories": "circles | chips", "filters": "open | button | hidden", "spec_filters": bool }`
- `cart`: `{ "free_shipping_bar": bool, "suggestions_enabled": bool, "suggestions": "offers | latest", "order_notes": bool }`

Store Link Shape (every `*_link` and item `link`): `{ "type": "none | all_products | offers | category | product | url | search", "target_id": int|null, "url": string|null }` (`target_id` required for `category` / `product`, `url` required https for `url`; for `search` the `url` holds the word to search for, `<= 60`).

## 2. Section Types (`sections`)
Icons for `features`, `services` and the promises: `["truck", "cash", "return", "shield", "support", "gift", "star", "clock", "tag", "heart", "package", "phone", "wrench", "headset", "badge-check"]`.
- **`tech_hero`:** `slides` (array `1..4` of `{ kicker <= 40, title (required <= 90), highlight <= 30 (a word of the title in cyan), subtitle <= 200, media_id (nullable), chips (array 0..4 of strings <= 20: «Core i7», «16GB RAM»), product_id (nullable: the slide shows its real price, old price and monthly amount), button_label (required <= 30), link, second_label <= 30, second_link }`), `tiles` (array `0..2` of `{ media_id (nullable), kicker <= 30, title (required <= 50), text <= 40, color ("#rrggbb" or null), link }`).
- **`features`:** the trust strip under the opening: `title` (`<= 80`), `items` (array `2..5` of `{ icon, title <= 40, text <= 120 }`).
- **`categories`:** `title` (`<= 80`), `description` (`<= 200`), `category_ids` (array `<= 24` ints), `shape` (`"circle" | "square" | "card"`), `layout` (`"grid" | "slider"`), `columns_desktop` (`3..8`), `columns_mobile` (`2..4`).
- **`deal_of_day`:** one product with a timer: `kicker` (`<= 50`), `product_id` (required real id), `title` (`<= 90`, null = the product's name), `chips` (null = the product's card specs, or array `0..4` of strings `<= 20`), `ends` (`"midnight" | "date"`), `ends_at` (ISO date when `date`), `stock_start` (int|null: the stock at the start, for «اتباع X%»), `button_label` (required `<= 30`), `show_installment` (bool). Only with a real product id.
- **`product_tabs`:** `kicker` (`<= 40`), `title` (`<= 80`), `description` (`<= 200`), `limit` (`[4, 8, 10, 12, 16, 24, 32]`), `tabs` (array `1..6` of `{ label <= 30, source: "latest | best_sellers | offers | category | manual", category_id: int|null, product_ids: int[] }`).
- **`products`:** `title` (required `<= 80`), `description` (`<= 200`), `source` (`"latest" | "offers" | "category"`), `category_id` (int|null), `limit` (`[4, 8, 10, 12, 16, 24, 32]`), `layout` (`"grid" | "slider"`), `columns` (`[2, 3, 4, 5]`), `show_view_all` (bool).
- **`banners`:** `items` (array `1..3` of `{ media_id (required), kicker <= 40, title <= 80, button_label <= 30, link }`).
- **`countdown`:** `media_id` (nullable), `kicker` (`<= 40`), `title` (required `<= 80`), `text` (`<= 200`), `button_label` (`<= 30`), `link`, `ends_at` (required ISO date), `on_end` (`"hide" | "ended"`).
- **`video`:** `url` (required YouTube/Vimeo https URL), `title` (`<= 80`), `text` (`<= 200`), `cover_media_id` (nullable).
- **`brands`:** `title` (`<= 80`), `items` (array `2..16` of `{ media_id (nullable), name (<= 40, required without a logo), link }`); only the merchant's own brands.
- **`services`:** «الضمان وخدمة ما بعد البيع»: `title` (`<= 80`), `items` (array `2..4` of `{ icon, title <= 40, text <= 120 }`).
- **`testimonials`:** `title` (`<= 80`), `source` (`"auto" | "manual"`), `items` (array `0..12` of `{ name <= 60, rating 1..5, text <= 400, product <= 60 («اشترى: …», nullable) }`).
- **`faq`:** `title` (`<= 80`), `text` (`<= 300`), `whatsapp_button` (bool), `items` (array `1..20` of `{ question <= 160, answer <= 1000 }`).
- **`cta`:** `title` (required `<= 80`), `text` (`<= 200`), `button_label` (required `<= 30`), `action` (`"whatsapp" | "link"`), `message` (`<= 200`), `link`.
- **`device_finder`:** «لاقي الإكسسوار المناسب لجهازك»: `kicker` (`<= 50`), `title` (required `<= 80`), `text` (`<= 200`), `brands` (array `1..20` of `{ name (required <= 30), models (array 1..50 of { name (required <= 40), product_ids (<= 8 real ids), link }) }`), `type_label` (`<= 30`), `types` (array `0..8` of category names `<= 30`).
- **`compare_table`:** `kicker` (`<= 50`), `title` (required `<= 80`), `product_ids` (`2..4` real ids), `recommended_id` (one of them or null), `rows` (array `0..12` of `{ label (required <= 60, a spec row name), best_id (one of the products or null) }`; empty = the labels all of them have), `show_price` (bool), `show_add` (bool). Only with real product ids.
- **`buy_together`:** `kicker` (`<= 50`), `title` (required `<= 80`), `product_id` (required real id), `accessory_ids` (`1..3` real ids, not the device), `button_label` (required `<= 40`). Only with real product ids.
- **`installments`:** `kicker` (`<= 50`), `title` (required `<= 80`), `text` (`<= 200`), `product_id` (real id or null = the newest product), `providers` (null = the settings', or array `<= 6` of strings `<= 30`), `note` (`<= 120`).
- **`trade_in`:** a form that opens the store's WhatsApp: `kicker` (`<= 30`), `title` (required `<= 80`), `text` (`<= 200`), `steps` (exactly 3 strings `<= 30`), `device_types` (`1..8` strings `<= 30`), `conditions` (`1..6` strings `<= 30`), `button_label` (required `<= 30`).
- **`ai`:** `ai_section_id` (required int), `values` (`{}`).

## 3. Full `defaults()` Example
```json
{
 "settings": {
  "colors": {
   "primary": "#2563eb",
   "secondary": "#22d3ee",
   "background": "#f2f4f8",
   "text": "#0b1220",
   "dark": "#0f1a2e",
   "deal": "#a3e635"
  },
  "font": "cairo",
  "font_size": "medium",
  "logo_media_id": null,
  "favicon_media_id": null,
  "header": {
   "sticky": true,
   "search": true,
   "announcement": "شحن مجاني فوق 2000 ج · ضمان الوكيل على كل الأجهزة",
   "hotline": null,
   "track_link": true,
   "search_categories": true
  },
  "footer": {
   "about": null,
   "show_pages": true,
   "phone": null,
   "whatsapp": null,
   "email": null,
   "address": null,
   "social": {
    "facebook": null,
    "instagram": null,
    "tiktok": null,
    "x": null,
    "youtube": null,
    "snapchat": null
   },
   "help_links": []
  },
  "general": {
   "whatsapp_button": true,
   "show_out_of_stock": true,
   "products_per_page": 24
  },
  "display_font": true,
  "button": "rounded",
  "mega_menu": {
   "enabled": true,
   "items": []
  },
  "product_card": {
   "show_specs": true,
   "show_compare": true,
   "show_rating": true,
   "show_installment": true,
   "low_stock": 5,
   "badge_label": "الحالة",
   "radius": 16
  },
  "installments": {
   "enabled": true,
   "months": [
    6,
    12,
    18,
    24
   ],
   "card_months": 12,
   "interest_percent": 0,
   "min_price": 2000,
   "providers": [
    "شركة تقسيط 1",
    "شركة تقسيط 2",
    "كروت البنوك"
   ],
   "note": null
  },
  "product_page": {
   "gallery": "thumbs",
   "zoom": true,
   "description": true,
   "reviews": true,
   "whatsapp_ask": false,
   "related_enabled": true,
   "related": "similar",
   "sticky_bar": true,
   "sticky_buttons": "cart",
   "viewers": {
    "enabled": false,
    "min": 40,
    "max": 120,
    "every": 15
   },
   "delivery": true,
   "promises": [
    {
     "icon": "badge-check",
     "text": "ضمان الوكيل سنتين"
    },
    {
     "icon": "return",
     "text": "استبدال 14 يوم"
    },
    {
     "icon": "wrench",
     "text": "صيانة معتمدة"
    }
   ],
   "brand_label": "البراند",
   "model_label": "الموديل",
   "box_table": "في العلبة",
   "warranty_table": "الضمان"
  },
  "listing": {
   "columns_desktop": 4,
   "columns_mobile": 2,
   "banner": true,
   "subcategories": "chips",
   "filters": "open",
   "spec_filters": true
  },
  "cart": {
   "free_shipping_bar": true,
   "suggestions_enabled": true,
   "suggestions": "offers",
   "order_notes": false
  }
 },
 "sections": [
  {
   "id": "a6faa1e0f315",
   "type": "tech_hero",
   "visible": true,
   "props": {
    "slides": [
     {
      "kicker": "وصل حديثًا",
      "title": "لابتوب بأداء يجري معاك في الشغل واللعب",
      "highlight": "يجري",
      "subtitle": null,
      "media_id": null,
      "chips": [
       "Core i7",
       "16GB RAM",
       "512GB SSD",
       "شاشة 15.6\""
      ],
      "product_id": null,
      "button_label": "اشتري دلوقتي",
      "link": {
       "type": "all_products",
       "target_id": null,
       "url": null
      },
      "second_label": "المواصفات كاملة",
      "second_link": {
       "type": "all_products",
       "target_id": null,
       "url": null
      }
     }
    ],
    "tiles": [
     {
      "media_id": null,
      "kicker": "سماعات",
      "title": "صوت نقي وعزل ضوضاء",
      "text": null,
      "color": "#0e7490",
      "link": {
       "type": "search",
       "target_id": null,
       "url": "سماعات"
      }
     },
     {
      "media_id": null,
      "kicker": "جيمنج",
      "title": "كل اللي محتاجه للعب",
      "text": null,
      "color": "#3730a3",
      "link": {
       "type": "search",
       "target_id": null,
       "url": "جيمنج"
      }
     }
    ]
   }
  },
  {
   "id": "06a1f6180e43",
   "type": "features",
   "visible": true,
   "props": {
    "title": null,
    "items": [
     {
      "icon": "badge-check",
      "title": "ضمان الوكيل",
      "text": "سنة على الأقل"
     },
     {
      "icon": "return",
      "title": "استبدال 14 يوم",
      "text": "لو فيه عيب صناعة"
     },
     {
      "icon": "tag",
      "title": "تقسيط بدون مقدم",
      "text": "لحد 24 شهر"
     },
     {
      "icon": "truck",
      "title": "توصيل سريع",
      "text": "لكل المحافظات"
     },
     {
      "icon": "cash",
      "title": "الدفع عند الاستلام",
      "text": "أو كارت ومحفظة"
     }
    ]
   }
  },
  {
   "id": "0ed94409d146",
   "type": "categories",
   "visible": true,
   "props": {
    "title": "تسوّق حسب القسم",
    "description": null,
    "category_ids": [],
    "shape": "circle",
    "layout": "grid",
    "columns_desktop": 8,
    "columns_mobile": 4
   }
  },
  {
   "id": "184ebc88695b",
   "type": "product_tabs",
   "visible": true,
   "props": {
    "title": "اختار جهازك",
    "description": null,
    "limit": 10,
    "tabs": [
     {
      "label": "الأكثر مبيعًا",
      "source": "best_sellers",
      "category_id": null,
      "product_ids": []
     },
     {
      "label": "وصل حديثًا",
      "source": "latest",
      "category_id": null,
      "product_ids": []
     },
     {
      "label": "عروض",
      "source": "offers",
      "category_id": null,
      "product_ids": []
     }
    ],
    "kicker": "الأكثر طلبًا"
   }
  },
  {
   "id": "4a8dc73f2122",
   "type": "installments",
   "visible": true,
   "props": {
    "kicker": "من غير مقدم ومن غير فوايد",
    "title": "قسّط جهازك على راحتك",
    "text": "اختار عدد الشهور وشوف القسط قبل ما تطلب. بنقبل شركات التقسيط وكروت البنوك.",
    "product_id": null,
    "providers": null,
    "note": null
   }
  },
  {
   "id": "18d551283a9b",
   "type": "brands",
   "visible": false,
   "props": {
    "title": "براندات بنتعامل معاها",
    "items": [
     {
      "media_id": null,
      "name": "براند 1",
      "link": {
       "type": "none",
       "target_id": null,
       "url": null
      }
     },
     {
      "media_id": null,
      "name": "براند 2",
      "link": {
       "type": "none",
       "target_id": null,
       "url": null
      }
     },
     {
      "media_id": null,
      "name": "براند 3",
      "link": {
       "type": "none",
       "target_id": null,
       "url": null
      }
     },
     {
      "media_id": null,
      "name": "براند 4",
      "link": {
       "type": "none",
       "target_id": null,
       "url": null
      }
     },
     {
      "media_id": null,
      "name": "براند 5",
      "link": {
       "type": "none",
       "target_id": null,
       "url": null
      }
     },
     {
      "media_id": null,
      "name": "براند 6",
      "link": {
       "type": "none",
       "target_id": null,
       "url": null
      }
     },
     {
      "media_id": null,
      "name": "براند 7",
      "link": {
       "type": "none",
       "target_id": null,
       "url": null
      }
     },
     {
      "media_id": null,
      "name": "براند 8",
      "link": {
       "type": "none",
       "target_id": null,
       "url": null
      }
     }
    ]
   }
  },
  {
   "id": "ff3a8259c0b5",
   "type": "services",
   "visible": true,
   "props": {
    "title": "الضمان وخدمة ما بعد البيع",
    "items": [
     {
      "icon": "badge-check",
      "title": "ضمان الوكيل الرسمي",
      "text": "على كل الأجهزة، والمدة مكتوبة في صفحة كل منتج."
     },
     {
      "icon": "wrench",
      "title": "مراكز صيانة",
      "text": "في القاهرة والإسكندرية والمنصورة."
     },
     {
      "icon": "return",
      "title": "استبدال 14 يوم",
      "text": "لو فيه عيب صناعة، من غير أسئلة."
     },
     {
      "icon": "headset",
      "title": "دعم فني",
      "text": "واتساب من 10 الصبح لـ 10 بالليل."
     }
    ]
   }
  },
  {
   "id": "f8642c33034c",
   "type": "testimonials",
   "visible": true,
   "props": {
    "title": "آراء العملاء",
    "source": "auto",
    "items": []
   }
  }
 ]
}
```
