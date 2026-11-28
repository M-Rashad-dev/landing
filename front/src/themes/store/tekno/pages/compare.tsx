"use client";

import { ChevronLeft, ImageOff, Scale, X } from "lucide-react";
import * as React from "react";
import { formatMoney, formatNumber } from "@/lib/format";
import { useCompare, useCompareData } from "@/lib/store/compare";
import { ar } from "@/messages/ar";
import { pick } from "@/themes/shared/design";
import { StoreLink } from "@/themes/store/shared/context";
import type { ProductCard } from "@/themes/store/shared/types";
import { useQuickAdd } from "@/themes/store/shared/use-quick-add";
import { Head } from "../parts";

const t = ar.teknoStore.comparePage;
const ts = ar.storefront.compare;

function AddButton({ product }: { product: ProductCard }) {
  const quick = useQuickAdd(product);
  if (!quick.direct) {
    return (
      <StoreLink href={quick.href} className="tk-btn tk-btn-line as-sm h-[2.375rem] w-full px-3">
        {product.available ? t.view : ts.soldOut}
      </StoreLink>
    );
  }
  return (
    <div className="flex flex-col gap-1">
      <button type="button" onClick={quick.add} className="tk-btn tk-btn-main as-sm h-[2.375rem] w-full px-3">
        {quick.inCart > 0 ? ar.teknoStore.card.added(quick.inCart) : t.add}
      </button>
      {quick.note ? <p className="as-xs as-muted">{quick.note}</p> : null}
    </div>
  );
}

/**
 * «قارن»: the visitor's products (up to 4, from their browser) in «تيكنو»'s comparison table: the pictures and
 * names with «×» on each, the price, then every spec row (a product without it shows «—»), and «أضف للسلة».
 */
export function TeknoCompareView() {
  const compare = useCompare();
  const query = useCompareData(compare.ids);
  const products = query.data?.products ?? [];
  const rows = query.data?.rows ?? [];
  const empty = (
    <div className="flex flex-col items-center gap-3 py-14 text-center">
      <span className="flex size-16 items-center justify-center rounded-2xl bg-(--tk-sky) text-(--as-primary)">
        <Scale className="size-8" aria-hidden />
      </span>
      <p className="tk-display as-xl">{ts.emptyTitle}</p>
      <p className="as-sm max-w-md as-muted">{ts.emptyText}</p>
      <StoreLink href="/products" className="tk-btn tk-btn-main as-sm h-11">
        {ts.browse}
      </StoreLink>
    </div>
  );

  return (
    <div className="tk-wrap flex flex-col gap-5 pb-10 pt-4">
      <nav className="as-sm flex items-center gap-1 font-bold as-muted" aria-label={ar.storefront.breadcrumb}>
        <StoreLink href="/" className="hover:text-(--as-primary)">
          {ar.storefront.home}
        </StoreLink>
        <ChevronLeft className="size-3.5" aria-hidden />
        <span className="text-(--as-text)">{ts.title}</span>
      </nav>
      <Head
        kicker={t.kicker}
        title={t.title}
        end={
          compare.count > 0 ? (
            <div className="flex items-center gap-4">
              {compare.count < 4 ? (
                <StoreLink href="/products" className="tk-more">
                  {t.more}
                </StoreLink>
              ) : null}
              <button type="button" onClick={compare.clear} className="as-sm font-extrabold as-muted hover:text-red-600">
                {ts.clear}
              </button>
            </div>
          ) : null
        }
      />

      {compare.count === 0 ? (
        empty
      ) : query.failed ? (
        <div className="flex flex-col items-center gap-3 py-14 text-center">
          <p className="tk-display as-xl">{ts.failed}</p>
          <button type="button" onClick={query.retry} className="tk-btn tk-btn-main as-sm h-11">
            {ts.retry}
          </button>
        </div>
      ) : query.loading ? (
        <div className="h-96 animate-pulse rounded-[1.125rem] bg-white" aria-busy="true" />
      ) : products.length === 0 ? (
        empty
      ) : (
        <div className="-mx-3 overflow-x-auto px-3 @3xl:mx-0 @3xl:px-0">
          <table className="as-sm w-full min-w-[34rem] border-separate border-spacing-0 overflow-hidden rounded-[1.125rem] border bg-white">
            <thead>
              <tr>
                <th scope="col" className="w-40 border-b bg-(--tk-plate) px-3.5 py-3 text-start align-middle font-extrabold as-muted @3xl:w-48">
                  {t.spec}
                </th>
                {products.map((p) => {
                  const image = pick(p.image?.urls, "thumb");
                  return (
                    <th key={p.id} scope="col" className="relative border-b bg-(--tk-plate) px-3.5 py-3 align-top font-normal">
                      <button type="button" onClick={() => compare.remove(p.id)} aria-label={t.remove(p.name)} className="absolute end-2 top-2 flex size-7 items-center justify-center rounded-full border bg-white hover:text-red-600">
                        <X className="size-3.5" aria-hidden />
                      </button>
                      <StoreLink href={`/products/${encodeURIComponent(p.slug)}`} className="flex flex-col items-center gap-2 text-center">
                        <span className="flex h-20 w-[6.875rem] items-center justify-center overflow-hidden rounded-xl bg-white">
                          {image ? (
                            // eslint-disable-next-line @next/next/no-img-element -- store images come from the media server
                            <img src={image} alt="" className="size-full object-cover" />
                          ) : (
                            <ImageOff className="size-6 text-slate-400" aria-hidden />
                          )}
                        </span>
                        <span className="line-clamp-2 font-extrabold hover:text-(--as-primary)">{p.name}</span>
                      </StoreLink>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.label}>
                  <th scope="row" className="border-b px-3.5 py-3 text-start font-extrabold as-muted">
                    {row.label}
                  </th>
                  {products.map((p) => (
                    <td key={p.id} className="border-b px-3.5 py-3 text-center font-semibold">
                      <bdi>{row.values[String(p.id)] ?? ts.none}</bdi>
                    </td>
                  ))}
                </tr>
              ))}
              <tr>
                <th scope="row" className="border-b px-3.5 py-3 text-start font-extrabold as-muted">
                  {t.price}
                </th>
                {products.map((p) => (
                  <td key={p.id} className="border-b px-3.5 py-3 text-center">
                    <b className="tk-price">{formatMoney(p.price)}</b>
                    {p.compare_at_price ? <s className="as-xs ms-1.5 as-muted">{formatNumber(p.compare_at_price)}</s> : null}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="px-3.5 py-3" />
                {products.map((p) => (
                  <td key={p.id} className="px-3.5 py-3 text-center">
                    <AddButton product={p} />
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
