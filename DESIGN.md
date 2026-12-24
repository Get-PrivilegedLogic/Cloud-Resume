---
name: CloudCrafted.dev
description: A slice through the earth, with cloud work in the sky and secured systems below ground.
colors:
  orbit: "#10243a"
  high-sky: "#1f5f96"
  sky: "#7fcbea"
  cloud: "#a5dcf2"
  grass: "#2f7d4f"
  clay: "#b94e29"
  iron: "#8f3328"
  deep: "#6a2430"
  plum: "#4c1d2b"
  loam: "#3b1826"
  bedrock: "#260f1a"
  lamp: "#ffd35c"
  ink: "#10243a"
  white: "#ffffff"
typography:
  display:
    fontFamily: "Sofia Sans Extra Condensed, Arial Narrow, sans-serif"
    fontSize: "clamp(6rem, 12.2vw, 11rem)"
    fontWeight: 900
    lineHeight: 0.8
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Sofia Sans Extra Condensed, Arial Narrow, sans-serif"
    fontSize: "4.25rem"
    fontWeight: 900
    lineHeight: 0.92
  title:
    fontFamily: "Sofia Sans Extra Condensed, Arial Narrow, sans-serif"
    fontSize: "2rem"
    fontWeight: 900
    lineHeight: 1
  body:
    fontFamily: "Sofia Sans, Segoe UI, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 500
    lineHeight: 1.5
rounded:
  sm: "4px"
  md: "5px"
  lg: "6px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.white}"
    rounded: "{rounded.md}"
    padding: "0.8rem 1.4rem"
  button-primary-dark-ground:
    backgroundColor: "{colors.lamp}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "0.8rem 1.4rem"
  input:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "0.75rem 0.85rem"
---

# Design System: CloudCrafted.dev

## Overview

**Creative North Star: "The Cutaway"**

Every page is one slice through the world. Cloud work lives in the sky, access work lives underground, and scrolling down means going deeper. The homepage runs from sky to bedrock. The projects page runs from orbit to ground level.

The look is flat, saturated and calm. Large condensed type carries the energy, so decoration stays small. It avoids flashy effects, corporate templates, hacker cliches and playfulness.

**Key Characteristics:**
- Full-width bands of solid color with wavy boundaries
- Very large condensed headings over plain, readable text
- One yellow accent for light: the lift, the contact room and actions on dark ground

## Colors

Sky blues above, earth reds below, one lamp yellow.

### Primary
- **Sky** (#7fcbea): Homepage opening and daylight bands. Cloud (#a5dcf2) sits on it as a quiet shape.
- **Clay, Iron, Deep, Plum, Loam, Bedrock**: Ground layers, always used in that order.

### Secondary
- **Lamp** (#ffd35c): Light sources and main actions on dark ground.

### Tertiary
- **Orbit and High Sky**: Upper bands of the projects page. **Grass** (#2f7d4f) marks the horizon only.

### Neutral
- **Ink** (#10243a): Text on sky and lamp, lift shaft and outlines. White is text on every dark band.

### Named Rules
**The Depth Rule.** Colors get darker going down and never lighten again. Skipping a layer is fine; reversing is not.

**The Lamp Rule.** Yellow means light or action. It is never a section background or decoration.

## Typography

**Display Font:** Sofia Sans Extra Condensed 900. **Body Font:** Sofia Sans 500 and 700. Both are self-hosted.

### Hierarchy
- **Display** (900, clamp(6rem, 12.2vw, 11rem), 0.8): Page name, once per page. 25vw to 27vw on phones.
- **Finding** (900, 6.5rem, 0.85): Headline results in the first layers.
- **Headline** (900, 4.25rem, 0.92): Section headings.
- **Title** (900, 2rem to 2.875rem, 1): Groups and side notes.
- **Body** (500, 1.125rem, 1.5): Text, up to 65ch. Bold for technology lists and labels.

## Layout

Content is up to 1344px wide with 48px side margins (24px below 960px, 20px below 640px). Ground layers use a wide main column, the 66px lift shaft, and a 350px side column (270px below 1240px). Below 960px the side column stacks under the main one and the shaft moves to the right edge. Projects alternate image and text sides.

## Elevation & Depth

No shadows, apart from the white halo in the focus ring. Depth comes from layer color and order.

## Shapes

Bands meet along one shared wave, 40px tall. Corners are barely rounded (4px to 6px). Illustrations are flat silhouettes in system colors.

## Components

### Buttons
Solid and plain, with a 2px border and 5px corners. Primary is ink on sky and lamp on dark ground. Secondary is an outline. Hover inverts the fill. Disabled drops to 65% opacity.

### Inputs
White with a 2px ink border and 4px corners, always inside the lamp-colored room, with visible labels above.

### Navigation
Plain bold text links on the band itself. Hover and the current page are underlined.

### Lift
The signature element. A yellow car rides the shaft as the page scrolls and links back to the top. It uses CSS sticky positioning and needs no script.

### Project images
Real screenshots or diagrams with 6px corners. Add a 2px ink border when the image matches its band.

## Do's and Don'ts

### Do:
- **Do** place cloud content above the horizon and access work below it.
- **Do** use real screenshots, with their origin embedded in the file.
- **Do** keep text at 4.5:1 contrast or better on every band.

### Don't:
- **Don't** break the depth order or lighten a lower layer.
- **Don't** add gradients, glows, shadows or card grids.
- **Don't** use padlocks, terminals or glowing code.
- **Don't** add more earth illustration around text; the bands already carry the idea.
