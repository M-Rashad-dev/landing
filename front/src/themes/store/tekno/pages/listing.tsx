"use client";

import { ChevronLeft, ChevronRight, ImageOff, PackageSearch, Search, SlidersHorizontal, X } from "lucide-react";
import * as React from "react";
import type { ProductList } from "@/lib/store/types";
import { cn } from "@/lib/utils";
import { ar } from "@/messages/ar";
import { pick, type MediaUrls } from "@/themes/shared/design";
import { StoreLink } from "@/themes/store/shared/context";
import { SpecFilters } from "@/themes/store/shared/spec-filters";
import { LIST_SORTS, useListing, type ListFilters } from "@/themes/store/shared/use-listing";
import { TeknoCard } from "../card";
import { useTeknoListing } from "../root";

const t = ar.storefront.list;
const tk = ar.teknoStore.list;

/**
 * «تيكنو»'s category, all-products, search and offers pages, as the merchant set them in «صفحات الأقسام»: the
 * category's banner, its sub-categories as chips or round pictures, the filters (price, in stock, on offer, the
 * merchant's spec filters) beside the products on computers or behind a button, the sort and the pages.
 */
export function TeknoListing({
  title,
  description,
  breadcrumb,
  subcategories = [],
  image = null,
  list,
  filters,
  basePath,
  kind = "list",
}: {
  title: string;
  description?: string | null;
  breadcrumb: Array<{ name: string; href?: string }>;
  subcategories?: Array<{ name: string; slug: string; image?: MediaUrls | null }>;
  image?: MediaUrls | null;
  list: ProductList;
  filters: ListFilters;
  basePath: string;
  kind?: "list" | "offers";
}) {
  const look = useTeknoListing();
  const browse = useListing(filters, basePath);
  // On a phone the filters are always behind the button; on computers beside the list when the merchant shows them.
  const [open, setOpen] = React.useState(false);
  const banner = look.banner ? pick(image, "large") : null;
  const { meta } = list;
  const side = look.filters === "open";
  const cols = { "--cols": look.columns_mobile, "--cols-wide": look.columns_desktop } as React.CSSProperties;
  const heading = filters.q ? t.searchTitle(filters.q) : title;

  const filterBox = (
    <div className="flex flex-col gap-4">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget);
          browse.price(String(form.get("min") ?? ""), String(form.get("max") ?? ""));
        }}
        className="flex flex-col gap-2"
      >
        <b className="as-sm">{tk.price}</b>
        <div className="flex items-end gap-2">
          <label className="as-xs flex min-w-0 flex-1 flex-col gap-1 font-bold as-muted">
            {t.min}
            <input name="min" inputMode="numeric" defaultValue={filters.min ?? ""} className="as-sm h-10 w-full rounded-[0.625rem] border-[1.5px] bg-white px-2.5 text-(--as-text)" />
          </label>
          <label className="as-xs flex min-w-0 flex-1 flex-col gap-1 font-bold as-muted">
            {t.max}
            <input name="max" inputMode="numeric" defaultValue={filters.max ?? ""} className="as-sm h-10 w-full rounded-[0.625rem] border-[1.5px] bg-white px-2.5 text-(--as-text)" />
          </label>
          <button type="submit" className="tk-btn tk-btn-main as-sm h-10 px-3">
            {t.apply}
          </button>
        </div>
      </form>
      <label className="as-sm flex items-center gap-2 font-bold">
        <input type="checkbox" checked={filters.in_stock === "1"} onChange={(e) => browse.inStock(e.target.checked)} className="size-4 accent-(--as-primary)" />
        {t.inStock}
      </label>
      {kind === "offers" ? null : (
        <label className="as-sm flex items-center gap-2 font-bold">
          <input type="checkbox" checked={filters.offers === "1"} onChange={(e) => browse.offersOnly(e.target.checked)} className="size-4 accent-(--as-primary)" />
          {tk.offersOnly}
        </label>
      )}
      {look.spec_filters ? <SpecFilters facets={list.meta.facets} chosen={browse.spec} onToggle={browse.specValue} onClear={browse.clearSpec} className="border-t pt-4" stacked={side} /> : null}
      {browse.filtered ? (
        <button type="button" onClick={browse.clear} className="as-sm w-fit font-extrabold text-(--as-primary) hover:underline">
          {t.clear}
        </button>
      ) : null}
    </div>
  );

  return (
    <div className="tk-wrap flex flex-col gap-5 pb-8 pt-4 @3xl:pb-12">
      <nav className="as-sm flex flex-wrap items-center gap-1 font-bold as-muted" aria-label={ar.storefront.breadcrumb}>
        <StoreLink href="/" className="hover:text-(--as-primary)">
          {ar.storefront.home}
        </StoreLink>
        {breadcrumb.map((c, i) => (
          <React.Fragment key={i}>
            <ChevronLeft className="size-3.5" aria-hidden />
            {c.href ? (
              <StoreLink href={c.href} className="hover:text-(--as-primary)">
                {c.name}
              </StoreLink>
            ) : (
              <span className="text-(--as-text)">{c.name}</span>
            )}
          </React.Fragment>
        ))}
      </nav>

      {banner ? (
        <header className="relative overflow-hidden rounded-[1.375rem] text-white">
          {/* eslint-disable-next-line @next/next/no-img-element -- the category's own picture from the media server */}
          <img src={banner} alt="" className="absolute inset-0 size-full object-cover" />
          <span className="absolute inset-0 bg-linear-to-l from-(--tk-dark)/90 via-(--tk-dark)/65 to-(--tk-dark)/20" aria-hidden />
          <div className="relative flex flex-col gap-2 p-6 @3xl:p-9">
            <h1 className="tk-display tk-title">{heading}</h1>
            {description ? <p className="as-sm max-w-2xl whitespace-pre-line text-slate-200">{description}</p> : null}
            <p className="as-sm font-bold text-(--as-secondary)">{tk.results(meta.total)}</p>
          </div>
        </header>
      ) : (
        <header className="flex flex-col gap-1.5">
          <h1 className="tk-display tk-title">{heading}</h1>
          {description ? <p className="as-sm max-w-2xl whitespace-pre-line as-muted">{description}</p> : null}
          <p className="as-sm font-bold as-muted">{tk.results(meta.total)}</p>
        </header>
      )}

      {subcategories.length ? (
        look.subcategories === "circles" ? (
          <ul className="tk-row-scroll gap-3" aria-label={t.subcategories}>
            {subcategories.map((c) => (
              <li key={c.slug} className="w-20 shrink-0">
                <StoreLink href={`/categories/${encodeURIComponent(c.slug)}`} className="tk-cat as-xs !border-0 !bg-transparent !p-0">
                  <span className="tk-cat-photo">
                    {pick(c.image, "thumb") ? (
                      // eslint-disable-next-line @next/next/no-img-element -- the category's own picture
                      <img src={pick(c.image, "thumb")!} alt="" className="size-full object-cover" />
                    ) : (
                      <span className="flex size-full items-center justify-center text-slate-400">
                        <ImageOff className="size-5" aria-hidden />
                      </span>
                    )}
                  </span>
                  <span className="line-clamp-2 leading-tight">{c.name}</span>
                </StoreLink>
              </li>
            ))}
          </ul>
        ) : (
          <nav className="tk-tabs" aria-label={t.subcategories}>
            {subcategories.map((c) => (
              <StoreLink key={c.slug} href={`/categories/${encodeURIComponent(c.slug)}`} className="tk-tab as-sm">
                {c.name}
              </StoreLink>
            ))}
          </nav>
        )
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            browse.search(String(new FormData(e.currentTarget).get("q") ?? ""));
          }}
          className="min-w-0 flex-1 basis-56"
        >
          <label className="flex h-11 items-center gap-2 rounded-xl border-[1.5px] bg-white px-3.5">
            <Search className="size-4 as-muted" aria-hidden />
            <input key={filters.q ?? ""} name="q" type="search" defaultValue={filters.q ?? ""} placeholder={ar.teknoStore.searchPlaceholderShort} aria-label={t.searchLabel} className="as-sm w-full bg-transparent outline-none" />
          </label>
        </form>
        <select value={filters.sort ?? "newest"} onChange={(e) => browse.sort(e.target.value)} aria-label={t.sort} className="as-sm h-11 rounded-xl border-[1.5px] bg-white px-3 font-bold">
          {LIST_SORTS.map((s) => (
            <option key={s} value={s}>
              {t.sorts[s]}
            </option>
          ))}
        </select>
        {look.filters !== "hidden" ? (
          <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className={cn("tk-btn tk-btn-line as-sm h-11 px-4", side && "@3xl:hidden", open && "border-(--as-primary) text-(--as-primary)")}>
            {open ? <X className="size-4" aria-hidden /> : <SlidersHorizontal className="size-4" aria-hidden />}
            {open ? tk.closeFilters : tk.filters}
          </button>
        ) : null}
      </div>

      <div className={cn("grid items-start gap-5", side && "@3xl:grid-cols-[15rem_1fr]")}>
        {look.filters !== "hidden" ? (
          <aside className={cn("tk-card p-4", open ? "block" : "hidden", side && "@3xl:sticky @3xl:top-44 @3xl:block")} aria-label={tk.filters}>
            {filterBox}
          </aside>
        ) : null}

        <div className="flex min-w-0 flex-col gap-6">
          {list.data.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-16 text-center">
              <span className="flex size-16 items-center justify-center rounded-2xl bg-(--tk-sky) text-(--as-primary)">
                <PackageSearch className="size-8" aria-hidden />
              </span>
              <p className="tk-display as-xl">{kind === "offers" && !browse.filtered ? t.noOffers : t.empty}</p>
              <p className="as-sm as-muted">{kind === "offers" && !browse.filtered ? t.noOffersHint : t.emptyHint}</p>
              {browse.filtered ? (
                <button type="button" onClick={browse.clear} className="tk-btn tk-btn-main as-sm h-11">
                  {t.clear}
                </button>
              ) : null}
            </div>
          ) : (
            <ul className="grid grid-cols-[repeat(var(--cols),minmax(0,1fr))] gap-2.5 @3xl:grid-cols-[repeat(var(--cols-wide),minmax(0,1fr))] @3xl:gap-3.5" style={cols}>
              {list.data.map((p) => (
                <li key={p.id}>
                  <TeknoCard product={p} />
                </li>
              ))}
            </ul>
          )}

          {meta.last_page > 1 ? (
            <nav className="flex items-center justify-center gap-3" aria-label={t.page(meta.current_page, meta.last_page)}>
              {meta.current_page > 1 ? (
                <StoreLink href={browse.pageHref(meta.current_page - 1)} className="flex size-11 items-center justify-center rounded-xl border-[1.5px] bg-white hover:border-(--as-primary)" aria-label={ar.storefront.previous}>
                  <ChevronRight className="size-5" aria-hidden />
                </StoreLink>
              ) : null}
              <span className="as-sm font-bold">{t.page(meta.current_page, meta.last_page)}</span>
              {meta.current_page < meta.last_page ? (
                <StoreLink href={browse.pageHref(meta.current_page + 1)} className="flex size-11 items-center justify-center rounded-xl border-[1.5px] bg-white hover:border-(--as-primary)" aria-label={ar.storefront.next}>
                  <ChevronLeft className="size-5" aria-hidden />
                </StoreLink>
              ) : null}
            </nav>
          ) : null}
        </div>
      </div>
    </div>
  );
}
