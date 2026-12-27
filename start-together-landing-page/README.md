# start-together landing page

Next.js, React and Three.js (React Three Fiber). Needs Node.js 20.9 or newer.

```
npm install
npm run dev
```

Open http://localhost:3000. For a production build, run `npm run build` and then `npm start`.

- `app/page.tsx`: page sections and text
- `app/globals.css`: colours (at the top) and layout
- `app/signin`, `app/signup`: account pages (design only, no backend yet)
- `components/Gallery.tsx`, `components/posters.ts`: spinning 3D posters
- `components/Morph.tsx`: 3D particles
- `components/DotWord.tsx`: animated dot lettering
- `components/Intake.tsx`: five-question form (saves in the browser only)
