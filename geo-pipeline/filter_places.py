import json
from shapely.geometry import Point, Polygon

def load_outline(city):
    d = json.load(open(f'outline_{city}.json'))
    return Polygon(d['coords'])

def load_places(path):
    d = json.load(open(path, encoding='utf-8'))
    return d['elements']

CITY_FILES = {
    'gurugram': 'gurugram_places.json',
    'mumbai': 'mumbai_places.json',
    'bengaluru': 'bengaluru_places.json',
}

for city, path in CITY_FILES.items():
    outline = load_outline(city)
    places = load_places(path)
    out = []
    seen_names = set()
    for e in places:
        name = e.get('tags', {}).get('name', '').strip()
        if not name:
            continue
        lon, lat = e['lon'], e['lat']
        pt = Point(lon, lat)
        if not outline.contains(pt):
            continue
        key = name.lower()
        if key in seen_names:
            continue
        seen_names.add(key)
        out.append({
            'name': name,
            'lon': lon,
            'lat': lat,
            'place_type': e['tags'].get('place'),
        })
    print(city, 'kept', len(out), 'of', len(places))
    with open(f'places_{city}.json', 'w', encoding='utf-8') as f:
        json.dump(out, f, ensure_ascii=False, indent=1)
