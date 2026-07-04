import json
from shapely.geometry import shape, mapping, Polygon

def largest_poly(geom):
    if geom.geom_type == 'MultiPolygon':
        return sorted(geom.geoms, key=lambda g: -g.area)[0]
    return geom

def load_nominatim_polygon(path, tol):
    d = json.load(open(path, encoding='utf-8'))
    e = d[0]
    geom = shape(e['geojson'])
    geom = largest_poly(geom)
    simplified = geom.simplify(tol, preserve_topology=True)
    return simplified

gurugram = load_nominatim_polygon('boundary_Gurugram.json', 0.0009)
bengaluru = load_nominatim_polygon('boundary_Bengaluru.json', 0.0009)
mumbai = shape(json.load(open('mumbai_main.geojson')))

for name, poly in [('gurugram', gurugram), ('bengaluru', bengaluru), ('mumbai', mumbai)]:
    coords = list(poly.exterior.coords)
    print(name, 'points:', len(coords), 'bounds:', [round(b, 4) for b in poly.bounds])
    with open(f'outline_{name}.json', 'w') as f:
        json.dump({'bounds': poly.bounds, 'coords': coords}, f)
