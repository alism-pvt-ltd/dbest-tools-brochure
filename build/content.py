# Content for the DBEST Tools + LOTO Safety Company brochure.
# Every fact here is taken from three sources, read 17 Dec 2026:
#   PDF  = "Hospitality Group Catalogue", DBEST TOOLS + LOTO Safety Company (Dec 2026)
#   WEB  = dbesttools.com (home and contact pages)
#   LI   = linkedin.com/company/dbest-tools (About)
# Nothing is invented. If a fact is not in a source, it is not on the page.

# Curated display names (the PDF sets them in capitals across broken lines).
NAMES = {
    17: ("Marriott Al Forsan", "Khalifa City, Abu Dhabi"),
    18: ("Etihad Towers", "Abu Dhabi"),
    19: ("SeaWorld Abu Dhabi", "Yas Island, Abu Dhabi"),
    20: ("Modon Velodrome", "Hudayriyat Island, Abu Dhabi"),
    21: ("Museum of the Future", "Dubai"),
    22: ("The View at The Palm", "Palm Jumeirah, Dubai"),
    23: ("Kimpton Dubai", "Business Bay, Dubai"),
    24: ("Kempinski Residences", "Business Bay, Dubai"),
    25: ("InterContinental Residences", "Business Bay, Dubai"),
    26: ("Hyde Dubai", "Business Bay, Dubai"),
    27: ("Mama Shelter Dubai", "Business Bay, Dubai"),
    28: ("Hotel Indigo Dubai Downtown", "Business Bay, Dubai"),
    29: ("DAMAC Paramount", "Business Bay, Dubai"),
    30: ("Premier Inn Ibn Battuta", "Dubai"),
    31: ("DoubleTree by Hilton Al Jadaf", "Dubai"),
    32: ("Khalidia Palace Hotel", "Deira, Dubai"),
    33: ("SO/ Uptown Dubai", "Uptown District, Dubai"),
    34: ("Centara Mirage Beach Resort", "Dubai"),
    35: ("Mövenpick Resort Al Marjan Island", "Ras Al Khaimah"),
    36: ("Hampton by Hilton Marjan Island", "Ras Al Khaimah"),
    37: ("Saij Mountain Lodge by Mantis", "Jebel Jais, Ras Al Khaimah"),
    38: ("Rove Al Marjan Island", "Ras Al Khaimah"),
    39: ("Sofitel Al Hamra Beach Resort", "Ras Al Khaimah"),
    40: ("SO/ Ras Al Khaimah", "Al Marjan Island, Ras Al Khaimah"),
    41: ("W Hotel KAFD", "King Abdullah Financial District, Riyadh"),
    42: ("voco Makkah", "Makkah"),
    43: ("Novotel Dhahran Hotel & Residences", "Amaad Business Park, Dhahran"),
    44: ("Qiddiya Golf Course", "Riyadh"),
    45: ("The Ritz-Carlton, Amaala", "Red Sea Coast"),
    46: ("Amaala Yacht Club", "Red Sea Coast"),
    47: ("Corallium Marine Life Institute", "Amaala, Red Sea Coast"),
    48: ("Clinique La Prairie", "Amaala, Red Sea Coast"),
    49: ("Seven Abha", "Abha"),
    50: ("Seven Al Hamra", "Al Hamra"),
    51: ("Seven Yanbu", "Yanbu"),
    52: ("Seven Tabuk", "Tabuk"),
    53: ("Seven Madinah", "Madinah"),
    54: ("Waldorf Astoria Doha Lusail", "Lusail, Qatar"),
    55: ("Century Marina Hotel Lusail", "Lusail, Qatar"),
    56: ("Rixos Hotel Group", "Qatar"),
    57: ("Kite Beach Resort", "Qatar"),
    58: ("Kempinski Hotel Brazzaville", "Brazzaville, Republic of the Congo"),
    59: ("Waldorf Astoria Seychelles Platte Island", "Seychelles"),
}

REGIONS = [("uae", "UAE"), ("ksa", "Saudi Arabia"), ("qatar", "Qatar"), ("africa", "Africa")]
REGION_OF = {"UAE": "uae", "SAUDI ARABIA": "ksa", "QATAR": "qatar", "AFRICA": "africa"}

# 18 supply categories (PDF pp. 4-13). "short" is the lift-panel label.
# "proof" links a category to a project page whose scope names it (PDF pp. 17-59).
DEPTS = [
    ("Engineering & Facility Management", "Engineering", [
        "Professional hand tools, power tools and workshop equipment",
        "Electrical, mechanical, plumbing and HVAC supplies",
        "Testing, measuring and diagnostic instruments",
        "Welding, fabrication and maintenance equipment",
        "Ladders, scaffolding and access equipment",
        "Pumps, motors, compressors and industrial machinery",
        "Hardware, fasteners, adhesives, lubricants and consumables"], 17),
    ("Commercial Kitchen & Food Service", "Kitchens", [
        "Commercial cooking and food preparation equipment",
        "Refrigeration, freezers and ice-making machines",
        "Bakery, pastry and butchery equipment",
        "Stainless steel worktables, sinks and customised fabrication",
        "Kitchen utensils, cookware, knives and cutting boards",
        "Food storage containers and temperature monitoring equipment",
        "Dishwashing, kitchen cleaning and stewarding equipment",
        "HACCP and food safety supplies"], 41),
    ("Golf Course, Clubhouse & Turf", "Golf & turf", [
        "Golf course maintenance machinery and accessories",
        "Turf care, mowing and landscaping equipment",
        "Golf carts, utility vehicles and accessories",
        "Golf clubs, balls, bags and practice equipment",
        "Driving range equipment, ball collectors and dispensers",
        "Flags, flagsticks, hole cups, tee markers and bunker rakes",
        "Irrigation systems and gardening tools",
        "Course signage, benches and waste bins",
        "Clubhouse, locker room and golf bag storage"], None),
    ("Pools, Waterparks, Aquatics & Beaches", "Pools & beach", [
        "Commercial pool equipment, pumps, filters and circulation",
        "Pool heating, cooling and temperature control",
        "Automatic and robotic pool cleaners, vacuums, brushes and skimmers",
        "Water treatment chemicals and maintenance consumables",
        "Water testing kits, digital meters and lab instruments",
        "Automatic dosing, chlorination, UV and purification systems",
        "Ladders, handrails and stainless steel accessories",
        "Underwater lighting and electrical accessories",
        "Pool covers, drainage gratings and anti-slip flooring",
        "Jacuzzi, spa, sauna and steam room equipment",
        "Waterpark equipment and aquatic maintenance accessories",
        "Lifeguard chairs, rescue tubes, lifebuoys and life jackets",
        "Safety barriers, depth markers and safety signage",
        "Lane ropes, floats and training equipment",
        "Sun loungers, umbrellas and outdoor furniture",
        "Towel stations, racks and collection trolleys",
        "Beach maintenance and sand cleaning equipment",
        "Poolside showers, changing rooms and lockers",
        "Poolside food and beverage service equipment",
        "Pool spare parts and preventive maintenance supplies"], 54),
    ("Housekeeping, Janitorial & Cleaning", "Housekeeping", [
        "Professional cleaning machines and vacuum cleaners",
        "Floor scrubbers, polishers, sweepers and carpet extractors",
        "Housekeeping, linen and janitorial trolleys",
        "Cleaning chemicals, dispensers and accessories",
        "Microfibre products, mops, brushes and cleaning tools",
        "Industrial and commercial waste management",
        "High-pressure washers and specialised cleaning equipment"], 41),
    ("Guestroom, Bathroom & In-Room", "Guestrooms", [
        "Guestroom accessories and hotel amenities",
        "Bathroom accessories and dispensers",
        "Hairdryers, kettles, irons and ironing boards",
        "Luggage racks, hangers, minibars and electronic safes",
        "Guestroom waste bins and tissue dispensers",
        "Hotel linen, bedding, towels and textile accessories",
        "Customised and branded guestroom products"], None),
    ("Food & Beverage, Bars & Banqueting", "F&B", [
        "Buffet equipment and food presentation accessories",
        "Chinaware, glassware, cutlery and tableware",
        "Bar accessories and beverage dispensing equipment",
        "Coffee machines and beverage preparation equipment",
        "Room service and customised beverage trolleys",
        "Banquet furniture, tables, chairs and accessories",
        "Catering equipment and food transportation",
        "Menu stands, display stands and signage"], None),
    ("Front Office, Concierge & Guest Services", "Front office", [
        "Bellman and luggage trolleys",
        "Concierge and reception equipment",
        "Queue management systems and retractable barriers",
        "Valet parking equipment and key management systems",
        "Cash counting machines and counterfeit detectors",
        "Umbrella stands, brochure holders and information displays",
        "Guest transportation and accessibility equipment"], None),
    ("Laundry & Uniform Management", "Laundry", [
        "Commercial laundry and pressing equipment",
        "Laundry and linen transportation trolleys",
        "Garment racks, hangers and storage systems",
        "Laundry bags, baskets and sorting equipment",
        "Staff uniforms, workwear and protective clothing",
        "Laundry chemicals and consumables"], 41),
    ("Spa, Wellness, Fitness & Recreation", "Spa & fitness", [
        "Spa and wellness accessories",
        "Gym and fitness equipment",
        "Massage tables and treatment room accessories",
        "Sauna and steam room accessories",
        "Poolside furniture, towel stations and storage",
        "Lifeguard, rescue and water safety equipment",
        "Beach, recreational and outdoor sports equipment"], None),
    ("Landscaping, Gardening & Outdoor", "Landscaping", [
        "Professional gardening and horticultural tools",
        "Lawn mowers, grass trimmers and hedge cutters",
        "Irrigation hoses, sprinklers and watering systems",
        "Outdoor furniture, umbrellas and shade solutions",
        "Planters, outdoor waste bins and landscape accessories",
        "Pest control equipment and accessories"], None),
    ("Material Handling, Warehouse & Back-of-House", "Warehouse", [
        "Hydraulic pallet trucks, stackers and lifting equipment",
        "Platform trolleys, hand trucks and utility carts",
        "Heavy-duty shelving and warehouse racking",
        "Storage cabinets, lockers and workbenches",
        "Material handling and transportation equipment",
        "Plastic pallets, crates and storage containers",
        "Customised storage and warehouse solutions"], 52),
    ("Health, Safety, Security & Emergency", "Safety & LOTO", [
        "Personal protective equipment (PPE)",
        "Fire safety and emergency response equipment",
        "First aid kits, AEDs and medical supplies",
        "Fall protection, confined space and rescue equipment",
        "Lockout/tagout and electrical safety products",
        "Safety signage, traffic and parking management",
        "Security accessories, CCTV and access control",
        "K-9 handling and operational supplies"], 21),
    ("Waste Management & Sustainability", "Waste", [
        "Indoor and outdoor waste receptacles",
        "Recycling and waste segregation stations",
        "Commercial and industrial waste containers",
        "Food waste management equipment",
        "Sanitary waste disposal products",
        "Environmentally friendly and sustainable alternatives"], None),
    ("Electrical, Lighting, Electronics & IT", "Electrical & IT", [
        "Commercial, decorative and industrial lighting",
        "LED lighting and energy-efficient solutions",
        "Electrical accessories and distribution equipment",
        "Extension cables, cable management and connectors",
        "Batteries, chargers and power backup",
        "Communication equipment and IT accessories"], None),
    ("Retail, Entertainment & Events", "Retail & events", [
        "Retail display fixtures and visual merchandising",
        "Exhibition and promotional display equipment",
        "Crowd control and event management equipment",
        "Portable staging and event accessories",
        "Entertainment venue maintenance equipment",
        "Customised signage, display stands and branded products"], None),
    ("Office, Administration & Laboratory", "Office & lab", [
        "Office equipment, stationery and consumables",
        "Label printers and identification systems",
        "Filing cabinets, office storage and organisation",
        "Laboratory equipment and testing instruments",
        "Water quality testing and monitoring equipment",
        "Laboratory consumables and specialised accessories"], 47),
    ("Customised OS&E & Special Fabrication", "Fabrication", [
        "Customised stainless steel and metal fabrication",
        "Bespoke hospitality and service trolleys",
        "Customised shelving, cabinets and storage systems",
        "Hotel-branded products and accessories",
        "Special manufacturing to approved drawings and specifications",
        "International sourcing of difficult-to-source products"], None),
]

BRANDS = [
    ("Cleaning & food service", ["TASKI", "Diversey", "Vileda Professional", "Kärcher", "Scotsman"]),
    ("Tools & workshop", ["Bosch", "Makita", "DeWalt", "Stanley", "Beta", "Clarke", "Gazelle", "Groz", "King Tony", "Norbar"]),
    ("Testing & measurement", ["Fluke", "Mitutoyo", "Extech", "UNI-T"]),
    ("Safety, electrical & security", ["3M", "Vaultex", "ABB", "Dahua", "Cassida"]),
    ("Handling & maintenance", ["Prestar", "Genie", "WD-40", "Loctite", "Michelin", "ESAB", "Victor", "Uniweld"]),
]

STEPS = [
    ("Client coordination", "We take the departmental brief, its priorities and the agreed time frame."),
    ("Technical sourcing", "We match product options to the specification and coordinate client approvals."),
    ("Material control", "We check identity, quantity and condition, with supporting records."),
    ("Dispatch planning", "We organise packing, project identification, transport and receiving access."),
    ("Site handover", "We present each item for client inspection and record acceptance."),
    ("Supply support", "We follow through on open points, product queries and supplier coordination."),
]

# ---- added 17 Dec 2026 from lotosafetyproducts.com (home page and footer, read 17 Dec 2026) ----
LOTO_RANGE = ["Safety padlocks", "Hasps", "Electrical lockouts", "Valve lockouts", "Cable lockouts",
              "Group lock boxes", "LOTO stations & cabinets", "Key cabinets", "Key safe boxes", "LOTO kits",
              "Danger & warning tags", "Car seals"]
LOTO_ELECTRICAL = ["Arc flash PPE kits, 12 to 65 cal", "Insulated linesmen gloves", "Insulated matting",
                   "Electric shock rescue equipment", "Voltage detectors", "Earthing kits"]
LOTO_MARKS = ["LOTO-LOK™", "KAB-O-LOK™", "TEAM-LOK™", "LOK-FORCE™"]
# "Customers who trust LOTO Safety" logo wall, names read from the logo file names.
LOTO_CLIENTS = ["ADNOC", "ENOC", "DP World", "EGA", "Takreer", "ABB", "Bechtel", "TechnipFMC", "Air Liquide",
                "Alstom", "Bilfinger", "Hyundai", "Johnson Controls", "KONE", "Equinix", "Gazprom", "Lukoil",
                "Jotun", "Nestlé Waters", "DAMAC", "Ducab", "Danway", "Adyard", "Exterran", "Farnek", "Hatch",
                "Oman Aluminium", "Outotec", "Serco", "TAV", "Midfield Terminal Project"]
