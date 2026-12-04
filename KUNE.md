# Kune Coffee Club

Customer page: `/kune`. Staff panel: `/kune/admin`. Location: Kune at Iulius Mall Cluj, Strada Alexandru Vaida Voevod 53B, as listed at https://kune.coffee/locatii/.

The configured rule is seven purchased coffees followed by a free eighth coffee. Redemption restarts the balance at zero. This is the new program's offer, not an assertion that Kune already advertised it.

Kune uses the existing `src/coffee/` and `server/coffee/` engine for customer cards, Google Wallet, QR scanning, purchases, redemption, adjustments and optional notifications. The fixed `api/kune.js` entry point binds only Kune's context. `/api/kune-push` rewrites to `/api/kune?route=worker` and requires Kune's own bearer secret. Brewkai's existing worker URL now follows the same fixed-scope routing pattern to keep the project within twelve Vercel functions. Its authentication, schedule and data are preserved.

Tables and RPCs use `kune_`, member codes use `KUNE-`, and all cookies, browser storage, staff credentials, session secrets, VAPID keys, notification subscriptions and audiences are separate from other programs. Every table has RLS enabled, browser roles have no direct access, and RPCs are restricted to `service_role`. The default admin password is stored as Kune's own salted PBKDF2 hash. No members or balances are copied from any other program. IBRIC stays disabled and CUC keeps its independent engine and worker.

Official logo originals and their URLs are preserved under `artwork-source/kune/brand/`. `scripts/generate-kune-art.mjs` creates the native SVG card layout, logo formats and eight stamp states. The website uses 1032×812 images; Wallet uses the same full-width artwork with a 64-pixel top extension. Published assets are immutable. Current artwork is under `/kune/wallet/v1/art/v2/`; the earlier charcoal version remains preserved under `art/v1/`. The card and Wallet background use Kune’s official sage green, `#9EB49F`, with a charcoal logo and text. The website uses a warm off-white background, `#F7F6F2`, to separate the green card from its surroundings. The sage green is used directly in the official website stylesheet: https://kune.coffee/wp-content/uploads/elementor/css/post-1332.css.

Google Wallet class: `<issuer>.kune_coffee_club_v1`. Object IDs: `<issuer>.kune_<uuid>`. Google credentials stay in the existing Vercel backend. No Apple Wallet support is claimed.

For intentional first-time setup, apply the Kune migration to the existing linked Studio Supabase project, then configure only Kune:

```sh
node scripts/configure-new-coffee.mjs --program kune --environment --database
```

After the committed source deploys through the existing Vercel GitHub integration, initialize the real Wallet class:

```sh
node scripts/prepare-new-coffee-wallet.mjs --program kune --refresh-design
```

This initializes the class through Kune's authenticated Vercel backend and signs out. It creates no sample members or purchases. Private setup state remains ignored in `.vercel`. Normal deployments must not rerun database initialization or reset credentials. No tests or validation commands run unless the user requests them.
