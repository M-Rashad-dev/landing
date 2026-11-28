import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { addToCart, clearCart } from "@/lib/store/cart";
import { compareList } from "@/lib/store/compare";
import type { ProductList, ProductPage, StoreConfig } from "@/lib/store/types";
import { wishlist } from "@/lib/store/wishlist";
import { ar } from "@/messages/ar";
import { ShopProvider } from "@/themes/store/shared/shop";
import type { DesignData, ProductCard } from "@/themes/store/shared/types";
import { CompareBar } from "../chrome";
import { TeknoRoot } from "../root";
import { TEKNO_CARD_DEFAULTS, TEKNO_CART_DEFAULTS, TEKNO_LISTING_DEFAULTS, TEKNO_PAGE_DEFAULTS, type TeknoCartSettings, type TeknoListingSettings, type TeknoPageSettings, type TeknoSettings } from "../types";
import { TeknoCartView } from "./cart";
import { TeknoCompareView } from "./compare";
import { TeknoListing } from "./listing";
import { readSpecs, TeknoProductView } from "./product";
import { TeknoWishlistView } from "./wishlist";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push, replace: vi.fn(), refresh: vi.fn() }), usePathname: () => "/", useSearchParams: () => new URLSearchParams() }));

/* Stage T2 (docs/plans/tekno/PLAN.md §4.6–4.7): «تيكنو»'s product, list, compare, wishlist and cart pages. */

const t = ar.teknoStore;
const tp = t.product;
const card = (id: number, name: string, extra: Partial<ProductCard> = {}): ProductCard => ({ id, slug: `p${id}`, name, short_description: null, price: 1000, compare_at_price: null, discount_percent: null, image: null, available: true, needs_options: false, max_quantity: null, rating: null, spec_chips: [], ...extra });

const settings = (page: Partial<TeknoPageSettings> = {}, listing: Partial<TeknoListingSettings> = {}, cart: Partial<TeknoCartSettings> = {}): TeknoSettings => ({
  colors: { primary: "#2563eb", secondary: "#22d3ee", background: "#f2f4f8", text: "#0b1220", dark: "#0f1a2e", deal: "#a3e635" },
  font: "cairo",
  font_size: "medium",
  logo_media_id: null,
  favicon_media_id: null,
  display_font: false,
  button: "rounded",
  header: { sticky: true, search: true, announcement: null, hotline: null, track_link: true, search_categories: true },
  footer: { about: null, show_pages: true, phone: null, whatsapp: "01000000000", email: null, address: null, social: { facebook: null, instagram: null, tiktok: null, x: null, youtube: null, snapchat: null }, help_links: [] },
  general: { whatsapp_button: false, show_out_of_stock: true, products_per_page: 24 },
  mega_menu: { enabled: true, items: [] },
  product_card: { ...TEKNO_CARD_DEFAULTS, badge_label: "الحالة" },
  installments: { enabled: true, months: [6, 12, 18, 24], card_months: 12, interest_percent: 0, min_price: 2000, providers: [], note: null },
  product_page: { ...TEKNO_PAGE_DEFAULTS, brand_label: "البراند", model_label: "الموديل", box_table: "في العلبة", warranty_table: "الضمان", reviews: false, promises: [{ icon: "badge-check", text: "ضمان الوكيل سنتين" }], ...page },
  listing: { ...TEKNO_LISTING_DEFAULTS, ...listing },
  cart: { ...TEKNO_CART_DEFAULTS, ...cart },
});

const data = { products: {}, view_all: {}, links: {}, media: {}, categories: [], pages: [], reviews: [], cart_products: [card(1, "ماوس"), card(2, "كيبورد")] } as unknown as DesignData;
const config = {
  shipping: {
    enabled: true,
    fees: { القاهرة: 60, الجيزة: 60, أسوان: 120 },
    unavailable: ["شمال سيناء"],
    free_over: 2000,
    companies: [
      { id: 1, name: "سريع", days_min: 1, days_max: 1, fees: { القاهرة: 60, الجيزة: 60 }, unavailable: [] },
      { id: 2, name: "عادي", days_min: 3, days_max: 5, fees: { القاهرة: 80, أسوان: 120 }, unavailable: [] },
    ],
  },
} as unknown as StoreConfig;

const draw = (ui: React.ReactNode, s: TeknoSettings = settings()) =>
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <ShopProvider config={config}>
        <TeknoRoot settings={s} data={data} storeName="تيكنو" mode="live">
          {ui}
        </TeknoRoot>
      </ShopProvider>
    </QueryClientProvider>,
  );

const specs = [
  { name: "الأداء", rows: [{ label: "البراند", value: "ZENTRO", in_card: true }, { label: "المعالج", value: "Core i5-1335U", in_card: true }, { label: "الرامات", value: "16GB DDR5", in_card: true }, { label: "الموديل", value: "ZX-14", in_card: false }, { label: "الحالة", value: "جديد بالكرتونة", in_card: true }] },
  { name: "الشاشة", rows: [{ label: "المقاس", value: "14 بوصة", in_card: true }] },
  { name: "في العلبة", rows: [{ label: "شاحن", value: "65W", in_card: false }] },
  { name: "الضمان", rows: [{ label: "المدة", value: "سنتين", in_card: false }] },
];

const page = {
  product: { id: 7, name: "لابتوب 14 خفيف للشغل", slug: "laptop", description: "**خفيف** وسريع", short_description: null, price: 24999, compare_at_price: 27500, available: true, stock_mode: "product", stock: 4, variant_stock: null, images: [], options: [], specs, video_url: null },
  offers: [],
  breadcrumb: [{ name: "لابتوبات", slug: "laptops" }],
  seo: null,
  related: [card(8, "ماوس لاسلكي")],
  low_stock_threshold: 5,
  rating: { average: 4.6, count: 97, stars: {} },
  questions: { count: 1, items: [{ id: 1, name: "سارة م.", question: "ينفع أزوّد الرامات؟", answer: "أيوه، فيه slot فاضية.", answered_at: "2026-11-28T10:00:00Z" }] },
} as unknown as ProductPage;

beforeEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
  push.mockReset();
  vi.stubGlobal("fetch", vi.fn(() => Promise.resolve(new Response(JSON.stringify({ message: "x" }), { status: 500 }))));
});
afterEach(() => {
  cleanup();
  act(() => {
    clearCart();
    compareList.clear();
    wishlist.clear();
  });
  vi.unstubAllGlobals();
});

describe("«تيكنو» product page", () => {
  it("reads the brand, model, condition, key specs and the box and warranty tables from the product's specs", () => {
    const read = readSpecs(specs, { brand: "البراند", model: "الموديل", badge: "الحالة", box: "في العلبة", warranty: "الضمان" });
    expect(read.brand).toBe("ZENTRO");
    expect(read.model).toBe("ZX-14");
    expect(read.condition).toBe("جديد بالكرتونة");
    expect(read.key.map((r) => r.label)).toEqual(["المعالج", "الرامات", "المقاس"]);
    expect(read.box?.name).toBe("في العلبة");
    expect(read.full.map((x) => x.name)).toEqual(["الأداء", "الشاشة"]);
    expect(readSpecs(specs, { brand: null, model: null, badge: null, box: null, warranty: null }).full).toHaveLength(4);
  });

  it("draws the info, the price box with the installment calculator and stock, the promises and the delivery line", () => {
    draw(<TeknoProductView page={page} />);
    expect(screen.getByRole("heading", { level: 1, name: "لابتوب 14 خفيف للشغل" })).toBeInTheDocument();
    // The brand line (and its row in the full specs).
    expect(screen.getAllByText("ZENTRO")[0]).toHaveClass("text-(--as-primary)");
    expect(screen.getByText(`${tp.reviews(97)} · ${tp.model("ZX-14")}`)).toBeInTheDocument();
    expect(screen.getAllByText("جديد بالكرتونة")[0]).toHaveClass("text-(--tk-aqua-ink)");
    expect(screen.getByText(tp.save(2501))).toBeInTheDocument();
    // 24,999 over 12 months rounded up; the other months can be picked.
    const months = screen.getByRole("radiogroup", { name: tp.installmentsTitle });
    expect(within(months).getByRole("radio", { checked: true })).toHaveTextContent(tp.installmentTile(12, 2084));
    fireEvent.click(within(months).getByRole("radio", { name: tp.installmentPick(6, 4167) }));
    expect(screen.getByText(new RegExp(tp.installmentPick(6, 4167)))).toBeInTheDocument();
    expect(screen.getByText(tp.low(4))).toBeInTheDocument();
    expect(screen.getByText("ضمان الوكيل سنتين")).toBeInTheDocument();
    // The cheapest company for Cairo arrives tomorrow; the price is over the free shipping.
    expect(screen.getByRole("combobox", { name: tp.delivery.governorate })).toHaveValue("القاهرة");
    expect(screen.getByText(tp.delivery.arrives(tp.delivery.tomorrow))).toBeInTheDocument();
    expect(screen.getByText(new RegExp(tp.delivery.free))).toBeInTheDocument();
    fireEvent.change(screen.getByRole("combobox", { name: tp.delivery.governorate }), { target: { value: "شمال سيناء" } });
    expect(screen.getByText(tp.delivery.unavailable)).toBeInTheDocument();
  });

  it("puts the full specs, details, box, warranty and questions in tabs, and keeps «قارن» and «♡» in the browser", () => {
    draw(<TeknoProductView page={page} />);
    const tabs = screen.getByRole("tablist");
    expect(within(tabs).getAllByRole("tab").map((x) => x.textContent)).toEqual([tp.tabs.specs, tp.tabs.description, tp.tabs.box, tp.tabs.warranty, tp.tabs.questions(1)]);
    expect(screen.getByRole("heading", { name: "الأداء" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "في العلبة" })).toBeNull();
    fireEvent.click(within(tabs).getByRole("tab", { name: tp.tabs.questions(1) }));
    expect(within(tabs).getByRole("tab", { name: tp.tabs.questions(1) })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText("أيوه، فيه slot فاضية.")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: tp.compare }));
    expect(JSON.parse(window.localStorage.getItem("as_compare_v1") ?? "[]")).toEqual([7]);
    fireEvent.click(screen.getByRole("button", { name: tp.wishlistAdd }));
    expect(JSON.parse(window.localStorage.getItem("as_wishlist_v1") ?? "[]")).toEqual([7]);
  });
});

describe("«تيكنو» lists", () => {
  const list: ProductList = { data: [card(1, "لابتوب"), card(2, "ماوس")], meta: { current_page: 1, last_page: 1, per_page: 24, total: 2, facets: [{ label: "الرامات", values: [{ value: "16GB", count: 1 }] }] } };

  it("shows the filters beside the products with «عليها عروض بس» and the spec filters, and goes to the filtered link", () => {
    draw(<TeknoListing title="لابتوبات" breadcrumb={[{ name: "لابتوبات" }]} list={list} filters={{}} basePath="/categories/laptops" />);
    expect(screen.getByRole("heading", { level: 1, name: "لابتوبات" })).toBeInTheDocument();
    expect(screen.getByText(t.list.results(2))).toBeInTheDocument();
    const filters = screen.getByRole("complementary", { name: t.list.filters });
    expect(within(filters).getByText("16GB")).toBeInTheDocument();
    fireEvent.click(within(filters).getByRole("checkbox", { name: t.list.offersOnly }));
    expect(push).toHaveBeenCalledWith("/categories/laptops?offers=1");
    cleanup();

    draw(<TeknoListing title="العروض" breadcrumb={[]} list={list} filters={{}} basePath="/offers" kind="offers" />, settings({}, { spec_filters: false }));
    const offers = screen.getByRole("complementary", { name: t.list.filters });
    expect(within(offers).queryByRole("checkbox", { name: t.list.offersOnly })).toBeNull();
    expect(within(offers).queryByText("16GB")).toBeNull();
  });
});

describe("«تيكنو» compare, wishlist, cart and the compare bar", () => {
  const json = (body: unknown) => new Response(JSON.stringify(body), { status: 200, headers: { "Content-Type": "application/json" } });

  it("compares the visitor's products in its table and removes one", async () => {
    act(() => {
      compareList.add(1);
      compareList.add(2);
    });
    vi.stubGlobal("fetch", vi.fn((url: string) => Promise.resolve(json(String(url).includes("compare") ? { data: { products: [card(1, "لابتوب برو", { price: 24999 }), card(2, "لابتوب إير", { price: 19999 })], rows: [{ label: "المعالج", group: "الأداء", values: { "1": "Core i5", "2": null } }] } } : { data: [] }))));
    draw(<TeknoCompareView />);
    expect(await screen.findByRole("rowheader", { name: "المعالج" })).toBeInTheDocument();
    expect(screen.getByText("Core i5")).toBeInTheDocument();
    expect(screen.getByText(ar.storefront.compare.none)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: t.comparePage.remove("لابتوب إير") }));
    expect(JSON.parse(window.localStorage.getItem("as_compare_v1") ?? "[]")).toEqual([1]);
  });

  it("shows the saved products with a heart to take each out", async () => {
    act(() => {
      wishlist.add(3);
    });
    vi.stubGlobal("fetch", vi.fn(() => Promise.resolve(json({ data: [card(3, "سماعة")] }))));
    draw(<TeknoWishlistView />);
    fireEvent.click(await screen.findByRole("button", { name: ar.storefront.wishlist.remove("سماعة") }));
    expect(JSON.parse(window.localStorage.getItem("as_wishlist_v1") ?? "[]")).toEqual([]);
  });

  it("shows the cart with the free-shipping bar, the monthly amount and suggestions", () => {
    act(() => {
      addToCart({ product_id: 9, quantity: 2, options: {}, name: "شاحن سريع", slug: "charger", image: null, price: 1500, options_label: "", max: null });
    });
    draw(<TeknoCartView />);
    expect(screen.getByRole("heading", { level: 1, name: ar.storefront.cartPage.title })).toBeInTheDocument();
    expect(screen.getByText(t.cartPage.freeDone)).toBeInTheDocument();
    expect(screen.getByText(t.cartPage.installmentHint(250))).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: t.cartPage.suggestions })).toBeInTheDocument();
  });

  it("shows the compare bar with its count while the list isn't empty", async () => {
    vi.stubGlobal("fetch", vi.fn(() => Promise.resolve(json({ data: [card(1, "لابتوب")] }))));
    const { container } = draw(<CompareBar />);
    expect(container.querySelector(".tk-cmpbar")).toBeNull();
    act(() => {
      compareList.add(1);
    });
    await waitFor(() => expect(screen.getByRole("region", { name: t.compareBar.title(1, 4) })).toBeInTheDocument());
    expect(screen.getByRole("link", { name: t.compareBar.go })).toHaveAttribute("href", "/compare");
    fireEvent.click(screen.getByRole("button", { name: t.compareBar.clear }));
    expect(screen.queryByRole("region", { name: t.compareBar.title(1, 4) })).toBeNull();
  });
});
