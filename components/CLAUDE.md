# UI Components

Reusable primitives and building blocks.

## Button.tsx
3 variants (primary, secondary, outline), 3 sizes (sm, md, lg).

## Badge.tsx
Status indicator labels.

## Card.tsx
Generic card wrapper with consistent styling.

## FeatureCard.tsx
Feature display with icon, title, description.

## ServiceCard.tsx
Service display card with icon and details.

## IconCircle.tsx
Circular icon wrapper with background.

## Section.tsx
Page section wrapper with consistent padding/spacing.

## SectionTitle.tsx
Section title with optional subtitle and badge.

## Globe3D.tsx
Interactive 3D WebGL globe (Three.js + React Three Fiber).
- Auto-rotation, click ripples, coordinate display
- Fallback particle animation for non-WebGL browsers

## consent/
Cookie notice (`vanilla-cookieconsent`) and the footer button that reopens it. Texts in `i18n/*.json` (`Cookies`), policy in
`content/blog/cookie-policy/`. A new service needs: category in the notice text, entry in the policy, consent type on its GTM
tag, and a higher `REVISION` in `CookieNotice.tsx` so that everyone is asked again.

## ContactButton.tsx
Opens the shared ContactModal (provided by `ContactModalProvider` in the locale layout). The modal offers both "contact me" (HubSpot form) and "schedule a meeting" (HubSpot + Cal.com popup with prefilled name, email and message; see `lib/cal.ts`).
