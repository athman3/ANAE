# AGENTS.md - ANAE Project Guidelines

This document provides guidelines for AI coding agents working on the ANAE (Asociación Nacional de Argelinos en España) codebase — a non-profit Algerian cultural association website based in Zaragoza, Spain.

> **IMPORTANT**: This file (`AGENTS.md`) is the single source of truth for the project architecture. You MUST keep it up to date after every significant modification (new feature, new component, new API route, new dependency, architecture change, new environment variable, etc.). Sections to update include: Project Structure, i18n Namespaces, API Routes, Environment Variables, Key Files Reference, and any relevant guidelines or checklists.

## Project Overview

- **Framework**: Next.js 15.5.31 with App Router and Sharp 0.35.6 for image processing
- **Build environment**: Node.js `^20.19.0 || ^22.13.0 || >=24.0.0` and npm 10 or later. Verified with Node 22.23.1 and npm 10.9.8.
- **Language**: TypeScript (strict mode)
- **Runtime**: React 19
- **Styling**: Tailwind CSS with shadcn/ui components (New York style, neutral base)
- **i18n**: next-intl v4 for 4 locales: Arabic (ar), Spanish (es), French (fr), English (en)
- **Default locale**: Spanish (`es`)
- **UI Components**: Radix UI primitives, Lucide icons
- **Content**: MDX for blog posts (gray-matter, next-mdx-remote, remark-gfm, rehype-slug, rehype-autolink-headings)
- **Email**: Nodemailer 10.6.8 via SMTP for the contact form, using its bundled TypeScript declarations
- **Analytics**: Google Analytics 4 + Google Ads via Google Tag (`GT-` container) loaded with `<script async>` in `<head>` (RGPD-compliant with Consent Mode v2)
- **Theme**: next-themes (ThemeProvider exists, dark mode CSS vars defined, theme switching not wired up)

## Playwright CLI — Screenshots

All screenshots taken with `playwright-cli` (or `npx playwright-cli`) **MUST** be saved inside the `.playwright-cli/` folder at the project root. Always use the `--filename=.playwright-cli/<name>.png` flag:

```bash
npx playwright-cli screenshot --filename=.playwright-cli/screen-xl.png
```

### Standard breakpoints for responsive checks

When verifying responsive layout, take one screenshot per Tailwind breakpoint:

| Breakpoint | Width | Height | Filename convention |
|---|---|---|---|
| mobile | 375px | 812px | `screen-mobile.png` |
| sm | 640px | 900px | `screen-sm.png` |
| md | 768px | 1024px | `screen-md.png` |
| lg | 1024px | 768px | `screen-lg.png` |
| xl | 1280px | 800px | `screen-xl.png` |
| 2xl | 1536px | 864px | `screen-2xl.png` |

```bash
npx playwright-cli open http://localhost:3000/en/resources
npx playwright-cli resize 375 812   && npx playwright-cli screenshot --filename=.playwright-cli/screen-mobile.png
npx playwright-cli resize 640 900   && npx playwright-cli screenshot --filename=.playwright-cli/screen-sm.png
npx playwright-cli resize 768 1024  && npx playwright-cli screenshot --filename=.playwright-cli/screen-md.png
npx playwright-cli resize 1024 768  && npx playwright-cli screenshot --filename=.playwright-cli/screen-lg.png
npx playwright-cli resize 1280 800  && npx playwright-cli screenshot --filename=.playwright-cli/screen-xl.png
npx playwright-cli resize 1536 864  && npx playwright-cli screenshot --filename=.playwright-cli/screen-2xl.png
npx playwright-cli close
```

## Build/Lint/Test Commands

**Important for AI Agents:** Do not run `npm run build` after every single code modification. Only run a build at the very end of your task to verify everything compiles correctly, or if you specifically need to debug a complex type/build issue. Running builds constantly slows down the development process.

```bash
# Dependency checks
npm ci                   # Reproduce package-lock.json in a clean checkout
npm audit                # Check the full dependency tree
npm audit --omit=dev     # Check production dependencies

# Development
npm run dev              # Start dev server (port 3000)
npm run dev:turbo        # Start dev server with Turbopack (faster)

# ANAE logo
npm run logos            # Check /og, export the white SVG, PNGs, ICO and refresh watermarks and social previews
npm run share-images     # Rebuild 1200×630 article JPEGs from the current WebP covers
npm run watermark -- health-card-spain  # Refresh selected covers only, using article slugs

# Build & Production
npm run build            # Production build
npm run start            # Start production server

# Linting
npm run lint             # Run ESLint (next/core-web-vitals + next/typescript)
```

Note: This project does not have a test suite configured. If adding tests, use Vitest or Jest with React Testing Library.

## Project Structure

```
/
├── .env.example                    # Turnstile, SMTP, site URL and analytics env var templates
├── components.json                 # shadcn/ui config (new-york, neutral)
├── mdx-components.tsx              # Global custom MDX components (h1-h6, p, ul, ol, li, blockquote, pre, code, a, hr, table, img) with RTL support
├── next.config.ts                  # MDX + next-intl + security headers (HSTS, X-Frame-Options, CSP)
├── package.json                    # Node/npm versions, project dependencies and scoped npm overrides
├── package-lock.json               # Reproducible dependency tree for npm ci
├── tailwind.config.ts              # shadcn CSS vars, dark mode, typography, animate plugins; safelisted dynamic colors
├── tsconfig.json                   # strict mode, `@/*` → `./src/*` alias
├── content/
│   └── blog/
│       └── {slug}/                 # One folder per article
│           └── {locale}/           # ar/ en/ es/ fr/
│               └── index.mdx       # Article content with frontmatter
├── messages/
│   ├── ar.json                     # Arabic translations
│   ├── es.json                     # Spanish (primary/most complete)
│   ├── fr.json                     # French translations
│   └── en.json                     # English translations
├── scripts/
│   ├── generate-logos.mjs           # Sharp exports from the master color SVG, plus /og geometry check
│   ├── generate-share-images.mjs    # Sharp exports for article previews on social networks
│   └── watermark.mjs                # White SVG on blog WebPs, with optional article slugs
├── public/
│   ├── apple-touch-icon.png         # 180×180
│   ├── icon-192.png                 # 192×192
│   ├── icon-512.png                 # 512×512
│   ├── email/                       # signature-{ar,en,es,fr}.html use logo_color.png
│   └── images/
│       ├── blog/                   # Original artwork, cover.webp for the article and share.jpg for link previews
│       ├── flags/                  # Local 4:3 SVGs (dz, es, fr, us) and MIT license from flag-icons 7.9.0
│       ├── hero/                   # hero-av1.mp4, hero.mp4 (H.264 fallback), hero.webp (poster), hero.jpg
│       ├── home/                   # Homepage section images
│       ├── icons/                  # bizum-logo.svg, paypal-logo.svg, santander-icon.svg, santander-logo.svg
│       ├── logos/                  # logo_color.svg (master), logo.svg (white vector), logo_color.png (email signatures)
│       ├── og/                     # og-logo.png (static 1200×630 export)
│       └── screenshots/
└── src/
    ├── app/
    │   ├── favicon.ico             # Generated 16/32/48 px fallback, automatically linked by Next.js
    │   ├── layout.tsx              # Root layout: RTLProvider + inline script (RTL flash prevention) + Organization JSON-LD + Google Consent Mode v2 default script + Google Tag (GT-) async loader for GA4/Google Ads
    │   ├── globals.css             # Tailwind + shadcn CSS vars (light + dark) + [dir="rtl"] { direction: rtl }
    │   ├── not-found.tsx           # Global 404 (NextIntlClientProvider + Header is404 + Footer)
    │   ├── robots.ts               # Disallows /api/, /_next/, /admin/, /private/
    │   ├── sitemap.ts              # Auto-generates sitemap: static pages + blog slugs per locale
    │   ├── og/route.tsx            # Edge runtime renders the inline ANAE logo for the default 1200×630 OG image
    │   └── [locale]/
    │       ├── layout.tsx          # Locale layout: hasLocale check + NextIntlClientProvider + Header + Footer + CookieBanner
    │       ├── not-found.tsx       # Locale 404 → <NotFoundSection />
    │       ├── page.tsx            # Home page ("use client", HeroSection + 4 home sections)
    │       ├── about/
     │       │   ├── page.tsx        # About page (Server Component, HeroSection + MissionSection + ValuesSection + JoinSection)
    │       │   └── gallery/page.tsx # Gallery - "Coming Soon" page
    │       ├── article/
    │       │   └── [slug]/page.tsx # Blog post (MDXRemote, generateStaticParams, ReadingProgressBar, Article JSON-LD)
    │       ├── contact/page.tsx    # Server Component with ContactPage JSON-LD and localized success/error feedback after native POST
    │       ├── cookies/
    │       │   ├── page.tsx        # Cookies policy (Server Component, full i18n content, cookie inventory table, RevokeConsentButton)
    │       │   └── RevokeConsentButton.tsx # "use client"; revokes cookie consent from localStorage + calls gtag consent update
    │       ├── faq/page.tsx        # FAQ page (Server Component, FAQSection, FAQ JSON-LD)
    │       ├── privacy/page.tsx    # Privacy policy (Server Component)
    │   ├── resources/page.tsx  # Resources Directory page (Server Component); builds search index across all 4 locales; generates JSON-LD ItemList (schema.org types per category: GovernmentOffice, LegalService, MedicalOrganization, etc.); passes ssrContent (all resources grouped by category as <section>/<article>) to DirectorySection for Google indexing; hash-based category sync via DirectorySection
    │       └── contribute/page.tsx # Contribute page (Server Component, 4 sections)
    ├── app/api/
    │   └── contact/route.ts        # JSON and URL-encoded POST with rate limiting, validation, consent, Turnstile verification and SMTP
    ├── components/
    │   ├── CookieBanner.tsx        # "use client"; RGPD cookie consent banner; localStorage persistence; Google Consent Mode v2 gtag update; accept/reject buttons
    │   ├── RTLProvider.tsx         # "use client"; useLayoutEffect to set html dir + lang on pathname change
    │   ├── theme-provider.tsx      # next-themes ThemeProvider wrapper (not currently wired into any layout)
    │   ├── Header/
    │   │   ├── Header.tsx          # Composes TopBar + Navigation; accepts is404 prop
    │   │   ├── TopBar.tsx          # Fixed dark bar with social links, FAQ and four direct language buttons. Active flag enlarged with aria-pressed
    │   │   ├── Navigation.tsx      # "use client"; fixed nav (z-70); transparent on home hero, white on scroll; mobile hamburger; LanguageSelector; DonateButton
    │        │   └── AssociationDropdown.tsx # Radix DropdownMenu; links: /about, /about/gallery, /contribute
    │   ├── Hero/
    │   │   ├── HeroSection.tsx     # "use client"; fullscreen video hero, AV1 first with explicit codec, then H.264 fallback
    │   │   ├── BackgroundLayer.tsx # memo'd; <video autoPlay muted loop playsInline> + gradient overlay
    │   │   ├── HeroSummary.tsx
    │   │   ├── ScrollHint.tsx
    │   │   └── types.ts            # IconType, HeroStat, HeroCta, HeroCopy interfaces
    │   ├── Home/
    │   │   ├── WhatWeDoSection.tsx
    │   │   ├── CulturalEventsSection.tsx
    │   │   ├── RamadanIftarSection.tsx
    │   │   └── ServicesSection.tsx
    │   ├── Blog/
    │   │   ├── BlogCard.tsx        # Card with image, tags (Badge), title, description, meta; RTL-aware
    │   │   ├── BlogLayout.tsx      # prose prose-lg wrapper with RTL support; accepts isRTL prop
    │   │   ├── BlogConsularMap.tsx # "use client"; lazy wrapper (next/dynamic, ssr:false) for SpainConsularMap; skeleton loading state; wrapped in not-prose div; used in MDX via <BlogConsularMap />
    │   │   └── ReadingProgressBar.tsx # "use client"; fixed progress bar; MutationObserver + requestAnimationFrame
    │   ├── Contact/
    │   │   ├── ContactSection.tsx  # Controlled JSON submission, consent and translated feedback. Email fallback without JS
    │   │   └── TurnstileField.tsx  # Contact-only Cloudflare widget, expiry, retry and direct email fallback
    │   ├── Directory/
     │   │   ├── DirectorySection.tsx # "use client"; main layout for resources; accepts ssrContent?: ReactNode (hidden via JS at mount for SEO); initialises activeCategory from window.location.hash; syncs hash on category change; handles popstate for browser back/forward; renders SpainConsularMap when activeCategory === 'consulates' and no search query
│   │   ├── DirectorySectionClient.tsx # Thin "use client" wrapper that imports DirectorySection; allows resources/page.tsx (Server Component) to pass ssrContent ReactNode across the server/client boundary
     │   │   ├── CategorySidebar.tsx # "use client"; sidebar with active state and counts; no "all" filter — first category is 'consulates'; ICON_MAP includes FileCheck, HandHeart, Languages, Landmark, FileText, Scale, HeartPulse, GraduationCap, Briefcase, Plane, Users, Building2, Home, Stamp
    │   │   ├── SpainConsularMap.tsx # "use client"; interactive SVG map of Spain's 3 Algerian consular zones (Madrid/Barcelona/Alicante); hover tooltips; legend with source links; i18n via directory.consularMap; SVG paths generated from es-atlas IGN TopoJSON; viewBox 0 0 750 600; includes Baleares inset, Ceuta, Melilla; uses usePathname from next/navigation (not @/i18n/navigation) for RTL detection
    │   │   └── ResourceCard.tsx    # "use client"; card displaying individual resource
    │   ├── FAQ/
    │   │   └── FAQSection.tsx      # "use client"; accordion via useState; uses t.raw() for categories
    │   ├── Footer/
    │   │   └── Footer.tsx          # "use client" (usePathname for RTL); 4-column grid; social links reversed in RTL
    │   ├── NotFound/
    │   │   └── NotFoundSection.tsx # "use client"; 404 with home button
    │   ├── About/
    │   │   ├── HeroSection.tsx     # title + intro, white background, no stats/badge
    │   │   ├── MissionSection.tsx  # 3 cards (Palette/Users/CalendarClock), Contribute-style card layout, 3-column grid
    │   │   ├── ValuesSection.tsx   # title + description paragraph, white background
    │   │   └── JoinSection.tsx     # 2 CTAs: /contribute (primary btn) + /contact (outline btn)
     │   └── Contribute/
     │       ├── DonationSection.tsx # "use client"; impact cards + payment methods (SEPA/PayPal/Bizum) with copy buttons
     │       ├── HeroSection.tsx
     │       ├── MissionSection.tsx
     │       ├── OtherWaysToHelpSection.tsx
     │       └── TestimonialsSection.tsx # "use client"; infinite auto-scroll carousel with scale effect; data from src/data/testimonials.ts
    ├── components/ui/
    │   ├── badge.tsx               # shadcn Badge
    │   ├── button.tsx              # shadcn Button
    │   ├── card.tsx                # shadcn Card
    │   ├── dropdown-menu.tsx       # shadcn DropdownMenu
    │   ├── input.tsx               # shadcn Input
    │   ├── DonateButton.tsx        # "use client"; animated green button → opens DonationModal
    │   ├── DonationModal.tsx       # "use client"; createPortal to body (z-100); PayPal/Bizum/SEPA; copy-to-clipboard
    │   ├── CountryFlag.tsx         # Decorative local SVG for the language controls and footer
    │   └── LanguageSelector.tsx    # Globe menu with shared language names and flags, handles 404 case
    ├── data/
    │   ├── directory.ts            # Static resource directory data (categories and resources)
    │   ├── languages.ts            # Shared locale order, native names and flag codes
    │   ├── spainMapData.ts         # SVG path data for Spain's autonomous communities used by SpainConsularMap; consular zone assignments (embassy/barcelona/alicante)
    │   └── testimonials.ts         # Static testimonials data with lang + dir fields (fr/ar/es)
    ├── i18n/
    │   ├── routing.ts              # defineRouting: locales ['ar','es','fr','en'], defaultLocale 'es'
    │   ├── request.ts              # getRequestConfig: loads messages/{locale}.json
    │   └── navigation.ts          # createNavigation exports: Link, redirect, usePathname, useRouter, getPathname
    ├── lib/
    │   ├── turnstile.ts            # Server-only site key selection and Siteverify validation
    │   ├── utils.ts                # cn() = twMerge(clsx(...))
    │   ├── blog/
    │   │   ├── index.ts            # Re-exports from mdx.ts + types.ts
    │   │   ├── mdx.ts              # getAllPosts, getPostBySlug, getAllTags, getPostsByTag, getAllSlugs, getRecentPosts; readingTime @ 200 wpm; sorted by date desc
    │   │   └── types.ts            # BlogPostMetadata, BlogPost, BlogPostSummary interfaces
    │   ├── constants/
    │   │   └── socialLinks.tsx     # SOCIAL_LINKS array (Facebook/YouTube/Instagram/TikTok/WhatsApp) + custom SVG icons; CONTACT_INFO object
    │   ├── hooks/
    │   │   └── useIsHomePage.ts    # "use client"; matches pathname === '/' or /^\/[a-z]{2}$/
    │   ├── metadata/
    │   │   └── index.ts            # generateMetadata(), generateOrganizationJsonLd(), generateArticleJsonLd(), generateFAQJsonLd(), generateContactPageJsonLd()
    │   └── utils/
    │       ├── navigationStyles.ts # getNavBackgroundClasses, TextClasses, LinkClasses, etc. — all take {is404, isHomePage, scrolled}
    │       ├── rateLimit.ts        # In-memory IP rate limiter: 5 req/15min; getClientIP() checks x-forwarded-for + x-real-ip; optional namespace param for per-route isolation
    │       └── sanitizeHtml.ts     # sanitizeHtml() (escapes &<>"') + sanitizeEmailContent() (trim + maxLength)
    └── middleware.ts               # Custom Accept-Language detection for root '/'; falls back to next-intl middleware
```

## Code Style Guidelines

### Comments

- **NO unnecessary comments**: Do not add comments to explain what the code does
- Code should be self-explanatory through clear naming and structure
- Only add comments for complex business logic or non-obvious workarounds
- Never add comments like `// Logo section`, `// Handle click`, etc.

### TypeScript

- **Strict mode enabled** - No implicit any, strict null checks
- Use explicit types for function parameters and return values
- Use interfaces for object shapes, types for unions/primitives
- Import types with `type` keyword: `import type { Metadata } from 'next'`

```typescript
// Good
interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  // ...
}
```

### Imports

- Use path aliases: `@/components`, `@/lib`, `@/lib/utils`
- Order: React/Next.js, external packages, internal modules, types
- Group imports logically with blank lines between groups

```typescript
import { NextRequest, NextResponse } from 'next/server';

import { useTranslations } from 'next-intl';
import { CalendarClock, HeartHandshake } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import type { HeroStat } from '@/components/Hero/types';
```

### Naming Conventions

- **Components**: PascalCase (`Header.tsx`, `HeroSection.tsx`)
- **Utilities**: camelCase (`utils.ts`, `rateLimit.ts`)
- **Config files**: kebab-case (`next.config.ts`, `tailwind.config.ts`)
- **Translation files**: lowercase locale (`ar.json`, `es.json`)
- **Translation keys**: Nested, semantic (`nav.home`, `seo.homepage.title`)

### Naming Conventions for Data Files

- Static data lives in `src/data/` (e.g., `testimonials.ts`)
- Shared constants live in `src/lib/constants/` (e.g., `socialLinks.ts`)
- Custom hooks live in `src/lib/hooks/` (e.g., `useIsHomePage.ts`)

### Component Patterns

- Use `"use client"` directive only when needed (hooks, interactivity)
- Default exports for page components and main components
- Named exports for utilities and UI components
- Use React.forwardRef for UI primitives
- Use `React.memo` for expensive components (e.g., `BackgroundLayer.tsx`)

### Styling with Tailwind CSS

- Use `cn()` utility for conditional classes (from `@/lib/utils`)
- Use CSS variables for theming: `bg-background`, `text-foreground`
- Use semantic color tokens: `primary`, `secondary`, `muted`, `destructive`
- Dynamic class names that Tailwind cannot statically detect (e.g., `hover:text-blue-500`) must be added to the `safelist` in `tailwind.config.ts`

## Internal Navigation (Critical)

**Always use `Link`, `useRouter`, `redirect`, and `usePathname` from `@/i18n/navigation`** for internal links — it handles locale prefixing automatically.

```typescript
// CORRECT — locale-aware navigation
import { Link, usePathname, useRouter } from '@/i18n/navigation';

// INCORRECT — bypasses locale prefixing
import Link from 'next/link';
import { usePathname } from 'next/navigation';
```

**Exception**: Use `usePathname` from `next/navigation` (raw pathname) only when checking the current locale for RTL detection (e.g., `pathname.startsWith('/ar')`).

## RTL Support (Critical)

Arabic locale requires full RTL support. The system operates on three layers:

### Layer 1 — Inline Script (Flash Prevention)
The root `app/layout.tsx` includes an inline `<script>` that sets `dir` and `lang` on `<html>` before hydration to prevent layout flash.

### Layer 2 — RTLProvider Component
`src/components/RTLProvider.tsx` uses `useLayoutEffect` to update `html[dir]` and `html[lang]` on every route change. It reads the pathname and sets `dir="rtl"` for `/ar/*` routes.

### Layer 3 — Tailwind RTL Classes
```tsx
// Horizontal spacing — ALWAYS add rtl:space-x-reverse
<div className="flex items-center space-x-3 rtl:space-x-reverse">

// Flex direction reversal
<div className="flex flex-row rtl:flex-row-reverse">

// Text alignment
<p className="text-left rtl:text-right">
```

### RTL Array Order
When social link arrays are rendered with `rtl:space-x-reverse`, reverse the array for Arabic to maintain visual order:
```typescript
const links = isRTL ? [...SOCIAL_LINKS].reverse() : SOCIAL_LINKS;
```

### CSS Logical Properties in MDX
Use CSS logical properties in `mdx-components.tsx` for RTL-compatible spacing:
- `ms-6` instead of `ml-6`
- `ps-6` instead of `pl-6`
- `border-s-4` instead of `border-l-4`

### Phone Numbers and LTR Strings in Arabic Content (Critical)

In RTL context, the Unicode bidi algorithm reverses LTR sequences like phone numbers, causing `+34 915 629 705` to render as `705 629 915 34+`. **Always wrap phone numbers (and any LTR-only string) in Unicode LTR embedding markers** in Arabic MDX/text content:

```
‪+34 915 629 705‬
```

The invisible characters are `U+202A` (LEFT-TO-RIGHT EMBEDDING) before and `U+202C` (POP DIRECTIONAL FORMATTING) after the number. This applies to:
- Phone numbers (`+34 ...`)
- Any numeric sequence that must read left-to-right inside RTL text

For Bizum, keep `dir="ltr"` on the standalone phone number in both layouts of `DonationModal.tsx` and in `DonationSection.tsx`. Keep the number inside LTR embedding markers in both `donation.methods.bizum.details.phone` and the Arabic FAQ. Verify that the visible digit order matches the copy action.

Test all components with Arabic locale (`/ar/*`) to verify RTL layout.

## Internationalization (i18n)

### Using Translations

```typescript
// Client components
import { useTranslations } from 'next-intl';
const t = useTranslations('namespace');
return <h1>{t('key')}</h1>;

// Server components / metadata
import { getTranslations } from 'next-intl/server';
const t = await getTranslations({ locale, namespace: 'seo.home' });

// Raw structured data (arrays/objects)
const categories = t.raw('faq.categories');
```

### Existing i18n Namespaces

All 4 locale files (`messages/{ar,es,fr,en}.json`) contain these namespaces:

| Namespace | Contents |
|---|---|
| `language` | `name` (native language name) |
| `nav` | `home`, `association.{title,about,gallery,contribute}`, `contact`, `resources`, `donate`, `contribute` |
| `hero` | `badge`, `headline`, `subheadline`, `primaryCta`, `secondaryCta`, `summaryCta`, `scrollHint`, `stats.{years,initiatives,volunteers}` |
| `location` | `city`, `country` |
| `footer` | `description`, `quickLinks`, `contact`, `legal`, `copyright`, `registration`, `taxId`, `developedBy` |
| `donation` | `title`, `subtitle`, `methods.{paypal,bizum,sepa}`, `close`, `secure`, `transparency` |
| `contact` | `title`, `subtitle`, `info.{email,phone,whatsapp,address}`, `social`, `form.{fields,placeholders,consent,submit,sending,success,error,verificationFallback,verificationError}` |
| `blog` | `title`, `description`, `noPosts`, `minRead` |
| `notFound` | `title`, `subtitle`, `description`, `actions.home` |
| `about` | `title`, `intro`, `mission.{title,description,points}`, `values`, `join` |
| `gallery` | `title`, `description`, `comingSoon.{title,description,photos,videos,events}` |
| `home.sections` | `whatWeDo`, `culturalEvents`, `ramadanIftar`, `services` |
| `privacy` | `title`, `intro`, `sections.{controller,dataCollected,purposes,recipients.turnstile,transfers.{cloudflare,cloudflarePrivacy},...}` |
| `cookies` | `title`, `intro`, `sections.{whatAre,types,purpose,...}` |
| `cookieBanner` | `message`, `accept`, `reject` |
| `contribute` | `hero`, `mission`, `testimonials`, `donation.{amounts,currency,payment,...}`, `otherWays` |
| `faq` | `title`, `intro`, `categories.{about,donations,volunteering,beneficiaries,contact}` |
| `directory` | `title`, `subtitle`, `suggestResource`, `suggestDescription`, `searchPlaceholder`, `loadMore`, `loadMoreCount`, `readGuide`, `guideComingSoon`, `comingSoon`, `filters.*`, `categories.*`, `resources.*`, `noResults`, `resourceCount`, `consularMap.{title,subtitle,embassy,consulateBarcelona,consulateAlicante,canariasNote,regions.*,mission.{embassy,barcelona,alicante}.{name,regions}}` |
| `seo.home` | `title`, `description`, `keywords`, `imageAlt` |
| `seo.about` | `title`, `description`, `keywords`, `imageAlt` |
| `seo.contact` | `title`, `description`, `keywords`, `imageAlt` |
| `seo.faq` | `title`, `description`, `keywords`, `imageAlt` |
| `seo.privacy` | `title`, `description`, `keywords`, `imageAlt` |
| `seo.cookies` | `title`, `description`, `keywords`, `imageAlt` |
| `seo.gallery` | `title`, `description`, `keywords`, `imageAlt` |
| `seo.contribute` | `title`, `description`, `keywords`, `imageAlt` |
| `seo.resources` | `title`, `description`, `keywords`, `imageAlt` |

### Translation Quality — Research Before Translating (IMPORTANT)

Before translating any content into Arabic, French, Spanish, or English — especially domain-specific terms (administrative, legal, medical, consular) — you MUST first do a web search to verify the correct, officially used terminology in the target language. Never rely on generic or literal translations.

Examples of what to verify:
- **Administrative/consular terms**: Search for how official Algerian consulates or government sites phrase the term (e.g. `"مستخرج رسم الولادة" site:interieur.gov.dz` vs `"شهادة الميلاد"`)
- **Legal terms**: Look up the term on official Spanish/French/Algerian government portals
- **Medical/social terms**: Verify against official terminology used by health authorities in the target country

Use `tavily_tavily_search`, `google_search`, or `context7_query-docs` to confirm the correct term before writing it. If multiple terms are in common use, prefer the one used by the official authority (embassy, consulate, ministry).

### Cleanup and Maintenance (IMPORTANT)
**Whenever you delete code, components, or entire features**, you MUST proactively search the project to check if the removed code was using any translation keys. If it was, you must immediately delete those unused keys from ALL locale JSON files (`messages/*.json`) to keep the codebase clean.

## SEO Metadata (Mandatory for New Pages)

Every page in `/src/app/[locale]/*/page.tsx` MUST have metadata. The `generateSEOMetadata()` function generates Open Graph, Twitter Cards, hreflang, and canonical URLs automatically.

```typescript
import { generateMetadata as generateSEOMetadata, type Locale } from '@/lib/metadata';
import { getTranslations } from 'next-intl/server';
import type { Metadata } from 'next';

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'seo.pageName' });

  return generateSEOMetadata({
    locale: locale as Locale,
    title: t('title'),
    description: t('description'),
    keywords: t('keywords'),
    path: '/page-path',
    image: '/og',
    imageAlt: t('imageAlt'),
    type: 'website', // or 'article' for blog posts
  });
}
```

### Blog Article Metadata

```typescript
return generateSEOMetadata({
  locale: locale as Locale,
  title: post.title,
  description: post.description,
  path: `/article/${slug}`,
  image: post.image,
  imageAlt: post.title,
  type: 'article',
  author: post.author,
  publishedTime: post.date,
});
```

### Add SEO translations in all 4 language files

```json
{
  "seo": {
    "pageName": {
      "title": "Page Title (50-60 chars)",
      "description": "Engaging description (150-160 chars)",
      "keywords": "keyword1, keyword2, keyword3",
      "imageAlt": "Image description"
    }
  }
}
```

### Page Title Convention (Mandatory)

All page titles MUST follow the `ANAE - {Page Name}` format — `ANAE` first, then a dash, then the localized page name. This applies to every locale and every page.

```
ANAE - Contacto              ✅ correct
ANAE - Contact               ✅ correct
ANAE - اتصل بنا              ✅ correct

Contacto - ANAE              ❌ wrong (ANAE not first)
Contact - ANAE | Get in Touch ❌ wrong (ANAE not first, extra suffix)
ANAE | Contact               ❌ wrong (use dash, not pipe)
```

For blog articles, prepend `ANAE - ` to the article title in code (not in frontmatter):
```typescript
const fullTitle = `ANAE - ${post.title}`;
```

### Metadata Checklist
Before creating a new page, ensure:
- [ ] `generateMetadata()` function implemented
- [ ] SEO translations added in all 4 languages (ar, es, fr, en)
- [ ] Title follows the `ANAE - {Page Name}` convention in all 4 locales
- [ ] Title is 50-60 characters
- [ ] Description is 150-160 characters
- [ ] Keywords are relevant and specific
- [ ] Open Graph image specified (`imageAlt` included)
- [ ] Path matches the route
- [ ] `type` is correct (`website` or `article`)

## JSON-LD Structured Data

Use the utility functions from `@/lib/metadata` to add structured data. JSON-LD is already implemented on:
- **Root layout** (`app/layout.tsx`): Organization JSON-LD (always present)
- **Blog posts** (`[slug]/page.tsx`): Article JSON-LD
- **FAQ page**: FAQ JSON-LD
- **Contact page**: ContactPage JSON-LD

### How to add JSON-LD to a page

```tsx
import { generateFAQJsonLd } from '@/lib/metadata';

export default async function Page({ params }: PageProps) {
  const jsonLd = generateFAQJsonLd(faqData);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {/* Page content */}
    </>
  );
}
```

Available functions: `generateOrganizationJsonLd()`, `generateArticleJsonLd()`, `generateFAQJsonLd()`, `generateContactPageJsonLd()`.

## Blog System

### Content Structure

Blog articles follow this directory structure:
```
content/blog/
└── {slug}/           # e.g., bizum-guide/
    ├── ar/
    │   └── index.mdx
    ├── en/
    │   └── index.mdx
    ├── es/
    │   └── index.mdx
    └── fr/
        └── index.mdx
```

The same slug is used across all locales; language is determined by the subdirectory.

### Blog Article Edits — All Locales (Critical)

**Any content modification requested for a blog article must be applied to all 4 locale versions** (`ar/`, `es/`, `fr/`, `en/`) — even if the user only mentions one language. The 4 locale files must always stay in sync in terms of structure, data accuracy, and content. Translate the change appropriately for each locale. For Arabic, remember to apply LTR embedding markers to phone numbers and other LTR-only strings (see RTL section above).

### Blog Article Consistency — Cross-Article Coherence (Critical)

Before writing or editing any blog article, **read the existing articles in the same domain** to ensure consistency of terminology, phrasing, and document naming across all content. For example:

- If an existing article uses "certificat de domicile" for the empadronamiento, all new/edited articles must use the same term
- If an existing article uses "récépissé de renouvellement" for the resguardo de renovación, all new/edited articles must use the same term
- Spanish administrative terms (NIE, empadronamiento, resguardo de renovación, DNI, etc.) must be translated consistently and must **not appear untranslated** in FR, EN, or AR versions
- Document lists, case structures, and section patterns established in existing articles should be reused as templates when creating new articles of the same type

### Frontmatter Fields

```yaml
---
title: "Article title"
description: "Article description"
date: "2024-01-15"          # Publication date — set once, never change
updatedAt: "2024-06-10"     # Last meaningful update — optional, add when content changes
author: "Author Name"
image: "/images/blog/article-image.jpg"  # optional
tags: ["tag1", "tag2"]                   # optional
draft: false                              # optional, defaults to false
locale: "es"                             # must match directory
---
```

### Updating Articles (`updatedAt` workflow)

Articles that evolve over time (e.g., consular guides, administrative info) use the `updatedAt` frontmatter field to signal content freshness to both readers and search engines.

**Rules:**
- `date` — the original publication date. **Never change it.** It is used as `datePublished` in the Article JSON-LD.
- `updatedAt` — set or update **manually** when making a meaningful content change (new fees, new documents required, corrected information, etc.). It is used as `dateModified` in the Article JSON-LD and displayed in the UI with a `RefreshCw` icon.
- Do **not** update `updatedAt` for typo fixes, style tweaks, or minor rephrasing — this would send a false freshness signal to Google.

**Workflow (with Dokploy):**
1. Modify the MDX content in all relevant locale files
2. Update `updatedAt: "YYYY-MM-DD"` in the frontmatter of all 4 locale files
3. Commit and push → Dokploy triggers a new build → Next.js regenerates the static page with the new date

**What gets updated automatically on rebuild:**
- `dateModified` in the Article JSON-LD (`<script type="application/ld+json">`)
- `article:modified_time` in Open Graph meta tags
- The "Updated on" badge displayed in the article header UI

### Blog Utilities (`src/lib/blog/mdx.ts`)

- `getAllPosts(locale)` — returns all published posts for a locale, sorted by date desc
- `getPostBySlug(slug, locale)` — returns a single post with full MDX content
- `getAllSlugs()` — returns all slugs for `generateStaticParams`
- `getAllTags(locale)` — returns all unique tags
- `getPostsByTag(tag, locale)` — returns posts filtered by tag
- `getRecentPosts(locale, count)` — returns N most recent posts
- Reading time is calculated at 200 words per minute

### Static Params and Arabic Slugs

```typescript
export async function generateStaticParams() {
  const slugs = getAllSlugs();
  return locales.flatMap((locale) =>
    slugs.map((slug) => ({
      locale,
      slug: encodeURIComponent(slug), // Required for Arabic slugs
    }))
  );
}
```

### Custom MDX Components

`mdx-components.tsx` (root) provides styled versions of all HTML elements with RTL support using CSS logical properties (`ms-`, `ps-`, `border-s-`).

## API Routes

### Contact Form (`/api/contact`)

- **Method**: POST only
- **JavaScript** sends `application/json` to `/api/contact` and expects a JSON response.
- **Native HTML** sends `application/x-www-form-urlencoded` to `/api/contact?locale={locale}`. A 303 redirects to the localized contact page with `?status=success#contact-result` or `?status=error#contact-result`. Validate the locale against the routing configuration and fall back to Spanish. Never put contact fields or raw errors in URLs.
- Reject unsupported content types with 415 and reject submissions marked cross-site by the browser. Both supported formats share the same validation and SMTP path.
- **Turnstile**: Both formats require a single cf-turnstile-response. Validate on the server before SMTP. Require success, action contact and the hostname from NEXT_PUBLIC_SITE_URL or its www alias. Return 403 on rejection and 503 on service failure for JSON. Never bypass verification if keys are absent.
- **Rate limiting**: 5 requests per 15 minutes per IP
- **Input sanitization**: Trim and limit name, subject and message. Accept a single mailbox with a dot-atom local part (up to 64 ASCII characters) and a dotted domain. Check the 254-character limit before and after converting internationalized domains to ASCII. Keep the validated Reply-To address separate from the escaped HTML text and encoded mailto link.
- **Consent validation**: Require a boolean `true` for JSON or one `consent=true` field for native HTML.
- **Transport**: Nodemailer 10 via SMTP with bundled types. Port 465 uses implicit TLS and port 587 requires STARTTLS before authentication. Both verify certificates and require TLS 1.2 or newer. Allow 10 seconds for connection setup, 5 seconds for the greeting and 30 seconds of socket inactivity. Test both ports against a local SMTP server with valid and untrusted certificates, including refusal of STARTTLS on 587.

### Form Handling Pattern

Use ContactSection.tsx as the reference. Keep the submit button disabled until Turnstile returns a token. Clear expired tokens and remount the widget after each submission because tokens are single-use. Keep the message on failure. Provide direct email contact if the script fails or JavaScript is unavailable.

Test with Cloudflare's public dummy keys in an isolated environment. The dummy success response uses example.com and omits the action. Simulate valid and invalid Siteverify responses in the test harness to exercise host and action checks. Keep production credentials and test artifacts outside Git.

## Security

### Rate Limiting

`src/lib/utils/rateLimit.ts` — in-memory limiter, 5 requests per 15 minutes per IP. The `getClientIP()` function checks `x-forwarded-for` and `x-real-ip` headers.

### Input Sanitization

Always sanitize user input before processing:

```typescript
import { sanitizeHtml, sanitizeEmailContent } from '@/lib/utils/sanitizeHtml';

const cleanName = sanitizeHtml(rawName);           // Escapes &, <, >, ", '
const cleanMessage = sanitizeEmailContent(rawMsg); // trim + maxLength
```

### Security Headers

Configured in `next.config.ts`:
- HSTS (2 years)
- X-Frame-Options: DENY
- X-Content-Type-Options: nosniff
- Content-Security-Policy (report-only)

### Error Handling

- Use try/catch for all async operations
- Return appropriate HTTP status codes in API routes
- Log errors in development only (`process.env.NODE_ENV === 'development'`)
- Never expose sensitive error details to clients

## Environment Variables

Defined in `.env.example`:

```bash
# Site
NEXT_PUBLIC_SITE_URL=https://asociacionanae.org

# Google Tag (gtag.js loader — the container that serves both GA4 and Ads)
NEXT_PUBLIC_GT_ID=GT-XXXXXXXXXXXX    # Google Tag ID (starts with GT-)

# Google Analytics 4
NEXT_PUBLIC_GA_ID=G-XXXXXXXXXX        # GA4 Measurement ID (starts with G-)

# Google Ads Conversion Tracking
NEXT_PUBLIC_GADS_ID=AW-XXXXXXXXXXX   # Google Ads Conversion ID (starts with AW-)

# Cloudflare Turnstile (contact form, set both in the running Next.js server)
NEXT_PUBLIC_TURNSTILE_SITE_KEY=   # Public key for ANAE
TURNSTILE_SECRET_KEY=            # Server only, never expose to the client

# SMTP (Contact form)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465              # 465 = implicit TLS, 587 = mandatory STARTTLS
SMTP_USER=your@email.com   # Sender email / Gmail account
SMTP_PASS=your-app-password # Gmail App Password (not account password)
CONTACT_TO_EMAIL=recipient@email.com # Where contact form emails are delivered

# SEO (optional)
NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION=your-verification-code
```

## Z-Index Architecture

| Layer | Z-Index | Component |
|---|---|---|
| Donation Modal | z-100 | `DonationModal.tsx` |
| TopBar | z-80 | `TopBar.tsx` |
| Navigation | z-70 | `Navigation.tsx` |

## Design Philosophy

- **NO startup/tech-style design**: Avoid modern tech aesthetics, minimalist gradients, neon colors
- Prefer traditional, professional, culturally appropriate designs that reflect the association's values
- Use warm, welcoming colors and classic layouts suitable for a cultural association
- Avoid flashy animations or overly trendy design patterns

## Accessibility

- Use semantic HTML elements (`<nav>`, `<main>`, `<article>`, `<section>`, etc.)
- Include proper ARIA attributes where needed (`aria-label`, `aria-expanded`, `aria-hidden`)
- Ensure all interactive elements are keyboard-navigable
- Provide `alt` text for all images

## Social Links Sync (Critical)

`src/lib/constants/socialLinks.tsx` is the **single source of truth** for all social network links and contact info. Any change — adding, removing, or updating a social network — MUST be applied consistently across **every** location where social links appear:

| Location | What to update |
|---|---|
| `src/lib/constants/socialLinks.tsx` | Add/remove/update the entry in `SOCIAL_LINKS`; add custom SVG icon component if needed |
| `src/components/Header/Navigation.tsx` | Verify social links render correctly |
| `src/components/Footer/Footer.tsx` | Verify social links render correctly |
| `src/components/ui/DonationModal.tsx` | Update if social links appear there |
| `public/email/signature-anae.html` | Add/remove the `<td>` block with the icon `<img>` and correct URL |
| `public/images/icons/social/` | Add PNG files: `{network}.png` (26×26) and `{network}@2x.png` (52×52) |

### Icon style convention

All social icons in the TopBar use **outline/stroke style** to match Lucide React icons. When adding a new network:
- Prefer a Lucide icon if one exists
- Otherwise, define a custom SVG component with `stroke="currentColor"` and `strokeWidth="1.5"` directly in `socialLinks.tsx`
- Never use filled/gras icons from react-icons (they appear visually heavier than the rest)

### Hover color convention

Each entry in `SOCIAL_LINKS` carries its own `hoverColor` field. Use the network's brand color:
- Standard Tailwind classes (e.g. `hover:text-blue-500`) must be added to the `safelist` in `tailwind.config.ts`
- Arbitrary values (e.g. `hover:text-[#69C9D0]`) do NOT need safelisting

### Adding a new social network — checklist

- [ ] Add entry to `SOCIAL_LINKS` in `src/lib/constants/socialLinks.tsx` with `href`, `icon`, `hoverColor`, `label`
- [ ] If no Lucide icon exists, add a custom SVG outline component in the same file
- [ ] If `hoverColor` uses a standard Tailwind class, add it to the safelist in `tailwind.config.ts`
- [ ] Generate `{network}.png` and `{network}@2x.png` in `public/images/icons/social/` (brand color, outline style, 26×26 and 52×52 px)
- [ ] Add icon `<td>` block to `public/email/signature-anae.html` with the correct production URL
- [ ] Verify all render locations display the new icon correctly

### Removing a social network — checklist

- [ ] Remove entry from `SOCIAL_LINKS` in `src/lib/constants/socialLinks.tsx`
- [ ] Remove its hover color class from the Tailwind safelist if it was added there
- [ ] Remove the `<td>` block from `public/email/signature-anae.html`
- [ ] Delete `{network}.png` and `{network}@2x.png` from `public/images/icons/social/`

## RGPD / GDPR Compliance (Critical)

The site is fully RGPD-compliant (Spanish AEPD regulations). This is a **custom implementation** — no third-party consent platforms (Cookiebot, OneTrust, etc.).

### Architecture

The consent system has 4 layers:

1. **Google Consent Mode v2 default** (`src/app/layout.tsx`): A single inline `<script>` in `<head>` initializes `dataLayer` and `gtag`, sets all consent signals to `denied` (with `wait_for_update: 500`), then calls `gtag('js', new Date())` and `gtag('config', ...)` for both GA4 and Google Ads. This ensures consent defaults are set before any config commands.

2. **gtag.js loader** (`src/app/layout.tsx`): A `<script async>` tag loads `gtag.js` from Google's CDN using the Google Tag container ID (`GT-`). This only loads the library — all configuration is done in the `<head>` inline script above.

3. **CookieBanner** (`src/components/CookieBanner.tsx`): Shown on first visit (checks `localStorage` for `cookie_consent`). On accept, calls `gtag('consent', 'update', { analytics_storage: 'granted', ad_storage: 'granted', ... })`. On reject, sets all to `denied`. Persists choice in `localStorage`.

4. **RevokeConsentButton** (`src/app/[locale]/cookies/RevokeConsentButton.tsx`): On the cookies policy page, allows users to revoke previously given consent. Clears `localStorage` and calls `gtag('consent', 'update', ...)` with all signals set back to `denied`.

### Content Security Policy

Cloudflare Turnstile requires https://challenges.cloudflare.com in script-src and frame-src. Load its script only on the contact page. Google Analytics 4, Google Ads, and Google Tag Manager domains are whitelisted in the CSP in `next.config.ts` (currently in report-only mode). Source: [Google's official CSP guide](https://developers.google.com/tag-platform/tag-manager/csp):
- `script-src`: `https://www.googletagmanager.com`, `https://www.google-analytics.com`, `https://googleads.g.doubleclick.net`, `https://www.googleadservices.com`, `https://www.google.com`
- `connect-src`: `https://www.google-analytics.com`, `https://analytics.google.com`, `https://region1.google-analytics.com`, `https://www.googletagmanager.com`, `https://www.google.com`, `https://googleads.g.doubleclick.net`, `https://www.googleadservices.com`, `https://pagead2.googlesyndication.com`
- `img-src`: `https://www.googletagmanager.com`, `https://www.google-analytics.com`, `https://googleads.g.doubleclick.net`, `https://www.google.com`, `https://google.com`
- `frame-src`: `https://bid.g.doubleclick.net`, `https://www.googleadservices.com`

### Contact Form Consent

The contact form (`ContactSection.tsx`) includes a required checkbox with `name="consent"` and `value="true"`. Keep `method="post"` and the explicit API action on the HTML form to prevent form data appearing in URLs. Without JavaScript, offer a direct email link. Both submission formats require consent and Turnstile verification before sending mail.

### Legal Pages

- **Cookies policy** (`/cookies`): Includes full cookie inventory table (6 cookies: `cookie_consent`, `_ga`, `_ga_*`, `_gid`, `_gcl_au`, `_gac_*`) with owner, type, purpose, and duration for each.
- **Privacy policy** (`/privacy`): Describes Cloudflare Turnstile verification and possible international processing. Includes Google LLC as data recipient, EU-US Data Privacy Framework for international transfers, analytics data retention (14 months), right to withdraw consent (Art. 7(3)), and right to file AEPD complaint (Art. 13(2)(d)).

### RGPD Checklist for New Features

When adding any feature that collects, processes, or stores user data:
- [ ] Identify the legal basis (consent, legitimate interest, legal obligation)
- [ ] Update the privacy policy (`messages/*.json` under `privacy.sections.*`) in all 4 locales
- [ ] If cookies are involved, add them to the cookie inventory table (`cookies.sections.cookieTable.cookies.*`) in all 4 locales
- [ ] If third-party services are involved, add them to the transfers section and update CSP in `next.config.ts`
- [ ] If consent is required, ensure it is collected **before** data processing begins
- [ ] Ensure data can be deleted upon user request (right to erasure)

## Best Practices

1. **RTL First**: Always consider RTL when building new components — test `/ar/*` pages
2. **SEO Mandatory**: Every new page MUST have complete metadata + SEO translations in 4 languages
3. **Title Convention**: Every page title MUST follow `ANAE - {Page Name}` format in all 4 locales — never `Page - ANAE`, never with pipes
4. **i18n Navigation**: Always use `Link`, `useRouter`, `redirect` from `@/i18n/navigation`
5. **Routes in English**: All route paths (URL segments) MUST be in English regardless of locale — e.g., `/contribute`, `/about`, `/article`, `/contact`. Never translate URL slugs into other languages
6. **No Startup/Tech Design**: Avoid startup-like or tech-style aesthetics
7. **Consistent RTL Spacing**: Use `rtl:space-x-reverse` for all horizontal spacing
8. **Translation Cleanup**: Delete unused translation keys from all 4 locale files when removing code
9. **Semantic HTML**: Use proper HTML elements for accessibility
10. **Semantic Translation Keys**: Use descriptive, nested keys (`nav.home` not `text1`)
11. **Server vs Client Components**: Pages are Server Components; interactive sections are `"use client"`
12. **Performance**: Use `React.memo` for expensive render-heavy components
13. **Structured Data**: Add JSON-LD when applicable (FAQ, Contact, Articles)
14. **Static Data**: Put static arrays/objects in `src/data/` or `src/lib/constants/`
15. **Navigation Styles**: Extract nav style logic to `src/lib/utils/navigationStyles.ts`
16. **Accessibility**: Include proper ARIA attributes and semantic HTML
17. **Social Links Sync**: Any social network change MUST be applied everywhere — see the Social Links Sync section above
18. **AGENTS.md Maintenance**: After any significant change (new feature, new component, new API route, architecture change, new dependency), you MUST update this `AGENTS.md` file to reflect the current state of the project. This includes updating the project structure tree, namespaces table, API routes section, environment variables, key files reference, and any relevant guidelines or checklists

## Key Files Reference

- `package.json` and `package-lock.json` — Keep the scoped overrides for Next.js → PostCSS 8.5.35, @tailwindcss/typography → postcss-selector-parser 6.1.6 and Tailwind CSS → Sucrase 3.35.1 in sync. Reassess them when updating the parent packages and verify both audits, the production build and article styling.
- `next.config.ts` — Next.js config with MDX and i18n plugins + security headers
- `tailwind.config.ts` — Tailwind with shadcn/ui theme + safelisted dynamic colors
- `mdx-components.tsx` — Custom MDX component renderers with RTL support
- `src/app/layout.tsx` — Root layout: inline RTL script + Organization JSON-LD + Google Consent Mode v2 default script + Google Tag (GT-) async loader for GA4/Google Ads
- `src/middleware.ts` — Accept-Language detection + next-intl i18n routing
- `src/i18n/routing.ts` — Locale configuration (`['ar','es','fr','en']`, default `'es'`)
- `src/data/languages.ts` — Maps each locale to its native name and country code. Use `CountryFlag` with local SVGs from `public/images/flags/` for consistent rendering across platforms. Keep the [flag-icons](https://github.com/lipis/flag-icons) license alongside the files.
- `src/i18n/navigation.ts` — Locale-aware `Link`, `useRouter`, `usePathname`, `redirect`
- `src/app/robots.ts` — Robots.txt generation
- `src/app/sitemap.ts` — Sitemap generation
- `public/images/logos/logo_color.svg` — Vector master for the scalable favicon (`sizes="any"`), Organization and article publisher metadata. The two uprights mirror across x = 93.76. The crescent and regular star share y = 136.35, with 3.5 units of clearance from the uprights.
- `src/app/og/route.tsx` — Keep the inline SVG paths, gradients and viewBox in sync with the master for the dynamic Edge preview.
- `scripts/generate-logos.mjs` — Run `npm run logos` after updating the master and /og. It checks all nine paths and the viewBox, then regenerates the white vector, icons, email PNG, static OG image and selected blog watermarks. Keep both standalone SVGs free of raster data.
- `scripts/watermark.mjs` — Without slugs this processes every cover. Use the scoped logo command for logo changes. Only the consular services and health card covers have the ANAE watermark. The current Bizum WebP uses different artwork from its old PNG.
- `src/components/CookieBanner.tsx` — RGPD cookie consent banner with Consent Mode v2
- `src/components/RTLProvider.tsx` — RTL detection + `html[dir]` management
- `src/lib/metadata/index.ts` — SEO metadata and JSON-LD. Increment `OG_LOGO_VERSION` when changing the logo because the /og PNG is cached as immutable. Open Graph and X use the same absolute image URL and localized alternative text. Keep the canonical page URL unversioned.
- `scripts/generate-share-images.mjs` — Run `npm run share-images` after changing an article cover. The article page uses the matching 1200×630 `share.jpg` for social previews if present, with the original image as fallback. Article content and JSON-LD keep the original cover. Verify the raw HTML head and image responses using social crawler user agents in all four locales.
- `src/lib/constants/socialLinks.tsx` — Shared social links and contact info
- `src/lib/utils/navigationStyles.ts` — Navigation color/style logic
- `src/lib/turnstile.ts` — Server-only validation for the contact form
- `src/lib/utils/rateLimit.ts` — In-memory rate limiter
- `src/lib/utils/sanitizeHtml.ts` — Input sanitization utilities
- `src/lib/blog/mdx.ts` — Blog content utilities
- `components.json` — shadcn/ui configuration
