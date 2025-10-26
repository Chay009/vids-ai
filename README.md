# Canvas Studio — Video-first Slide Builder

Canvas Studio is a concept video editor inspired by decks and Canva-style storytelling. It combines a curated stock footage search experience with a drag-and-drop slide canvas so you can experiment with layouts, typography, and accent shapes while previewing everything in real time.

> This project is a UX prototype (built with React + TypeScript + Vite) that demonstrates the core interactions required for a custom “video slide” editor: searchable footage, drag/drop composition, editable overlays, and live previews.

## ✨ Key features

- **Curated footage workspace** – Search and filter across a pre-seeded video library, then drag cards directly into the stage to swap the background clip.
- **Drag-and-drop canvas** – Drop videos or design elements straight onto the 16:9 canvas. Position them freely with pointer-based dragging.
- **Typography & shape overlays** – Add hero headings, supporting copy or accent shapes. Tweak text, sizing, colours, max width and more in the Inspector.
- **Live thumbnail preview** – A compact read-only preview mirrors the main stage so you always see the composition at deck thumbnail scale.
- **Inspector-driven editing** – Select any overlay to edit its copy and visual style with familiar controls (sliders, colour pickers, etc.).

## 🛠️ Tech stack

- [React 18](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vite.dev/) for fast dev + build tooling
- Modern CSS with layout primitives (CSS Grid, flexbox, gradients)

## 🚀 Getting started

```bash
# Install dependencies
npm install

# Run the development server
npm run dev
```

Once the server is running, open the URL that Vite prints in the terminal (typically `http://localhost:5173`). The UI is fully client-side, so no additional services are required.

## 🧭 Project structure

```
├── src
│   ├── App.tsx           # Main experience and state management
│   ├── App.css           # Component-level styling for the editor UI
│   ├── data
│   │   └── videos.ts     # Curated stock-like footage catalogue
│   ├── types.ts          # Shared TypeScript types (videos, overlays)
│   ├── index.css         # Global styles / resets
│   └── main.tsx          # React bootstrap
└── public                # Static assets (favicons, etc.)
```

## 📝 Notes & next steps

- The footage library is mocked with public domain clips from Coverr/Pexels. Replace `src/data/videos.ts` with your own data source or API integration.
- Overlay styling is intentionally minimal. Extend `OverlayElement` for richer element types (images, music beats, keyframes, etc.).
- Export/render functionality is not implemented – this prototype focuses on layout UX. Pair it with a rendering backend (FFmpeg, Remotion, WebCodecs) to generate actual video output.

Enjoy building cinematic, story-driven slides! 🎬📽️
