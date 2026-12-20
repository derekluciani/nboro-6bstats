# Project Instructions

## Preserve the site's visual style

Treat new content as an extension of the existing Northborough Grade 6B stats site. Do not redesign, restyle, or reorganize existing sections unless the user asks. Keep data-only updates in `data.js` when the existing rendering supports them.

- Use `index.html` and `styles.css` as the visual reference. Start with the closest existing section or component and reuse its markup and classes where they fit. Add focused styles only when existing patterns cannot accommodate the content.
- Match the existing maroon-led palette, self-hosted Poppins typography, heading hierarchy, spacing, borders, and corner radii. Reuse the CSS custom properties and local assets instead of introducing new colors, fonts, or dependencies without a clear need.
- Keep desktop and mobile layouts consistent with the rest of the page. At 760px and below, preserve the stats heading, segmented control, and week picker on separate rows, with both controls filling the toolbar. Let long labels wrap; keep wide stats tables scrollable within their wrapper rather than making the page overflow.
- Preserve light and dark appearance, visible keyboard focus, and existing reduced-motion and print behavior. Keep table headers and labels semantic when adding new stats or controls.

## Before finishing

For visible changes, check the affected content at phone and desktop widths in both light and dark mode. Confirm new content follows neighboring sections, long labels remain readable, and existing controls and layout still work. Keep any CSS additions formatted like the surrounding stylesheet.
