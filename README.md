# Bob Čermák | Full stack developer - websites, systems & mobile apps

![bobcermak.cz portfolio preview](/public/images/content/bobcermak-mockup.png)

> 🌐 Personal portfolio - modern, responsive, built with **Next.js**

[🚀 Open website](https://bobcermak.cz)

> 🛠️ Portfolio of a full stack developer - websites with admin panels, booking & custom systems and mobile apps. Built with **Next.js 16** (App Router) + **TypeScript**.

---

## About the project

I'm **Bob Čermák**, 19, a freelance full stack developer from Prague and Liberec. This website is my portfolio: it shows what I do, what it costs and what I'm working on right now. No corporate jargon, no stock photos - just things that don't pretend to be something they're not.

The website includes:

- 🌐 a **services overview** (Websites with admin panels | Booking & custom systems | Mobile apps),
- 🧮 an interactive **price calculator** for a website / app,
- 💼 a **project overview** (client work and my own / competition projects),
- ⚡ a **"What I'm coding now"** section ready to be connected to the GitHub API,
- ✉️ an **inquiry form** that sends emails.

---

## Tech stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router), TypeScript (strict) |
| Styling | Tailwind CSS v4 (`@theme`, design tokens), `tailwind-merge` |
| Animations | GSAP + `@gsap/react`, Lenis (smooth scroll) |
| DB / Auth / Storage | Supabase (Postgres, Auth, Storage) |
| Calendar and dates | `react-day-picker`, `date-fns` |
| Icons | `@phosphor-icons/react` |
| Emails | Resend + `@react-email/components` |

---

## Design

The visual style is built on a neutral palette (black `#111111`, warm off-white surfaces) with small accents (lavender, peach, purple) - **neutrals cover ~95 % of the surface, accents are just the seasoning** (logo dots, card stripes, charts). Typography: **Montserrat**. The complete design system and content are in [`AGENTS.md`](AGENTS.md).

---

## Running the project

```bash
npm install
npm run dev        # dev server (http://localhost:3000)
npm run build      # production build
npm run start      # run the build
npm run lint       # eslint
```

---

## Structure

```
app/                # routes (App Router), globals.css, layout, loading, not-found
components/
  buttons/          # shared UI (Button with primary/secondary/tertiary/danger/light variants)
  layout/           # FloatNav (floating navigation), HeroSection, Footer
  layout/wrappers/  # PageWrapper (Lenis + GSAP), RevealSection
  animations/       # reusable animation hooks (useRevealAnimation with GSAP)
public/images/      # static images
```

---

## License

Open source under the **MIT** license - feel free to browse the code, learn from it and use it in your own projects. Details in the [LICENSE](LICENSE.txt) file.

---

**Author:** Bob Čermák 🛠️ | [bobcermak.cz](https://bobcermak.cz) | [@bobcermak](https://github.com/bobcermak) | bob.cermak.dev@gmail.com

> ⚡ "I build websites and apps that don't pretend to be something they're not."
