# Midas Reality Validation — Matching Game Physics to the Real World

Every Midas simulation is tested against real-world data and given a Reality Score. Midas tunes each system until it matches how things actually behave.

## 1. Material science data
- Real hardness, friction, density, elasticity and breaking points for wood, steel, glass, concrete, meat, fabric, water and more
- Sources: public engineering and materials databases, published measurements
- Used to set Material Profiles in the Physics Library

## 2. High-speed reference footage
- Slow-motion video of real impacts, cuts, splashes, shattering, falls and collisions
- Frame-by-frame comparison against Midas test scenes (timing, trajectory, deformation, debris)

## 3. Biomechanics
- Real human and animal movement from motion capture and sports science research
- Balance, falling, punching, taking hits, running, lifting, cooking motions
- Used to validate active ragdoll, IK and hit reactions

## 4. Lab physics
- Published measurements for gravity, momentum, drag, buoyancy, fluid flow and heat transfer
- Midas checks its solver output against known real-world values

## Reality Score
Each simulation is scored 0–100 on:
- Accuracy: how closely motion, timing and forces match real data
- Stability: no jitter, explosions or objects passing through each other
- Consistency: same input gives believable results every time
- Performance: runs fast enough for real-time games

## Tuning loop
1. Run the simulation in a test scene
2. Compare against matched real-world reference
3. Measure the gap and score it
4. Adjust parameters and re-test
5. Save the tuned preset to the Physics Library with its score and sources

## Notes
- Reference data and footage used for analysis only, not redistributed
- Scores are tracked over time so improvements and regressions are visible
