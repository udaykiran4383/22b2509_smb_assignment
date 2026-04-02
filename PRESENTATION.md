# AutoDraft Presentation Deck (Canva Layout)

**Design Theme:** Modern Tech Startup (Dark Navy or Charcoal background, neon accents like Electric Blue and Mint Green. Typography: Inter or Roboto, sleek, clean, sans-serif).

--- Slide 1 ---
**Title:** AutoDraft
**Content:** 
* Subtitle: Smart First-Pass Drafting Assistant
* Hook: From 12 Hours to 5 Seconds.
**Visual:** 
* Abstract, glowing node-tree connecting a text bubble (representing language) to a glowing blueprint grid (representing geometry). 
* Colors: Electric blue gradient on a dark background.
**Script:** 
"Hello everyone. Today I'm excited to present AutoDraft. I want to highlight a stark reality in the architecture industry right now: translating a client's basic text brief into a starting CAD drawing takes 6 to 12 hours. My solution eliminates that bottleneck entirely, converting unstructured text into a fully editable CAD drawing in under five seconds."

--- Slide 2 ---
**Title:** The Drafting Bottleneck
**Content:** 
* **Input:** Ambiguous textual briefs ("3BHK, open kitchen, maximize light").
* **Process:** Manual, rule-based drafting by human operators.
* **Output:** Expensive, high-latency iteration cycles.
* **Result:** Architects wait days to review a baseline draft.
**Visual:** 
* A simple Chevron flow diagram using icons: [Text Document Icon] ➝ [Clock Icon with "12 Hours"] ➝ [Blueprint Icon].
* Use a contrasting warning color (like soft coral or red) for the middle clock icon to emphasize the pain point.
**Script:** 
"In your typical architectural workflow, an architect receives a brief—which is usually just bullet points or an email. A draftsman is then assigned to draw the initial layout. They spend a whole day manually assigning space, placing walls, and labeling rooms. If the client changes their mind the next day, the process repeats. The pain point isn't generating the perfect final design; the pain point is that the *first pass* is incredibly slow and expensive."

--- Slide 3 ---
**Title:** Why Existing Approaches Fail
**Content:** 
| Approach | Strengths | Fatal Flaw |
| :--- | :--- | :--- |
| **Pure ML (Diffusion/GPT)** | Handles ambiguous text well | Hallucinates geometry; walls don't connect securely. |
| **Pure Rules Engine** | Mathematically precise | Rigid; breaks when parsing complex human briefs. |
**Visual:** 
* A clean 2x3 table for the comparison. 
* Add a large "X" icon next to the "Fatal Flaw" column to emphasize unsuitability for production CAD.
**Script:** 
"When automating this, we have two standard paths. If we use pure Machine Learning, like diffusion models, it handles the text but hallucinates the geometry. You end up with walls that don't close, making the CAD file useless. If we use a pure rules-engine, the math is perfect, but it breaks the second a client says 'make sure the study has natural light.' They both fail at the core task: delivering an editable, usable structural file."

--- Slide 4 ---
**Title:** The AutoDraft Solution: A Hybrid Engine
**Content:** 
* **Phase 1 (AI):** LLM parses messy text into structured logic.
* **Phase 2 (Deterministic):** Math engine ensures 100% closed, valid geometry.
* **Phase 3 (Output):** Generated as an editable DXF file.
**Visual:** 
* Two intersecting circles (Venn Diagram): Left circle is "AI Parsing", Right circle is "Geometric Math". The overlap is "Editable CAD".
**Script:** 
"My proposed solution is a hybrid architecture that takes the best of both worlds. We use a Large Language Model specifically for parsing unstructured language into a strict JSON program. We then hand that data off to a deterministic math engine written in Python. The AI handles the ambiguity of human speech, and the deterministic engine guarantees that every line, wall, and room is mathematically closed, valid, and fully editable."

--- Slide 5 ---
**Title:** System Architecture
**Content:** 
* **Frontend:** Next.js (React) → UI & API orchestration.
* **Parser:** OpenAI / Fallback Regex → JSON extraction.
* **Layout Core:** Python (Binary Space Partitioning).
* **Export:** Node ↔ Python (`child_process`) → `ezdxf`.
**Visual:** 
* A clean system pipeline diagram:
  *[Next.js Logo] → [OpenAI Logo] → [Python Logo] → [DXF File Icon]*
**Script:** 
"Under the hood, the architecture is lean and resilient. Next.js handles the frontend and orchestration. The brief hits our LLM route, which extracts the room constraints via Zod schemas. Next.js then uses a child_process to pipe that JSON directly into a Python engine. The Python engine executes a recursive Binary Space Partitioning algorithm, packages it with 'ezdxf', and sends it back to the client. Using a child_process bridge means zero network latency and no complex microservices to manage."

--- Slide 6 ---
**Title:** Live Demo Walkthrough
**Content:** 
* Input: Unstructured Brief & Constraints.
* Generation: Instant SVG Visual rendering.
* Export: Click-to-download industry-standard DXF.
**Visual:** 
* A 3-part visual: (1) Screenshot of the text input UI, (2) The colored SVG generated layout, (3) The animated `demo.webp` GIF of the DXF exporting.
**Script:** 
"Let's see the flow in action. You paste a brief—for example, a 3BHK with a study and an open kitchen. The system parses that into 11 rooms, calculates proportional areas based on square footage, and visualizes the floor plan immediately in the browser. You get an organized breakdown of areas and coverage. Most importantly, you click export, and it generates an editable CAD file on the fly with distinct architectural layers."

--- Slide 7 ---
**Title:** Engineering Trade-offs
**Content:** 
* **Scope Chosen:** Rectangular footprints, single-level structures, DXF format.
* **Scope Deferred:** L-shaped plots, multi-story, Revit/BIM outputs.
* **The "Why":** Optimized for an *immediate, editable starting point* over deep structural complexity.
**Visual:** 
* A simple two-column list with "Included" (Green checkmarks) and "Deferred" (Grey pause icons).
**Script:** 
"As an engineer, building this required ruthless scoping. I chose to constrain the algorithm to rectangular plots and single floors. Solving universal, irregular floor plans is incredibly complex, but rectangular BSP covers a massive percentage of residential builds. I also chose DXF over proprietary DWG formats because DXF provides 100% interoperability with AutoCAD and Rhino without heavy, proprietary server-side dependencies. AutoDraft is a first-pass starting point, not a final blueprint."

--- Slide 8 ---
**Title:** AI as a Multiplier
**Content:** 
* **Ideation:** Validating CAD standards (layers, colors).
* **Scaffolding:** Rapid UI generation (React/Tailwind).
* **The Reality Check:** Debugging AI hallucinations (e.g., Python `is_closed` vs `close=True`).
**Visual:** 
* A high-tech line graph showing "Development Speed" sharply rising, with an annotation "AI Acceleration".
**Script:** 
"I leverage AI aggressively to act as a force multiplier. I used Claude and Copilot to scaffold the React components and define the CAD layer standards, saving hours of boilerplate. But I also want to be honest: AI accelerates syntax, but it doesn't solve structure. For instance, the AI hallucinated an ezdxf parameter that caused catastrophic failure. It required manual stack-trace debugging to discover the real parameter. You cannot just copy-paste AI code; you have to understand the architecture."

--- Slide 9 ---
**Title:** Verified Output Quality
**Content:** 
| Metric | AutoDraft Execution |
| :--- | :--- |
| **Speed** | Generation in < 5 seconds |
| **Validation** | 100% BSP Area Coverage |
| **CAD Standard** | 6 Standard Layers (WALLS, DOORS, WINDOWS...) |

**Visual:** 
* Left side: Put the UI screenshot showing the colored 100% covered floor plan.
* Right side: Put the screenshot of the Python `ezdxf` layer compilation code.

![App Output Screenshot](demo_output_screenshot.png)

*Code Snippet for Right Side (Take a screenshot using carbon.now.sh):*
```python
def export_dxf(floor_plan):
    import ezdxf
    doc = ezdxf.new('R2010')
    msp = doc.modelspace()
    
    # Standardizing CAD architectural layers
    doc.layers.add("WALLS", color=7)
    doc.layers.add("DOORS", color=1)
    doc.layers.add("WINDOWS", color=5)
    doc.layers.add("TEXT", color=256)
    doc.layers.add("DIMENSIONS", color=2)
    doc.layers.add("FURNITURE", color=8)
    
    # ... polygons draw to layers here
```

**Script:** 
"The output quality is what makes this a product and not a toy. The pipeline executes in under 5 seconds. Because we use Binary Space Partitioning, there are mathematically zero overlaps and zero gaps—coverage is always exactly 100%, as you can see in the generated app UI output here. And the python code running the compile isn't just drawing lines; it correctly utilizes six standardized AutoCAD layers, meaning draftsmen can immediately hide furniture or lock walls just as they naturally would."

--- Slide 10 ---
**Title:** Code Deep Dive: The BSP Engine
**Content:** 
* Recursive Python algorithm guarantees 100% geometry coverage.
* Dynamic Axis Splitting: Prevents unusable thin rooms.
* Native proportional allocation based on brief sizes constraint.

**Visual:** 
* Use [Carbon](https://carbon.now.sh/) to take a high-quality screenshot of the code block below.
* Place it large and centered on the slide.

*Code Snippet for Slide:*
```python
def split(rect, r_list):
    cx, cy, cw, ch = rect
    # Base Case: Single room claims remaining rectangle
    if len(r_list) == 1:
        return [{"type": r_list[0]["type"], "x": cx, "y": cy, "width": cw, "height": ch}]
    
    # Split list and get area ratio
    half_idx = max(1, len(r_list) // 2)
    list1, list2 = r_list[:half_idx], r_list[half_idx:]
    ratio = sum(r["approxArea"] for r in list1) / total_area
    
    # Dynamically split across the longest axis to preserve usability
    if cw > ch:
        w1 = cw * ratio
        return split((cx, cy, w1, ch), list1) + split((cx + w1, cy, cw - w1, ch), list2)
    else:
        h1 = ch * ratio
        return split((cx, cy, cw, h1), list1) + split((cx, cy + h1, cw, ch - h1), list2)
```

**Script:** 
"In this slide, I want to show you the actual geometric engine. We don't rely on AI for drawing shapes; instead, we use a recursive Binary Space Partitioning algorithm written in Python. As you can see, the code dynamically splits the available rectangle across its longest axis using the proportional areas extracted by the LLM. This mathematical approach guarantees zero gaps or overlaps. It’s what transforms AutoDraft from a novelty visualization into a mathematically rigorous layout planner."


--- Slide 11 ---
**Title:** Architecture Deep Dive: Edge IPC Routing
**Content:** 
* `child_process` linking TypeScript to Python natively without network overhead.
* Complete validation layer utilizing `Zod` schemas.
* Fault-resistant STDIO piping instead of heavy Docker microservices.

**Visual:** 
* Extract the code below into Carbon and paste it onto the slide.

*Code Snippet for Slide:*
```typescript
export async function POST(request: NextRequest) {
    const parsedBrief = await request.json();
    
    // Serverless IPC execution without microservice architecture
    const floorPlan = await new Promise<FloorPlan>((resolve, reject) => {
      const child = execFile(pythonPath, [scriptPath, 'layout'], (err, stdout) => {
        if (err) reject(new Error(`Failed Layout: ${err.message}`));
        resolve(JSON.parse(stdout));
      });
      // Pipe LLM extracted JSON directly to Python Engine
      child.stdin.write(JSON.stringify(parsedBrief));
      child.stdin.end();
    });

    // Zod boundary schemas prevent output corruption
    return NextResponse.json(FloorPlanSchema.parse(floorPlan));
}
```

**Script:** 
"This slide shows our system's edge orchestration layer in Next.js. I intentionally avoided spinning up heavy REST microservices or containerizing everything locally just to run a Python script. Instead, I securely pipe the LLM's structured JSON directly into the Python engine's input stream utilizing native inter-process communication. We then catch the deterministic output and run it through strict Zod schemas. This means our UI safely receives perfectly typed TypeScript interfaces generated directly by Python logic, with no network latency."


--- Slide 12 ---
**Title:** Future Milestones & Review
**Content:** 
* **Milestone 1:** Architect-Override UI (Drag-and-drop borders).
* **Milestone 2:** Non-rectangular plot support (Voronoi partitioning).
* **Milestone 3:** Building Code Compliance logic.
* **Conclusion:** From 12 hours of manual drawing → a 5-second automated head start.
**Visual:** 
* An ascending staircase or roadmap graphic leading toward a target icon.
**Script:** 
"Looking ahead, the major next steps are adding an interactive architect-override UI, so they can manually drag wall borders before export, and building support for irregular, non-rectangular plots. Ultimately, AutoDraft proves that by pairing the linguistic intelligence of large language models with the deterministic perfection of mathematical algorithms, we can transform a 12-hour manual drafting bottleneck into a 5-second automated head start. Thank you, I'd love to take your questions."
