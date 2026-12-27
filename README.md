# Vrindavan Tattva Storefront

The customer-facing Vrindavan Tattva storefront is built with Next.js 16 and React 19. The administration panel is maintained separately in `vr-admin`.

## Development

Install dependencies and start the local server:

```bash
npm install
npm run dev
```

The development server is available at [http://localhost:3000](http://localhost:3000).

## Production

```bash
npm run build
npm run start
```

Set `NEXT_PUBLIC_API_URL` in the environment to the backend API base URL. The storefront includes customer authentication, catalog, cart, checkout, order, and contact flows.

## GA4 e-commerce tracking

The existing `G-MRTSNQXFJV` Google tag is reused. E-commerce events are assembled in `src/lib/analytics.ts`; customer names, contact details, addresses, and notes are not sent.

| Event | Trigger |
| --- | --- |
| `view_item` | Product detail loads or the selected variant changes |
| `view_item_list` | A product/category listing page returns products, including subsequent pages |
| `select_item` | A customer opens a product from a product card |
| `add_to_cart` | A product/card, product detail, coupon banner, or bundle add succeeds; also emitted for successful quantity increases |
| `remove_from_cart` | A cart line is removed, cleared, or successfully decreased |
| `view_cart` | The cart route loads after the cart fetch completes |
| `begin_checkout` | The checkout route loads after its cart fetch completes |
| `add_shipping_info` | A delivery address is confirmed; only item and value data is sent |
| `add_payment_info` | A payment method is selected, or the order is successfully created with the default method |
| `purchase` | A backend-confirmed COD order or successful Razorpay verification; the thank-you order lookup is a deduplicated fallback |

Purchases are deduplicated by transaction/order number in browser storage, with GA4's `transaction_id` as an additional deduplication key. The backend does not provide a separate tax amount, so the `tax` parameter is omitted rather than reported as a misleading zero. Order item snapshots now include variation/product IDs and SKU so purchase items use catalog identifiers.

### Test events

1. Enable the Google Analytics Debugger browser extension (or use Tag Assistant), open GA4 **Admin → DebugView**, and reload the storefront. Use **Reports → Realtime** as a second check.
2. Open a product detail and switch variants (`view_item`); open `/products` or a category listing (`view_item_list`); click a product card (`select_item`).
3. Add products from the listing, product detail, coupon banner, and bundle section (`add_to_cart`). Increase/decrease a card quantity, remove an item, and use the cart's clear action (`add_to_cart` / `remove_from_cart`).
4. Open `/cart` (`view_cart`), proceed to checkout (`begin_checkout`), confirm a delivery address (`add_shipping_info`), then choose COD or online payment (`add_payment_info`).
5. Complete a COD test order or a successful Razorpay test payment. Verify one `purchase` with the backend order number, subtotal as `value`, shipping fee, and product items. A failed/unverified online payment must not produce `purchase`.
6. To test purchase deduplication, revisit or refresh the same confirmed order: no second browser event should be emitted. Clear only the matching `vt_ga4_purchase_<order-number>` local-storage entry before repeating the test.

The app sends `page_view` events itself for Next.js pathname changes and disables the tag's initial automatic page view. In GA4 **Admin → Data Streams → Web → Enhanced measurement**, turn off automatic page-view collection (including browser-history changes) to prevent the property from sending duplicate route views. No additional environment variable is required.
