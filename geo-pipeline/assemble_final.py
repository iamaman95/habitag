import json, re

def slugify(name):
    s = name.lower().strip()
    s = re.sub(r'[^a-z0-9]+', '-', s)
    return re.sub(r'^-+|-+$', '', s)

# ---------------- GURUGRAM: keep every real sector + resolved named corridors ----------------
gur_places = json.load(open('gurugram_all.json', encoding='utf-8'))
gur_named = json.load(open('resolved_gurugram_named.json', encoding='utf-8'))

# Drop noisy non-sector building/project names that aren't real localities people search for.
GUR_DROP = {
    'caitriona', 'espace', 'noble enclave', 'park view apartments', 'the close north',
    'the close south', 'tulip orange', 'national media centre', 'baans kusjla',
    'carterpuri village', 'islampur', 'om nagar', 'new colony', 'hans enclave',
    'rof sector 93 gurgaon', 'raj nagar', 'aravali retreat', 'ashok vihar phase iii extension',
    'naharpur rupa', 'shivaji nagar', 'vijay rattan vihar', 'maruti kunj',
}

gurugram = []
for p in gur_places:
    if p['name'].lower() in GUR_DROP:
        continue
    gurugram.append({'name': p['name'], 'lon': p['lon'], 'lat': p['lat'], 'source': 'osm-sector'})

for name, coord in gur_named.items():
    gurugram.append({'name': name, 'lon': coord['lon'], 'lat': coord['lat'], 'source': 'osm-named'})

print('gurugram final count:', len(gurugram))

# ---------------- MUMBAI: curated matches + resolved missing ----------------
curated = json.load(open('curated_matches.json', encoding='utf-8'))
resolved = json.load(open('resolved_missing.json', encoding='utf-8'))

mumbai = []
for m in curated['mumbai']['matched']:
    mumbai.append({'name': m['target'], 'lon': m['lon'], 'lat': m['lat'], 'source': 'osm-match'})
for name, coord in resolved['mumbai'].items():
    mumbai.append({'name': name, 'lon': coord['lon'], 'lat': coord['lat'], 'source': 'nominatim'})
print('mumbai final count:', len(mumbai))

# ---------------- BANGALORE: curated matches + resolved missing ----------------
bangalore = []
for m in curated['bengaluru']['matched']:
    bangalore.append({'name': m['target'], 'lon': m['lon'], 'lat': m['lat'], 'source': 'osm-match'})
for name, coord in resolved['bengaluru'].items():
    bangalore.append({'name': name, 'lon': coord['lon'], 'lat': coord['lat'], 'source': 'nominatim'})
print('bangalore final count:', len(bangalore))

for city, data in [('gurugram', gurugram), ('mumbai', mumbai), ('bangalore', bangalore)]:
    # dedupe by slug, keep first
    seen = set()
    deduped = []
    for e in data:
        slug = slugify(e['name'])
        if slug in seen:
            continue
        seen.add(slug)
        e['id'] = slug
        deduped.append(e)
    with open(f'final_{city}.json', 'w', encoding='utf-8') as f:
        json.dump(deduped, f, ensure_ascii=False, indent=1)
    print(city, 'deduped ->', len(deduped))
