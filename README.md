# PixelMart Client
The PixelMart storefront and dashboards, built with Next.js, React, and TypeScript.

## Project overview

PixelMart is a multi-vendor marketplace for discovering, buying, and selling digital products.

- **Live URL:** https://pixelmart-client-dusky.vercel.app
- **Key features:** role-based Buyer/Seller/Admin dashboards, server-side product search and filters, Stripe checkout, buyer wishlist, AI query-based product discovery, personalized picks based on saved and purchased products, and a Gemini-powered shopping chatbot.
- **Core packages:** Next.js, React, Better Auth, TanStack Query, Zustand, Stripe, Framer Motion, Tailwind CSS, Vitest, and Playwright.

## Quality checks

```bash
npm test          # Vitest + Testing Library (ChatWidget, utils)
npm run test:e2e  # Playwright smoke test (uses installed Chrome)
npm run lint      # ESLint
npx tsc --noEmit  # typecheck
npm run build     # production build
```

CI (`.github/workflows/ci.yml`) runs all of the above on every push/PR.

## Getting started

Install dependencies and create a local environment file from the example:

```bash
npm ci
cp .env.example .env.local
```

Set the required values in `.env.local`, then start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
