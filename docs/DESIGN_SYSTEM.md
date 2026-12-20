# Engineering Console — Phase 1

The approved direction is a restrained graphite/navy workspace with an electric-blue action color,
editorial case study typography, and explicit semantic status. Light theme uses cool white and slate.

- Tokens: `src/index.css` and `tailwind.config.js`. Use `bg-canvas`, `bg-surface`, `bg-surface-raised`, `text-ink`, `text-ink-muted`, `text-action-text`, `bg-action text-action-on`, `border-line` (decorative), `border-line-strong` (interactive), `outline-focus`, `text-status-*`.
- Type: self-hosted Latin Inter (400/600/700); JetBrains Mono (400) for technical details. Scale: 12px labels, 14px controls, 16px body, 20px subheading, 30–36px section titles, 36–48px display. Use monospace selectively, not for long prose.
- Space: Tailwind 4px scale; 8–12px controls, 16–24px cards, 24–32px gutters, 48–80px section spacing. 8–12px radii. Interactive controls target at least 44px height.
- Theme: `src/types/designSystem.ts`, `src/utils/theme.ts`, `src/context/ThemeContext.tsx`; same persisted theme key and provider API. OS preference is used on first visit, explicit selection persists. Pre-paint HTML script avoids a theme flash.
- Primitives: `src/components/Button.tsx`, `src/components/LoadingSpinner.tsx`, and `src/components/ui/{Card,Tag,Field,Modal,Tabs,Toast,Progress,State}.tsx`.
- Field takes a render callback: spread its attributes on the native control, add required/type/value as needed. Modal is controlled using native dialog; Tabs use roving focus and automatic activation. Toast stays visible until dismissed; keep mounted to announce updates.
- `src/pages/DesignSystemPreview.tsx`: preview only, accessible at /portfolio/design-system in Vite dev or build with VITE_DESIGN_SYSTEM_PREVIEW=1. No backend writes.

## Regression safeguards
Existing CSS class names, route paths, APIs, theme toggle, admin protection, contact, learning and chat behavior remain compatible. Existing module-specific palettes will be migrated in their individual phases. No new runtime dependency. Production preview route is disabled by default.

## Verify
- `npm run build` and `npm run lint`
- `node scripts/test-design-system.mjs` (contrast and theme preference)
- `node scripts/test-api.mjs`, `node scripts/test-public-data.mjs`, `node scripts/test-snapshot-cache.mjs`
- In preview: switch theme and reload; test Tab/Shift+Tab, arrow keys on tabs, Escape and restored focus in dialog, form-error announcement, dismiss toast, 360px and desktop widths.
- Check reduced-motion setting and protected route redirect; visually inspect public routes. Do not submit real contact or alter public progress during visual QA.
- Before Phase 2: confirm visual direction and merge this phase only.
