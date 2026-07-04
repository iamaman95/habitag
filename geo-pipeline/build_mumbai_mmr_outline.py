import json
from shapely.geometry import LineString, shape, mapping
from shapely.ops import unary_union, polygonize

def rel_to_polygons(relpath):
    d = json.load(open(relpath, encoding='utf-8'))
    rel = [e for e in d['elements'] if e['type'] == 'relation'][0]
    outer_ways = [m for m in rel['members'] if m.get('role') == 'outer' and 'geometry' in m]
    lines = [LineString([(pt['lon'], pt['lat']) for pt in w['geometry']]) for w in outer_ways if len(w['geometry']) >= 2]
    return list(polygonize(lines))

mumbai_main = shape(json.load(open('mumbai_main.geojson')))
thane_polys = rel_to_polygons('rel_7120000.json')
nm_polys = rel_to_polygons('rel_13180880.json')

thane = sorted(thane_polys, key=lambda g: -g.area)[0] if thane_polys else None
nm = sorted(nm_polys, key=lambda g: -g.area)[0] if nm_polys else None

print('thane area', thane.area if thane else None, thane.bounds if thane else None)
print('navi mumbai area', nm.area if nm else None, nm.bounds if nm else None)

merged = unary_union([p for p in [mumbai_main, thane, nm] if p is not None])
if merged.geom_type == 'MultiPolygon':
    parts = sorted(merged.geoms, key=lambda g: -g.area)
    print('pieces:', [(round(p.area,5)) for p in parts[:5]])
    # buffer slightly and re-union to bridge tiny gaps between adjacent districts, then take largest
    merged2 = unary_union([p.buffer(0.0015) for p in parts]).buffer(-0.0015)
    if merged2.geom_type == 'MultiPolygon':
        merged2 = sorted(merged2.geoms, key=lambda g: -g.area)[0]
    merged = merged2

simplified = merged.simplify(0.0007, preserve_topology=True)
print('final points:', len(simplified.exterior.coords), 'bounds:', simplified.bounds)

with open('outline_mumbai.json', 'w') as f:
    json.dump({'bounds': simplified.bounds, 'coords': list(simplified.exterior.coords)}, f)
