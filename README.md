# auth.xosting.net — Sign-in and Registration

![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Zod](https://img.shields.io/badge/Zod-4-3E67B1?logo=zod&logoColor=white)

The authentication front end of **xosting.net**. Customers sign in or create an account
here before they are sent to the dashboard at [my.xosting.net](https://my.xosting.net).

**Live:** [auth.xosting.net](https://auth.xosting.net)

## Features

- **Login** (`/`) with email, password and "remember me".
- **Registration** (`/register`) with full name, email, Uzbek phone number, password,
  confirmation and terms acceptance.
- **Schema-driven validation.** One Zod schema per form, shared by React Hook Form
  (`zodResolver`) and the TypeScript types (`z.infer`), so form state and validation never
  drift apart. Errors are shown in Uzbek.
- **Phone input mask** that normalises anything the user types or pastes
  (`998901234567`, `90 123 45 67`, `+998901234567`) into `+998 90 123 45 67`.
- **Accessible fields:** `aria-invalid` and `aria-describedby` wire each input to its
  error message; the password visibility toggle has its own label.
- **Pending states** on submit, so a form cannot be sent twice.
- **Social sign-in buttons** for Google, Telegram and GitHub, ready for the OAuth flow.
- **Not indexed:** pages are served with `noindex, nofollow`.

## How it connects

All network calls go through [`src/lib/auth-service.ts`](src/lib/auth-service.ts).
The forms only call `login()` and `register()`; the transport behind them is a single
`request()` function. It currently simulates latency, and it is the one place that changes
when the forms are wired to the auth-service of
[xosting-backend](https://github.com/shamshodbekdev/xosting-backend)
(`POST /api/v1/auth/token`, `POST /api/v1/auth/register`, JWT access and refresh tokens).
`register()` already strips UI-only fields (`confirmPassword`, `terms`) from the payload.

## Tech stack

| Area | Choice |
|---|---|
| Framework | Next.js 16 (App Router), React 19 |
| Language | TypeScript (strict) |
| Forms | React Hook Form 7 + Zod 4 |
| Styling | Tailwind CSS 4 |
| Animation | Framer Motion |
| Icons | Lucide + custom brand SVGs |

## Getting started

Requires Node.js 20 or later.

```bash
npm ci
npm run dev        # http://localhost:3000
```

| Script | Description |
|---|---|
| `npm run dev` | Dev server with hot reload |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint |

## Project structure

```
src/
├── app/
│   ├── layout.tsx            # Fonts, metadata, robots
│   ├── page.tsx              # Login
│   └── register/page.tsx     # Registration
├── components/
│   ├── auth/                 # AuthShell, LoginForm, RegisterForm, SocialLogin
│   └── ui/                   # Button, Input (with password toggle), Checkbox
└── lib/
    ├── auth-service.ts       # API boundary
    ├── validation.ts         # Zod schemas and inferred types
    ├── phone.ts              # +998 phone formatter
    └── utils.ts              # cn() class helper
```

## Related repositories

| Repository | Purpose |
|---|---|
| [xosting-v2](https://github.com/shamshodbekdev/xosting-v2) | Public website ([xosting.net](https://xosting.net)) |
| [xosting-backend](https://github.com/shamshodbekdev/xosting-backend) | Microservices backend, including auth-service |
| my-xosting | Customer dashboard ([my.xosting.net](https://my.xosting.net)) |
| admin-xosting | Staff back office |

## License

Proprietary. Copyright © 2026 xosting.net. All rights reserved.
