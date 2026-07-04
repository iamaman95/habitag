# -*- coding: utf-8 -*-
import json, math
from shapely.geometry import Polygon, MultiPoint, Point, shape, mapping
from shapely import voronoi_polygons
from shapely.ops import unary_union

CITY_MAP = {
    'gurgaon': ('gurugram', 'outline_gurugram.json', 'final_gurugram.json'),
    'mumbai': ('mumbai', 'outline_mumbai.json', 'final_mumbai.json'),
    'bangalore': ('bengaluru', 'outline_bengaluru.json', 'final_bangalore.json'),
}

VIEW_W_BY_CITY = {'gurgaon': 1500, 'mumbai': 900, 'bangalore': 1000}

def project_factory(outline_coords, VIEW_W):
    lons = [c[0] for c in outline_coords]
    lats = [c[1] for c in outline_coords]
    min_lon, max_lon = min(lons), max(lons)
    min_lat, max_lat = min(lats), max(lats)
    mean_lat = (min_lat + max_lat) / 2
    km_per_deg_lon = 111.32 * math.cos(math.radians(mean_lat))
    km_per_deg_lat = 110.57
    width_km = (max_lon - min_lon) * km_per_deg_lon
    height_km = (max_lat - min_lat) * km_per_deg_lat
    scale = VIEW_W / width_km
    view_h = height_km * scale
    pad = 20

    def project(lon, lat):
        x = (lon - min_lon) * km_per_deg_lon * scale + pad
        # SVG y grows downward; lat grows northward -> flip
        y = (max_lat - lat) * km_per_deg_lat * scale + pad
        return x, y

    return project, view_h + pad * 2, width_km, height_km

for city_id, (pyname, outline_file, places_file) in CITY_MAP.items():
    outline_data = json.load(open(outline_file, encoding='utf-8'))
    outline_poly = Polygon(outline_data['coords'])
    places = json.load(open(places_file, encoding='utf-8'))

    VIEW_W = VIEW_W_BY_CITY[city_id]
    project, view_h, width_km, height_km = project_factory(outline_data['coords'], VIEW_W)

    pts = [Point(p['lon'], p['lat']) for p in places]
    mp = MultiPoint(pts)

    # Voronoi over the real lon/lat points, extended envelope so edge cells are large
    # enough to be clipped cleanly by the outline.
    minx, miny, maxx, maxy = outline_poly.bounds
    dx, dy = (maxx - minx), (maxy - miny)
    envelope = Polygon([
        (minx - dx, miny - dy), (maxx + dx, miny - dy),
        (maxx + dx, maxy + dy), (minx - dx, maxy + dy),
    ])
    cells = list(voronoi_polygons(mp, extend_to=envelope).geoms)

    # match each cell back to its seed point (contains-check first, then nearest
    # fallback so near-coincident points never silently drop a locality)
    used_cells = set()
    assigned = [None] * len(places)
    for i, pt in enumerate(pts):
        for ci, cell in enumerate(cells):
            if ci in used_cells:
                continue
            if cell.contains(pt) or cell.distance(pt) < 1e-9:
                assigned[i] = cell
                used_cells.add(ci)
                break
    for i, pt in enumerate(pts):
        if assigned[i] is not None:
            continue
        best_ci, best_d = None, None
        for ci, cell in enumerate(cells):
            if ci in used_cells:
                continue
            d = cell.distance(pt)
            if best_d is None or d < best_d:
                best_d, best_ci = d, ci
        if best_ci is not None:
            assigned[i] = cells[best_ci]
            used_cells.add(best_ci)

    missing = sum(1 for a in assigned if a is None)
    print(city_id, 'places:', len(places), 'voronoi cells:', len(cells), 'unmatched:', missing)

    out_features = []
    for i, place in enumerate(places):
        cell = assigned[i]
        if cell is None:
            continue
        clipped = cell.intersection(outline_poly)
        if clipped.is_empty:
            continue
        if clipped.geom_type == 'MultiPolygon':
            clipped = sorted(clipped.geoms, key=lambda g: -g.area)[0]
        if clipped.geom_type != 'Polygon':
            continue
        simplified = clipped.simplify(0.00025, preserve_topology=True)
        ring = list(simplified.exterior.coords)
        svg_points = [project(lon, lat) for lon, lat in ring]
        rp = simplified.representative_point()
        label_x, label_y = project(rp.x, rp.y)
        out_features.append({
            'id': place['id'],
            'name': place['name'],
            'points': [[round(x, 1), round(y, 1)] for x, y in svg_points],
            'labelX': round(label_x, 1),
            'labelY': round(label_y, 1),
            'area': round(clipped.area, 8),
        })

    outline_svg = [project(lon, lat) for lon, lat in outline_data['coords']]

    result = {
        'cityId': city_id,
        'viewBox': {'w': VIEW_W + 40, 'h': round(view_h, 1)},
        'outline': [[round(x, 1), round(y, 1)] for x, y in outline_svg],
        'cells': out_features,
    }
    with open(f'tessellation_{city_id}.json', 'w', encoding='utf-8') as f:
        json.dump(result, f, ensure_ascii=False)
    print(' ->', city_id, 'cells written:', len(out_features), 'viewBox', result['viewBox'])
