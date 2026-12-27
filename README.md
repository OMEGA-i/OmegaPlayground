# Ω-Playground

[Interactive demo](https://omega-i.github.io/OmegaPlayground/) · [Report 07](https://omega-i.github.io/en/reports/omega-playground/) · [中文报告](https://omega-i.github.io/zh/reports/omega-playground/) · [Releases](https://github.com/OMEGA-i/OmegaPlayground/releases)

Plan a warehouse patrol, follow the humanoid through its onboard camera and inspect the route it actually walked. The replay links camera, depth and telemetry to one clock.

[![Ω-Playground browser demo](pages/preview.png)](https://omega-i.github.io/OmegaPlayground/)

## OMEGA software stack

SeMoCo and [Ω-Steer](https://github.com/OMEGA-i/OmegaSteer) generate whole-body motion from different inputs. SeMoCo uses semantic descriptions, while Ω-Steer follows live velocity commands. [Ω-Tracker](https://github.com/OMEGA-i/OmegaTracker) tracks motion references under physical constraints. [Ω-Playground](https://github.com/OMEGA-i/OmegaPlayground) simulates the interaction and records the resulting observations.

## Try it

Open [the turn at 10.8 s](https://omega-i.github.io/OmegaPlayground/?view=ego&t=10.8#scene) and switch between the onboard view and the map. Choose **Plan a patrol** to change the route. The live browser controller steers recorded gait references in MuJoCo.

See the [simulation and data guide](GUIDE.zh-CN.md) for the native pipeline.

## Build the browser demo

Use Node.js 24 in [pages](pages). The Pages workflow verifies the two pinned model archives before publishing. For local live inference, download the archives listed in [the lock file](pages/tools/patrol/release-lock.json) into a directory and set PATROL_ARCHIVES to its path.

```sh
cd pages
npm ci
npm run build
# Optional for local live inference
python3 tools/patrol/release.py stage "$PATROL_ARCHIVES" dist
npm run preview
```
