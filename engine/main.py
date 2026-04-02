import sys
import json
import uuid
import datetime

def layout(brief):
    plot_width = brief["plotDimensions"]["width"]
    plot_height = brief["plotDimensions"]["height"]
    
    rooms = []
    for rc in brief["rooms"]:
        for i in range(rc["count"]):
            rooms.append({
                "type": rc["type"],
                "approxArea": rc["approxArea"],
                "requirements": rc.get("requirements", [])
            })

    def split(rect, r_list):
        if not r_list: return []
        if len(r_list) == 1:
            room = r_list[0]
            cx, cy, cw, ch = rect
            return [{"id": f"{room['type']}-{uuid.uuid4().hex[:6]}", "type": room["type"], 
                     "x": cx, "y": cy, "width": cw, "height": ch, "area": cw*ch, "doors": [], "windows": []}]
        
        # Sort rooms so similar ones stay together occasionally, but let's just use naive area partitioning
        total_area = sum(max(1, r["approxArea"]) for r in r_list)
        half_idx = max(1, len(r_list) // 2)
        list1 = r_list[:half_idx]
        list2 = r_list[half_idx:]
        area1 = sum(max(1, r["approxArea"]) for r in list1)
        
        ratio = area1 / total_area if total_area > 0 else 0.5
        
        cx, cy, cw, ch = rect
        # Split across the longest axis
        if cw > ch:
            w1 = cw * ratio
            w2 = cw - w1
            res1 = split((cx, cy, w1, ch), list1)
            res2 = split((cx + w1, cy, w2, ch), list2)
            return res1 + res2
        else:
            h1 = ch * ratio
            h2 = ch - h1
            res1 = split((cx, cy, cw, h1), list1)
            res2 = split((cx, cy + h1, cw, h2), list2)
            return res1 + res2

    placed_rooms = split((0, 0, plot_width, plot_height), rooms)
    
    # Add rudimentary doors and windows
    for pr in placed_rooms:
        cx, cy, cw, ch = pr["x"], pr["y"], pr["width"], pr["height"]
        # Basic heuristic for door/window
        pr["doors"] = [{"x": cx + cw/2, "y": cy, "wall": "bottom"}]
        if pr["type"] in ["bedroom", "living", "kitchen"]:
             pr["windows"] = [{"x": cx, "y": cy + ch/2, "wall": "left"}]
    
    total_area = sum(r["area"] for r in placed_rooms)
    
    return {
        "id": f"fp-{uuid.uuid4().hex[:8]}",
        "plotDimensions": brief["plotDimensions"],
        "rooms": placed_rooms,
        "createdAt": datetime.datetime.now().isoformat() + "Z",
        "metadata": {
            "totalArea": total_area,
            "coverage": (total_area / (plot_width * plot_height)) * 100 if plot_width*plot_height > 0 else 0,
            "optimized": True
        }
    }

def export_dxf(floor_plan):
    import ezdxf
    doc = ezdxf.new('R2010')
    msp = doc.modelspace()
    
    doc.layers.add("WALLS", color=7)
    doc.layers.add("DOORS", color=1)
    doc.layers.add("WINDOWS", color=5)
    doc.layers.add("TEXT", color=256)
    doc.layers.add("DIMENSIONS", color=2)
    doc.layers.add("FURNITURE", color=8)
    
    pd = floor_plan["plotDimensions"]
    pw, ph = pd["width"], pd["height"]
    msp.add_lwpolyline([(0,0), (pw,0), (pw,ph), (0,ph)], close=True, dxfattribs={"layer": "WALLS"})
    
    for r in floor_plan["rooms"]:
        rx, ry, rw, rh = r["x"], r["y"], r["width"], r["height"]
        msp.add_lwpolyline([(rx, ry), (rx+rw, ry), (rx+rw, ry+rh), (rx, ry+rh)], close=True, dxfattribs={"layer": "WALLS"})
        
        msp.add_text(r["type"].upper(), dxfattribs={
            "layer": "TEXT", "height": max(0.2, min(rw, rh) * 0.15)
        }).set_placement((rx + rw/2, ry + rh/2), align=ezdxf.enums.TextEntityAlignment.MIDDLE_CENTER)
        
        msp.add_text(f"{r['area']:.1f}m2", dxfattribs={
            "layer": "DIMENSIONS", "height": max(0.15, min(rw, rh) * 0.1)
        }).set_placement((rx + 0.1, ry + rh - 0.4))
        
        for d in r.get("doors", []):
            dx, dy = d["x"], d["y"]
            wall = d["wall"]
            if wall in ["top", "bottom"]:
                msp.add_line((dx - 0.4, dy), (dx + 0.4, dy), dxfattribs={"layer": "DOORS"})
            else:
                msp.add_line((dx, dy - 0.4), (dx, dy + 0.4), dxfattribs={"layer": "DOORS"})
                
        for w in r.get("windows", []):
            wx, wy = w["x"], w["y"]
            wall = w["wall"]
            if wall in ["left", "right"]:
                msp.add_line((wx, wy - 0.4), (wx, wy + 0.4), dxfattribs={"layer": "WINDOWS"})
                msp.add_line((wx+0.05, wy - 0.4), (wx+0.05, wy + 0.4), dxfattribs={"layer": "WINDOWS"})
            else:
                msp.add_line((wx - 0.4, wy), (wx + 0.4, wy), dxfattribs={"layer": "WINDOWS"})
                msp.add_line((wx - 0.4, wy+0.05), (wx + 0.4, wy+0.05), dxfattribs={"layer": "WINDOWS"})
                
        # Basic Furniture Layout
        rt = r["type"].lower()
        if rt == "bedroom" and rw > 2 and rh > 2:
            # Draw a bed (1.5 x 2.0)
            msp.add_lwpolyline([(rx + 0.2, ry + 0.2), (rx + 1.7, ry + 0.2), (rx + 1.7, ry + 2.2), (rx + 0.2, ry + 2.2)], close=True, dxfattribs={"layer": "FURNITURE"})
            msp.add_text("BED", dxfattribs={"layer": "FURNITURE", "height": 0.2}).set_placement((rx + 0.95, ry + 1.2), align=ezdxf.enums.TextEntityAlignment.MIDDLE_CENTER)
        elif rt == "living" and rw > 2.5 and rh > 2.5:
            # Draw a sofa (2.0 x 0.8)
            msp.add_lwpolyline([(rx + 0.5, ry + 0.5), (rx + 2.5, ry + 0.5), (rx + 2.5, ry + 1.3), (rx + 0.5, ry + 1.3)], close=True, dxfattribs={"layer": "FURNITURE"})
            msp.add_text("SOFA", dxfattribs={"layer": "FURNITURE", "height": 0.2}).set_placement((rx + 1.5, ry + 0.9), align=ezdxf.enums.TextEntityAlignment.MIDDLE_CENTER)
        elif rt == "kitchen" and rw > 1 and rh > 1:
            # Draw a counter (0.6 thick)
            msp.add_lwpolyline([(rx, ry), (rx + min(rw, 2.5), ry), (rx + min(rw, 2.5), ry + 0.6), (rx, ry + 0.6)], close=True, dxfattribs={"layer": "FURNITURE"})
            msp.add_text("COUNTER", dxfattribs={"layer": "FURNITURE", "height": 0.15}).set_placement((rx + min(rw, 2.5)/2, ry + 0.3), align=ezdxf.enums.TextEntityAlignment.MIDDLE_CENTER)
        elif rt == "bathroom" and rw > 1 and rh > 1:
            # Draw a shower base (0.9 x 0.9)
            msp.add_lwpolyline([(rx, ry+rh-0.9), (rx+0.9, ry+rh-0.9), (rx+0.9, ry+rh), (rx, ry+rh)], close=True, dxfattribs={"layer": "FURNITURE"})
            msp.add_line((rx, ry+rh-0.9), (rx+0.9, ry+rh), dxfattribs={"layer": "FURNITURE"})
            msp.add_line((rx+0.9, ry+rh-0.9), (rx, ry+rh), dxfattribs={"layer": "FURNITURE"})

    import io
    out = io.StringIO()
    doc.write(out)
    return out.getvalue()
    
if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser()
    parser.add_argument("command", choices=["layout", "export"])
    args = parser.parse_args()
    
    input_data = sys.stdin.read()
    if args.command == "layout":
        brief = json.loads(input_data)
        fp = layout(brief)
        print(json.dumps(fp))
    elif args.command == "export":
        fp = json.loads(input_data)
        dxf_str = export_dxf(fp)
        sys.stdout.write(dxf_str)
