# MeshShift — Circular Shift Visualizer

An interactive web application that simulates and visualizes **circular q-shift** on a 2D mesh network topology.

## Live Demo
> **Deploy URL:** _(add your Vercel/Netlify URL here after deployment)_

## Features
- 🔢 Configurable `p` (4–64, perfect squares) and `q` shift values
- 🎬 Step-by-step animation: Stage 1 (Row Shift) → Stage 2 (Column Shift)
- 📊 Real-time Complexity Panel comparing Mesh vs Ring steps
- 🟩 Before/After state display for all three stages
- ⚡ Fully client-side React app — no backend needed

## Algorithm

**Circular q-shift** on a `√p × √p` mesh:
- **Stage 1 — Row Shift:** Each node shifts right within its row by `q mod √p` positions
- **Stage 2 — Column Shift:** Each node shifts down within its column by `⌊q / √p⌋` positions

**Complexity:**
- Mesh steps: `(q mod √p) + ⌊q / √p⌋`
- Ring steps: `min(q, p − q)`
- Mesh is always ≤ Ring in steps

## Project Structure

```
mesh-shift-visualizer/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── MeshGrid.js        ← grid rendering + animation
│   │   ├── ControlPanel.js    ← user inputs + validation
│   │   └── ComplexityPanel.js ← analysis + bar chart
│   ├── utils/
│   │   └── shiftLogic.js      ← pure shift algorithm (testable)
│   ├── App.js
│   └── index.js
├── README.md
└── package.json
```

## Local Setup

```bash
# 1. Clone the repository
git clone https://github.com/muhammadumarafzaal/parallel-distributed-computing.git
cd mesh-shift-visualizer

# 2. Install dependencies
npm install

# 3. Start development server
npm start
# Opens at http://localhost:3000
```

## Deployment on Vercel (Free)

```bash
# 1. Build the project
npm run build

# 2. Install Vercel CLI
npm install -g vercel

# 3. Deploy
vercel --prod
# Follow prompts → get your live URL
```

### Alternative: Netlify (Drag & Drop)
1. Run `npm run build`
2. Go to [netlify.com](https://netlify.com) → New site → Drag `build/` folder
3. Get your live URL instantly

## Tech Stack
- **React 18** — UI framework
- **Pure JavaScript** — no additional libraries needed
- **CSS-in-JS** — styled with inline styles for portability
- **Fonts** — JetBrains Mono (Google Fonts)

## Assignment Info
- Course: Parallel & Distributed Computing
- Question: Assignment 2, Q4
-Done By:Muhammad Umar Afzaal
-Rollno:23F-3106
