"use client";

import { ChevronLeft, Heart } from "lucide-react";
import * as React from "react";
import { useWishlist, useWishlistCards } from "@/lib/store/wishlist";
import { ar } from "@/messages/ar";
import { StoreLink } from "@/themes/store/shared/context";
import { TeknoCard } from "../card";
import { Head } from "../parts";

const t = ar.storefront.wishlist;

/**
 * «المفضلة»: the products the visitor saved on this device as «تيكنو»'s cards, a heart on each picture to take it
 * out (where the card has nothing), and «امسح الكل».
 */
export function TeknoWishlistView() {
  const wishlist = useWishlist();
  const query = useWishlistCards(wishlist.ids);
  const cards = query.data ?? [];
  const empty = (
    <div className="flex flex-col items-center gap-3 py-14 text-center">
      <span className="flex size-16 items-center justify-center rounded-2xl bg-red-50 text-red-500">
        <Heart className="size-8" aria-hidden />
      </span>
      <p className="tk-display as-xl">{t.emptyTitle}</p>
      <p className="as-sm max-w-md as-muted">{t.emptyText}</p>
      <StoreLink href="/products" className="tk-btn tk-btn-main as-sm h-11">
        {t.browse}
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
        <span className="text-(--as-text)">{t.title}</span>
      </nav>
      <Head
        title={t.title}
        text={t.description}
        end={
          wishlist.count > 0 ? (
            <button type="button" onClick={wishlist.clear} className="as-sm font-extrabold as-muted hover:text-red-600">
              {t.clear}
            </button>
          ) : null
        }
      />
      {wishlist.count === 0 ? (
        empty
      ) : query.failed ? (
        <div className="flex flex-col items-center gap-3 py-14 text-center">
          <p className="tk-display as-xl">{t.failed}</p>
          <button type="button" onClick={query.retry} className="tk-btn tk-btn-main as-sm h-11">
            {t.retry}
          </button>
        </div>
      ) : query.loading ? (
        <ul className="tk-grid" aria-busy="true">
          {wishlist.ids.slice(0, 10).map((id) => (
            <li key={id} className="aspect-[3/4] animate-pulse rounded-2xl bg-white" />
          ))}
        </ul>
      ) : cards.length === 0 ? (
        empty
      ) : (
        <ul className="tk-grid">
          {cards.map((product) => (
            <li key={product.id}>
              <TeknoCard
                product={product}
                action={
                  <button type="button" onClick={() => wishlist.remove(product.id)} aria-label={t.remove(product.name)} className="flex size-9 items-center justify-center rounded-full bg-white shadow-md hover:bg-red-50">
                    <Heart className="size-4 fill-red-500 text-red-500" aria-hidden />
                  </button>
                }
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
