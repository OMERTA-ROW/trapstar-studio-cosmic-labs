# Midas Physics Library — Complete Game Physics Concepts

Master reference of every physics family used in modern game development. Midas researches, simulates, tests and packages each as reusable kits for Unreal, Unity and Blender.

## 1. Core dynamics
- Rigid bodies: mass, gravity, velocity, momentum, inertia, torque, angular velocity
- Integrators: Euler, Verlet, Runge-Kutta; fixed timestep and substepping
- Sleeping/waking objects for performance

## 2. Collision
- Broad phase (spatial hashing, BVH, sweep and prune) and narrow phase (GJK, SAT)
- Collision shapes: boxes, spheres, capsules, convex hulls, triangle meshes, height fields
- Continuous collision detection so fast objects never tunnel through walls
- Contact response: restitution (bounce), static and dynamic friction, rolling friction
- Triggers, overlaps and raycasts/shapecasts

## 3. Constraints and joints
- Hinges, ball joints, sliders, springs, motors, limits
- Ropes, chains, cables, grappling hooks, ziplines
- Doors, levers, gears, pulleys, conveyor belts

## 4. Vehicles
- Tyre models (Pacejka-style grip), slip, drifting, traction loss on wet/dirt/ice
- Suspension, weight transfer, downforce, engine and gearbox simulation
- Aircraft lift/drag, boats and buoyancy, motorcycles and balance
- Soft-body crash deformation and part detachment

## 5. Characters and animation physics
- Ragdolls and active ragdoll (Euphoria-style): balance, bracing, self-preservation, per-body-part hit reactions
- Inverse kinematics: hand/finger grip, foot placement on slopes and stairs, look-at
- Motion matching and physics-blended animation, get-up recovery
- Procedural animation: climbing, vaulting, swimming, carrying weight
- Character controllers: stepping, slopes, pushing objects, crowd collision

## 6. Soft bodies
- Flesh, muscle jiggle, fat, organs
- Food: dough, meat, fruit, jelly
- Deforming metal, rubber, tyres, foam

## 7. Cloth, hair and fur
- Clothing on characters, capes, flags, curtains, tents
- Hair strands, fur, feathers reacting to wind and motion
- Tearing and cutting cloth

## 8. Destruction and cutting
- Voronoi fracture, pre-fractured and real-time breakage
- Structural integrity: buildings collapsing based on support
- Mesh slicing for knives, swords, chopping food
- Dismemberment and wound decals (rating permitting)
- Debris, dust and persistent damage

## 9. Fluids and particles
- Water: waves, rivers, splashes, puddles, surface tension
- Smoke, fire, steam, explosions (grid and particle-based)
- Blood, mud, sand, snow, granular materials
- SPH and FLIP fluid methods; GPU particle systems

## 10. Ballistics and combat
- Bullet drop, wind drift, velocity loss, ricochet
- Material penetration (wood vs concrete vs steel)
- Explosions, shockwaves, shrapnel, knockback
- Melee: weapon weight, swing momentum, blocking, impact force

## 11. Environment and world
- Wind fields affecting cloth, trees, particles and projectiles
- Weather: rain wetness, snow accumulation, ice friction
- Vegetation bending, trampling grass, falling trees
- Day/night temperature, buoyancy, gravity zones and low gravity

## 12. Materials, state and sensation
- Material profiles: hardness, friction, density, softness, brittleness
- State changes: cooking and browning, burning, melting, freezing, wetting, drying, rust and wear
- Physics-driven audio: impact sounds by material and force
- Haptics/controller feedback tied to contact and texture

## 13. Simulation systems
- Life and ecosystems: animal movement, flocking, predator-prey behaviour
- Economic and agent-based simulation (supply, demand, scarcity)
- Traffic and crowd simulation

## 14. Engineering and performance
- Level of detail for physics, multithreading, GPU physics
- Deterministic physics for replays and online multiplayer
- Network sync: client prediction, server authority, rollback
- Debug visualisation, profiling and regression test scenes

## 15. Reference engines and tech
- Havok, PhysX, Bullet, Jolt, Chaos (Unreal), Box2D, MuJoCo
- Euphoria (NaturalMotion), RAGE (Rockstar), Houdini for offline VFX

## Midas approach
For each family: document the concept, build a test scene, benchmark accuracy, stability and performance, then package it as a reusable kit with presets, materials and documentation.
