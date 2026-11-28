# Midas Glitch Intelligence + Universal Interaction

Goal: a "real world patch". Learn from every known game glitch so Trapstar worlds never have them, and give every object real interaction, value and substance.

## Part 1 — Glitch Intelligence

### Sources (public only)
- Official patch notes and changelogs
- Public bug trackers and issue reports
- Speedrun glitch wikis and documented exploits
- Forum threads, Reddit, and public video clips of glitches
- Engine bug reports (Unreal, Unity, Havok, PhysX, Jolt)

### Glitch taxonomy
1. Clipping: characters, hands or objects passing through walls and each other
2. Tunnelling: fast objects skipping through collision
3. Physics explosions: stacked or trapped objects launching violently
4. Fall-through: dropping beneath the map or terrain
5. Animation snapping: pops, T-poses, sliding feet, broken blends
6. Ragdoll chaos: limbs stretching, spinning or vibrating
7. Vehicle bugs: flipping, sticking, flying off on small bumps
8. Network desync: rubber-banding, ghost hits, mismatched states
9. Out-of-bounds and sequence breaks: reaching places or states not intended
10. Duplication and economy exploits: copying items or money
11. Latency and frame glitches: hitches, stutter, timestep spikes

### Pipeline
1. Collect glitch reports and clips on a schedule
2. Classify each by taxonomy type, engine and likely root cause
3. Reproduce the glitch in a Midas test scene
4. Build a fix or safeguard (e.g. continuous collision, velocity clamps, depenetration limits, sanity checks, server authority)
5. Add a permanent regression test so it can never return
6. Package fixes into the Physics Library kits

### Glitch Score
Every system is stress-tested and rated on how many known glitch types it is protected against.

## Part 2 — Universal Interaction

### Every object has
- Material: hardness, friction, density, softness, brittleness
- Weight and size: affects carrying, throwing and stacking
- State: clean, wet, burnt, cooked, broken, worn
- Value: worth in the world economy, changing with state and condition
- Actions: pick up, use, combine, break, cook, repair, trade

### Examples
- Meat can be cut, cooked, burnt and sold, with value changing at each step
- Wood can be chopped, burned for heat, or crafted into furniture
- A broken item keeps its parts, which still have use and value

### Principles
- Nothing is pure decoration; everything can be touched and has substance
- Interactions follow the same physics and material rules everywhere
- The world economy reflects real use, scarcity and condition
