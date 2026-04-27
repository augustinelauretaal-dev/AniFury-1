# Zoro Clone — Next.js

A full Next.js 14 (App Router) clone of the PHP zoro.to anime streaming site.

## Stack

- **Next.js 14** (App Router, Server Components)
- **TypeScript**
- **Tailwind CSS** (layout utilities)
- **Original CSS** from the PHP project (`public/files/css/style.css`, `min.css`)

## Setup

### 1. Copy static assets from the original PHP project

Copy the `files/` folder from `D:\Client\zoro` into `public/`:

```
D:\Client\zoro\files  →  D:\Client\zoro clone\public\files
```

Also copy favicons:
```
favicon.png, favicon-32x32.png, favicon-16x16.png  →  public/
```

### 2. Configure environment

Edit `.env.local`:

```env
NEXT_PUBLIC_API=https://your-aniwatch-api-endpoint.com
NEXT_PUBLIC_SITE_TITLE=Zoro
NEXT_PUBLIC_DISCORD=https://dsc.gg/sailorsammyy
NEXT_PUBLIC_GITHUB=https://github.com/sailorsammyy
NEXT_PUBLIC_TWITTER=https://x.com/sailorsammyy
NEXT_PUBLIC_DISQUS=https://your-disqus-shortname.disqus.com/embed.js
```

### 3. Install & run

```bash
npm install
npm run dev
```

Visit `http://localhost:3000`

## Route Map

| PHP file | Next.js route |
|---|---|
| `home.php` | `/` |
| `animeDetails.php` | `/anime/[id]` |
| `streaming.php` | `/watch/[...slug]` |
| `search.php` | `/search?keyword=` |
| `popular.php` | `/popular` |
| `new-season.php` | `/new-season` |
| `type/movies.php` | `/type/movies` |
| `type/tv-series.php` | `/type/tv-series` |
| `latest/subbed.php` | `/latest/subbed` |
| `latest/dubbed.php` | `/latest/dubbed` |
| `latest/chinese.php` | `/latest/chinese` |
| `status/completed.php` | `/status/completed` |
| `status/ongoing.php` | `/status/ongoing` |
| `genre/id.php` | `/genre/[name]` |
| `api/schedule.php` | `/api/schedule?date=` |

## Notes

- No MySQL/PHP required — all data comes from the AniWatch API
- User auth (login/register/watchlist) is not implemented — add NextAuth.js if needed
- The original `style.css`, `min.css`, and JS files are served as static assets from `public/files/`
