# Kemisto pharmacy websites

Run `npm run dev` on port 3002 with the API running. Configure `API_URL` and `BASE_DOMAIN` using `.env.example`. With `BASE_DOMAIN=localhost`, visit `http://lifecare.localhost:3002` for the seeded LifeCare pharmacy. Production requires wildcard DNS and HTTPS for the configured base domain.

The public pharmacy homepage includes a photo-led introduction, address/opening hours, medicine search and pagination, licence/pharmacist disclosures and contact/directions links. Upload a branch photo under the business admin's Website & profile page and save pharmacy details. PNG, JPEG and WebP images up to 2 MB are accepted and checked by the API. Without a photo the homepage shows a visit panel. Photos are stored in the branch settings JSON; no database migration is needed.

All twelve templates use their own primary, hover, soft surface, ink, muted, border and footer colours. Nine light designs and three dark designs are available from the business admin, with a Light/Dark filter. Dark templates also theme native form controls, stock badges, image captions and hours popovers. In-stock and out-of-stock badges retain explicit semantic status labels. Theme rules and responsive overrides are in `app/globals.css`; the generated design system and storefront-specific decisions are in `design-system/kemisto-storefront`.

Run `npm run build` to check production compilation and types. API integration tests cover photo validation, persistence, public rendering data and removal. Browser visual verification requires an available browser host.

Weekly schedules are managed in the business admin under Website & profile. The homepage offers an expandable weekly list, and the contact section shows all seven days with today highlighted in IST. Overnight periods explicitly show next-day closing. Existing text hours remain visible until a weekly schedule is saved.

A saved branch location adds a map link to the public contact details. Directions use validated latitude/longitude when available and fall back to the pharmacy address otherwise. Customers are not asked for geolocation by the storefront.
