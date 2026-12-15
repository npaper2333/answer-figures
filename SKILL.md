---
name: answer-figures
description: Use automatically when an answer would be clearer with a technical diagram or exact schematic figure — material-mechanics stress states and Mohr circles, free-body and force diagrams, geometry, structures, circuits, mechanisms, process flows, or similar precise illustrations. Loads the installed schematic-figure skill, computes the geometry, renders and checks a PNG, then embeds it in the reply. Trigger even when the user did not explicitly ask for a picture; skip when a simple text answer is enough. Never use AI image generation for figures whose numbers or geometry must be exact.
---

# Answer figures

Add a code-rendered figure to an answer when a reader learns more from it than from prose alone. The engine, visual idiom, and detailed design guidance come from the installed `schematic-figure` skill. This skill is the automatic-trigger and answer-delivery layer.

## Trigger

- Use automatically for technical content where spatial or quantitative structure matters: mechanics and stress states (including three principal stresses, Mohr circles and maximum-shear planes), free-body and force diagrams, geometry, structures, circuits, mechanisms, optics, and process flows.
- Do not force a figure for short definitions, one-line algebra, administrative text, or when the user only needs the final number. One figure per answer by default; two only when each carries different information.
- Do not ask "would you like a figure?" first. If the answer benefits, make it.
- Never substitute an AI-generated image for a code-rendered technical figure when labels, numbers, or geometry must be exact.

## Workflow

1. Load the `schematic-figure` skill with the skill tool. Use the base directory it returns as `<SF>`.
2. Work in the workspace at `.dsh/figures/<slug>/` with a `figure/figure.js`. Use the installed engine; do not copy the whole foundation into the workspace.
3. Follow `schematic-figure`'s `describe` or `design` mode, but for an inline answer override its defaults:
   - `route=flat`, `depth=draft`, `web=off`, unless the user asks for publication-level work, 3D, or research.
   - Do not stall on style questions. State the chosen assumptions in one short line.
   - Choose a width for the medium: 89–120 mm for one panel, 120–136 mm for two, 183 mm for three or more. Avoid shrink-to-fit text: at 136 mm keep labels at least 6.5 pt, at 183 mm at least 6 pt. Simplify labels before going below that.
   - Keep paper-submission paperwork out of answer mode. The brief/spec can be concise; do not create a full paper package unless asked.
4. Compute every derived number in code and reuse the computed values in labels. For plane stress, sort the three principal values so that σ1 ≥ σ2 ≥ σ3, report σ2 along z when it is the out-of-plane value, compute τmax = (σ1 − σ3)/2, and say explicitly when a degenerate case gives a family of planes (one solution shown).
5. Check the render and fix it before replying:
   - Use the Node path returned by `load_workspace_dependencies` when `node` is not on PATH (Node 22 or later is required). Chrome or Edge must be installed. If needed, call `load_workspace_dependencies` for the current runtime paths.
   - Run the installed engine:
     ```
     node <SF>/foundation/tools/render.mjs --root <project> --fig <project>/figure/figure.js --quick
     node <SF>/foundation/tools/check.mjs --root <project> --fig <project>/figure/figure.js
     ```
   - In DSH's restricted Windows sandbox, headless Chrome can fail because its IPC needs wider access. If the renderer fails for that reason, retry the exact render command once with the tool's `sandbox_permissions` set to `danger-full-access` and one line of justification. If the user declines, report the failure; never claim an image exists when it does not.
   - Read the PNG with the image-reading tool. Check that numbers match the calculation, circles are circular, arrows have the correct direction, text is not clipped or overlapping, and labels are readable. Use the gate's FAIL/WARN output as a checklist, but judge the picture yourself.
6. Deliver:
   - Save the final PNG at `<project>/figure/out/<name>.png` (render without `--quick` for full resolution when the figure is the deliverable).
   - Embed it where it helps with `![Short description](<path-to-png>)`, using a workspace-relative or absolute path inside angle brackets.
   - Add a one-sentence caption explaining units, colors, and angle conventions. The text carries the derivation; the figure carries the geometry.
   - For chat channels that do not render local Markdown images, also send the PNG with the available file-send tool.

The renderer leaves the editable source `figure/figure.js` and vectors alongside the PNG. Keep the files referenced by the answer.
