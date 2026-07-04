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

NAMED = ['Golf Course Road, Gurugram', 'Cyber City, Gurugram', 'Sushant Lok 1, Gurugram',
    'South City 1, Gurugram', 'Udyog Vihar, Gurugram', 'Sohna Road, Gurugram',
    'Manesar, Gurugram', 'Palam Vihar, Gurugram', 'Golf Course Extension Road, Gurugram']

results = {}
for name in NAMED:
    r = nominatim(name)
    print(name, r)
    if r:
        results[name.split(',')[0]] = {'lon': r[0], 'lat': r[1]}
    time.sleep(1.1)

with open('resolved_gurugram_named.json', 'w', encoding='utf-8') as f:
    json.dump(results, f, ensure_ascii=False, indent=1)
