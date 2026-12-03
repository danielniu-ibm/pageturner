# Pageturner 📚

Pageturner is a modern, responsive online bookstore built with **React**, **Vite**, and **Tailwind CSS**. It showcases public-domain classic novels with dynamically generated covers, real-time filtering, responsive mobile navigation, an interactive shopping cart, and a robust checkout flow.

---

## ✨ Features

- **📱 Fully Responsive Design**: Tested and optimized across Mobile (375px), Tablet (768px), and Desktop (1280px) viewports with touch-friendly targets (minimum 40px/44px).
- **🔍 Catalog & Search**: Filter books by category (*Fiction*, *Mystery*, *Science Fiction*, *Adventure*, *Classics*), search title/author/description, and sort by price, rating, or title.
- **🛒 Shopping Cart Drawer**: Instant slide-out cart supporting quantity adjustments, item removal, persistent state, and automatic free-shipping calculations ($35 threshold).
- **💳 Checkout Flow**: Client-side validation with instant error feedback, field-level error messages, and order confirmation.
- **🎨 Dynamic Cover Art**: Procedurally generated book covers using hue-based gradients—no external image assets required.
- **♿ Accessible**: Semantic HTML structure, ARIA landmarks and attributes, skip-to-content navigation, and keyboard-friendly focus states.

---

## 🛠️ Tech Stack

- **Framework**: [React 19](https://react.dev/)
- **Routing**: [React Router v7](https://reactrouter.com/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Build Tool**: [Vite](https://vitejs.dev/)
- **Unit Testing**: [Vitest](https://vitest.dev/)
- **E2E & Responsive Testing**: [Playwright](https://playwright.dev/)

---

## 🚀 Getting Started

### Prerequisites

- Node.js (v18+)
- npm

### Installation

```bash
npm install
```

### Development Server

Start the development server on `http://127.0.0.1:5174`:

```bash
npm run dev
```

### Running Tests

Run the Vitest test suite (catalog query, cart reducer, checkout validation):

```bash
npm test
```

### Responsive Verification

Verify mobile, tablet, and desktop layouts and capture screenshots:

```bash
node scripts/check-responsive.mjs
```

### Production Build

Build and preview the production bundle:

```bash
npm run build
npm run preview
```

---

## 📁 Project Structure

```
bookstore/
├── public/
├── screenshots/               # Automated responsive test screenshots
├── scripts/
│   └── check-responsive.mjs   # Playwright responsive validation suite
├── src/
│   ├── components/            # Header, Footer, BookCard, CartDrawer, Cover, etc.
│   ├── data/                  # Classic books catalog data
│   ├── lib/                   # Cart reducer, catalog query, checkout validation logic
│   ├── pages/                 # Home, Catalog, BookPage, Checkout, NotFound
│   ├── App.jsx
│   ├── CartContext.jsx        # Global cart state management
│   ├── index.css              # Tailwind CSS entry
│   └── main.jsx
├── tests/
│   └── lib.test.js            # Vitest unit test suite
├── package.json
└── vite.config.js
```

---

## 📄 License

MIT
