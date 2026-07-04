# -*- coding: utf-8 -*-
import json, re, difflib

def norm(s):
    s = s.lower().strip()
    s = re.sub(r'[^a-z0-9]+', ' ', s)
    return re.sub(r'\s+', ' ', s).strip()

def load(city):
    return json.load(open(f'places_{city}.json', encoding='utf-8'))

def match(target, places_by_norm, extra_aliases=None):
    """Return (lon, lat, matched_name) or None."""
    n = norm(target)
    if n in places_by_norm:
        e = places_by_norm[n]
        return e['lon'], e['lat'], e['name']
    if extra_aliases and target in extra_aliases:
        for alias in extra_aliases[target]:
            an = norm(alias)
            if an in places_by_norm:
                e = places_by_norm[an]
                return e['lon'], e['lat'], e['name']
    # fuzzy fallback
    close = difflib.get_close_matches(n, places_by_norm.keys(), n=1, cutoff=0.86)
    if close:
        e = places_by_norm[close[0]]
        return e['lon'], e['lat'], e['name']
    return None

# ---- MUMBAI target list (well-known localities used in real estate listings) ----
MUMBAI_TARGETS = [
    'Bandra West', 'Bandra East', 'Khar West', 'Santacruz West', 'Santacruz East',
    'Vile Parle West', 'Vile Parle East', 'Andheri West', 'Andheri East',
    'Juhu', 'Versova', 'Jogeshwari West', 'Jogeshwari East', 'Goregaon West', 'Goregaon East',
    'Malad West', 'Malad East', 'Kandivali West', 'Kandivali East',
    'Borivali West', 'Borivali East', 'Dahisar', 'Mira Road',
    'Worli', 'Lower Parel', 'Prabhadevi', 'Dadar West', 'Dadar East', 'Parel',
    'Mahim', 'Matunga', 'Sion', 'Wadala', 'Byculla', 'Mazgaon',
    'Colaba', 'Cuffe Parade', 'Malabar Hill', 'Nepean Sea Road', 'Walkeshwar',
    'Fort', 'Marine Lines', 'Churchgate', 'Girgaon',
    'Bandra Kurla Complex', 'Kurla West', 'Kurla East', 'Ghatkopar West', 'Ghatkopar East',
    'Vikhroli West', 'Vikhroli East', 'Powai', 'Kanjurmarg', 'Bhandup West', 'Bhandup East',
    'Mulund West', 'Mulund East', 'Chembur', 'Govandi', 'Deonar',
    'Thane West', 'Thane East', 'Vashi', 'Nerul', 'Kharghar', 'Panvel',
    'Airoli', 'Kopar Khairane', 'Belapur',
]
MUMBAI_ALIASES = {
    'Mira Road': ['Mira Bhayandar', 'Mira Road East'],
    'Belapur': ['CBD Belapur', 'New Panvel'],
}

# ---- BANGALORE target list ----
BANGALORE_TARGETS = [
    'Indiranagar', 'Koramangala', 'HSR Layout', 'BTM Layout', 'Jayanagar', 'JP Nagar',
    'Banashankari', 'Basavanagudi', 'Malleswaram', 'Rajajinagar', 'Vijayanagar',
    'Vasanth Nagar', 'Ulsoor', 'Frazer Town', 'Cooke Town', 'Cox Town',
    'Whitefield', 'Marathahalli', 'Bellandur', 'Sarjapur Road', 'HAL 2nd Stage',
    'Domlur', 'CV Raman Nagar', 'KR Puram', 'Mahadevapura',
    'Electronic City', 'Bommanahalli', 'Hongasandra', 'Begur',
    'Hebbal', 'Yelahanka', 'Jakkur', 'RT Nagar', 'Sanjay Nagar',
    'Devanahalli', 'Yeshwanthpur', 'Peenya', 'Rajarajeshwari Nagar',
    'Kengeri', 'Uttarahalli', 'Kanakapura Road', 'Banashankari Stage VI',
    'Nagarbhavi', 'Vidyaranyapura', 'Hennur', 'Kalyan Nagar', 'Horamavu',
    'Bannerghatta Road', 'Arekere', 'Kudlu', 'Chandapura',
    'Sadashivanagar', 'Seshadripuram', 'Shivajinagar', 'Richmond Town',
]
BANGALORE_ALIASES = {
    'Indiranagar': ['Indira Nagar'],
    'Whitefield': ['ITPL'],
}

# ---- GURUGRAM: use (almost) all real numbered sectors + named colonies ----
def gurugram_targets(places):
    names = [p['name'] for p in places]
    return names  # keep everything; we'll price all sectors programmatically

results = {}
for city, targets, aliases in [
    ('mumbai', MUMBAI_TARGETS, MUMBAI_ALIASES),
    ('bengaluru', BANGALORE_TARGETS, BANGALORE_ALIASES),
]:
    places = load(city)
    by_norm = {norm(p['name']): p for p in places}
    matched, missing = [], []
    for t in targets:
        r = match(t, by_norm, aliases)
        if r:
            lon, lat, osm_name = r
            matched.append({'target': t, 'lon': lon, 'lat': lat, 'osm_name': osm_name})
        else:
            missing.append(t)
    results[city] = {'matched': matched, 'missing': missing}
    print(city, 'matched', len(matched), 'missing', len(missing), missing)

with open('curated_matches.json', 'w', encoding='utf-8') as f:
    json.dump(results, f, ensure_ascii=False, indent=1)

gur_places = load('gurugram')
print('gurugram total real points available:', len(gur_places))
with open('gurugram_all.json', 'w', encoding='utf-8') as f:
    json.dump(gur_places, f, ensure_ascii=False, indent=1)
