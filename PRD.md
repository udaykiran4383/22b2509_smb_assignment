# Product Requirements Document (PRD)

**Project:** AutoDraft - Automated Layout & Drafting System
**Goal:** Prove the viability of an automated workflow that converts ambiguous client briefs into usable CAD outputs.

## 1. Problem Understanding
In standard architectural and interior design workflows, transforming a client's unstructured brief into a tangible CAD layout is a significant bottleneck. Draftsmen spend 6–12 hours per iteration translating ambiguous textual requirements into structural plans, creating repetitive, rule-based geometry entirely by hand. 

This manual dependency leads to high iteration latency, increased drafting costs, and frequent rework when the original interpretation misaligns with the architect’s vision.

## 2. Proposed Solution
To eliminate this bottleneck, we propose a **Smart First-Pass Drafting Assistant**. 
Instead of attempting to build a flawless, fully-automated BIM system, this solution acts as an accelerator: transitioning a natural language text brief directly into a structured baseline DXF (editable CAD layout) within seconds. 

By handling the repetitive task of allocating rectangular proportions and drawing standard wall/door/window layers, the human architect can immediately start finessing and customizing, effectively reducing iteration cycles from days to minutes.

## 3. Why This Approach (The Hybrid Architecture)
A pure machine-learning approach to floor-plan generation is highly stochastic and brittle, often generating hallucinatory walls that fail CAD constraints. Conversely, a pure rules-based natural language parser is too rigid to understand messy human briefs.

The optimal approach is a **Hybrid System**:
- **Interpretation:** We use an LLM (OpenAI) to interpret the messy input and extract a structured JSON room manifesto.
- **Rules & Geometry:** We use deterministic Python logic (Binary Space Partitioning) to map those rooms onto a grid constraint safely and mathematically.
- **Drafting Output:** We compile the exact coordinates into an editable DXF file.

## 4. Architecture

### End-to-End Pipeline
1. **Input Processing (Next.js & LLM):** A user pastes their unstructured brief into a web UI. The Next.js API routes this to the LLM with a strict JSON schema prompt, extracting: `totalArea`, `plotDimensions`, and a `rooms` array with individual `approxArea` targets.
2. **Zoning & Space Partitioning (Python Engine):** The JSON is piped to `engine/main.py`. A deterministic Binary Space Partitioning (BSP) algorithm recursively slices the mathematical plot footprint, distributing the target area ratios without any overlaps or "hallucinated" geometry.
3. **Component Injection:** Heuristics calculate where standard doors and windows belong based on aspect ratios, injecting them cleanly onto the room nodes.
4. **CAD Generation (ezdxf):** The fully resolved coordinate graph constructs native `DXF` poly-lines grouped by standard CAD layers (`WALLS`, `DOORS`, `WINDOWS`, `TEXT`, `DIMENSIONS`).
5. **Output Delivery:** The Next.js frontend renders an immediate browser preview via SVG and streams the `.dxf` binary back for local CAD software.

## 5. Trade-offs Considered & Scoping Decisions

* **First-pass Usability over Construction-grade Accuracy:** We aim for a ~75% complete baseline. Generating structural columns and MEP (mechanical/electrical) logic is too complex for a rapid development pipeline. The DXF requires human refinement, which fits the "assistant" paradigm.
* **DXF over DWG:** Direct DWG generation requires heavy proprietary libraries. DXF is the open standard completely interoperable with AutoCAD and Rhino, allowing us to use lightweight Python dependencies (`ezdxf`).
* **Deterministic BSP vs. AI Generated Layouts:** While AI diffusion models can generate pretty images of floor plans, producing clean, mathematically closed vector polylines is best achieved through strict geometry algorithms. We traded organic shapes for mathematical certainty.

## 6. What Was Descoped (Current Iteration)
- **Irregular & Non-Rectangular Plots:** Handling L-shaped or curved plots dramatically expands the complexity of the space-partitioning math. We constrained the engine to rectangular footprints.
- **Multi-floor & Staircase generation:** Confined logic to a single level.
- **BIM-native Revit standard output:** (Requires complex C# plugins; DXF is chosen instead).
- **Hard legal code compliance validations.**

## 7. AI Usage & Learnings
AI tools were utilized as a force multiplier to accelerate development:
- **Research & Scoping (Claude / Gemini):** Used to brainstorm the "Hybrid Architecture" stack and establish the tight, ruthless prioritization needed for the demo's success.
- **Code Generation (Cursor / Copilot):** Autonomously generated the React boilerplate UI and Tailwind CSS layouts, saving at least 5 hours of frontend scaffolding.
- **Algorithm Generation:** AI drafted the initial recursive BSP (Binary Space Partitioning) algorithm in Python. 
- **Debugging where AI fell short:** Initially, AI attempted to generate DXF geometry via JavaScript string concatenation, which proved brittle and failed layer closure. We redirected the architecture to use Python's `ezdxf` with human intervention to fix polygon closure logic (`close=True` vs hallucinated `is_closed=True`).
- **Domain Ramping:** Queried AI to immediately learn standard CAD layered structures (`WALLS` -> color 7, `DOORS` -> color 1).

*Ultimately, AI acted as an accelerator for syntax and scaffolding, but the architectural trade-offs, scope definition, and structural pipeline integration required decisive human engineering.*
