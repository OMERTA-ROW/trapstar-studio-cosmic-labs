# Trapstar Studio Cosmic Labs — preview delivery

## Implemented
- Approved black/purple planet and chrome emblem retained; full company name and media-production positioning updated.
- Separate navigable Film Production, Game Development, Animation & VFX, Motion Graphics, Sound Design and Digital Asset Marketplace pages; private workspace entry.
- Browser-local passphrase-encrypted owner vault. Projects, production briefs, shot lists and captured/planned states persist after unlock. Shot lists export CSV; briefs export JSON.
- Real local file ingest from disk/camera cards, original-file previews where browsers support the format, encrypted file persistence, searchable catalog, editable metadata and original downloads. This is not cloud upload or direct camera control.
- Motion title studies: Fade/Rise/Cut, immutable saved versions, animated SVG, 1920 × 1080 PNG still and JSON exports. Effects and audio remain concept notes, not rendered media.
- Sound metadata: category, tags, duration, sample rate, provenance, rights declaration and intended license terms. No sale, public listing or legal license issuance.
- Midas director worksheets store original human-authored concepts, storyboard beats, transitions, effects and audio direction per project, with project context exports. No AI replies or generation are simulated.
- Manual encrypted backup export and restore into a browser without an existing vault; existing vaults are never replaced by restore.
- Native Lovable Cloud owner sign-in with public registration and anonymous users disabled. The private workspace requires a server-validated session and a separately enrolled `owner` role before it reads the local vault. Session-aware navigation and ordered sign-out are included; no profile table or customer identity was added.

## Privacy and limits
- AES-256-GCM authenticated encryption; PBKDF2-SHA256 with 310,000 iterations and a random salt; fresh encryption nonce per save. Only ciphertext persists in IndexedDB; encryption keys are non-extractable and session-only.
- Public pages do not query the vault or publish assets. Wrong passwords/tampered ciphertext fail. Explicit lock, reload and route exit remove the unlocked application view; a new browser profile sees no owner data.
- Native account authentication and owner authorization now protect the workspace route, while the vault remains a device vault with its own passphrase. Anyone who has both the enrolled owner session and the vault passphrase in that browser profile can unlock it. A compromised device/browser or injected script during an unlocked session remains a risk. Use a trusted private device; downloaded exports leave vault protection.
- Browser memory/storage quotas limit footage size. No remote backup, recovery, team access, transcoding, rendering farm or streaming system exists. Lost passphrases cannot be reset. Keep encrypted backups, and keep the passphrase separately.
- No paid provisioning, publish, history rewrite or destructive migration was performed. Existing GitHub connection/configuration was preserved; upstream synchronization itself cannot be verified from the sandbox.

## Verification
- Current suite: all 32 tests pass, including public/private routing, explicit non-owner 403 denial and ordered sign-out with no navigation on failure. Type checking, the database security linter and the latest preview compilation pass.
- Anonymous browser checks: all six public department routes and `/auth` returned 200; no sign-up control exists. `/workspace` redirected to `/auth`, a direct owner-authorization server call was refused as unauthorized, and instrumented IndexedDB recorded zero vault opens. Mobile navigation and public pages had no horizontal overflow or page errors.
- Real enrolled-owner sign-in and real-session sign-out remain pending the manual enrollment in `OWNER-AUTH.md`; no account or credentials were created for testing.
- Original production coverage: project creation, immutable motion versions, SVG behavior, CSV formula protection, passphrase validation, encrypted footage/context recovery, wrong-password and tamper rejection.
- Browser end-to-end checks created a project, saved/read back its brief and shots, imported image/audio files, saved sound metadata, created two motion versions, downloaded valid SVG/PNG/JSON, saved/exported Midas context and restored an encrypted backup in a separate browser context.
- Lock/reload, wrong passphrase, separate-browser isolation and absence of private assets on the public marketplace were checked. No page errors were observed.
- Desktop and 390px mobile navigation/layouts checked, with no horizontal overflow. PNG export dimensions verified as 1920 × 1080. Latest preview compilation succeeded.

## Exact next steps for external services
1. **Owner enrollment:** complete the manual native account and owner-role steps in `OWNER-AUTH.md`, then perform the first real sign-in. No owner account was invented or invited during implementation.
2. **Remote footage:** separately approve and configure private storage, per-owner storage policies and short-lived download URLs; repeat authorization tests before any upload. Owner sign-in does not upload local files.
3. **Direct camera ingest:** provide camera make/model, card formats and desired connection (USB/network). Select a supported camera SDK/protocol and trusted local ingest bridge. Card/disk file import already works without this.
4. **Midas AI:** after Cloud approval, select supported text-planning and media-generation services separately. Configure credentials only in Project Settings → Secrets where required; never in the browser. Connect authenticated project context server-side and label planning, generation, queued/error states distinctly. No AI has been activated here.
5. **Video/3D rendering:** choose required output formats/codecs and a compatible processing service, explicitly approve its costs, then add authenticated job submission/status and private output delivery. Current supported exports remain SVG/PNG/JSON.
6. **Marketplace:** supply original assets with verified ownership and approved license documents; choose a payment/delivery provider and approve its costs. Only then add explicit publication review, checkout, verified payment callbacks and secure licensed downloads. Private catalog records must never auto-publish.

Connection requirements are also available in the workspace Connections tab and from the locked vault screen.

## Midas simulation R&D extension
- See `MIDAS-MISSION.md` for the versioned mission, nine-domain knowledge index, modular architecture, exact execution assumptions, adapter contracts and advanced compute blockers.
- Simulation Lab extends existing encrypted projects with immutable experiment versions, explicitly authorized asset references, durable research/task notes, local cannon-es sphere-drop results, hash-bound external result imports, scalar benchmarks and repeat-run regression checks.
- Approved local workflows perform two real bounded runs and save evidence; there is no AI, unattended agent, economic runner, advanced solver or remote compute.
- Portable game/film physics+motion package manifests snapshot provenance, proposed licensing terms, asset fingerprints, motion references and evidence. Human review requires two compatible passing runs and declared rights for authorized references; review does not verify legal rights, issue a license or publish. Files are not embedded.
- Existing vaults remain compatible because research is optional and initialized only when saved. No paid services or publication were enabled.
- Extension verification: all 24 tests passed (10 new simulation tests plus 14 existing production/routing tests). Real local free fall and ground collision, unsupported-domain rejection, execution bounds, exact result hashes/units, authorization/revocation, approval-only workflows, package review gates, old project compatibility and encrypted research recovery are covered.
- Live desktop/mobile check created an encrypted vault and game project, imported two assets, granted only one, verified a scoped metadata download without media/private asset data, executed an actual measured run, approved/executed two repeats, saved asset provenance/rights, enforced the human reviewer requirement and downloaded a reviewed manifest. It imported the actual run as external evidence with an unverified label, blocked a revoked run/package export, then locked/reloaded/unlocked and read back the reviewed package. No page errors or 390px horizontal overflow were observed. Latest preview build was successful; external tools remain unconnected and unverified.