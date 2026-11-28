"use client";

import { ArrowLeftRight, BatteryCharging, Camera, Check, ChevronDown, ChevronLeft, ChevronRight, CircleAlert, Cpu, HardDrive, Heart, ImageOff, Layers, MailCheck, MessageCircle, MessageCircleQuestion, MonitorSmartphone, Play, Ruler, Search, Store, Tag, Truck, Wifi, X, type LucideIcon } from "lucide-react";
import * as React from "react";
import ReactMarkdown from "react-markdown";
import { formatMoney, formatNumber } from "@/lib/format";
import { useCompare } from "@/lib/store/compare";
import { GOVERNORATES } from "@/lib/store/governorates";
import { offerLabel } from "@/lib/store/offers";
import type { ProductPage, ProductSpecTable } from "@/lib/store/types";
import { useWishlist } from "@/lib/store/wishlist";
import { cn } from "@/lib/utils";
import { ar } from "@/messages/ar";
import { CustomerInputFields } from "@/themes/shared/customer-inputs";
import { pick } from "@/themes/shared/design";
import { whatsappLink } from "@/themes/store/shared/contact";
import { StoreLink, useHydrated } from "@/themes/store/shared/context";
import { useShop } from "@/themes/store/shared/shop";
import { useProductBuy } from "@/themes/store/shared/use-product-buy";
import { useViewers } from "@/themes/store/shared/use-viewers";
import { QuestionForm } from "../../asas/pages/questions";
import { ProductReviewsSection } from "../../asas/pages/reviews";
import { embedUrl } from "../../sufi/types";
import { TeknoCard } from "../card";
import { installmentOf } from "../installments";
import { Stars } from "../parts";
import { useInstallments, useTekno, useTeknoCard, useTeknoPage } from "../root";
import { TECH_ICONS } from "../sections";

const t = ar.teknoStore.product;

type Image = ProductPage["product"]["images"][number];

/** The spec tables' icons by their place (performance, screen, storage, battery…). */
const TABLE_ICONS: LucideIcon[] = [Cpu, MonitorSmartphone, HardDrive, BatteryCharging, Wifi, Camera, Ruler, Layers];

const same = (a: string | null | undefined, b: string | null | undefined) => Boolean(a && b && a.trim() === b.trim());

/** The rows and tables the page reads by name: brand, model, condition, the key specs, the box and warranty tables. */
export function readSpecs(specs: ProductSpecTable[], names: { brand: string | null; model: string | null; badge: string | null; box: string | null; warranty: string | null }) {
  const rows = specs.flatMap((table) => table.rows);
  const value = (label: string | null) => (label ? (rows.find((r) => same(r.label, label))?.value ?? null) : null);
  const box = names.box ? (specs.find((table) => same(table.name, names.box)) ?? null) : null;
  const warranty = names.warranty ? (specs.find((table) => same(table.name, names.warranty)) ?? null) : null;
  return {
    brand: value(names.brand),
    model: value(names.model),
    condition: value(names.badge),
    // The card rows, without those drawn apart.
    key: rows.filter((r) => r.in_card && !same(r.label, names.badge) && !same(r.label, names.brand) && !same(r.label, names.model)).slice(0, 4),
    box,
    warranty,
    full: specs.filter((table) => table !== box && table !== warranty),
  };
}

/** A video in a dialog (YouTube / Vimeo). */
function Player({ url, title, onClose }: { url: string; title: string; onClose: () => void }) {
  const embed = embedUrl(url);
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={title}>
      <button type="button" className="absolute inset-0 bg-black/80" onClick={onClose} aria-label={t.closeVideo} />
      <div className="relative aspect-video w-full max-w-4xl overflow-hidden rounded-2xl bg-black">
        {embed ? <iframe src={embed} title={title} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen className="size-full" /> : null}
        <button type="button" onClick={onClose} className="absolute end-3 top-3 flex size-10 items-center justify-center rounded-full bg-white/90 text-black" aria-label={t.closeVideo}>
          <X className="size-5" />
        </button>
      </div>
    </div>
  );
}

/** «كبّر الصورة»: the pictures full screen, with the arrows and Escape. */
function Lightbox({ images, start, name, onClose }: { images: Image[]; start: number; name: string; onClose: () => void }) {
  const [index, setIndex] = React.useState(start);
  const count = images.length;
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      // RTL: the right arrow goes back, the left one forward.
      if (e.key === "ArrowLeft") setIndex((i) => (i + 1) % count);
      if (e.key === "ArrowRight") setIndex((i) => (i - 1 + count) % count);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose, count]);
  const src = pick(images[index]?.urls, "large");
  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/90 p-4" role="dialog" aria-modal="true" aria-label={name}>
      {/* eslint-disable-next-line @next/next/no-img-element -- store images come from the media server */}
      {src ? <img src={src} alt={images[index]?.alt ?? name} className="max-h-full max-w-full object-contain" /> : null}
      <button type="button" onClick={onClose} className="absolute end-4 top-4 flex size-11 items-center justify-center rounded-full bg-white/90 text-black" aria-label={t.closeZoom}>
        <X className="size-5" />
      </button>
      {count > 1 ? (
        <>
          <button type="button" onClick={() => setIndex((i) => (i - 1 + count) % count)} className="absolute start-4 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-black" aria-label={t.previous}>
            <ChevronRight className="size-5" />
          </button>
          <button type="button" onClick={() => setIndex((i) => (i + 1) % count)} className="absolute end-4 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-black" aria-label={t.next}>
            <ChevronLeft className="size-5" />
          </button>
        </>
      ) : null}
    </div>
  );
}

/** The big picture (zoom where the pointer is), «فيديو المنتج ▶», «كبّر الصورة» and the thumbnails; a swipe on phones. */
function Gallery({ images, name, video, zoom }: { images: Image[]; name: string; video: string | null; zoom: boolean }) {
  const [current, setCurrent] = React.useState(0);
  const [origin, setOrigin] = React.useState<string | null>(null);
  const [big, setBig] = React.useState(false);
  const [playing, setPlaying] = React.useState(false);
  const slider = React.useRef<HTMLDivElement>(null);
  const closeBig = React.useCallback(() => setBig(false), []);
  const closeVideo = React.useCallback(() => setPlaying(false), []);
  const image = images[Math.min(current, images.length - 1)];
  const src = pick(image?.urls, "large");

  const chips = (
    <>
      {video ? (
        <button type="button" onClick={() => setPlaying(true)} className="as-xs absolute end-3.5 top-3.5 z-1 flex items-center gap-1.5 rounded-[0.625rem] bg-[#0b1220] px-2.5 py-1.5 font-extrabold text-white">
          {t.video}
          <Play className="size-3 fill-current" aria-hidden />
        </button>
      ) : null}
      {images.length ? (
        <button type="button" onClick={() => setBig(true)} className="as-xs absolute bottom-3.5 end-3.5 z-1 flex items-center gap-1.5 rounded-[0.625rem] bg-white px-2.5 py-1.5 font-extrabold text-[#0b1220] shadow">
          <Search className="size-3.5" aria-hidden />
          {t.zoom}
        </button>
      ) : null}
    </>
  );

  return (
    <div className="flex min-w-0 flex-col gap-2.5">
      {/* Phones: swipe between the pictures. */}
      <div className="relative @3xl:hidden">
        <div
          ref={slider}
          className="flex snap-x snap-mandatory overflow-x-auto rounded-[1.25rem] border bg-white [scrollbar-width:none]"
          onScroll={(e) => setCurrent(Math.round(Math.abs(e.currentTarget.scrollLeft) / e.currentTarget.clientWidth))}
        >
          {images.length ? (
            images.map((img, i) => (
              <div key={img.id} className="aspect-square w-full shrink-0 snap-start">
                {/* eslint-disable-next-line @next/next/no-img-element -- store images come from the media server */}
                <img src={pick(img.urls, "large") ?? ""} alt={img.alt ?? t.image(i + 1)} className="size-full object-cover" />
              </div>
            ))
          ) : (
            <span className="flex aspect-square w-full items-center justify-center text-slate-400">
              <ImageOff className="size-10" aria-hidden />
            </span>
          )}
        </div>
        {chips}
        {images.length > 1 ? (
          <div className="absolute inset-x-0 bottom-3 flex justify-center gap-1.5">
            {images.map((img, i) => (
              <span key={img.id} className={cn("h-1.5 rounded-full transition-all", i === current ? "w-5 bg-(--as-primary)" : "w-1.5 bg-black/25")} aria-hidden />
            ))}
          </div>
        ) : null}
      </div>
      {/* Computers: the big picture and the thumbnails. */}
      <div className="relative hidden aspect-[1/0.77] overflow-hidden rounded-[1.25rem] border bg-white @3xl:block">
        {src ? (
          <span
            className={cn("block size-full overflow-hidden", zoom && "cursor-zoom-in")}
            onMouseMove={
              zoom
                ? (e) => {
                    const box = e.currentTarget.getBoundingClientRect();
                    setOrigin(`${((e.clientX - box.left) / box.width) * 100}% ${((e.clientY - box.top) / box.height) * 100}%`);
                  }
                : undefined
            }
            onMouseLeave={zoom ? () => setOrigin(null) : undefined}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- store images come from the media server */}
            <img src={src} alt={image?.alt ?? name} className="size-full object-cover transition-transform duration-200" style={origin ? { transform: "scale(2)", transformOrigin: origin } : undefined} />
          </span>
        ) : (
          <span className="flex size-full items-center justify-center text-slate-400">
            <ImageOff className="size-10" aria-hidden />
          </span>
        )}
        {chips}
      </div>
      {images.length > 1 ? (
        <div className="hidden grid-cols-5 gap-2.5 @3xl:grid">
          {images.slice(0, 5).map((img, i) => (
            <button key={img.id} type="button" onClick={() => setCurrent(i)} aria-label={t.image(i + 1)} aria-current={i === current} className={cn("h-[4.75rem] overflow-hidden rounded-xl border-2 bg-white transition", i === current ? "border-(--as-primary)" : "border-transparent opacity-80 hover:opacity-100")}>
              {/* eslint-disable-next-line @next/next/no-img-element -- store images come from the media server */}
              <img src={pick(img.urls, "thumb") ?? ""} alt="" className="size-full object-cover" />
            </button>
          ))}
        </div>
      ) : null}
      {big ? <Lightbox images={images} start={Math.min(current, images.length - 1)} name={name} onClose={closeBig} /> : null}
      {playing && video ? <Player url={video} title={t.video} onClose={closeVideo} /> : null}
    </div>
  );
}

/** «🚚 لو في [المحافظة] هيوصلك بكرة · الشحن 60 ج.م (مجاني فوق 2000)»: the store's real shipping, the cheapest company. */
function Delivery({ price }: { price: number }) {
  const shop = useShop();
  const shipping = shop?.config.shipping;
  const served = shipping?.enabled ? shipping.fees : {};
  const choices = GOVERNORATES.filter((g) => served[g] !== undefined || (shipping?.enabled && shipping.unavailable.includes(g)));
  const [chosen, setChosen] = React.useState<string | null>(null);
  if (!shipping?.enabled || choices.length === 0) return null;
  const governorate = chosen ?? (served["القاهرة"] !== undefined ? "القاهرة" : (choices.find((g) => served[g] !== undefined) ?? choices[0]));
  const fee = served[governorate];
  const company = (shipping.companies ?? []).filter((c) => c.fees[governorate] !== undefined).sort((a, b) => a.fees[governorate] - b.fees[governorate])[0];
  const days = company && company.days_max !== null ? (company.days_max <= 1 ? t.delivery.tomorrow : t.delivery.days(company.days_min ?? company.days_max, company.days_max)) : null;
  const free = shipping.free_over !== null && price >= shipping.free_over;
  return (
    <div className="as-sm flex flex-wrap items-center gap-x-1.5 gap-y-1 rounded-xl border border-dashed border-slate-400 bg-white px-3 py-2.5 font-bold">
      <Truck className="size-4 shrink-0 text-(--as-primary)" aria-hidden />
      <span>{t.delivery.inGovernorate}</span>
      <select value={governorate} onChange={(e) => setChosen(e.target.value)} aria-label={t.delivery.governorate} className="rounded-md bg-transparent font-extrabold underline decoration-dotted underline-offset-4 outline-none">
        {choices.map((g) => (
          <option key={g} value={g}>
            {g}
          </option>
        ))}
      </select>
      {fee === undefined ? (
        <span className="text-red-600">{t.delivery.unavailable}</span>
      ) : (
        <>
          {days ? <b>{t.delivery.arrives(days)}</b> : null}
          <span className="as-muted font-semibold">
            · {free || fee === 0 ? t.delivery.free : t.delivery.fee(fee)}
            {!free && fee > 0 && shipping.free_over !== null ? ` ${t.delivery.freeOver(shipping.free_over)}` : null}
          </span>
        </>
      )}
    </div>
  );
}

/** «قسّطه من غير مقدم»: the merchant's months as tiles «12 × 2,083», the card's months chosen first. */
function Installments({ price }: { price: number }) {
  const plan = useInstallments();
  const [months, setMonths] = React.useState<number | null>(null);
  if (!installmentOf(price, plan)) return null;
  const chosen = months ?? plan.card_months;
  const picked = installmentOf(price, plan, chosen);
  return (
    <div className="tk-lime rounded-[0.875rem] border-[1.5px] px-3 py-2.5">
      <p className="as-sm font-extrabold">{plan.interest_percent === 0 ? t.installmentsTitle : t.installmentsTitleInterest}</p>
      <div className="mt-2 grid grid-cols-2 gap-1.5 @xl:grid-cols-4" role="radiogroup" aria-label={t.installmentsTitle}>
        {plan.months.map((m) => {
          const amount = installmentOf(price, plan, m)?.amount ?? 0;
          return (
            <button key={m} type="button" role="radio" aria-checked={m === chosen} aria-label={t.installmentPick(m, amount)} onClick={() => setMonths(m)} className={cn("as-xs rounded-[0.625rem] border-[1.5px] bg-white px-1.5 py-1.5 font-extrabold text-[#0b1220] transition", m === chosen ? "border-(--tk-green)" : "border-(--tk-lime-line)")}>
              {t.installmentTile(m, amount)}
            </button>
          );
        })}
      </div>
      <p className="as-xs mt-2 font-semibold">
        {picked ? t.installmentPick(picked.months, picked.amount) : null} · {t.installmentNote}
        {plan.note ? ` · ${plan.note}` : null}
      </p>
    </div>
  );
}

/** The tabs on computers, an accordion on phones (the same panels). */
function Panels({ panels }: { panels: Array<{ id: string; title: string; body: React.ReactNode }> }) {
  const [active, setActive] = React.useState(panels[0]?.id ?? "");
  const [open, setOpen] = React.useState<Record<string, boolean>>(() => (panels[0] ? { [panels[0].id]: true } : {}));
  const current = panels.some((p) => p.id === active) ? active : (panels[0]?.id ?? "");
  if (!panels.length) return null;
  return (
    <section className="flex flex-col">
      <div className="tk-ptabs hidden @3xl:flex" role="tablist">
        {panels.map((p) => (
          <button key={p.id} type="button" role="tab" id={`tab-${p.id}`} aria-selected={p.id === current} aria-controls={`panel-${p.id}`} onClick={() => setActive(p.id)}>
            {p.title}
          </button>
        ))}
      </div>
      <div className="flex flex-col gap-2.5 @3xl:gap-0">
        {panels.map((p) => (
          <div key={p.id} id={p.id === "questions" ? "questions" : undefined} className="tk-panel scroll-mt-28" data-active={p.id === current ? "" : undefined} data-open={open[p.id] ? "" : undefined}>
            <button type="button" className="tk-panel-head" aria-expanded={Boolean(open[p.id])} onClick={() => setOpen((o) => ({ ...o, [p.id]: !o[p.id] }))}>
              {p.title}
              <ChevronDown className="size-5 transition-transform" aria-hidden />
            </button>
            <div className="tk-panel-body" id={`panel-${p.id}`} role="tabpanel" aria-labelledby={`tab-${p.id}`}>
              {p.body}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/** «أسئلة العملاء» in «تيكنو»'s look: «س: … / ج (المتجر): …» and «اسأل سؤال» (the shared form and hook). */
function Questions({ slug, questions }: { slug: string; questions: NonNullable<ProductPage["questions"]> }) {
  const [asking, setAsking] = React.useState(false);
  return (
    <div className="flex flex-col gap-3">
      {asking ? (
        <QuestionForm slug={slug} onClose={() => setAsking(false)} />
      ) : (
        <button type="button" onClick={() => setAsking(true)} className="tk-btn tk-btn-line as-sm h-10 w-fit">
          <MessageCircleQuestion className="size-4" aria-hidden />
          {ar.storefront.questions.ask}
        </button>
      )}
      {questions.items.length === 0 ? (
        asking ? null : <p className="as-sm as-muted">{ar.storefront.questions.empty}</p>
      ) : (
        <ul className="as-sm flex flex-col">
          {questions.items.map((q) => (
            <li key={q.id} className="flex flex-col gap-1 border-t py-2.5 first:border-t-0">
              <p>
                <b>{t.q}</b>{" "}
                <span className="whitespace-pre-line" dir="auto">
                  {q.question}
                </span>
                <span className="as-xs as-muted ms-2">{ar.storefront.questions.asked(q.name)}</span>
              </p>
              <p>
                <b className="inline-flex items-center gap-1">
                  <Store className="size-3.5 text-(--as-primary)" aria-hidden />
                  {t.a}
                </b>{" "}
                <span className="whitespace-pre-line" dir="auto">
                  {q.answer}
                </span>
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function TableCard({ table, index }: { table: ProductSpecTable; index: number }) {
  const Icon = TABLE_ICONS[index % TABLE_ICONS.length];
  return (
    <div className="overflow-hidden rounded-2xl border bg-white">
      <h3 className="as-sm flex items-center gap-2 bg-(--tk-plate) px-3.5 py-2.5 font-extrabold">
        <Icon className="size-4 text-(--as-primary)" aria-hidden />
        {table.name}
      </h3>
      <dl>
        {table.rows.map((row, i) => (
          <div key={i} className="as-sm flex justify-between gap-4 border-t px-3.5 py-2.5">
            <dt className="as-muted font-bold">{row.label}</dt>
            <dd className="text-end font-bold">
              <bdi>{row.value}</bdi>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/**
 * «تيكنو»'s product page (docs/plans/tekno, the approved product image), drawn on the shared product logic
 * (useProductBuy): the gallery on the start side with zoom, video and thumbnails; the brand, the title, rating, model,
 * code and condition; «أهم المواصفات في لمحة»; the choices with their price differences; the price box with the
 * installment calculator, the stock line and «أضف للسلة» / «اشتري دلوقتي» / «قارن» / «♡»; the promises and the
 * delivery line; then the tabs (an accordion on phones) and similar products; a bar fixed at the bottom on phones.
 */
export function TeknoProductView({ page }: { page: ProductPage }) {
  const { product, breadcrumb, related } = page;
  const { settings, mode } = useTekno();
  const look = useTeknoPage();
  const card = useTeknoCard();
  const buy = useProductBuy(page);
  const viewers = useViewers(look.viewers);
  const compare = useCompare();
  const wishlist = useWishlist();
  const hydrated = useHydrated();
  const [full, setFull] = React.useState(false);
  const { chosen, choose, valueOut, price, compare: was, offerPrice, left, soldOut, low, inCart, add, message } = buy;
  const shown = offerPrice ?? price;
  const old = offerPrice !== null ? price : was;
  const specs = readSpecs(product.specs ?? [], { brand: look.brand_label, model: look.model_label, badge: card.badge_label, box: look.box_table, warranty: look.warranty_table });
  const compared = hydrated && compare.has(product.id);
  const saved = hydrated && wishlist.has(product.id);
  const whatsapp = look.whatsapp_ask ? settings.footer.whatsapp : null;
  // The product code (SKU) stays the merchant's: the public product never carries it.
  const meta = [page.rating.count > 0 ? t.reviews(page.rating.count) : null, specs.model ? t.model(specs.model) : null].filter(Boolean).join(" · ");

  const panels: Array<{ id: string; title: string; body: React.ReactNode }> = [];
  if (specs.full.length) {
    panels.push({ id: "specs", title: t.tabs.specs, body: <div className="grid gap-4 @3xl:grid-cols-2">{specs.full.map((table, i) => <TableCard key={i} table={table} index={i} />)}</div> });
  }
  if (look.description && product.description) {
    panels.push({ id: "description", title: t.tabs.description, body: <div className="as-prose as-base"><ReactMarkdown>{product.description}</ReactMarkdown></div> });
  }
  if (specs.box) {
    panels.push({
      id: "box",
      title: t.tabs.box,
      body: (
        <ul className="grid grid-cols-2 gap-2 @3xl:grid-cols-4">
          {specs.box.rows.map((row, i) => (
            <li key={i} className="as-sm rounded-[0.625rem] bg-(--tk-chip) p-2.5 font-bold">
              {row.label} <span className="as-muted font-semibold">{row.value}</span>
            </li>
          ))}
        </ul>
      ),
    });
  }
  if (specs.warranty || look.promises.length) {
    panels.push({
      id: "warranty",
      title: t.tabs.warranty,
      body: specs.warranty ? (
        <div className="max-w-xl">
          <TableCard table={specs.warranty} index={0} />
        </div>
      ) : (
        <ul className="as-sm flex flex-col gap-2">
          {look.promises.map((p, i) => {
            const Icon = TECH_ICONS[p.icon] ?? Check;
            return (
              <li key={i} className="flex items-center gap-2 font-bold">
                <Icon className="size-4 text-(--tk-aqua-ink)" aria-hidden />
                {p.text}
              </li>
            );
          })}
        </ul>
      ),
    });
  }
  if (page.questions) panels.push({ id: "questions", title: t.tabs.questions(page.questions.count), body: <Questions slug={product.slug} questions={page.questions} /> });
  if (look.reviews) panels.push({ id: "reviews", title: t.tabs.reviews(page.rating.count), body: <ProductReviewsSection productId={product.id} slug={product.slug} summary={page.rating} /> });

  const cartButton = (cls: string) => (
    <button type="button" onClick={() => add("cart")} disabled={soldOut} className={cn("tk-btn tk-btn-main as-base disabled:opacity-50", cls)} aria-live="polite">
      {inCart > 0 ? <Check className="size-5" aria-hidden /> : null}
      {inCart > 0 ? t.added(inCart) : t.add}
    </button>
  );

  return (
    <div className="tk-wrap flex flex-col gap-6 pb-6 pt-4 @3xl:gap-8 @3xl:pb-10">
      <nav className="as-sm flex flex-wrap items-center gap-1 font-bold as-muted" aria-label={ar.storefront.breadcrumb}>
        <StoreLink href="/" className="hover:text-(--as-primary)">
          {ar.storefront.home}
        </StoreLink>
        {breadcrumb.map((c) => (
          <React.Fragment key={c.slug}>
            <ChevronLeft className="size-3.5" aria-hidden />
            <StoreLink href={`/categories/${encodeURIComponent(c.slug)}`} className="hover:text-(--as-primary)">
              {c.name}
            </StoreLink>
          </React.Fragment>
        ))}
      </nav>

      <div className="grid grid-cols-1 gap-6 @3xl:grid-cols-[1fr_1.05fr] @3xl:gap-[1.875rem]">
        <Gallery images={product.images} name={product.name} video={product.video_url ?? null} zoom={look.zoom} />

        <div className="flex min-w-0 flex-col gap-3">
          {specs.brand ? <span className="as-sm font-black tracking-wide text-(--as-primary)">{specs.brand}</span> : null}
          <h1 className="tk-display text-[1.375rem] leading-snug @3xl:text-[1.75rem] @3xl:leading-[1.35]">{product.name}</h1>
          <div className="flex flex-wrap items-center gap-2.5">
            {page.rating.count > 0 ? (
              <span className="as-sm flex items-center gap-1 font-black text-(--tk-star)">
                <Stars value={page.rating.average} className="[&_svg]:size-3.5" />
                {formatNumber(page.rating.average)}
              </span>
            ) : null}
            <span className="as-xs font-bold as-muted">{meta}</span>
            {specs.condition ? <span className="as-xs rounded-lg bg-(--tk-aqua) px-2.5 py-0.5 font-black text-(--tk-aqua-ink)">{specs.condition}</span> : null}
          </div>

          {specs.key.length ? (
            <div className="flex flex-col gap-1.5">
              <span className="sr-only">{t.keySpecs}</span>
              <dl className="grid grid-cols-2 gap-2 @xl:grid-cols-4">
                {specs.key.map((row, i) => (
                  <div key={i} className="flex flex-col items-center rounded-xl border bg-white p-2 text-center">
                    <dt className="as-xs font-bold as-muted">{row.label}</dt>
                    <dd className="as-sm font-extrabold">
                      <bdi>{row.value}</bdi>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : null}

          {product.options.map((option) => {
            const lacking = buy.lacking(option);
            const picked = option.values.find((v) => v.id === chosen[option.id]);
            return (
              <fieldset key={option.id} id={`opt-${option.id}`} className="flex min-w-0 scroll-mt-28 flex-col gap-1.5" aria-invalid={lacking || undefined}>
                <legend className={cn("as-sm mb-1.5 font-extrabold", lacking && "text-red-600")}>
                  {option.name}
                  {option.display_type === "swatch" && picked ? `: ${picked.label}` : null}
                  {option.is_required ? <span className="text-red-600" aria-hidden> *</span> : null}
                </legend>
                {option.display_type === "dropdown" ? (
                  <select value={chosen[option.id] ?? ""} onChange={(e) => choose(option.id, Number(e.target.value))} aria-label={t.choose(option.name)} className={cn("as-sm h-11 rounded-[0.625rem] border-[1.5px] bg-white px-3 font-bold", lacking && "border-red-500")}>
                    <option value="" disabled>
                      {t.choose(option.name)}
                    </option>
                    {option.values.map((v) => (
                      <option key={v.id} value={v.id} disabled={valueOut(option, v.id)}>
                        {v.label}
                        {v.price_delta ? ` (${v.price_delta > 0 ? "+" : "-"}${formatNumber(Math.abs(v.price_delta))})` : ""}
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className={cn("flex flex-wrap", option.display_type === "swatch" ? "gap-2.5" : "gap-2")} role="radiogroup" aria-label={option.name}>
                    {option.values.map((v) => {
                      const on = chosen[option.id] === v.id;
                      return option.display_type === "swatch" && v.color_hex ? (
                        <button key={v.id} type="button" role="radio" aria-checked={on} disabled={valueOut(option, v.id)} onClick={() => choose(option.id, v.id)} title={v.label} className={cn("size-[1.875rem] rounded-full border-[3px] border-white transition disabled:opacity-30", on ? "ring-2 ring-(--as-primary)" : lacking ? "ring-2 ring-red-500/70" : "ring-[1.5px] ring-(--as-line)")} style={{ background: v.color_hex }}>
                          <span className="sr-only">{v.label}</span>
                        </button>
                      ) : (
                        <button key={v.id} type="button" role="radio" aria-checked={on} disabled={valueOut(option, v.id)} onClick={() => choose(option.id, v.id)} className={cn("as-sm rounded-[0.625rem] border-[1.5px] bg-white px-3 py-1.5 font-extrabold transition disabled:cursor-not-allowed disabled:opacity-40 disabled:line-through", on ? "border-(--as-primary) bg-(--tk-sky) text-(--as-primary)" : lacking ? "border-red-500/70" : "hover:border-(--as-primary)/50")}>
                          {v.label}
                          {v.price_delta ? <small className="as-xs ms-1 font-bold as-muted">{`${v.price_delta > 0 ? "+" : "-"}${formatNumber(Math.abs(v.price_delta))}`}</small> : null}
                        </button>
                      );
                    })}
                  </div>
                )}
                {lacking ? (
                  <p className="as-xs flex items-center gap-1.5 font-semibold text-red-600" role="alert">
                    <CircleAlert className="size-4 shrink-0" aria-hidden />
                    {ar.storefront.product.pickOne(option.name)}
                  </p>
                ) : null}
              </fieldset>
            );
          })}

          <CustomerInputFields state={buy.inputs} classes={{ label: "as-sm font-extrabold", control: "rounded-[0.625rem] border-[1.5px] bg-white focus:border-(--as-primary) focus:outline-none" }} />

          <div className="tk-card flex flex-col gap-2.5 rounded-[1.125rem] p-4">
            <p className="flex flex-wrap items-center gap-2.5">
              <b className="tk-price text-[2rem] leading-none">{formatMoney(shown)}</b>
              {old ? <s className="as-sm as-muted">{formatNumber(old)}</s> : null}
              {old && old > shown ? <span className="as-xs rounded-lg bg-red-100 px-2.5 py-0.5 font-black text-red-700">{t.save(Math.round((old - shown) * 100) / 100)}</span> : null}
            </p>
            {buy.liveOffers.length || buy.soonOffers.length ? (
              <div className="as-sm flex flex-col gap-1 rounded-xl bg-(--tk-sky) px-3 py-2">
                <b className="flex items-center gap-1.5">
                  <Tag className="size-4 text-(--as-primary)" aria-hidden />
                  {t.offers}
                </b>
                {buy.liveOffers.map((offer) => (
                  <span key={offer.id}>
                    <b>{offer.name}</b> — {offerLabel(offer)}
                  </span>
                ))}
                {buy.soonOffers.map((offer) => (
                  <span key={offer.id} className="as-muted">
                    {t.soon} · {offer.name}
                  </span>
                ))}
              </div>
            ) : null}
            <Installments price={shown} />
            <p className={cn("as-sm font-extrabold", soldOut ? "text-red-600" : low ? "text-(--tk-amber)" : "text-(--tk-green)")}>{soldOut ? (product.available ? t.unavailable : t.soldOut) : low ? t.low(left!) : t.inStock}</p>
            {viewers !== null ? <p className="as-xs font-bold text-(--as-primary)">{t.viewers(viewers)}</p> : null}
            {buy.digital ? (
              <p className="as-xs as-muted flex items-center gap-1.5">
                <MailCheck className="size-4 shrink-0" aria-hidden />
                {ar.storefront.product.digitalNote}
              </p>
            ) : null}
            <div className="flex flex-wrap gap-2">
              {cartButton("h-12 min-w-36 flex-1")}
              <button type="button" onClick={() => add("checkout")} disabled={soldOut} className="tk-btn as-base h-12 min-w-36 flex-1 bg-[#0b1220] text-white disabled:opacity-50">
                {t.buyNow}
              </button>
              <button type="button" onClick={() => setFull(compare.toggle(product.id) === "full")} aria-pressed={compared} className={cn("tk-btn tk-btn-line as-sm h-12 px-4", compared && "border-(--as-primary) text-(--as-primary)")}>
                <ArrowLeftRight className="size-4" aria-hidden />
                {compared ? t.compared : t.compare}
              </button>
              <button type="button" onClick={() => wishlist.toggle(product.id)} aria-pressed={saved} aria-label={saved ? t.wishlistRemove : t.wishlistAdd} className="tk-btn tk-btn-line h-12 w-12 px-0">
                <Heart className={cn("size-5", saved && "fill-red-500 text-red-500")} aria-hidden />
              </button>
            </div>
            {message || full ? (
              <p className="as-sm font-bold text-red-600" role="alert">
                {full ? ar.teknoStore.card.compareFull : message}
              </p>
            ) : null}
          </div>

          {look.promises.length ? (
            <ul className="grid gap-2 @xl:grid-cols-3">
              {look.promises.map((p, i) => {
                const Icon = TECH_ICONS[p.icon] ?? Check;
                return (
                  <li key={i} className="as-xs flex items-center gap-2 rounded-xl border bg-white p-2.5 font-extrabold">
                    <span className="flex size-[1.875rem] shrink-0 items-center justify-center rounded-[0.5625rem] bg-(--tk-aqua) text-(--tk-aqua-ink)">
                      <Icon className="size-4" aria-hidden />
                    </span>
                    {p.text}
                  </li>
                );
              })}
            </ul>
          ) : null}
          {look.delivery && mode === "live" ? <Delivery price={shown} /> : null}
          {whatsapp ? (
            <a href={whatsappLink(whatsapp, t.askText(product.name))} target="_blank" rel="noopener noreferrer" className="as-sm flex w-fit items-center gap-2 font-bold as-muted hover:text-(--as-primary)">
              <MessageCircle className="size-4" aria-hidden />
              {t.ask}
            </a>
          ) : null}
        </div>
      </div>

      <Panels panels={panels} />

      {look.related_enabled && related.length ? (
        <section className="flex flex-col gap-4">
          <h2 className="tk-display tk-title">{t.related}</h2>
          <ul className="tk-grid">
            {related.slice(0, 10).map((p) => (
              <li key={p.id}>
                <TeknoCard product={p} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {look.sticky_bar ? (
        <div className="tk-sticky @3xl:hidden" role="region" aria-label={product.name}>
          <span className="flex min-w-0 flex-col">
            <b className="tk-price as-lg leading-tight">{formatMoney(shown)}</b>
            {old ? <s className="as-xs as-muted">{formatNumber(old)}</s> : null}
          </span>
          {look.sticky_buttons !== "buy" ? cartButton("h-11 flex-1") : null}
          {look.sticky_buttons !== "cart" ? (
            <button type="button" onClick={() => add("checkout")} disabled={soldOut} className="tk-btn as-sm h-11 flex-1 bg-[#0b1220] text-white disabled:opacity-50">
              {t.buyNow}
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
