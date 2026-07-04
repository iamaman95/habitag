import json, time, urllib.request, urllib.parse

def nominatim(query):
    url = 'https://nominatim.openstreetmap.org/search?' + urllib.parse.urlencode({
        'q': query, 'format': 'json', 'limit': 1,
    })
    req = urllib.request.Request(url, headers={'User-Agent': 'HabiTag-dev/0.1 (contact:837aman@gmail.com)'})
    with urllib.request.urlopen(req, timeout=15) as resp:
        data = json.loads(resp.read().decode('utf-8'))
    if not data:
        return None
    return float(data[0]['lon']), float(data[0]['lat'])

MUMBAI_MISSING = ['Khar West', 'Dahisar', 'Mira Road', 'Matunga', 'Sion', 'Byculla',
    'Nepean Sea Road', 'Walkeshwar', 'Marine Lines', 'Kanjurmarg', 'Govandi',
    'Thane West', 'Thane East', 'Vashi', 'Nerul', 'Kharghar', 'Panvel',
    'Airoli', 'Kopar Khairane', 'Belapur']
BANGALORE_MISSING = ['Ulsoor', 'Sarjapur Road', 'Electronic City', 'Kanakapura Road',
    'Banashankari Stage VI', 'Bannerghatta Road', 'Chandapura']

results = {'mumbai': {}, 'bengaluru': {}}
for name in MUMBAI_MISSING:
    r = nominatim(f'{name}, Mumbai, India')
    print('mumbai', name, r)
    if r:
        results['mumbai'][name] = {'lon': r[0], 'lat': r[1]}
    time.sleep(1.1)

for name in BANGALORE_MISSING:
    r = nominatim(f'{name}, Bangalore, India')
    print('bengaluru', name, r)
    if r:
        results['bengaluru'][name] = {'lon': r[0], 'lat': r[1]}
    time.sleep(1.1)

with open('resolved_missing.json', 'w', encoding='utf-8') as f:
    json.dump(results, f, ensure_ascii=False, indent=1)
