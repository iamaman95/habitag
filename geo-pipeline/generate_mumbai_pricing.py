# -*- coding: utf-8 -*-
import json, re, random

random.seed(7)

def slugify(name):
    s = name.lower().strip()
    s = re.sub(r'[^a-z0-9]+', '-', s)
    return re.sub(r'^-+|-+$', '', s)

ANCHORS = {
    'bandra-west': {'tier_rent': 1, 'tier_buy': 1, 'rent_1bhk': (45000, 70000), 'rent_2bhk': (80000, 140000), 'rent_3bhk': (150000, 280000), 'buy': (35000, 55000), 'conf': 'low', 'notes': 'Iconic upscale suburb, celebrity homes'},
    'worli': {'tier_rent': 1, 'tier_buy': 1, 'rent_1bhk': (50000, 75000), 'rent_2bhk': (90000, 160000), 'rent_3bhk': (170000, 320000), 'buy': (40000, 60000), 'conf': 'low', 'notes': 'Sea-facing luxury towers'},
    'malabar-hill': {'tier_rent': 1, 'tier_buy': 1, 'rent_1bhk': (55000, 85000), 'rent_2bhk': (100000, 180000), 'rent_3bhk': (200000, 400000), 'buy': (50000, 80000), 'conf': 'low', 'notes': 'Most premium South Mumbai address'},
    'powai': {'tier_rent': 2, 'tier_buy': 2, 'rent_1bhk': (28000, 40000), 'rent_2bhk': (45000, 65000), 'rent_3bhk': (70000, 100000), 'buy': (20000, 28000), 'conf': 'medium', 'notes': 'IT hub, lakeside, family-friendly'},
    'andheri-west': {'tier_rent': 2, 'tier_buy': 2, 'rent_1bhk': (25000, 38000), 'rent_2bhk': (40000, 60000), 'rent_3bhk': (65000, 95000), 'buy': (18000, 26000), 'conf': 'medium', 'notes': 'Commercial + residential hub, well connected'},
    'juhu': {'tier_rent': 1, 'tier_buy': 1, 'rent_1bhk': (40000, 60000), 'rent_2bhk': (70000, 120000), 'rent_3bhk': (130000, 240000), 'buy': (30000, 48000), 'conf': 'low', 'notes': 'Beachside premium locality'},
    'lower-parel': {'tier_rent': 1, 'tier_buy': 2, 'rent_1bhk': (35000, 50000), 'rent_2bhk': (55000, 85000), 'rent_3bhk': (90000, 150000), 'buy': (25000, 35000), 'conf': 'medium', 'notes': 'Redeveloped mill-land, corporate towers'},
    'chembur': {'tier_rent': 3, 'tier_buy': 3, 'rent_1bhk': (18000, 26000), 'rent_2bhk': (28000, 40000), 'rent_3bhk': (42000, 60000), 'buy': (13000, 18000), 'conf': 'medium', 'notes': 'Established, good metro connectivity'},
    'ghatkopar-east': {'tier_rent': 3, 'tier_buy': 3, 'rent_1bhk': (16000, 23000), 'rent_2bhk': (25000, 36000), 'rent_3bhk': (38000, 55000), 'buy': (12000, 16000), 'conf': 'medium', 'notes': 'Central suburb, metro hub'},
    'borivali-west': {'tier_rent': 3, 'tier_buy': 3, 'rent_1bhk': (15000, 21000), 'rent_2bhk': (23000, 33000), 'rent_3bhk': (35000, 50000), 'buy': (11000, 15000), 'conf': 'medium', 'notes': 'Family-friendly, near national park'},
    'kandivali-west': {'tier_rent': 3, 'tier_buy': 4, 'rent_1bhk': (13000, 19000), 'rent_2bhk': (20000, 29000), 'rent_3bhk': (31000, 44000), 'buy': (9500, 13000), 'conf': 'medium', 'notes': 'Value suburb, growing infra'},
    'thane-west': {'tier_rent': 4, 'tier_buy': 4, 'rent_1bhk': (11000, 16000), 'rent_2bhk': (17000, 25000), 'rent_3bhk': (27000, 38000), 'buy': (8000, 11500), 'conf': 'low', 'notes': 'Emerging satellite city, high growth'},
    'vashi': {'tier_rent': 4, 'tier_buy': 4, 'rent_1bhk': (10000, 15000), 'rent_2bhk': (16000, 23000), 'rent_3bhk': (25000, 36000), 'buy': (7500, 10500), 'conf': 'low', 'notes': 'Planned township, good value'},
    'panvel': {'tier_rent': 5, 'tier_buy': 5, 'rent_1bhk': (7000, 10500), 'rent_2bhk': (11000, 16000), 'rent_3bhk': (17000, 24000), 'buy': (4500, 6500), 'conf': 'low', 'notes': 'New growth corridor near upcoming airport'},
    'mulund-west': {'tier_rent': 3, 'tier_buy': 3, 'rent_1bhk': (14000, 20000), 'rent_2bhk': (22000, 31000), 'rent_3bhk': (33000, 47000), 'buy': (10500, 14500), 'conf': 'medium', 'notes': 'Green, well-planned eastern suburb'},
}

# tier_rent, tier_buy, one-line context per locality (genuine, widely-known market position)
LOCALITY_TIERS = {
    'Airoli': (4, 4, 'Navi Mumbai IT corridor, planned township'),
    'Andheri East': (2, 3, 'Commercial/airport-adjacent, mixed residential'),
    'Bandra East': (2, 3, 'BKC-adjacent, redeveloping mill/slum-rehab mix'),
    'Bandra Kurla Complex': (1, 1, "Mumbai's financial district, ultra-premium"),
    'Belapur': (4, 4, 'CBD Navi Mumbai, planned sector township'),
    'Bhandup East': (4, 4, 'Industrial-adjacent eastern suburb'),
    'Bhandup West': (3, 4, 'Eastern suburb, improving connectivity'),
    'Borivali East': (3, 4, 'Family suburb, national park adjacent'),
    'Byculla': (2, 3, 'Central Mumbai, redeveloping mill land'),
    'Churchgate': (1, 1, 'CBD South Mumbai, heritage premium'),
    'Colaba': (1, 1, 'South Mumbai landmark district'),
    'Cuffe Parade': (1, 1, 'Sea-facing South Mumbai luxury'),
    'Dadar East': (2, 3, 'Central hub, mixed old/new development'),
    'Dadar West': (2, 2, 'Prime central Mumbai, cultural hub'),
    'Dahisar': (4, 4, 'Northern extreme suburb, budget-friendly'),
    'Deonar': (4, 4, 'Eastern suburb, industrial-adjacent'),
    'Fort': (1, 1, 'Historic CBD, commercial-residential mix'),
    'Ghatkopar West': (3, 3, 'Established, well-connected suburb'),
    'Girgaon': (2, 2, 'Old Mumbai heritage neighborhood'),
    'Goregaon East': (3, 3, 'Film City-adjacent, commercial growth'),
    'Goregaon West': (2, 3, 'Established suburb, good connectivity'),
    'Govandi': (5, 5, 'Industrial eastern periphery'),
    'Jogeshwari East': (3, 4, 'Industrial-adjacent eastern suburb'),
    'Jogeshwari West': (3, 3, 'Established western suburb'),
    'Kandivali East': (3, 4, 'Developing eastern suburb'),
    'Kanjurmarg': (3, 4, 'Eastern suburb, IT office growth'),
    'Khar West': (1, 1, 'Upscale western suburb, Bandra-adjacent'),
    'Kharghar': (4, 4, 'Navi Mumbai hill-station township'),
    'Kopar Khairane': (4, 4, 'Navi Mumbai residential sector'),
    'Kurla East': (4, 4, 'Industrial/transit hub, budget housing'),
    'Kurla West': (3, 4, 'Central transit hub'),
    'Mahim': (2, 2, 'Central-west, heritage residential'),
    'Malad East': (3, 4, 'Developing eastern suburb'),
    'Malad West': (2, 3, 'Established western suburb'),
    'Marine Lines': (1, 1, 'South Mumbai, sea-facing heritage'),
    'Matunga': (2, 2, 'Cultural hub, planned old-Mumbai layout'),
    'Mazgaon': (2, 3, 'Port-adjacent central Mumbai'),
    'Mira Road': (4, 5, 'Far northern extension, budget-friendly'),
    'Mulund East': (3, 4, 'Eastern extension of Mulund'),
    'Nepean Sea Road': (1, 1, 'Ultra-premium South Mumbai address'),
    'Nerul': (3, 4, 'Well-planned Navi Mumbai sector'),
    'Parel': (1, 2, 'Redeveloped mill land, corporate towers'),
    'Prabhadevi': (1, 1, 'Prime central Mumbai, sea-facing'),
    'Santacruz East': (2, 3, 'Airport-adjacent eastern suburb'),
    'Santacruz West': (1, 2, 'Upscale western suburb'),
    'Sion': (2, 3, 'Central Mumbai, well connected'),
    'Thane East': (4, 4, 'Industrial-adjacent Thane suburb'),
    'Vasant Kunj South': (3, 3, 'placeholder'),
    'Versova': (2, 2, 'Beachside western suburb, film industry'),
    'Vikhroli East': (3, 4, 'Industrial-adjacent eastern suburb'),
    'Vikhroli West': (2, 3, 'Established western suburb'),
    'Vile Parle East': (2, 3, 'Airport-adjacent eastern suburb'),
    'Vile Parle West': (1, 2, 'Upscale western suburb'),
    'Wadala': (2, 3, 'Central-east, improving infrastructure'),
    'Walkeshwar': (1, 1, 'Ultra-premium South Mumbai hillside'),
}

TIER_BASELINE_RENT = {
    1: {'1bhk': (35000, 55000), '2bhk': (65000, 110000), '3bhk': (120000, 220000)},
    2: {'1bhk': (24000, 36000), '2bhk': (40000, 60000), '3bhk': (65000, 95000)},
    3: {'1bhk': (16000, 23000), '2bhk': (25000, 36000), '3bhk': (38000, 55000)},
    4: {'1bhk': (10500, 16000), '2bhk': (17000, 25000), '3bhk': (27000, 38000)},
    5: {'1bhk': (7000, 10500), '2bhk': (11000, 16000), '3bhk': (17000, 24000)},
}
TIER_BASELINE_BUY = {
    1: (28000, 50000), 2: (17000, 26000), 3: (10500, 16000), 4: (7500, 11000), 5: (4500, 6500),
}

def jitter_range(lo, hi, seed):
    r = random.Random(seed)
    f1 = 1 + r.uniform(-0.06, 0.06)
    f2 = 1 + r.uniform(-0.06, 0.06)
    return round(lo * f1 / 100) * 100, round(hi * f2 / 100) * 100

places = json.load(open('final_mumbai.json', encoding='utf-8'))
out = []
for p in places:
    slug = slugify(p['name'])
    if slug in ANCHORS:
        a = ANCHORS[slug]
        out.append({
            'id': slug, 'name': p['name'],
            'tier_rent': a['tier_rent'], 'tier_buy': a['tier_buy'],
            'rent_1bhk': {'min': a['rent_1bhk'][0], 'max': a['rent_1bhk'][1]},
            'rent_2bhk': {'min': a['rent_2bhk'][0], 'max': a['rent_2bhk'][1]},
            'rent_3bhk': {'min': a['rent_3bhk'][0], 'max': a['rent_3bhk'][1]},
            'buy_price_per_sqft': {'min': a['buy'][0], 'max': a['buy'][1]},
            'data_confidence': a['conf'], 'notes': a['notes'],
        })
        continue
    if p['name'] not in LOCALITY_TIERS:
        print('WARNING: no tier for', p['name'])
        continue
    tier_rent, tier_buy, label = LOCALITY_TIERS[p['name']]
    seed = abs(hash(slug)) % (10**6)
    rb = TIER_BASELINE_RENT[tier_rent]
    bb = TIER_BASELINE_BUY[tier_buy]
    r1 = jitter_range(*rb['1bhk'], seed)
    r2 = jitter_range(*rb['2bhk'], seed + 1)
    r3 = jitter_range(*rb['3bhk'], seed + 2)
    buy = jitter_range(*bb, seed + 3)
    out.append({
        'id': slug, 'name': p['name'],
        'tier_rent': tier_rent, 'tier_buy': tier_buy,
        'rent_1bhk': {'min': r1[0], 'max': r1[1]},
        'rent_2bhk': {'min': r2[0], 'max': r2[1]},
        'rent_3bhk': {'min': r3[0], 'max': r3[1]},
        'buy_price_per_sqft': {'min': buy[0], 'max': buy[1]},
        'data_confidence': 'low',
        'notes': label,
    })

print('total localities priced:', len(out))
with open('priced_mumbai.json', 'w', encoding='utf-8') as f:
    json.dump(out, f, ensure_ascii=False, indent=1)
