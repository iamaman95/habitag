# -*- coding: utf-8 -*-
import json
from shapely.geometry import Polygon, Point, mapping

OUTLINE_FILES = {
    'gurugram': 'outline_gurugram.json',
    'mumbai': 'outline_mumbai.json',
    'bangalore': 'outline_bengaluru.json',
}

# Exact-duplicate geocodes for East/West suburb pairs (Nominatim resolves both
# to the shared railway station). Nudge ~500-700m to the actual side of the
# line the name refers to, rather than leaving them coincident.
EW_NUDGE_DEG = 0.006

# Small buffer to absorb boundary-simplification artifacts (a locality that is
# genuinely inside the city but lands just outside our simplified outline by
# a few hundred meters). Points still beyond this margin are real outliers
# (a different town) and get dropped rather than force-included.
BOUNDARY_MARGIN_DEG = 0.012  # ~1.3km

for city, outline_file in OUTLINE_FILES.items():
    outline_data = json.load(open(outline_file, encoding='utf-8'))
    outline = Polygon(outline_data['coords'])
    buffered = outline.buffer(BOUNDARY_MARGIN_DEG)
    places = json.load(open(f'final_{city}.json', encoding='utf-8'))

    kept, dropped = [], []
    for p in places:
        name = p['name']
        if name.endswith(' East'):
            p['lon'] += EW_NUDGE_DEG
        elif name.endswith(' West'):
            p['lon'] -= EW_NUDGE_DEG
        pt = Point(p['lon'], p['lat'])
        if buffered.contains(pt):
            kept.append(p)
        else:
            dropped.append(name)

    print(city, 'kept', len(kept), 'dropped (genuinely outside city, >650m):', dropped)
    with open(f'final_{city}.json', 'w', encoding='utf-8') as f:
        json.dump(kept, f, ensure_ascii=False, indent=1)

    # Persist the buffered outline as the actual clip/draw boundary so kept
    # points (incl. those in the margin) always land inside their own cell.
    with open(outline_file, 'w') as f:
        json.dump({'bounds': buffered.bounds, 'coords': list(buffered.exterior.coords)}, f)
