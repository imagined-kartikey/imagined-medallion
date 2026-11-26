# Embossed Medallion

A relief medallion rendered in React Three Fiber from a height map
(`public/medallion_height_16bit.png`, used as displacement) and a normal map
(`public/medallion_normal.png`), lit by a directional light that follows the cursor.

```bash
npm install
npm run dev
```

Tunable defaults live in `lib/embossed-medallion/constants.ts`. A leva panel for
live tweaking always shows in development; in production add `?controls` to the
URL (e.g. `https://your-app.vercel.app/?controls`).
