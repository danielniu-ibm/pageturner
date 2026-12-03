# Pageturner Bookstore — 3-Minute Development Demo Script 🎬

**Project**: Pageturner (React + Vite + Tailwind CSS Responsive Bookstore)  
**Total Duration**: ~3 Minutes (180 Seconds)  
**Format**: Split-view demonstration with visual actions and voiceover narration.

---

## ⏱️ Timeline & Scene Breakdown

| Timestamp | Scene | Key Focus |
|---|---|---|
| **0:00 - 0:30** | **Scene 1: Introduction & Architecture** | Project vision, tech stack (React 19, Vite, Tailwind v4) |
| **0:30 - 1:00** | **Scene 2: Responsive UI & CSS Cover Art** | Mobile/Tablet/Desktop adaptive layouts, touch targets, hue covers |
| **1:00 - 1:40** | **Scene 3: Catalog Search, Filters & Cart** | Real-time search, category filters, interactive slide-out cart drawer |
| **1:40 - 2:20** | **Scene 4: Checkout Flow & Form Validation** | Field validation, instant error states, order confirmation |
| **2:20 - 2:45** | **Scene 5: Quality Assurance & Playwright Test** | 11 Vitest unit tests & automated 3-viewport responsive checks |
| **2:45 - 3:00** | **Scene 6: Summary & Future Roadmap** | Wrap-up, accessibility compliance, and GitHub repo |

---

## 📝 Detailed Script

### Scene 1: Introduction & Architecture (0:00 – 0:30)

- **Visual**:
  - Screen opens on the Pageturner Desktop Home page (`http://127.0.0.1:5174/`).
  - Smooth pan across the Hero banner: "Find your next favourite read", featured book carousels, and category pills.
  - Terminal overlay showing the development stack: React 19, Vite 8, Tailwind CSS 4, React Router 7.
- **Narration (Voiceover)**:
  > *"Welcome to the development showcase of Pageturner—a high-performance, modern online bookstore dedicated to timeless classic literature. Built from the ground up with React 19, Vite, and Tailwind CSS v4, our goal was to deliver a blazingly fast, accessible, and responsive shopping experience with zero external image dependencies."*

---

### Scene 2: Responsive UI & Procedural Cover Art (0:30 – 1:00)

- **Visual**:
  - Developer toggles browser DevTools responsive mode: transitions smoothly from Desktop (1280px) to Tablet (768px), and down to Mobile (375px).
  - Hover on book covers: show dynamic gradient styling generated from data `hue` properties in `Cover.jsx`.
  - Highlight touch target compliance (>= 44px/40px) on mobile menu toggles, cart buttons, and navigation links.
- **Narration (Voiceover)**:
  > *"Responsive design was a core requirement. Every page seamlessly adapts across desktop, tablet, and mobile viewports. Notice the book covers: they are procedurally generated using CSS HSL hue palettes, keeping our bundle tiny and eliminating broken image links. On mobile devices, all interactive elements strictly adhere to accessibility standards with touch targets of 40 pixels or larger."*

---

### Scene 3: Catalog Filtering, Search & Shopping Cart Flow (1:00 – 1:40)

- **Visual**:
  - Click on "All books" (`/books`).
  - Mobile view: Click the **Filters** button to reveal search input and category buttons. Select "Mystery", then sort by "Price: low to high".
  - Search for "holmes" in the top bar: real-time query immediately filters to *The Adventures of Sherlock Holmes* and *The Hound of the Baskervilles*.
  - Click **Add to Cart** on *The Time Machine*. The slide-out cart drawer smoothly animates from the right.
  - Increment quantity from 1 to 4: watch the subtotal update and the free-shipping indicator trigger at $35.
- **Narration (Voiceover)**:
  > *"In the catalog, users can filter by category, sort by price or rating, and search across titles, authors, and descriptions in real time. Adding books invokes our global Cart Context. The slide-out cart allows instant quantity adjustments, automatically calculates local tax, and dynamically tracks free shipping eligibility."*

---

### Scene 4: Checkout Flow & Form Validation (1:40 – 2:20)

- **Visual**:
  - Click **Checkout** link from the cart drawer, navigating to `/checkout`.
  - Click **Place order** immediately with empty fields: show instant client-side validation triggering 5 field-specific error messages (`Full name`, `Email`, `Street address`, `City`, `ZIP code`).
  - Fill out the form with valid data (*Ada Lovelace*, *ada@example.com*, *12 Analytical Street*, *London*, *12345*).
  - Click **Place order**: status spinner appears, order succeeds, confirmation screen displays with order reference number, and the cart badge resets to 0 items.
- **Narration (Voiceover)**:
  > *"The checkout flow features robust client-side validation. Submitting an incomplete form immediately highlights all invalid fields with accessible error alerts. Once valid details are submitted, the order is confirmed, the shopping cart is securely cleared, and an order summary is presented."*

---

### Scene 5: Quality Assurance & Playwright Automated Checks (2:20 – 2:45)

- **Visual**:
  - Switch to VS Code terminal.
  - Run `npm test`: all 11 Vitest unit tests pass in under 150ms.
  - Run `node scripts/check-responsive.mjs`: Playwright headless browser automatically spins up, verifies 3 screen widths (Mobile 375px, Tablet 768px, Desktop 1280px), executes complete purchase flows, checks for horizontal overflow and touch targets, and captures screenshots.
  - Output shows: `All checks passed. Screenshots in screenshots/.`
- **Narration (Voiceover)**:
  > *"Quality is guaranteed through automated testing. Our Vitest suite validates catalog sorting, cart state reducers, and checkout rules. Furthermore, an end-to-end Playwright script validates responsiveness, touch targets, and critical checkout flows across mobile, tablet, and desktop viewports, automatically generating visual regression screenshots."*

---

### Scene 6: Summary & Conclusion (2:45 – 3:00)

- **Visual**:
  - Return to the browser showing Pageturner homepage.
  - Display project highlights card: Zero audit vulnerabilities, 100% test coverage on core logic, clean production build in ~100ms.
  - Final screen with repository link and credits.
- **Narration (Voiceover)**:
  > *"Pageturner demonstrates that with clean architecture, modern React hooks, and Tailwind CSS, you can build a full-featured, accessible, and responsive web application with zero friction. Thank you for watching!"*

---

## 🎬 Production Notes

- **Background Music**: Light, uplifting ambient acoustic track (low volume).
- **Resolution**: 1080p (1920x1080), 60 FPS.
- **Dev Server**: `http://127.0.0.1:5174` (Vite).
- **Screenshots Directory**: `screenshots/` contains reference visual captures for all scenes.
