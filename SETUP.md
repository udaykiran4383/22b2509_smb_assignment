# AutoDraft — Setup & Configuration

## Quick Start

```bash
# 1. Install dependencies (automatically sets up Python venv + ezdxf)
npm install

# 2. (Optional) Set OpenAI API key for LLM-powered brief parsing
export OPENAI_API_KEY=sk-...your-key-here...

# 3. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

> **Note:** If no `OPENAI_API_KEY` is provided, the app uses a built-in structured parser that intelligently extracts room requirements from the brief text using regex patterns. The full pipeline (layout + DXF export) works without any API key.

## Architecture

```
┌─────────────────────────────────────────────────────┐
│                    Next.js Frontend                  │
│              (React + Tailwind + SVG Preview)        │
└─────────┬───────────────────┬───────────────────────┘
          │                   │
    /api/parse-brief    /api/generate-floorplan  /api/export-dxf
          │                   │                       │
   ┌──────┴──────┐    ┌──────┴──────────┐    ┌───────┴───────┐
   │  LLM Parser │    │  Python Engine  │    │ Python Engine │
   │  (OpenAI)   │    │  (BSP Layout)   │    │ (ezdxf DXF)   │
   │  + Fallback │    │  via child_proc │    │ via child_proc│
   └─────────────┘    └─────────────────┘    └───────────────┘
```

### Pipeline
1. **Input Processing** — Unstructured brief → structured JSON (LLM or regex fallback)
2. **Layout Engine** — Binary Space Partitioning in Python (`engine/main.py layout`)
3. **Drafting Engine** — ezdxf generates layered DXF (`engine/main.py export`)
4. **Preview** — SVG visualization in-browser with color-coded rooms
5. **Export** — Download editable `.dxf` file for AutoCAD/Rhino

## Project Structure

```
/app
  /api
    /parse-brief         - Parse architectural brief (LLM + fallback)
    /generate-floorplan  - Generate layout via Python BSP engine
    /export-dxf          - Export DXF via Python ezdxf engine
  /page.tsx              - Main application page
  /layout.tsx            - Root layout with metadata

/components
  /brief-input-form.tsx       - Input form with brief textarea + plot dims
  /floor-plan-preview.tsx     - SVG visualization component
  /floor-plan-details.tsx     - Statistics panel (rooms, area, coverage)
  /parsed-brief-display.tsx   - Shows extracted room requirements

/lib
  /types.ts           - TypeScript type definitions
  /schemas.ts         - Zod validation schemas
  /brief-parser.ts    - LLM + intelligent fallback parser
  /svg-renderer.ts    - SVG floor plan visualization
  /zoning-engine.ts   - Zone allocation (public/private/service)
  /geometry-engine.ts - Original JS geometry (superseded by Python)
  /dxf-exporter.ts    - Original JS DXF (superseded by Python)

/engine
  /main.py            - Python BSP layout + ezdxf export engine
  /venv/              - Python virtual environment (auto-created)
```

## DXF Output Layers

| Layer      | Color | Content                    |
|------------|-------|----------------------------|
| WALLS      | 7     | Plot boundary + room walls |
| DOORS      | 1     | Door openings              |
| WINDOWS    | 5     | Window markers             |
| TEXT       | 256   | Room type labels           |
| DIMENSIONS | 2     | Area measurements          |
| FURNITURE  | 8     | Basic furniture outlines   |

## Demo Example

Input: `"3BHK, 1500 sq ft, open kitchen, 1 study, maximize natural light"`
Plot: 20m × 25m

This produces a 3-bedroom layout with study room, open kitchen, dining area, living room, bathrooms, entrance, and hallway — all with proportional area sizing based on the 1500 sq ft constraint.
