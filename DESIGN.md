# SAION Design Brief

## Visual Direction
Premium productivity AI chat. Minimalist tech-forward aesthetic with calm, focused interface. Deep dark mode as primary. Precision typography and breathing space.

## Differentiation
Elevated card surfaces with intentional depth. Cyan accent for AI-forward branding. Message bubbles with semantic color hierarchy (user vs. AI). Smooth micro-animations orchestrated across interactions.

## Color Palette (OKLCH)

| Token             | Dark Mode        | Purpose                                           |
|-------------------|------------------|---------------------------------------------------|
| background        | 0.145 0 0        | Deep slate, minimal distraction                   |
| foreground        | 0.95 0 0         | Bright white text, high contrast                  |
| card              | 0.18 0 0         | Elevated surfaces, AI messages                    |
| primary / accent  | 0.65 0.24 220    | Crisp cyan/blue, tech-aligned, CTAs               |
| secondary         | 0.22 0 0         | Subtle backgrounds, inactive states               |
| muted             | 0.22 0 0         | Low-emphasis text                                 |
| border            | 0.28 0 0         | Subtle dividers, input fields                     |
| destructive       | 0.65 0.19 22     | Red, for deletions/warnings only                  |

## Typography
- **Display**: General Sans (geometric, modern, clean)
- **Body**: DM Sans (refined, legible, professional)
- **Mono**: JetBrains Mono (technical, distinctive)
- **Hierarchy**: Display for headers/titles, Body for content, Mono for code/timestamps

## Structural Zones

| Zone    | Treatment                                  | Purpose                       |
|---------|-------------------------------------------|-------------------------------|
| Header  | bg-card, border-b border-border, shadow-sm | Elevated, distinct            |
| Sidebar | bg-sidebar (0.18), border-r               | Chat history, persistent      |
| Content | bg-background                             | Main chat area, breathing     |
| Input   | bg-card, border border-border              | Bottom anchor, focused state  |
| Footer  | N/A                                       | Not used in chat interface    |

## Component Patterns
- Message bubbles: user (accent bg, rounded-2xl), AI (card bg, rounded-2xl)
- Buttons: primary (accent bg/fg), secondary (muted bg), destructive (destructive color)
- Input field: border-input focus:ring-2 ring-accent
- Chat list: sidebar-item (hover state with transition-smooth)

## Motion & Animation
- **Fade-in**: Messages entering (0.4s ease-out)
- **Slide-in-left**: Sidebar on load (0.3s ease-out)
- **Smooth transition**: All interactive elements (0.3s cubic-bezier)
- **Loading spinner**: Pulse animation on AI response state

## Constraints
- Radius: 0.625rem (md), 0.75rem (rounded bubbles), full (avatars)
- No gradients (except accent accents if needed, minimal use)
- Max-width message bubbles: 80% of container
- Sidebar: fixed width on desktop, collapsible on mobile (sm breakpoint)

## Signature Detail
Cyan accent as subtle energy layer — not dominant, reserved for active states, send button, focus rings. Creates visual hierarchy without overwhelming. Message timestamps in mono, muted foreground for technical precision.
