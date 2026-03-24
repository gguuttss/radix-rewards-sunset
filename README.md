# Radix Rewards – Sunset Page

Static single-page app announcing the end of the Radix Rewards Season 1 incentive program. Allows users to connect their Radix wallet and redeem any remaining Season 1 LP tokens for XRD.

## Features

- Informational page about the program ending
- Radix wallet connection via Radix dApp Toolkit
- Automatic LP token balance detection across connected accounts
- One-click redemption of LP tokens for XRD through the vesting pool

## Getting Started

```bash
pnpm install
pnpm dev
```

## Build & Deploy

```bash
pnpm build
```

Output is in `dist/`. Deploy as a static site (e.g. Cloudflare Pages with build command `pnpm run build` and output directory `dist`).

The `public/.well-known/radix.json` file is included for dApp definition verification.

## Configuration

All Radix addresses are hard-coded in `src/config.ts`. For local testing with different tokens, use URL params:

```
http://localhost:5173/?pool=pool_rdx1...&lp=resource_rdx1...
```

## Tech Stack

- Vite + React + TypeScript
- Tailwind CSS v4
- @radixdlt/radix-dapp-toolkit
- @radixdlt/babylon-gateway-api-sdk
