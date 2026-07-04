# -*- coding: utf-8 -*-
import json, re, random

random.seed(11)

def slugify(name):
    s = name.lower().strip()
    s = re.sub(r'[^a-z0-9]+', '-', s)
    return re.sub(r'^-+|-+$', '', s)

ANCHORS = {
    'indiranagar': {'tier_rent': 1, 'tier_buy': 1, 'rent_1bhk': (22000, 32000), 'rent_2bhk': (35000, 55000), 'rent_3bhk': (60000, 95000), 'buy': (13000, 19000), 'conf': 'medium', 'notes': 'Trendy, central, nightlife hub'},
    'koramangala': {'tier_rent': 1, 'tier_buy': 1, 'rent_1bhk': (20000, 30000), 'rent_2bhk': (33000, 52000), 'rent_3bhk': (55000, 90000), 'buy': (12500, 18000), 'conf': 'medium', 'notes': 'Startup hub, young professional favorite'},
    'whitefield': {'tier_rent': 2, 'tier_buy': 2, 'rent_1bhk': (15000, 22000), 'rent_2bhk': (24000, 36000), 'rent_3bhk': (38000, 55000), 'buy': (7500, 11000), 'conf': 'medium', 'notes': 'IT corridor, tech park heavy'},
    'hsr-layout': {'tier_rent': 2, 'tier_buy': 2, 'rent_1bhk': (16000, 24000), 'rent_2bhk': (26000, 38000), 'rent_3bhk': (40000, 58000), 'buy': (8500, 12500), 'conf': 'medium', 'notes': 'Popular with startups, well-planned'},
    'electronic-city': {'tier_rent': 3, 'tier_buy': 4, 'rent_1bhk': (10000, 15000), 'rent_2bhk': (16000, 23000), 'rent_3bhk': (25000, 35000), 'buy': (5000, 7500), 'conf': 'medium', 'notes': 'IT/BPO hub, corporate-affordable'},
    'jayanagar': {'tier_rent': 2, 'tier_buy': 2, 'rent_1bhk': (16000, 23000), 'rent_2bhk': (25000, 36000), 'rent_3bhk': (38000, 55000), 'buy': (9000, 13000), 'conf': 'medium', 'notes': 'Established, leafy, family-friendly'},
    'jp-nagar': {'tier_rent': 3, 'tier_buy': 3, 'rent_1bhk': (13000, 19000), 'rent_2bhk': (21000, 30000), 'rent_3bhk': (32000, 46000), 'buy': (7000, 10000), 'conf': 'medium', 'notes': 'Good value, well-connected'},
    'hebbal': {'tier_rent': 3, 'tier_buy': 3, 'rent_1bhk': (14000, 20000), 'rent_2bhk': (22000, 32000), 'rent_3bhk': (34000, 48000), 'buy': (7200, 10500), 'conf': 'medium', 'notes': 'North Bangalore, airport corridor'},
    'marathahalli': {'tier_rent': 3, 'tier_buy': 3, 'rent_1bhk': (12000, 18000), 'rent_2bhk': (19000, 28000), 'rent_3bhk': (30000, 42000), 'buy': (6500, 9500), 'conf': 'medium', 'notes': 'IT corridor, budget-friendly'},
    'sarjapur-road': {'tier_rent': 3, 'tier_buy': 3, 'rent_1bhk': (11000, 16000), 'rent_2bhk': (18000, 26000), 'rent_3bhk': (28000, 40000), 'buy': (6000, 9000), 'conf': 'low', 'notes': 'Fast-growing IT-adjacent corridor'},
    'yelahanka': {'tier_rent': 4, 'tier_buy': 4, 'rent_1bhk': (9000, 13500), 'rent_2bhk': (14500, 21000), 'rent_3bhk': (23000, 33000), 'buy': (5000, 7200), 'conf': 'low', 'notes': 'North Bangalore, developing'},
    'malleswaram': {'tier_rent': 2, 'tier_buy': 2, 'rent_1bhk': (17000, 24000), 'rent_2bhk': (27000, 38000), 'rent_3bhk': (40000, 58000), 'buy': (10000, 14500), 'conf': 'medium', 'notes': 'Traditional, upscale, central'},
    'btm-layout': {'tier_rent': 3, 'tier_buy': 3, 'rent_1bhk': (12500, 18500), 'rent_2bhk': (20000, 29000), 'rent_3bhk': (31000, 44000), 'buy': (6800, 9800), 'conf': 'medium', 'notes': 'Central, well-connected, budget-friendly'},
    'bannerghatta-road': {'tier_rent': 4, 'tier_buy': 4, 'rent_1bhk': (10000, 14500), 'rent_2bhk': (16000, 23000), 'rent_3bhk': (25000, 35000), 'buy': (5500, 8000), 'conf': 'low', 'notes': 'Growing corridor, greenery'},
    'devanahalli': {'tier_rent': 5, 'tier_buy': 5, 'rent_1bhk': (7000, 10500), 'rent_2bhk': (11000, 16000), 'rent_3bhk': (17000, 24000), 'buy': (3800, 5500), 'conf': 'low', 'notes': 'Airport corridor, land parcels, early-stage growth'},
}

LOCALITY_TIERS = {
    'Arekere': (3, 3, 'Bannerghatta Road adjacent, residential'),
    'Banashankari': (2, 2, 'Established south Bangalore, family-friendly'),
    'Banashankari Stage VI': (3, 3, 'Newer extension, developing'),
    'Basavanagudi': (2, 2, 'Old Bangalore heritage neighborhood'),
    'Begur': (4, 4, 'Southern developing suburb'),
    'Bellandur': (2, 3, 'IT corridor lake-adjacent, heavy traffic'),
    'Bommanahalli': (3, 4, 'Southern IT-adjacent suburb'),
    'CV Raman Nagar': (3, 3, 'Central-east, defence/PSU residential'),
    'Cooke Town': (2, 2, 'Heritage central neighborhood'),
    'Cox Town': (2, 3, 'Central, mixed residential'),
    'Domlur': (2, 2, 'Central, IT-office adjacent'),
    'Frazer Town': (2, 2, 'Heritage central neighborhood'),
    'HAL 2nd Stage': (2, 2, 'Upscale, Indiranagar-adjacent'),
    'Hennur': (3, 3, 'North Bangalore, developing residential'),
    'Hongasandra': (4, 4, 'Southern budget suburb'),
    'Horamavu': (3, 4, 'Northeast developing suburb'),
    'Jakkur': (3, 3, 'North Bangalore, lake-adjacent, upcoming'),
    'KR Puram': (4, 4, 'Eastern industrial/transit hub'),
    'Kalyan Nagar': (2, 3, 'Northeast established residential'),
    'Kanakapura Road': (3, 3, 'Southern corridor, growing'),
    'Kengeri': (4, 4, 'Western periphery, budget-friendly'),
    'Kudlu': (3, 4, 'Southeast IT-adjacent, developing'),
    'Mahadevapura': (3, 3, 'IT corridor, eastern Bangalore'),
    'Nagarbhavi': (3, 4, 'Western residential, university-adjacent'),
    'Peenya': (4, 5, 'Industrial estate, budget housing'),
    'RT Nagar': (3, 3, 'North-central established residential'),
    'Rajajinagar': (2, 2, 'Established west Bangalore, well-planned'),
    'Rajarajeshwari Nagar': (3, 4, 'Western developing suburb'),
    'Richmond Town': (1, 1, 'Central heritage premium'),
    'Sadashivanagar': (1, 1, "Bangalore's most premium residential address"),
    'Sanjay Nagar': (3, 3, 'North-central residential'),
    'Seshadripuram': (2, 2, 'Central, well-connected'),
    'Shivajinagar': (2, 3, 'Central commercial-residential mix'),
    'Ulsoor': (2, 2, 'Central, lake-adjacent'),
    'Uttarahalli': (4, 4, 'Southwestern budget suburb'),
    'Vasanth Nagar': (1, 1, 'Central premium, near Cantonment'),
    'Vidyaranyapura': (4, 4, 'North Bangalore, budget residential'),
    'Vijayanagar': (3, 3, 'Established west Bangalore'),
    'Yeshwanthpur': (3, 3, 'Industrial/transit hub, developing'),
}

TIER_BASELINE_RENT = {
    1: {'1bhk': (20000, 30000), '2bhk': (32000, 52000), '3bhk': (55000, 90000)},
    2: {'1bhk': (15000, 22000), '2bhk': (24000, 36000), '3bhk': (38000, 55000)},
    3: {'1bhk': (11500, 17500), '2bhk': (19000, 28000), '3bhk': (30000, 43000)},
    4: {'1bhk': (8500, 13000), '2bhk': (14000, 20500), '3bhk': (22000, 32000)},
    5: {'1bhk': (6500, 10000), '2bhk': (10500, 15500), '3bhk': (16500, 23000)},
}
TIER_BASELINE_BUY = {
    1: (13000, 19000), 2: (9500, 14000), 3: (6500, 9800), 4: (4800, 7300), 5: (3600, 5300),
}

def jitter_range(lo, hi, seed):
    r = random.Random(seed)
    f1 = 1 + r.uniform(-0.06, 0.06)
    f2 = 1 + r.uniform(-0.06, 0.06)
    return round(lo * f1 / 100) * 100, round(hi * f2 / 100) * 100

places = json.load(open('final_bangalore.json', encoding='utf-8'))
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
with open('priced_bangalore.json', 'w', encoding='utf-8') as f:
    json.dump(out, f, ensure_ascii=False, indent=1)
