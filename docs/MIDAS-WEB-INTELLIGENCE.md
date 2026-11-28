# Midas Web Intelligence — Real-Time Comparison and Scraping

Midas monitors public sources and compares outside developments against Trapstar's own work in real time. All collection uses public data only, respects site terms and robots.txt, and stores sources with timestamps.

## 1. Research and tech feeds
- New physics and animation papers (arXiv, SIGGRAPH, GDC Vault talks)
- Engine updates: Unreal (Chaos), Unity, Havok, Jolt, PhysX, Bullet, MuJoCo
- Plugin and tool releases for motion capture, cloth, destruction and fluids
- Output: weekly digest of new methods ranked by relevance to the Midas Physics Library

## 2. Game physics benchmarks
- Track gameplay footage, trailers and developer breakdowns from Rockstar and other studios
- Tag observed behaviours against the Physics Library categories (ragdoll, cutting, vehicles, fluids)
- Side-by-side comparison: Trapstar test scenes vs reference games on realism, stability and performance
- Output: benchmark scorecards and gap lists showing what to build next

## 3. Marketplace pricing
- Monitor asset prices, categories and bestsellers on Fab (Unreal), Unity Asset Store, Sketchfab, TurboSquid and similar
- Compare motion packs, animation libraries, VFX and sound packs against Trapstar's catalogue
- Output: pricing recommendations and alerts when competitors change prices or launch similar packs

## 4. Trends
- Track developer and player discussion on public forums, social platforms and video sites
- Spot rising requests (e.g. better melee physics, realistic cooking, destruction)
- Output: trend reports feeding the Trapstar build roadmap

## Pipeline
1. Collect: scheduled scrapes and feeds via Firecrawl and public APIs
2. Clean: deduplicate, extract key facts, attach source links and timestamps
3. Compare: match against Trapstar projects, assets and benchmarks
4. Alert: notify the owner of significant changes in real time
5. Archive: searchable history for long-term trend analysis

## Guardrails
- Public data only; no logins, paywalls or private content
- Respect robots.txt, rate limits and terms of service
- Reference footage used for analysis only, never redistributed
- Human approval before any comparison is published externally
