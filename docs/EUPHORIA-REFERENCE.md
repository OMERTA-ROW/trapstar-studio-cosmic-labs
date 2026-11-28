# Euphoria Reference: Rockstar's Character Physics Benchmark

Euphoria is NaturalMotion's dynamic motion synthesis engine, used by Rockstar from GTA IV through Red Dead Redemption 2. It simulates muscles, balance and reflexes in real time instead of playing pre-recorded animations.

## Capabilities Midas must match
1. Balance and stumbling: characters stay upright, take recovery steps and lose footing naturally.
2. Self-preservation: hands out when falling, head protection, grabbing ledges and car doors.
3. Hit reactions per body part: leg hits buckle and limp, shoulder hits spin; every reaction is unique.
4. Impacts: vehicle hits, stair falls and throws react differently every time.
5. Blending: smooth switching between animation and physics, including getting back up.

## Rockstar's stack
- RAGE: core game engine (world, rendering, AI).
- Bullet: physics engine (objects, vehicles, collisions).
- Euphoria: physics-driven character bodies on top.

## Midas goal
Match the Euphoria layer, then go beyond it with material profiles, real-time cutting and deformation, and lasting state changes (cooking, wetness, heat), packaged as reusable kits for Unreal, Unity and Blender.
