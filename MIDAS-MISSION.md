# Midas mission — version 1

Midas is the cross-domain physics and simulation R&D intelligence workspace of Trapstar Studio Cosmic Labs: reusable validated research for games, film and simulated economies. This version-controlled charter and `src/lib/midas.ts` form the durable mission and knowledge taxonomy. Project-specific research lives only inside the encrypted device vault, never in the repository.

## Knowledge index
| Module | Research | Required evidence |
| --- | --- | --- |
| rigid | Rigid bodies, collisions, contact, friction, restitution | SI units, fixed timestep, mass/inertia, contact and energy tolerances |
| soft | Cloth, elasticity, deformation | Mesh, constitutive law, solver convergence, strain |
| fluids | Flow, viscosity, free surfaces, coupling | Boundary conditions, resolution, volume conservation |
| materials | Physical calibration, transfer between game/film representations | Measured parameters, units, calibration provenance |
| destruction | Fracture, damage, structural response, debris | Failure law, mesh independence, energy budget |
| biomechanics | Skeletons, joint limits, mocap retargeting | Performer consent, mapping, scale, root motion, foot-slide error |
| environment | Weather, terrain, populations, ecosystems | Rates, spatial scale, seed, conservation, sensitivity |
| cinematic | Cameras, lights, VFX, compositing | Lens/exposure calibration, color management, render settings |
| economy | **Separate agent-based models:** supply/demand, scarcity, production, trade | Agent behavior, initial inventories, money/resource conservation, seed, sensitivity |

This is an index of work areas and validation requirements, not a scientific reference collection or an AI knowledge retrieval service. Record literature/source identifiers and assumptions in experiment protocols and persistent research context. No externally sourced facts are asserted as validated knowledge.

## Modular architecture
- Mission/domain/adapters and research record types: `src/lib/midas.ts`.
- Bounded execution, result contracts, hashes, regression and scoped export/review gates: `src/lib/simulation.ts`.
- Workspace presentation: `src/components/simulation-workspace.tsx`; existing projects, assets, motions and vault retained.
- Experiment versions are append-only; results bind to a SHA-256 of the exact serialized immutable experiment. Runtime/environment, tool/version, metric/unit, expectation/tolerance and source are recorded.
- Asset registry files remain encrypted locally. Midas scope is explicitly authorized current-project metadata, not unrestricted filesystem access. Revoked references block subsequent runs/imports, package creation/review/export. Old private evidence remains visible to the vault owner for audit; historical downloads cannot be recalled.
- Package snapshots include experiment/evidence, game+film targets, motion references, asset provenance/rights and SHA-256 fingerprints of stored data-URL representations (not raw-file checksums). JSON manifests do not embed media or engine-native output.
- Persistent tasks carry objectives, notes, exact experiment version, explicit approval and result IDs. The sole executable approved workflow is two bounded local runs and saved regression evidence. No background daemon, tool-using model or autonomous scheduler exists.

## Execution honesty and safety
The only live solver is cannon-es 0.20.0: one 1 kg sphere, radius 0.5 m, above a static plane under specified gravity, default contact material, zero damping and fixed steps. Seed determines lateral placement, not stochastic dynamics. Registry geometry is not loaded. Default benchmark compares pre-contact height with analytical free fall; for contact tests set an independently justified target. The analytical helper is not a contact solution. Results are engine measurements, not invented animation.

Limits: 1–2400 steps, timestep 0.001–0.05 s, at most 20 simulated seconds, initial center height 0.5–100 m, gravity >0 and ≤30 m/s². Floating point/device differences may exist; no universal determinism or performance claim. Benchmark pass means only the selected scalar is within the declared tolerance. Two comparable passing runs are required for package review; this is repeatability evidence, not comprehensive scientific validation.

External summaries are imported as `cosmic-result-1`, exact spec hash/metric/units, real tool/version/environment, finite value and timing, source/log evidence. Schema/hash checks establish association, **not authenticity**. Raw logs and caches must be separately registered; external results are labelled unverified. Soft bodies, fluids, fracture, mocap, ecosystems, cinema and economies remain specifications until real adapters/solvers exist.

Human review is mandatory for publishing, spending, destructive changes and licensing. None of those actions is implemented or auto-authorized by task approval. Review records contain a human name and timestamp; asset rights remain self-declared, not legal verification. No AI service receives context. Exports are explicit plaintext downloads outside vault protection; avoid exporting sensitive metadata. No paid provisioning or publishing.

## Exact adapter / advanced compute blockers
1. **Game engines:** choose engine and exact version, supply authorized fixture, install a trusted local bridge. Map SI scale, axis/handedness, collision shapes, friction/restitution and timestep; run reference fixtures before claiming equivalence. Plan glTF/USD + manifest; no engine plugin is installed.
2. **Blender:** supply exact Blender version, authorized scene, solver/cache settings and a trusted local Python bridge. Plan USD/Alembic/glTF exchanges; hash output/cache dependencies and compare fixtures. Browser cannot execute Blender or access its scene automatically.
3. **Rokoko/biomechanics:** supply licensed FBX/BVH export, performer consent, source/target skeletons, scale and chosen retargeting version. Add mapping and foot-contact/joint-limit validation. No account/device connection or retargeter exists.
4. **Soft/fluids/destruction/material/environment:** select a validated solver and license plus real fixtures/material measurements; define constitutive/boundary conditions, conservation, mesh/time convergence and resource budgets. Native/GPU jobs require a trusted isolated local bridge or explicitly approved remote host, cancellation, logs and output hashes. No advanced solver, GPU or queue is provisioned.
5. **Economy:** supply agent rules, production functions, resources, trade mechanism, market-clearing assumptions, calibration data and time scale. Choose an agent-based modeling engine independently of physics; validate money/inventory conservation, seeds and sensitivity. No economic execution or predictive claims.
6. **AI/team/remote orchestration:** explicitly approve Cloud usage and potential costs; provide owner identities, model choice and safe tool allowlist. Implement authenticated scoped jobs, private storage, audit trail, per-action approvals and budgets before enabling model access. Existing encrypted device vault is not multi-user authentication. Server credentials must never enter browser code.
7. **Licensing/public release:** supply verified chain of ownership, approved legal terms and explicit release authorization. Package review here neither issues rights nor publishes files. Engine redistribution permissions must be checked separately.

All advanced adapters, remote compute, autonomous scheduling, scientific calibration and AI integration remain blocked by these user-supplied choices, authorized inputs or external execution infrastructure. They are not pending work that will run after this preview turn.