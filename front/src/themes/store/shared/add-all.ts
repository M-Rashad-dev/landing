import { addToCart } from "@/lib/store/cart";
import { sendStoreEvent } from "@/lib/store/events";
import { track } from "@/lib/tracking/track";
import { pick } from "../../shared/design";
import type { ProductCard } from "./types";

/** What adding several products at once ended with («رواق»'s routine and quiz, «تيكنو»'s «كمّل جهازك»). */
export type AddAll = "idle" | "added" | "choose" | "gone";

/**
 * Puts every product in the cart in one go; nothing is added when one can't be: `gone` (not on sale, sold out, or
 * `missing` = some can't be shown any more) or `choose` (one needs its options picked on its page).
 */
export function addAllToCart(products: ProductCard[], missing = false): AddAll {
  if (missing || products.some((p) => !p.available)) return "gone";
  if (products.some((p) => p.needs_options)) return "choose";
  for (const product of products) {
    addToCart({ product_id: product.id, quantity: 1, options: {}, ...(product.digital ? { digital: true } : {}), name: product.name, slug: product.slug, image: pick(product.image?.urls, "thumb"), price: product.price, options_label: "", max: product.max_quantity ?? null });
  }
  sendStoreEvent("add_to_cart");
  track("AddToCart", { content_ids: products.map((p) => p.id), value: products.reduce((sum, p) => sum + p.price, 0), num_items: products.length });
  return "added";
}
