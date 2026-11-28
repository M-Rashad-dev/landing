"use client";

import { Check, ChevronDown, Plus } from "lucide-react";
import * as React from "react";
import { formatMoney, formatNumber } from "@/lib/format";
import { normalizePhone } from "@/lib/phone";
import { cn } from "@/lib/utils";
import { ar } from "@/messages/ar";
import { addAllToCart, type AddAll } from "@/themes/store/shared/add-all";
import { whatsappLink } from "@/themes/store/shared/contact";
import { StoreLink } from "@/themes/store/shared/context";
import { useShop } from "@/themes/store/shared/shop";
import type { ProductCard } from "@/themes/store/shared/types";
import { useQuickAdd } from "@/themes/store/shared/use-quick-add";
import { installmentOf } from "./installments";
import { Empty, Head, Money, Photo } from "./parts";
import { useInstallments, useTekno } from "./root";
import type { BuyTogetherProps, CompareTableProps, DeviceFinderProps, InstallmentsSectionProps, TradeInProps } from "./types";

const t = ar.teknoStore;

/** A labelled select in the mockup's look (a small label above the value). */
function Choice({ label, value, onChange, options, active }: { label: string; value: string; onChange: (v: string) => void; options: Array<{ value: string; label: string }>; active: boolean }) {
  return (
    <label className={cn("relative flex h-[3.375rem] min-w-0 flex-col justify-center rounded-xl border-[1.5px] bg-white px-3.5", active ? "border-(--as-primary) shadow-[0_0_0_3px_color-mix(in_srgb,var(--as-primary)_18%,transparent)]" : "border-(--as-line)")}>
      <small className="as-xs font-bold as-muted">{label}</small>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="as-sm w-full appearance-none truncate bg-transparent pe-5 font-extrabold outline-none" aria-label={label}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2" aria-hidden />
    </label>
  );
}

/* ---------- «لاقي الإكسسوار المناسب لجهازك» ---------- */

export function DeviceFinder({ id, props }: { id: string; props: DeviceFinderProps }) {
  const { data } = useTekno();
  const [brand, setBrand] = React.useState(0);
  const [model, setModel] = React.useState(0);
  const [type, setType] = React.useState("");
  const b = Math.min(brand, Math.max(0, props.brands.length - 1));
  const models = props.brands[b]?.models ?? [];
  const m = Math.min(model, Math.max(0, models.length - 1));
  if (!props.brands.length || !models.length) return <Empty text={t.empty.finder} />;
  const key = `${id}:${b}:${m}`;
  const all = data.products[key] ?? [];
  const categories = data.product_categories ?? {};
  const shown = type ? all.filter((p) => (categories[String(p.id)] ?? []).some((name) => name.trim() === type.trim())) : all;
  const more = data.links[key] ?? null;

  return (
    <section className="tk-section bg-[color-mix(in_srgb,var(--as-primary)_8%,var(--as-bg))]">
      <div className="tk-wrap grid items-center gap-6 @3xl:grid-cols-[1fr_1.4fr] @3xl:gap-[1.625rem]">
        <Head kicker={props.kicker} title={props.title} text={props.text} />
        <div className="flex min-w-0 flex-col gap-3.5">
          <div className={cn("grid gap-3", props.types.length ? "@xl:grid-cols-3" : "@xl:grid-cols-2")}>
            <Choice label={t.finder.brand} value={String(b)} onChange={(v) => { setBrand(Number(v)); setModel(0); }} options={props.brands.map((x, i) => ({ value: String(i), label: x.name }))} active />
            <Choice label={t.finder.model} value={String(m)} onChange={(v) => setModel(Number(v))} options={models.map((x, i) => ({ value: String(i), label: x.name }))} active />
            {props.types.length ? <Choice label={props.type_label ?? t.finder.type} value={type} onChange={setType} options={[{ value: "", label: t.finder.allTypes }, ...props.types.map((x) => ({ value: x, label: x }))]} active={type !== ""} /> : null}
          </div>
          {shown.length ? (
            <ul className="grid grid-cols-2 gap-2.5 @xl:grid-cols-4">
              {shown.slice(0, 8).map((p) => (
                <li key={p.id}>
                  <StoreLink href={`/products/${encodeURIComponent(p.slug)}`} className="as-xs flex h-full flex-col gap-1.5 rounded-xl border bg-white p-2 text-center font-extrabold transition hover:border-(--as-primary)">
                    <Photo urls={p.image?.urls} size="thumb" alt={p.name} className="h-[4.375rem] w-full rounded-lg" />
                    <span className="line-clamp-2">{p.name}</span>
                    <span className="tk-price text-(--as-primary)">{formatMoney(p.price)}</span>
                  </StoreLink>
                </li>
              ))}
            </ul>
          ) : (
            <p className="as-sm rounded-xl bg-white p-4 text-center as-muted">{t.finder.none}</p>
          )}
          {more ? (
            <StoreLink href={more} className="tk-more w-fit">
              {t.finder.viewAll}
            </StoreLink>
          ) : null}
        </div>
      </div>
    </section>
  );
}

/* ---------- «قارن قبل ما تشتري» ---------- */

function CompareAdd({ product, main }: { product: ProductCard; main: boolean }) {
  const quick = useQuickAdd(product);
  const cls = cn("tk-btn as-sm h-[2.375rem] px-4", main ? "tk-btn-main" : "tk-btn-line");
  if (!quick.direct) {
    return (
      <StoreLink href={quick.href} className={cls}>
        {product.needs_options ? t.compareTable.view : t.compareTable.add}
      </StoreLink>
    );
  }
  return (
    <button type="button" onClick={quick.add} className={cls}>
      {quick.inCart > 0 ? <Check className="size-4" aria-hidden /> : null}
      {quick.inCart > 0 ? t.card.added(quick.inCart) : t.compareTable.add}
    </button>
  );
}

export function CompareTable({ id, props }: { id: string; props: CompareTableProps }) {
  const { data } = useTekno();
  const table = data.compare?.[id];
  const products = table?.products ?? [];
  if (products.length < 2) return <Empty text={t.empty.compare} />;
  const key = (label: string) => label.trim().toLowerCase();
  const byLabel = new Map((table?.rows ?? []).map((r) => [key(r.label), r]));
  // The merchant's rows in his order; none chosen: every label all the products have.
  const rows = props.rows.length
    ? props.rows.map((r) => ({ label: r.label, best: r.best_id, values: byLabel.get(key(r.label))?.values ?? {} }))
    : (table?.rows ?? []).filter((r) => products.every((p) => r.values[String(p.id)])).map((r) => ({ label: r.label, best: null as number | null, values: r.values }));
  const best = (pid: number) => pid === props.recommended_id;

  return (
    <section className="tk-section">
      <div className="tk-wrap flex flex-col gap-5">
        <Head
          kicker={props.kicker}
          title={props.title}
          end={
            <StoreLink href="/compare" className="tk-more">
              {t.compareTable.more}
            </StoreLink>
          }
        />
        <div className="-mx-3 overflow-x-auto px-3 @3xl:mx-0 @3xl:px-0">
          <table className="as-sm w-full min-w-[34rem] border-separate border-spacing-0 overflow-hidden rounded-[1.125rem] border bg-white">
            <thead>
              <tr>
                <th scope="col" className="w-40 border-b bg-(--tk-plate) px-3.5 py-3 text-start font-extrabold as-muted @3xl:w-48">
                  {t.compareTable.spec}
                </th>
                {products.map((p) => (
                  <th key={p.id} scope="col" className={cn("border-b px-3.5 py-3 align-top font-extrabold", best(p.id) ? "bg-[color-mix(in_srgb,var(--as-primary)_8%,#fff)]" : "bg-(--tk-plate)")}>
                    <StoreLink href={`/products/${encodeURIComponent(p.slug)}`} className="flex flex-col items-center gap-2 text-center">
                      <Photo urls={p.image?.urls} size="thumb" alt="" className="h-20 w-[6.875rem] rounded-xl" />
                      <span className="flex flex-wrap items-center justify-center gap-1.5">
                        {p.name}
                        {best(p.id) ? <span className="as-xs rounded-lg bg-green-100 px-2 py-0.5 text-(--tk-green)">{t.compareTable.best}</span> : null}
                      </span>
                    </StoreLink>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.label}>
                  <th scope="row" className="border-b px-3.5 py-3 text-start font-extrabold as-muted">
                    {row.label}
                  </th>
                  {products.map((p) => (
                    <td key={p.id} className={cn("border-b px-3.5 py-3 text-center", best(p.id) && "bg-[color-mix(in_srgb,var(--as-primary)_8%,#fff)]", row.best === p.id && "font-black text-(--tk-green)")}>
                      <bdi>{row.values[String(p.id)] ?? ar.storefront.compare.none}</bdi>
                    </td>
                  ))}
                </tr>
              ))}
              {props.show_price ? (
                <tr>
                  <th scope="row" className="border-b px-3.5 py-3 text-start font-extrabold as-muted">
                    {t.compareTable.price}
                  </th>
                  {products.map((p) => (
                    <td key={p.id} className={cn("border-b px-3.5 py-3 text-center", best(p.id) && "bg-[color-mix(in_srgb,var(--as-primary)_8%,#fff)]")}>
                      <b className="tk-price">{formatNumber(p.price)}</b>
                    </td>
                  ))}
                </tr>
              ) : null}
              {props.show_add ? (
                <tr>
                  <td className="px-3.5 py-3" />
                  {products.map((p) => (
                    <td key={p.id} className={cn("px-3.5 py-3 text-center", best(p.id) && "bg-[color-mix(in_srgb,var(--as-primary)_8%,#fff)]")}>
                      <CompareAdd product={p} main={best(p.id)} />
                    </td>
                  ))}
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

/* ---------- «كمّل جهازك ووفّر» ---------- */

export function BuyTogether({ id, props }: { id: string; props: BuyTogetherProps }) {
  const { data, mode } = useTekno();
  const shop = useShop();
  const products = data.products[id] ?? [];
  const main = products.find((p) => p.id === props.product_id) ?? null;
  const [off, setOff] = React.useState<number[]>([]);
  const [state, setState] = React.useState<AddAll>("idle");
  if (!main) return <Empty text={t.empty.together} />;
  const items = [main, ...products.filter((p) => p.id !== main.id)];
  const chosen = items.filter((p) => p === main || !off.includes(p.id));
  const total = chosen.reduce((sum, p) => sum + p.price, 0);
  // Saved only from the real old prices, never invented.
  const was = chosen.reduce((sum, p) => sum + (p.compare_at_price && p.compare_at_price > p.price ? p.compare_at_price : p.price), 0);
  const saved = Math.round((was - total) * 100) / 100;
  const missing = props.accessory_ids.length + 1 > items.length;
  const message = state === "added" ? t.together.added : state === "choose" ? t.together.choose : state === "gone" ? t.together.gone : null;

  return (
    <section className="tk-section @3xl:pt-2.5">
      <div className="tk-wrap">
        <div className="tk-card grid items-center gap-5 rounded-[1.375rem] p-4 @3xl:grid-cols-[1.6fr_1fr] @3xl:gap-[1.375rem] @3xl:p-[1.625rem]">
          <div className="flex min-w-0 flex-col gap-4">
            <Head kicker={props.kicker} title={props.title} />
            <ul className="flex items-stretch gap-2 overflow-x-auto pb-1 @3xl:gap-3">
              {items.map((p, i) => {
                const on = p === main || !off.includes(p.id);
                return (
                  <React.Fragment key={p.id}>
                    {i > 0 ? (
                      <li className="flex items-center text-slate-400" aria-hidden>
                        <Plus className="size-6" strokeWidth={3} />
                      </li>
                    ) : null}
                    <li className={cn("relative flex w-36 shrink-0 flex-col gap-1.5 rounded-2xl border bg-white p-2.5 @3xl:w-[12.5rem]", !on && "opacity-50")}>
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={on}
                        disabled={p === main}
                        aria-label={t.together.pick(p.name)}
                        onClick={() => setOff((o) => (o.includes(p.id) ? o.filter((x) => x !== p.id) : [...o, p.id]))}
                        className={cn("absolute start-4 top-4 z-1 flex size-[1.375rem] items-center justify-center rounded-md border-2 border-(--as-primary)", on ? "bg-(--as-primary) text-white" : "bg-white")}
                      >
                        {on ? <Check className="size-3.5" strokeWidth={3.5} aria-hidden /> : null}
                      </button>
                      <StoreLink href={`/products/${encodeURIComponent(p.slug)}`} className="flex flex-col gap-1.5">
                        <Photo urls={p.image?.urls} size="medium" alt={p.name} className="h-24 w-full rounded-[0.625rem] @3xl:h-[7.5rem]" />
                        <b className="as-xs line-clamp-1 @3xl:as-sm">{p.name}</b>
                      </StoreLink>
                      <span className="tk-price as-sm">{formatNumber(p.price)}</span>
                    </li>
                  </React.Fragment>
                );
              })}
            </ul>
          </div>
          <div className="flex flex-col items-center gap-2 rounded-[1.125rem] bg-(--tk-plate) p-5 text-center">
            <span className="as-sm font-bold as-muted">{t.together.total(chosen.length)}</span>
            <p className="flex items-baseline gap-2.5">
              <Money value={total} className="text-[2.125rem] leading-tight" />
              {saved > 0 ? <s className="as-xs as-muted">{formatNumber(was)}</s> : null}
            </p>
            {saved > 0 ? <span className="as-xs rounded-lg bg-green-100 px-2.5 py-0.5 font-extrabold text-(--tk-green)">{t.together.saved(saved)}</span> : null}
            <button type="button" onClick={() => mode === "live" && shop && setState(addAllToCart(chosen, missing))} className="tk-btn tk-btn-main as-base mt-3 h-12 w-full">
              {props.button_label}
            </button>
            {message ? (
              <p className={cn("as-xs font-bold", state === "added" ? "text-(--tk-green)" : "text-red-600")} role="status">
                {message}
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- «قسّط جهازك على راحتك» ---------- */

export function InstallmentsBlock({ id, props }: { id: string; props: InstallmentsSectionProps }) {
  const { data } = useTekno();
  const plan = useInstallments();
  const [months, setMonths] = React.useState<number | null>(null);
  const product = data.products[id]?.[0] ?? null;
  if (!plan.enabled) return <Empty text={ar.design.tekno.installments.enabledHint} />;
  const providers = props.providers ?? plan.providers;
  const chosen = months ?? plan.card_months;
  const enough = product ? installmentOf(product.price, plan) !== null : false;

  return (
    <section className="tk-section @3xl:pt-2.5">
      <div className="tk-wrap">
        <div className="grid items-center gap-6 rounded-[1.5rem] bg-linear-to-l from-(--tk-lime-bg) to-[color-mix(in_srgb,var(--tk-deal)_40%,#fff)] p-5 text-(--tk-lime-ink) @3xl:grid-cols-[1fr_1.2fr] @3xl:p-[1.875rem]">
          <div className="flex flex-col gap-1.5">
            {props.kicker ? <span className="tk-kicker !text-(--tk-green)">{props.kicker}</span> : null}
            <h2 className="tk-display tk-title text-(--as-text)">{props.title}</h2>
            {props.text ? <p className="as-sm leading-relaxed">{props.text}</p> : null}
            {providers.length ? (
              <ul className="mt-2.5 flex flex-wrap gap-2">
                {providers.map((name, i) => (
                  <li key={i} className="as-sm rounded-[0.625rem] bg-white px-3.5 py-2 font-black text-slate-800">
                    {name}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
          {product && enough ? (
            <div className="flex flex-col gap-2.5">
              <StoreLink href={`/products/${encodeURIComponent(product.slug)}`} className="as-sm font-extrabold text-(--as-text) hover:underline">
                {t.installmentsSection.product(product.name, product.price)}
              </StoreLink>
              <div className="grid grid-cols-2 gap-2.5 @xl:grid-cols-4" role="radiogroup" aria-label={props.title}>
                {plan.months.map((m) => {
                  const amount = installmentOf(product.price, plan, m)?.amount ?? 0;
                  return (
                    <button key={m} type="button" role="radio" aria-checked={m === chosen} onClick={() => setMonths(m)} className={cn("flex flex-col items-center rounded-[0.875rem] border-[1.5px] bg-white p-3 text-(--as-text) transition", m === chosen ? "border-(--tk-green) shadow-[0_0_0_3px_#bbf7d0]" : "border-(--tk-lime-line)")}>
                      <small className="as-xs font-bold">{t.installmentsSection.month(m)}</small>
                      <b className="tk-price text-[1.375rem]">{formatNumber(amount)}</b>
                    </button>
                  );
                })}
              </div>
              <p className="as-xs font-bold">{props.note ?? plan.note ?? t.installmentsSection.note}</p>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

/* ---------- «بدّل جهازك القديم بخصم على الجديد» ---------- */

export function TradeIn({ props }: { props: TradeInProps }) {
  const { settings, mode } = useTekno();
  const number = settings.footer.whatsapp;
  const [type, setType] = React.useState(props.device_types[0] ?? "");
  const [condition, setCondition] = React.useState(props.conditions[0] ?? "");
  const [model, setModel] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [errors, setErrors] = React.useState<{ model?: string; phone?: string }>({});
  if (!number) return mode === "builder" ? <Empty text={t.empty.tradeIn} /> : null;
  const field = "as-sm h-[3.125rem] w-full rounded-xl border border-white/20 bg-white/[0.07] px-3.5 font-bold text-white outline-none placeholder:text-slate-300 focus:border-(--as-secondary)";

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (model.trim().length < 2) next.model = t.tradeIn.errors.model;
    if (!normalizePhone(phone)) next.phone = t.tradeIn.errors.phone;
    setErrors(next);
    if (Object.keys(next).length || mode !== "live") return;
    window.open(whatsappLink(number, t.tradeIn.message(type, model.trim(), condition, phone.trim())), "_blank", "noopener,noreferrer");
  };

  return (
    <section className="tk-section @3xl:pt-2.5">
      <div className="tk-wrap">
        <div className="tk-dark grid items-center gap-6 rounded-[1.5rem] p-5 @3xl:grid-cols-[1fr_1.2fr] @3xl:gap-7 @3xl:p-8">
          <div className="flex flex-col gap-1.5">
            {props.kicker ? <span className="tk-kicker !text-(--as-secondary)">{props.kicker}</span> : null}
            <h2 className="tk-display tk-title">{props.title}</h2>
            {props.text ? <p className="as-sm leading-relaxed text-slate-300">{props.text}</p> : null}
            <ol className="mt-3 grid gap-2.5 @xl:grid-cols-3">
              {props.steps.map((step, i) => (
                <li key={i} className="as-sm rounded-xl bg-white/[0.06] p-2.5 font-bold">
                  <b className="me-1 text-(--as-secondary)">{formatNumber(i + 1)}</b>
                  {step}
                </li>
              ))}
            </ol>
          </div>
          <form onSubmit={send} noValidate className="flex flex-col gap-3">
            <div className="grid gap-3 @xl:grid-cols-2">
              <label className="relative">
                <span className="sr-only">{t.tradeIn.type}</span>
                <select value={type} onChange={(e) => setType(e.target.value)} className={cn(field, "appearance-none")} aria-label={t.tradeIn.type}>
                  {props.device_types.map((x) => (
                    <option key={x} value={x} className="text-black">
                      {`${t.tradeIn.type}: ${x}`}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2" aria-hidden />
              </label>
              <div>
                <input value={model} onChange={(e) => setModel(e.target.value)} maxLength={80} placeholder={t.tradeIn.model} aria-label={t.tradeIn.model} aria-invalid={errors.model ? true : undefined} className={field} />
                {errors.model ? <p className="as-xs mt-1 font-bold text-red-300" role="alert">{errors.model}</p> : null}
              </div>
              <label className="relative">
                <span className="sr-only">{t.tradeIn.condition}</span>
                <select value={condition} onChange={(e) => setCondition(e.target.value)} className={cn(field, "appearance-none")} aria-label={t.tradeIn.condition}>
                  {props.conditions.map((x) => (
                    <option key={x} value={x} className="text-black">
                      {`${t.tradeIn.condition}: ${x}`}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2" aria-hidden />
              </label>
              <div>
                <input value={phone} onChange={(e) => setPhone(e.target.value)} type="tel" inputMode="tel" dir="ltr" maxLength={20} placeholder={t.tradeIn.phone} aria-label={t.tradeIn.phone} aria-invalid={errors.phone ? true : undefined} className={cn(field, "text-end")} />
                {errors.phone ? <p className="as-xs mt-1 font-bold text-red-300" role="alert">{errors.phone}</p> : null}
              </div>
            </div>
            <button type="submit" className="tk-btn tk-btn-cyan as-base h-12 w-full">
              {props.button_label}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
