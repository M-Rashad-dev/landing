import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { clearCart, parseCart } from "@/lib/store/cart";
import type { StoreConfig } from "@/lib/store/types";
import { ar } from "@/messages/ar";
import { ShopProvider } from "@/themes/store/shared/shop";
import type { DesignData, ProductCard } from "@/themes/store/shared/types";
import { TeknoStore } from "./tekno-store";
import { TEKNO_CARD_DEFAULTS, type TeknoDesign, type TeknoSection } from "./types";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }), usePathname: () => "/", useSearchParams: () => new URLSearchParams() }));

/* Stage T3 (docs/plans/tekno/PLAN.md §4.4 #4–8): «تيكنو»'s finder, compare table, bundle, installments and trade-in. */

const t = ar.teknoStore;
const all = { type: "all_products" as const, target_id: null, url: null };
const card = (id: number, name: string, price: number, extra: Partial<ProductCard> = {}): ProductCard => ({ id, slug: `p${id}`, name, short_description: null, price, compare_at_price: null, discount_percent: null, image: null, available: true, needs_options: false, max_quantity: null, rating: null, spec_chips: [], ...extra });

const settings = (whatsapp: string | null = "01012345678"): TeknoDesign["settings"] => ({
  colors: { primary: "#2563eb", secondary: "#22d3ee", background: "#f2f4f8", text: "#0b1220", dark: "#0f1a2e", deal: "#a3e635" },
  font: "cairo",
  font_size: "medium",
  logo_media_id: null,
  favicon_media_id: null,
  display_font: false,
  button: "rounded",
  header: { sticky: true, search: false, announcement: null, hotline: null, track_link: false, search_categories: false },
  footer: { about: null, show_pages: false, phone: null, whatsapp, email: null, address: null, social: { facebook: null, instagram: null, tiktok: null, x: null, youtube: null, snapchat: null }, help_links: [] },
  general: { whatsapp_button: false, show_out_of_stock: true, products_per_page: 24 },
  mega_menu: { enabled: false, items: [] },
  product_card: TEKNO_CARD_DEFAULTS,
  installments: { enabled: true, months: [6, 12, 18, 24], card_months: 12, interest_percent: 0, min_price: 2000, providers: ["كروت البنوك"], note: null },
});

const sections: TeknoSection[] = [
  { id: "finder000001", type: "device_finder", visible: true, props: { kicker: null, title: "لاقي الإكسسوار المناسب لجهازك", text: null, type_label: "النوع", types: ["جرابات"], brands: [
    { name: "نوفا", models: [{ name: "نوفا X 12", product_ids: [1, 2], link: all }, { name: "نوفا X 10", product_ids: [3], link: all }] },
  ] } },
  { id: "compare00001", type: "compare_table", visible: true, props: { kicker: null, title: "قارن قبل ما تشتري", product_ids: [10, 11], recommended_id: 11, rows: [{ label: "المعالج", best_id: 11 }, { label: "الوزن", best_id: null }], show_price: true, show_add: true } },
  { id: "together0001", type: "buy_together", visible: true, props: { kicker: null, title: "كمّل جهازك ووفّر", product_id: 10, accessory_ids: [20, 21], button_label: "أضف التلاتة للسلة" } },
  { id: "install00001", type: "installments", visible: true, props: { kicker: null, title: "قسّط جهازك على راحتك", text: null, product_id: null, providers: null, note: null } },
  { id: "tradein00001", type: "trade_in", visible: true, props: { kicker: "Trade-in", title: "بدّل جهازك القديم", text: null, steps: ["ابعت بيانات جهازك", "نقيّمه ونكلمك", "خصم على الجديد"], device_types: ["موبايل", "لابتوب"], conditions: ["ممتاز", "كويس"], button_label: "ابعت على واتساب" } },
];

const laptop = card(10, "لابتوب برو", 24999, { compare_at_price: 25999 });
const air = card(11, "لابتوب ماكس", 36500);
const data = {
  products: {
    "finder000001:0:0": [card(1, "شاحن سريع", 450), card(2, "جراب شفاف", 150)],
    "finder000001:0:1": [card(3, "إسكرينة", 100)],
    together0001: [laptop, card(20, "ماوس", 450, { compare_at_price: 500 }), card(21, "سماعة", 1499)],
    install00001: [laptop],
  },
  view_all: {},
  links: { "finder000001:0:0": "/categories/novax12" },
  media: {},
  categories: [],
  pages: [],
  reviews: [],
  compare: { compare00001: { products: [laptop, air], rows: [{ label: "المعالج", group: "الأداء", values: { "10": "Core i5", "11": "Core i7" } }, { label: "الرامات", group: "الأداء", values: { "10": "16GB", "11": null } }] } },
  product_categories: { "1": ["شواحن"], "2": ["جرابات"] },
} as unknown as DesignData;
const config = { design: { settings: settings(), sections }, data, store_name: "تيكنو", theme_key: "tekno_store" } as unknown as StoreConfig;

const draw = (mode: "live" | "preview" | "builder" = "live", s = settings()) =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <ShopProvider config={config}>
        <TeknoStore design={{ settings: s, sections }} data={data} storeName="تيكنو" mode={mode} />
      </ShopProvider>
    </QueryClientProvider>,
  );

afterEach(() => {
  cleanup();
  act(() => clearCart());
  vi.unstubAllGlobals();
});

describe("«تيكنو» T3 sections", () => {
  it("shows each model's products in the finder, and filters them by kind", () => {
    draw();
    const finder = screen.getByRole("heading", { name: "لاقي الإكسسوار المناسب لجهازك" }).closest("section")!;
    expect(within(finder).getByText("شاحن سريع")).toBeInTheDocument();
    expect(within(finder).getByRole("link", { name: t.finder.viewAll })).toHaveAttribute("href", "/categories/novax12");
    fireEvent.change(within(finder).getByRole("combobox", { name: "النوع" }), { target: { value: "جرابات" } });
    expect(within(finder).queryByText("شاحن سريع")).toBeNull();
    expect(within(finder).getByText("جراب شفاف")).toBeInTheDocument();
    fireEvent.change(within(finder).getByRole("combobox", { name: t.finder.model }), { target: { value: "1" } });
    expect(within(finder).getByText(t.finder.none)).toBeInTheDocument();
  });

  it("compares the picked products on the merchant's rows, marks the best value and the recommended column", () => {
    draw();
    const table = screen.getByRole("table");
    expect(within(table).getByText(t.compareTable.best)).toBeInTheDocument();
    expect(within(table).getByText("Core i7").closest("td")).toHaveClass("font-black");
    // A row none of the products have shows «—» in every column.
    expect(within(table).getAllByText(ar.storefront.compare.none)).toHaveLength(2);
    expect(within(table).queryByText("الرامات")).toBeNull();
  });

  it("totals the bundle from real prices, saves only what the old prices say, and adds the checked ones", () => {
    draw();
    expect(screen.getByText(t.together.total(3))).toBeInTheDocument();
    expect(screen.getByText(t.together.saved(1050))).toBeInTheDocument();
    fireEvent.click(screen.getByRole("checkbox", { name: t.together.pick("سماعة") }));
    expect(screen.getByText(t.together.total(2))).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: t.together.pick("لابتوب برو") })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "أضف التلاتة للسلة" }));
    expect(parseCart(window.localStorage.getItem("as_cart_v1")).items.map((i) => i.product_id)).toEqual([10, 20]);
    expect(screen.getByText(t.together.added)).toBeInTheDocument();
  });

  it("shows the installment months on the example product with the settings' providers", () => {
    draw();
    const block = screen.getByRole("radiogroup", { name: "قسّط جهازك على راحتك" });
    expect(within(block).getByRole("radio", { checked: true })).toHaveTextContent("2,084");
    expect(screen.getByText("كروت البنوك")).toBeInTheDocument();
    expect(screen.getByText(t.installmentsSection.note)).toBeInTheDocument();
  });

  it("checks the trade-in form and opens the store's WhatsApp with the answers; nothing without a number", () => {
    const open = vi.fn();
    vi.stubGlobal("open", open);
    const { unmount } = draw();
    fireEvent.click(screen.getByRole("button", { name: "ابعت على واتساب" }));
    expect(screen.getByText(t.tradeIn.errors.model)).toBeInTheDocument();
    expect(open).not.toHaveBeenCalled();
    fireEvent.change(screen.getByRole("textbox", { name: t.tradeIn.model }), { target: { value: "نوفا X 12" } });
    fireEvent.change(screen.getByRole("textbox", { name: t.tradeIn.phone }), { target: { value: "01012345678" } });
    fireEvent.click(screen.getByRole("button", { name: "ابعت على واتساب" }));
    expect(open).toHaveBeenCalledWith(expect.stringContaining("wa.me/201012345678"), "_blank", "noopener,noreferrer");
    expect(decodeURIComponent(open.mock.calls[0][0])).toContain("نوفا X 12");
    unmount();

    draw("live", settings(null));
    expect(screen.queryByRole("button", { name: "ابعت على واتساب" })).toBeNull();
  });
});
