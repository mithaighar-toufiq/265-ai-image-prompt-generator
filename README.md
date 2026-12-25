# 265 AI Image Prompt Generator - AI

A structured builder that composes a detailed text prompt for image
generation tools from parts you choose: subject, details, style, medium,
lighting, mood, camera shot, lens, composition, colour palette, setting,
aspect ratio, quality tags and a negative prompt.

## Honest label
This is a prompt builder only. It does not generate images, it contains
no image model, and it uses no cloud LLM. The composed prompt is plain
text assembled locally by joining your chosen parts in a fixed order.
You paste it into an external image tool yourself. The completeness
score only counts how many fields you filled; it does not predict how
good any generated image will be.

## Features
- 13 structured fields with curated option lists (16 styles, 11
  lighting setups, 10 camera shots, 8 lenses, 8 compositions, 8 colour
  palettes, 10 settings, 6 aspect ratios) plus free-text subject,
  details, quality tags and negative prompt
- Live composition: the final prompt string, character count,
  completeness meter and a parts-used list update on every change
- Four output formats: plain comma prompt, Midjourney parameters
  (--ar, --no, --v 6), Stable Diffusion with a separate negative prompt
  line, and a full-sentence format for chat-style image tools
- Four labelled sample presets (lighthouse keeper, monsoon market,
  robot gardener, mountain dawn) that fill every field in one click
- Randomize button that picks a subject, details and one option from
  every list locally, and a clear-all button
- Copy to clipboard with a guarded fallback, download as a text file,
  and save to history (newest first, maximum 50, stored in
  localStorage behind try/catch) with copy, load-fields and delete per
  entry
- Validation: subject is required before copying, saving or
  downloading; all rendered user text is HTML-escaped

## How to run
Open index.html in any browser. No server, no network, no build step.
Works from file:// offline.

## How composition works
Parts are joined in this order: subject, details, setting, style,
medium, lighting, mood, camera, lens, composition, palette, quality
tags. Empty fields are skipped, so a short prompt stays short. The
aspect ratio and negative prompt are then appended in the syntax of the
chosen output format.

## Honest limits
- Joining phrases cannot guarantee a good image. Different image tools
  weight words differently, and some ignore negative prompts or aspect
  parameters entirely.
- The option lists are a starting vocabulary, not a complete catalogue
  of photographic or artistic terms. Free-text fields exist for
  anything missing.
- History is per browser and per device; clearing site data deletes it.

Built by MITHAIGHAR TOUFIQ
