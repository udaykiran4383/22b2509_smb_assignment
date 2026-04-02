# 22b2509_smb_assignment
# AutoDraft — Automated Layout & Drafting System

> A hybrid AI + deterministic rules engine that generates editable AutoCAD-ready floor plans from unstructured architectural briefs in seconds, reducing the manual drafting cycle.

---

## 🎯 What It Does

**Input:** `"3BHK, 1500 sq ft, open kitchen, 1 study, maximize natural light"`  
**Output:** Zoned floor plan with room dimensions, doors, windows, furniture → **editable DXF file**

## 🚀 Quick Start

```bash
# 1. Install (auto-sets up Python venv + ezdxf)
npm install

# 2. Optional: Enable LLM-powered parsing
export OPENAI_API_KEY=sk-...

# 3. Run
npm run dev
```

Open **http://localhost:3000** → Paste brief → Generate → Export DXF

> Works completely without an API key using the built-in intelligent parser.

## 🏗 Architecture

```
Brief Text ──► LLM Parser ──► Structured JSON ──► BSP Layout Engine ──► DXF Compiler
                  │                                    │                      │
              (OpenAI or              (Python: Binary Space     (Python: ezdxf
               Regex Fallback)         Partitioning)             CAD library)
```

### Why Hybrid?
| Approach | Pros | Cons | Verdict |
|----------|------|------|---------|
| Pure ML | Handles messy text | Hallucinates geometry | ❌ Walls don't close |
| Pure Rules | Mathematically exact | Can't parse "open kitchen, maximize light" | ❌ Too rigid |
| **Hybrid** | **Best of both** | Slightly more complex | ✅ **Chosen** |

- **LLM** handles the messy, ambiguous human language
- **Deterministic BSP** guarantees valid, non-overlapping room geometry
- **ezdxf** produces industry-standard CAD output

## 📁 Project Structure

```
app/
  api/
    parse-brief/route.ts          → Brief → structured JSON
    generate-floorplan/route.ts   → JSON → room coordinates (via Python)
    export-dxf/route.ts           → Coordinates → DXF file (via Python)
  page.tsx                        → Main UI with step-based workflow
  layout.tsx                      → Root layout + SEO metadata

components/
  brief-input-form.tsx            → Input form (brief + plot dimensions)
  floor-plan-preview.tsx          → SVG visualization
  floor-plan-details.tsx          → Stats panel (rooms, area, coverage)
  parsed-brief-display.tsx        → Extracted requirements display

lib/
  types.ts                        → TypeScript interfaces
  schemas.ts                      → Zod validation schemas
  brief-parser.ts                 → LLM + intelligent fallback parser
  svg-renderer.ts                 → SVG floor plan renderer
  zoning-engine.ts                → Zone allocation logic
  geometry-engine.ts              → Original JS geometry (reference)

engine/
  main.py                         → Python BSP layout + ezdxf DXF generator
```

## 🔧 Tech Stack

| Component | Technology | Why |
|-----------|-----------|-----|
| Frontend | Next.js 16 + React 19 | Fast SSR, API routes in same project |
| Styling | Tailwind CSS 4 | Rapid UI development |
| Validation | Zod | Runtime type safety on API boundaries |
| Layout Engine | Python (BSP algorithm) | Mathematical precision for geometry |
| CAD Output | ezdxf (Python) | Native DXF R2010, proper layer support |
| Bridge | Node.js child_process | Zero network overhead, no extra server |
| LLM | OpenAI gpt-4o-mini | Fast, cheap, structured JSON extraction |

## 📐 DXF Output Layers

| Layer | Color | Content |
|-------|-------|---------|
| WALLS | 7 (White) | Plot boundary + room partition walls |
| DOORS | 1 (Red) | Door opening markers |
| WINDOWS | 5 (Blue) | Window placement markers |
| TEXT | 256 (ByLayer) | Room type labels (BEDROOM, KITCHEN, etc.) |
| DIMENSIONS | 2 (Yellow) | Area measurements (e.g., "42.8m2") |
| FURNITURE | 8 (Gray) | Basic furniture: beds, sofas, counters, showers |

## ⚙️ Key Design Decisions

1. **DXF over DWG** — DXF is open standard, DWG requires proprietary libraries. Both open in AutoCAD.
2. **BSP over grid packing** — Binary Space Partitioning preserves area ratios and guarantees no overlaps.
3. **child_process over microservice** — Single deployment, no network latency, stdin/stdout piping.
4. **Fallback parser** — Works without API key; regex extracts BHK count, sq ft, room types dynamically.
5. **First-pass over perfection** — Optimized for useful starting point that architects can modify.

## 📋 What's Implemented vs. Descoped

| ✅ Implemented | ❌ Descoped (Future iterations) |
|---|---|
| Unstructured brief parsing | Free-form NLP perfection |
| BSP room allocation | Non-rectangular plots |
| Door/window placement | Structural columns |
| Furniture layout | MEP (mechanical/electrical) |
| DXF with 6 CAD layers | DWG / Revit format |
| SVG live preview | 3D visualization |
| Iteration loop (regenerate/new) | Drag-and-drop room editing |
| Zod schema validation | Full code compliance checks |

## 🤖 AI Usage

- **LLM Prompting**: Utilized for architecture brainstorming, scoping decisions, and domain research (CAD layer standards).
- **Code Assistance**: Standard IDE tooling for boilerplate reduction.
- **Where AI fell short**: LLM generated `is_closed=True` for ezdxf (correct: `close=True`) — required manual debugging and stack trace analysis. AI accelerates syntax; human oversight is required for structural correctness.

## 📄 Deliverables

1. **PRD.md** — Problem understanding, architecture, trade-offs, AI usage
2. **Working Demo** — Full pipeline at localhost:3000
3. **PRESENTATION.md** — 8-slide presentation outline (10-15 min)
4. **This README** — Technical documentation

---


