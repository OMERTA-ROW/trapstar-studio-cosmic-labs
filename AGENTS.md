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

- Public department routes share a browser-safe department catalog and page component; no public route reads workspace assets. Why: navigation and private media must remain separate.
- Production data and imported files are stored only as password-encrypted AES-GCM ciphertext in IndexedDB; decrypted state is session memory and cleared on lock. Why: local workflows must not provision remote storage or expose owner files publicly; native owner authentication is a separate gate and never uploads the vault.
- The workspace lives under the managed authenticated layout and renders only after a requireSupabaseAuth server function verifies the separate owner role. Why: anonymous and non-owner sessions must never reach vault reads, and client-visible role state is not authoritative.
- Midas stores project-specific human-directed planning worksheets without model calls; motion exports use SVG/PNG/JSON, not simulated video rendering. Why: unsupported AI and rendering must not appear live.
- Site header/footer are in src/components/site-chrome.tsx, rendered from __root.tsx. Why: single shared layout.
- Midas research uses a browser-safe typed mission/domain catalog, a separate bounded execution and policy module, and a dedicated workspace panel; optional project research preserves old vaults. Why: solver, authorization and presentation boundaries remain testable without changing production departments.
- Research execution uses cannon-es only for the documented bounded rigid fixture; external summaries bind to exact experiment hashes and units and remain unverified. Why: planning and imported claims must not masquerade as connected solvers.
- Research packages snapshot evidence and asset fingerprints; reviewed status requires repeatable passing runs, current asset grants and a named human, while exports contain manifests only. Why: cross-domain reuse must retain provenance without silently distributing source media or granting rights.
- Midas AI output renders through src/components/midas-openui.tsx: OpenUI Lang only via a read-only allowlist (no actions/queries/HTML), else plain text; not wired live while AI is unconfigured. Why: structured UI must not imply a live backend or allow executable output.
