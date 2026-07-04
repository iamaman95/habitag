import json
from shapely.geometry import Polygon, MultiPolygon
from shapely.ops import unary_union, polygonize

def rel_to_polygons(relpath):
    d = json.load(open(relpath, encoding='utf-8'))
    rel = [e for e in d['elements'] if e['type'] == 'relation'][0]
    members = rel['members']
    # outer ways only (ignore inner/holes for a simple outline)
    outer_ways = [m for m in members if m.get('role') == 'outer' and 'geometry' in m]
    segments = []
    for w in outer_ways:
        coords = [(pt['lon'], pt['lat']) for pt in w['geometry']]
        segments.append(coords)
    # stitch ways into rings via polygonize (handles ways split across the boundary)
    from shapely.geometry import LineString
    lines = [LineString(seg) for seg in segments if len(seg) >= 2]
    polys = list(polygonize(lines))
    return polys

p1 = rel_to_polygons('rel_7964375.json')  # Mumbai Suburban
p2 = rel_to_polygons('rel_7964376.json')  # Mumbai City
all_polys = p1 + p2
merged = unary_union(all_polys)
if merged.geom_type == 'MultiPolygon':
    # keep the largest pieces (drop tiny slivers from polygonize artifacts)
    parts = sorted(merged.geoms, key=lambda g: g.area, reverse=True)
    merged = unary_union(parts[:3]) if len(parts) > 1 else parts[0]

print(merged.geom_type, merged.area, merged.bounds)
with open('mumbai_outline.geojson', 'w') as f:
    json.dump({"type": "Feature", "geometry": json.loads(
        __import__('shapely').to_geojson(merged) if hasattr(__import__('shapely'), 'to_geojson') else None
    )}, f) if False else None

from shapely import to_geojson
with open('mumbai_outline.geojson', 'w') as f:
    f.write(to_geojson(merged))
