<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## App rules
- Keep purchase authorization in server-only helpers; every content read/write checks it so refunds apply on the next request.
- Admin permissions use the verified account email against the configured allowlist on the server; never trust browser claims.
- Keep payment webhook mapping in a pure module, with a secret-checked public server route, so provider formats can change independently.
- Store PDFs and MP3s privately; issue short-lived signed download/upload URLs only after checking entitlement or administration.
- Generate offline caching through vite-plugin-pwa with a single preview-safe registration wrapper; never cache RPC responses or admin HTML.
- The phone app lives in `expo/` and reaches account data only through operations under `src/routes/api/public/` declared with `apiHandlers`; never direct table calls, so installed builds survive schema changes.
- Business rules shared by web and phone live in `src/lib/*.server.ts` (`workspace.server.ts`, `content.server.ts`); server functions and phone routes are thin wrappers, so both apps enforce the same access checks.
