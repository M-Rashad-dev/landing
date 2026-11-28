"use client";

import { Banknote, Gift, ImageOff, Minus, Plus, ShoppingCart, Trash2, Truck } from "lucide-react";
import * as React from "react";
import { formatMoney } from "@/lib/format";
import { lineKey, lineLimit, removeFromCart, setQuantity, useCart, type Cart } from "@/lib/store/cart";
import { useCartQuote, type QuoteState } from "@/lib/store/quote";
import { cn } from "@/lib/utils";
import { ar } from "@/messages/ar";
import { freeShippingLeft, useCartNote } from "@/themes/store/shared/cart-note";
import { StoreLink, useHydrated } from "@/themes/store/shared/context";
import { useShop } from "@/themes/store/shared/shop";
import { TeknoCard } from "../card";
import { installmentOf } from "../installments";
import { useInstallments, useTekno, useTeknoCart } from "../root";

const t = ar.storefront.cartPage;
const tk = ar.teknoStore.cartPage;
const tp = ar.storefront.product;

/** The cart's lines as «تيكنو» draws them (also under the checkout, without editing). */
export function TeknoCartLines({ cart, quote, editable = true }: { cart: Cart; quote: QuoteState; editable?: boolean }) {
  return (
    <ul className="flex flex-col gap-2.5">
      {cart.items.map((item, i) => {
        const key = lineKey(item);
        const line = quote.quote?.lines[i];
        return (
          <li key={key} className="tk-card flex gap-3 p-3">
            <StoreLink href={`/products/${encodeURIComponent(item.slug)}`} className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-(--tk-plate) @3xl:size-24">
              {item.image ? (
                // eslint-disable-next-line @next/next/no-img-element -- store images come from the media server
                <img src={item.image} alt="" className="size-full object-cover" />
              ) : (
                <ImageOff className="size-6 text-slate-400" aria-hidden />
              )}
            </StoreLink>
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <div className="flex items-start justify-between gap-2">
                <StoreLink href={`/products/${encodeURIComponent(item.slug)}`} className="as-sm line-clamp-2 font-extrabold hover:text-(--as-primary)">
                  {item.name}
                </StoreLink>
                {editable ? (
                  <button type="button" onClick={() => removeFromCart(key)} className="flex size-8 shrink-0 items-center justify-center rounded-lg as-muted hover:bg-red-50 hover:text-red-600" aria-label={`${t.remove} ${item.name}`}>
                    <Trash2 className="size-4" />
                  </button>
                ) : null}
              </div>
              {item.options_label ? <p className="as-xs as-muted">{item.options_label}</p> : null}
              {line?.offer ? <p className="as-xs font-bold text-(--as-primary)">{line.offer.name}</p> : null}
              {line?.gift ? (
                <p className="as-xs flex items-center gap-1 font-bold text-(--as-primary)">
                  <Gift className="size-3.5" aria-hidden />
                  {t.gift(line.gift.name)}
                </p>
              ) : null}
              <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-1">
                {editable ? (
                  <div className="flex h-9 items-center rounded-[0.625rem] border-[1.5px] bg-white" role="group" aria-label={tp.quantity}>
                    <button type="button" onClick={() => setQuantity(key, Math.max(1, item.quantity - 1))} disabled={item.quantity <= 1} className="flex size-8 items-center justify-center disabled:opacity-40" aria-label={tp.decrease}>
                      <Minus className="size-3.5" aria-hidden />
                    </button>
                    <span className="as-sm w-7 text-center font-extrabold tabular-nums">{item.quantity}</span>
                    <button type="button" onClick={() => setQuantity(key, Math.min(lineLimit(item), item.quantity + 1))} disabled={item.quantity >= lineLimit(item)} className="flex size-8 items-center justify-center disabled:opacity-40" aria-label={tp.increase}>
                      <Plus className="size-3.5" aria-hidden />
                    </button>
                  </div>
                ) : (
                  <span className="as-sm as-muted">× {item.quantity}</span>
                )}
                <span className="flex items-baseline gap-2">
                  {line && line.offer_discount > 0 ? <s className="as-xs as-muted">{formatMoney(line.subtotal)}</s> : null}
                  <b className="tk-price as-base">{formatMoney(line ? line.total : item.price * item.quantity)}</b>
                </span>
              </div>
              {quote.lineErrors[i] ? (
                <p className="as-xs font-bold text-red-600" role="alert">
                  {quote.lineErrors[i]}
                </p>
              ) : null}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/** «فاضل كذا على التوصيل المجاني»: from the store's free-shipping threshold. */
function FreeShipping({ subtotal }: { subtotal: number }) {
  const shop = useShop();
  const free = freeShippingLeft(subtotal, shop?.config.shipping.enabled ? shop.config.shipping.free_over : null);
  if (!free) return null;
  return (
    <div className={cn("flex flex-col gap-2 rounded-2xl border-[1.5px] p-4", free.left === 0 ? "tk-lime" : "border-(--as-line) bg-white")}>
      <p className="as-sm flex items-center gap-2 font-extrabold">
        <Truck className="size-4 text-(--as-primary)" aria-hidden />
        {free.left === 0 ? tk.freeDone : tk.freeLeft(free.left)}
      </p>
      <div className="tk-bar !bg-black/10" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(free.progress * 100)}>
        <i style={{ width: `${free.progress * 100}%` }} />
      </div>
    </div>
  );
}

/**
 * «تيكنو»'s cart, as the merchant set it in «السلة»: the lines, the free-shipping bar, the order note (carried to the
 * checkout), the totals with the approximate monthly amount, and the suggestions.
 */
export function TeknoCartView() {
  const cart = useCart();
  const hydrated = useHydrated();
  const quote = useCartQuote(cart);
  const look = useTeknoCart();
  const plan = useInstallments();
  const { data } = useTekno();
  const [note, setNote] = useCartNote();
  const q = quote.quote;
  const estimate = cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const subtotal = q ? q.subtotal - q.offer_discount : estimate;
  const monthly = installmentOf(subtotal, plan);
  const inCart = new Set(cart.items.map((i) => i.product_id));
  const suggestions = look.suggestions_enabled ? (data.cart_products ?? []).filter((p) => !inCart.has(p.id)).slice(0, 5) : [];

  if (!hydrated) return <div className="tk-wrap min-h-[50vh] py-8" />;

  return (
    <div className="tk-wrap flex flex-col gap-6 pb-10 pt-5">
      <h1 className="tk-display tk-title">{t.title}</h1>
      {cart.items.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-14 text-center">
          <span className="flex size-16 items-center justify-center rounded-2xl bg-(--tk-sky) text-(--as-primary)">
            <ShoppingCart className="size-8" aria-hidden />
          </span>
          <p className="tk-display as-xl">{t.empty}</p>
          <p className="as-sm as-muted">{t.emptyHint}</p>
          <StoreLink href="/products" className="tk-btn tk-btn-main as-base h-12 px-8">
            {t.shop}
          </StoreLink>
        </div>
      ) : (
        <div className="grid items-start gap-5 @4xl:grid-cols-[1fr_22rem]">
          <div className="flex flex-col gap-3">
            {look.free_shipping_bar ? <FreeShipping subtotal={subtotal} /> : null}
            <TeknoCartLines cart={cart} quote={quote} />
            {look.order_notes ? (
              <div className="flex flex-col gap-1.5">
                <label htmlFor="tk-cart-note" className="as-sm font-extrabold">
                  {tk.notes}
                </label>
                <textarea id="tk-cart-note" rows={2} maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} aria-describedby="tk-cart-note-hint" className="as-sm rounded-xl border-[1.5px] bg-white p-3 outline-none focus:border-(--as-primary)" />
                <span id="tk-cart-note-hint" className="as-xs as-muted">
                  {tk.notesHint}
                </span>
              </div>
            ) : null}
          </div>
          <aside className="tk-card flex flex-col gap-3 p-5 @4xl:sticky @4xl:top-44">
            <dl className={cn("flex flex-col gap-2", quote.loading && "opacity-60 transition-opacity")} aria-busy={quote.loading}>
              <div className="as-sm flex justify-between">
                <dt className="as-muted">{t.subtotal}</dt>
                <dd>{formatMoney(q ? q.subtotal : estimate)}</dd>
              </div>
              {q && q.offer_discount > 0 ? (
                <div className="as-sm flex justify-between text-(--tk-green)">
                  <dt>{t.offerDiscount}</dt>
                  <dd>−{formatMoney(q.offer_discount)}</dd>
                </div>
              ) : null}
              <div className="flex justify-between border-t pt-2">
                <dt className="as-base font-extrabold">{t.total}</dt>
                <dd className="tk-price as-xl">{formatMoney(subtotal)}</dd>
              </div>
              {monthly ? <p className="as-xs font-extrabold text-(--tk-green)">{tk.installmentHint(monthly.amount)}</p> : null}
              {quote.failed ? (
                <p className="as-xs font-bold text-red-600" role="alert">
                  {t.priceFailed}
                </p>
              ) : null}
            </dl>
            <p className="as-xs as-muted">{t.shippingNote}</p>
            <StoreLink href="/checkout" className="tk-btn tk-btn-main as-base h-12 w-full" aria-disabled={Object.keys(quote.lineErrors).length > 0 || undefined}>
              {t.checkout}
            </StoreLink>
            <p className="as-xs flex items-center justify-center gap-1.5 as-muted">
              <Banknote className="size-4" aria-hidden />
              {tk.secure}
            </p>
            <StoreLink href="/products" className="as-sm text-center font-extrabold text-(--as-primary) hover:underline">
              {t.continue}
            </StoreLink>
          </aside>
        </div>
      )}

      {suggestions.length ? (
        <section className="flex flex-col gap-4 border-t pt-6">
          <h2 className="tk-display tk-title">{tk.suggestions}</h2>
          <ul className="tk-grid">
            {suggestions.map((p) => (
              <li key={p.id}>
                <TeknoCard product={p} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
