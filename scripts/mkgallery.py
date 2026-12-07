"""Build web copies of the owner's photos and src/lib/data/gallery.ts.

Each entry: (island, source file, caption, crop box as fractions or None,
rotate degrees, blur boxes as fractions, listing slug or None, credit override).
"""
import json, os, re, shutil
from PIL import Image, ImageFilter

ROOT = "/home/user/imporvebl"
SRC = f"{ROOT}/docs/photos"
OUT = f"{ROOT}/public/photos/gallery"
BS = "Photo: Potcake"
N, EL, LI, EX, SS = "nassau-paradise-island", "eleuthera-harbour-island", "long-island", "exuma", "san-salvador"
FOLDER = {N: "nassau", EL: "eleuthera", LI: "long-island", EX: "exuma", SS: "san-salvador"}

G = [
    # ── Nassau ───────────────────────────────────────────────
    (N, "downtown-night-the-pointe.jpg", "Downtown Nassau at night, looking over Bay Street and The Pointe", None, 0, [], None, None),
    (N, "mangrove-pond-baha-mar-view.jpg", "A mangrove pond in the Cable Beach area, with Baha Mar reflected in the water", None, 0, [], None, None),
    (N, "park-playground-waterfront.jpg", "A seaside park and playground on New Providence", (0, 0, 1, 0.5), 0, [], None, None),
    (N, "land-crab.jpg", "A land crab by a fence", None, 0, [], None, None),
    (N, "residential-street-1.jpg", "A quiet residential street with bougainvillea and white-painted rocks", None, 0, [], None, None),
    (N, "residential-street-2.jpg", "Walled yards and palms on a residential street", None, 0, [], None, None),
    (N, "fireworks-parking-lot.jpg", "Fireworks over the palms", (0, 0.28, 1, 0.68), 0, [], None, None),
    (N, "sunset-from-plane.jpg", "Flying into The Bahamas at sunset", None, 0, [], None, None),
    (N, "reef-shark-over-reef.jpg", "A Caribbean reef shark over the reef on a Stuart Cove's dive", (0, 0, 0.85, 0.88), 0, [], "stuart-coves-dive-bahamas", None),
    (N, "reef-shark-wall-dive.jpg", "Reef sharks along a coral slope on a Stuart Cove's dive", (0, 0, 0.85, 0.88), 0, [], "stuart-coves-dive-bahamas", None),
    (N, "reef-shark-blue-water.jpg", "A reef shark in open blue water on a Stuart Cove's dive", (0, 0, 0.85, 0.88), 0, [], "stuart-coves-dive-bahamas", None),
    (N, "reef-shark-open-water-fin.jpg", "Diving with reef sharks with Stuart Cove's", (0, 0, 0.8, 0.88), 0, [], "stuart-coves-dive-bahamas", None),
    (N, "harbour-patrol-vessel-dive-boat.jpg", "Heading out from port on a Stuart Cove's dive boat", None, 0, [], "stuart-coves-dive-bahamas", None),
    (N, "boat-wake-anchored-yachts.jpg", "The boat's wake heading out to sea, with yachts anchored offshore", (0.08, 0, 1, 1), 0, [], "stuart-coves-dive-bahamas", None),
    (N, "art-installation-acrylic-reef.jpg", "Acrylic coral reef installation at the National Art Gallery of The Bahamas", None, 0, [], "national-art-gallery-of-the-bahamas", "Artwork on display at the National Art Gallery of The Bahamas. Photo: Potcake"),
    (N, "artwork-maxwell-taylor-down-and-out.jpg", "Maxwell Taylor, \"Down and Out (It's Better in the Bahamas)\", 1987, at the National Art Gallery of The Bahamas", None, 0, [], "national-art-gallery-of-the-bahamas", "Artwork by Maxwell Taylor, National Art Gallery of The Bahamas. Photo: Potcake"),
    (N, "sushi-rolls-1.jpg", "Soft-shell crab roll and sushi at Zen Asian Fusion", (0.05, 0.18, 0.95, 0.95), 0, [], "zen-asian-fusion", None),
    (N, "sushi-rolls-2.jpg", "Seared jalapeño roll and yellowtail nigiri at Zen Asian Fusion", (0.05, 0.1, 0.95, 0.95), 0, [], "zen-asian-fusion", None),
    (N, "sushi-roll-tobiko.jpg", "Tobiko crab roll at Zen Asian Fusion", (0.25, 0.1, 1, 1), 0, [], "zen-asian-fusion", None),
    (N, "sushi-dynamite-roll-marble-table.jpg", "Shrimp tempura roll at Zen Asian Fusion", (0.05, 0.15, 0.85, 0.95), 0, [], "zen-asian-fusion", None),
    (N, "sushi-mango-roll-marble-table.jpg", "Mango and spicy crab roll at Zen Asian Fusion", (0.05, 0.2, 0.95, 1), 0, [], "zen-asian-fusion", None),
    (N, "kyma-spanakopita.jpg", "Spanakopita on tzatziki at Kyma Seafood Grill", (0.27, 0.15, 0.97, 1), 0, [], "kyma-seafood-grill", None),
    (N, "kyma-shrimp-bowl.jpg", "Crispy shrimp in a spicy cream sauce at Kyma Seafood Grill", (0, 0, 0.8, 1), 0, [], "kyma-seafood-grill", None),
    (N, "greek-lamb-chops-takeout-1.jpg", "Lamb chops and Greek salad from Acropolis Cafe", (0.08, 0.3, 0.95, 0.95), 0, [], "acropolis-cafe", None),
    (N, "greek-lamb-chops-takeout-2.jpg", "Takeout lamb chops from Acropolis Cafe", (0.05, 0.2, 0.95, 0.95), 0, [], "acropolis-cafe", None),
    (N, "cheeseburger-fries.jpg", "Double cheeseburger at the British Colonial", (0, 0.24, 0.92, 1), 0, [], "british-colonial-nassau", None),
    (N, "twisted-lime-burger.jpg", "Burger and fries at Twisted Lime", (0.04, 0.16, 0.98, 0.86), 90, [], "twisted-lime-restaurant-and-sports-bar", None),
    (N, "oku-sushi-board.jpg", "A board of rolls at Oku Sushi Bar", (0.2, 0.3, 0.97, 0.85), 0, [], "oku-sushi-bar", None),
    (N, "gourmet-seafood-house-seafood-boil.jpg", "Seafood boil at Gourmet Seafood House", (0.05, 0.12, 0.88, 0.78), 0, [], "gourmet-seafood-house", None),
    (N, "gourmet-seafood-house-burger.jpg", "Shrimp-topped burger and curly fries at Gourmet Seafood House", (0, 0.2, 1, 0.97), 0, [], "gourmet-seafood-house", None),
    (N, "british-colonial-pool-beach.jpg", "The pools and beach at the British Colonial, with the harbour beyond", (0, 0.12, 1, 0.88), 0, [], "british-colonial-nassau", None),
    (N, "british-colonial-garden.jpg", "The gardens at the British Colonial", None, 0, [], "british-colonial-nassau", None),
    (N, "pasta-alfredo-vegetables.jpg", "Ribbon pasta in cream sauce with vegetables, Nassau", (0.05, 0.15, 0.95, 0.85), 0, [], None, None),
    (N, "bamboo-shack-chicken-fries.jpg", "Chicken and fries from Bamboo Shack on Gladstone Road", (0.04, 0.08, 0.97, 0.98), 0, [], "bamboo-shack-gladstone-road", None),
    (N, "anuk-glazed-salmon.jpg", "Glazed salmon with vegetables at Anuk", (0.05, 0.18, 0.95, 0.92), 0, [], "anuk-restaurant-and-lounge", None),
    (N, "sushi-rokkan-bento.jpg", "Bento box with tempura, salmon and rolls at Sushi Rokkan", (0, 0.12, 1, 0.88), 0, [], "sushi-rokkan", None),
    (N, "tropical-gyros-salmon-plate.jpg", "Salmon, rice, salad and plantain from Tropical Gyros", (0, 0, 0.93, 0.88), 0, [], "tropical-gyros", None),
    (N, "oasis-lasagna.jpg", "Lasagna at Oasis", (0.02, 0.25, 0.98, 0.95), 0, [], "oasis-bar-and-bistro", None),
    (N, "social-house-crispy-rice.jpg", "Spicy crispy rice at Social House", (0, 0.345, 0.88, 0.679), 0, [], "social-house", None),
    (N, "social-house-burger.jpg", "Burger and fries at Social House", (0, 0.378, 0.94, 0.842), 0, [], "social-house", None),
    (N, "peoples-best-grill-ribs-plate.jpg", "Ribs, mac and cheese and pasta salad from People's Best Grill", None, 0, [], "peoples-best-grill", None),
    (N, "katsuya-spicy-ramen.jpg", "Spicy ramen at Katsuya, Baha Mar", None, 0, [], "katsuya-baha-mar", None),
    (N, "katsuya-tempura-roll.jpg", "Tempura and a crispy roll at Katsuya", None, 0, [], "katsuya-baha-mar", None),
    (N, "katsuya-sprouts-dumplings.jpg", "Crispy sprouts and dumplings at Katsuya", None, 0, [], "katsuya-baha-mar", None),
    (N, "katsuya-fried-rice.jpg", "Fried rice at Katsuya", None, 0, [], "katsuya-baha-mar", None),
    (N, "namul-sizzling-short-rib.jpg", "Sizzling short rib at Namul Korean Restaurant", None, 0, [], "namul-korean-restaurant", None),
    (N, "namul-beef-soup.jpg", "Beef soup at Namul", None, 0, [], "namul-korean-restaurant", None),
    (N, "namul-calamari.jpg", "Fried calamari at Namul", None, 0, [], "namul-korean-restaurant", None),
    (N, "namul-spring-rolls.jpg", "Spring rolls at Namul", None, 0, [], "namul-korean-restaurant", None),
    (N, "don-flamingo-tacos.jpg", "Tacos from Taqueria Don Flamingo", None, 0, [], "taqueria-don-flamingo", None),
    (N, "oku-glazed-fish.jpg", "Glazed fish at Oku Sushi Bar", None, 0, [], "oku-sushi-bar", None),
    (N, "oku-bao-buns.jpg", "Bao buns at Oku", None, 0, [], "oku-sushi-bar", None),
    (N, "oku-dumplings.jpg", "Dumplings in chili oil at Oku", None, 0, [], "oku-sushi-bar", None),
    (N, "oku-dynamite-shrimp.jpg", "Dynamite shrimp at Oku", None, 0, [], "oku-sushi-bar", None),
    (N, "oku-fried-rice.jpg", "Fried rice with a poached egg at Oku", None, 0, [], "oku-sushi-bar", None),
    (N, "oku-caesar-salad.jpg", "Caesar salad at Oku", None, 0, [], "oku-sushi-bar", None),
    (N, "anuk-glazed-wings.jpg", "Glazed wings at Anuk", None, 0, [], "anuk-restaurant-and-lounge", None),
    (N, "anuk-tacos-and-corn.jpg", "Tacos, street corn and a cocktail at Anuk", None, 0, [], "anuk-restaurant-and-lounge", None),
    (N, "anuk-salmon-sandwich.jpg", "Grilled salmon sandwich at Anuk", None, 0, [], "anuk-restaurant-and-lounge", None),
    (N, "anuk-burger-and-fries.jpg", "Burger and fries at Anuk", None, 0, [], "anuk-restaurant-and-lounge", None),
    (N, "anuk-mash-and-fries.jpg", "Mashed potatoes and fries at Anuk", None, 0, [], "anuk-restaurant-and-lounge", None),
    (N, "cinko-fish-curry.jpg", "Fish in coconut curry at Cinko, Baha Mar", None, 0, [], "cinko-asian-latino-grill", None),
    (N, "cinko-chicken-skewers.jpg", "Chicken skewers with chimichurri potatoes at Cinko", None, 0, [], "cinko-asian-latino-grill", None),
    (N, "cinko-short-rib-tacos.jpg", "Short rib tacos at Cinko", None, 0, [], "cinko-asian-latino-grill", None),
    (N, "cinko-crispy-roll.jpg", "Crispy-topped roll at Cinko", None, 0, [], "cinko-asian-latino-grill", None),
    (N, "cinko-beet-salad.jpg", "Beet salad at Cinko", None, 0, [], "cinko-asian-latino-grill", None),
    (N, "cinko-coconut-flan.jpg", "Coconut flan with berries at Cinko", None, 0, [], "cinko-asian-latino-grill", None),
    (N, "cinko-lychee-cocktail.jpg", "Lychee cocktail at Cinko", None, 0, [], "cinko-asian-latino-grill", None),
    (N, "goodies-cracked-conch.jpg", "Cracked conch, fries and a roll from Goodies", None, 0, [], "goodies", None),
    (N, "out-east-wings-wedges.jpg", "Wings and potato wedges from Out East", None, 0, [], "out-east-restaurant", None),
    (N, "out-east-wings-wedges-2.jpg", "Glazed wings over wedges from Out East", None, 0, [], "out-east-restaurant", None),
    (N, "out-east-wings-wedges-3.jpg", "Wings and wedges with ketchup from Out East", None, 0, [], "out-east-restaurant", None),
    (N, "british-colonial-cheeseburger.jpg", "Cheeseburger and fries at the British Colonial", None, 0, [], "british-colonial-nassau", None),
    (N, "british-colonial-crispy-roll.jpg", "Crispy-topped sushi roll at the British Colonial", None, 0, [], "british-colonial-nassau", None),
    (N, "bamboo-shack-cracked-conch.jpg", "Cracked conch and fries from Bamboo Shack", None, 0, [], "bamboo-shack-gladstone-road", None),
    (N, "graycliff-octopus-salad.jpg", "Octopus salad at Graycliff", None, 0, [], "graycliff-hotel-and-restaurant", None),
    (N, "graycliff-salmon.jpg", "Salmon with cream sauce at Graycliff", None, 0, [], "graycliff-hotel-and-restaurant", None),
    (N, "graycliff-sliders.jpg", "Sliders and fries at Graycliff", None, 0, [], "graycliff-hotel-and-restaurant", None),
    (N, "social-house-dynamite-shrimp.jpg", "Dynamite shrimp at Social House", None, 0, [], "social-house", None),
    (N, "social-house-crispy-rice-2.jpg", "Crispy rice at Social House", None, 0, [], "social-house", None),
    (N, "social-house-caesar.jpg", "Caesar salad at Social House", None, 0, [], "social-house", None),
    (N, "social-house-grilled-burger.jpg", "Grilled burger with an onion ring at Social House", None, 0, [], "social-house", None),
    (N, "pineapple-plant.jpg", "A pineapple ripening in a New Providence yard", None, 0, [], None, None),
    (N, "lily-pond-garden.jpg", "Water lilies in a small garden pond", (0, 0, 1, 0.8), 0, [], None, None),
    (N, "island-queen-coconut-water.jpg", "Island Queen coconut water", None, 0, [], None, None),
    # ── Eleuthera ────────────────────────────────────────────
    (EL, "beach-deck-umbrellas.jpg", "Looking over the sea grass to a white beach, Eleuthera", None, 0, [], None, None),
    (EL, "inland-lake-stone-steps.jpg", "Stone steps down to an inland saltwater lake", None, 0, [], None, None),
    (EL, "beach-party-tents-dusk.jpg", "A beachside gathering at dusk", None, 0, [], None, None),
    (EL, "open-sea-from-boat.jpg", "Open water on the way to Eleuthera", None, 0, [], None, None),
    (EL, "ferry-wake-red-rail.jpg", "The crossing to Eleuthera", None, 0, [], None, None),
    # ── Long Island ──────────────────────────────────────────
    (LI, "dogs-on-the-beach.jpg", "Two dogs on a Long Island beach", None, 0, [], None, None),
    (LI, "shaded-deck.jpg", "The deck at Letta's", None, 0, [], "lettas-restaurant", None),
    (LI, "roadside-restaurant-patio.jpg", "Under the roof at Letta's, with the menu boards", None, 0, [], "lettas-restaurant", None),
    (LI, "lettas-menu-signs.jpg", "Menu signs at Letta's", None, 0, [], "lettas-restaurant", None),
    (LI, "gordons-cracked-conch.jpg", "Cracked conch and fries at Gordon's Beach Bar and Grill", None, 0, [], "gordons-beach-bar-and-grill", None),
    (LI, "resort-main-building-night.jpg", "A Long Island resort at dusk", None, 0, [], None, None),
    (LI, "resort-pool-night.jpg", "A resort pool at night, Long Island", None, 0, [], None, None),
    (LI, "resort-garden-walkway.jpg", "A garden walkway at a Long Island resort", None, 0, [], None, None),
    (LI, "resort-rooms-dusk.jpg", "Resort rooms at dusk, Long Island", None, 0, [], None, None),
    (LI, "resort-cracked-conch.jpg", "Cracked conch at a Long Island resort", None, 0, [], None, None),
    (LI, "under-the-sun-tacos.jpg", "Tacos and fries at It's All Under the Sun", None, 0, [], "its-all-under-the-sun-coffee-cafe", None),
    (LI, "under-the-sun-quesadilla.jpg", "Quesadilla, fries and lemonade at It's All Under the Sun", None, 0, [], "its-all-under-the-sun-coffee-cafe", None),
    (LI, "under-the-sun-burger.jpg", "Burger at It's All Under the Sun", None, 0, [], "its-all-under-the-sun-coffee-cafe", None),
    (LI, "white-sand-beach-turquoise.jpg", "An empty white-sand beach on Long Island", None, 0, [], None, None),
    (LI, "columbus-monument-view-channel.jpg", "The view from the Columbus Monument", (0, 0, 1, 0.68), 0, [], "columbus-monument-long-island", None),
    (LI, "columbus-monument-view-deck.jpg", "Steps down from the Columbus Monument to the flats", None, 0, [], "columbus-monument-long-island", None),
    (LI, "columbus-monument-plaque.jpg", "The Columbus Monument plaque, dedicated to the Lucayans and the arrival of Columbus on 17 October 1492", None, 0, [], "columbus-monument-long-island", None),
    (LI, "deans-blue-hole-freedive-platform.jpg", "Dean's Blue Hole, with the freediving platform", None, 0, [], "deans-blue-hole", None),
    (LI, "cave-pool-clear-water.jpg", "The shrimp pond, Long Island", None, 0, [], None, None),
    (LI, "limestone-cave-mouth-sea.jpg", "A cave mouth in the limestone above the sea", None, 0, [], None, None),
    (LI, "cartwright-memories-hut.jpg", "\"Cartwright memories\" hut", None, 0, [], None, None),
    (LI, "beach-sunset-casuarinas.jpg", "Sunset over a Long Island beach", None, 0, [], None, None),
    (LI, "beach-sunset-sunburst.jpg", "Sunburst over the water at dusk", None, 0, [], None, None),
    (LI, "quiet-beach-swimming-dog.jpg", "A quiet beach, with a dog out for a swim", None, 0, [], None, None),
    (LI, "oceanfront-pool-string-lights.jpg", "An oceanfront pool under a big sky", None, 0, [], None, None),
    (LI, "clear-water-rocky-shore-fish.jpg", "Fish in clear water off the ironshore", None, 0, [], None, None),
    (LI, "clear-shallows-wave.jpg", "Clear shallows on Long Island", None, 0, [], None, None),
    (LI, "shore-wave-breaking.jpg", "A small wave on the shore", None, 0, [], None, None),
    (LI, "ruined-stone-house.jpg", "An old stone house, overgrown", None, 0, [], None, None),
    (LI, "deals-settlement-sign.jpg", "The road into Deals", None, 0, [], None, None),
    (LI, "deals-sign-curve.jpg", "Deals sign on a bend in the road", None, 0, [], None, None),
    (LI, "bougainvillea-bush.jpg", "Bougainvillea in full bloom", None, 0, [], None, None),
    (LI, "poinciana-trees-goat.jpg", "Royal poincianas in bloom, and a goat", None, 0, [], None, None),
    (LI, "sheep-by-wooden-shed.jpg", "Sheep in the shade", None, 0, [], None, None),
    (LI, "goat-by-wooden-shed-van.jpg", "A goat resting in the shade", None, 0, [(0.86, 0.23, 0.96, 0.29)], None, None),
    # ── Exuma ────────────────────────────────────────────────
    (EX, "shirleys-fried-fish-plate.jpg", "Fried fish, peas 'n' rice and coleslaw from Shirley's, Exuma", None, 0, [], "shirleys-seafood-restaurant", None),
    (EX, "shirleys-seafood-pasta.jpg", "Seafood pasta from Shirley's", None, 0, [], "shirleys-seafood-restaurant", None),
    (EX, "shirleys-mac-and-veg.jpg", "Baked mac and cheese with vegetables from Shirley's", None, 0, [], "shirleys-seafood-restaurant", None),
    (EX, "augusta-bay-breakfast.jpg", "Breakfast at Augusta Bay, Exuma", None, 0, [], "augusta-bay", None),
    (EX, "augusta-bay-pancakes.jpg", "Pancakes at Augusta Bay", None, 0, [], "augusta-bay", None),
    (EX, "augusta-bay-breakfast-2.jpg", "Eggs, bacon and potatoes at Augusta Bay", None, 0, [], "augusta-bay", None),
    (EX, "steps-down-to-the-sea.jpg", "Steps down to the sea, Exuma", None, 0, [], None, None),
    (EX, "waves-on-the-rocks.jpg", "Waves on the rocks, Exuma", None, 0, [], None, None),
    (EX, "beach-through-casuarinas.jpg", "A beach through the casuarinas, Exuma", None, 0, [], None, None),
    (EX, "sandbar-boats-turquoise.jpg", "Boats on a sandbar in the Exuma shallows", (0, 0, 1, 0.8), 0, [], None, None),
    (EX, "sandbar-boats-branch.jpg", "Looking out to the sandbar", None, 0, [], None, None),
    (EX, "shipwreck-shallows-1.jpg", "A shipwreck in the shallows off a white beach", None, 0, [], None, None),
    (EX, "shipwreck-shallows-2.jpg", "The wreck from the beach", None, 0, [], None, None),
    (EX, "exuma-letters-sign.jpg", "The EXUMA letters by the sea", None, 0, [], None, None),
    (EX, "cliff-dock-clear-water.jpg", "Clear water below a rocky shore", None, 0, [], None, None),
    (EX, "exuma-international-airport-sign.jpg", "Exuma International Airport", (0, 0.34, 0.82, 0.78), 0, [], "exuma-international-airport", None),
    (EX, "swimming-pig-canvas-print.jpg", "A swimming pig, on canvas", (0.15, 0.08, 0.97, 0.7), 0, [], None, "Print on display at a car rental office near Exuma International Airport. Photo: Potcake"),
    # ── San Salvador ─────────────────────────────────────────
    (SS, "rocky-beach-reef.jpg", "White sand, dark rocks and clear water over the reef, San Salvador", None, 0, [], None, None),
    (SS, "flying-into-san-salvador.jpg", "Flying into San Salvador: the runway, the west-coast beach and the lakes behind", None, 0, [], None, None),
    (SS, "sunset-through-beach-bar.jpg", "Sunset over calm water, seen from a beach bar", None, 0, [], None, None),
    (SS, "beach-under-casuarinas.jpg", "A wide beach under the casuarinas", (0, 0, 0.95, 1), 0, [], None, None),
    (SS, "lake-palm-reflections.jpg", "Clouds reflected in one of San Salvador's inland lakes", (0, 0, 1, 0.8), 0, [], None, None),
    (SS, "ironshore-tide-pools.jpg", "Tide pools on the ironshore at low tide", None, 0, [], None, None),
    (SS, "tide-pool-ripples.jpg", "Sand ripples in a shallow tide pool", None, 0, [], None, None),
    (SS, "wing-over-inland-lakes.jpg", "Coming in to land over San Salvador's inland lakes", (0, 0, 1, 0.78), 0, [], None, None),
    (SS, "queens-highway-sea-wall.jpg", "The coast road beside the sea wall", (0, 0, 1, 0.62), 0, [], None, None),
    (SS, "wing-over-clouds-coast.jpg", "Clouds over the coast from the plane", None, 0, [], None, None),
]

shutil.rmtree(OUT, ignore_errors=True)
items = []
for island, f, cap, box, rot, blurs, slug, credit in G:
    im = Image.open(f"{SRC}/{FOLDER[island]}/{f}").convert("RGB")
    for b in blurs:
        w, h = im.size
        r = tuple(int(v * s) for v, s in zip(b, (w, h, w, h)))
        im.paste(im.crop(r).filter(ImageFilter.GaussianBlur(18)), r[:2])
    if rot:
        im = im.rotate(rot, expand=True)
    if box:
        w, h = im.size
        im = im.crop((int(box[0] * w), int(box[1] * h), int(box[2] * w), int(box[3] * h)))
    im.thumbnail((1400, 1400))
    os.makedirs(f"{OUT}/{FOLDER[island]}", exist_ok=True)
    name = re.sub(r"\.jpg$", "", f).replace("", "")
    im.save(f"{OUT}/{FOLDER[island]}/{name}.jpg", quality=80, optimize=True, progressive=True)
    it = {"island": island, "src": f"/photos/gallery/{FOLDER[island]}/{name}.jpg", "alt": cap, "w": im.width, "h": im.height, "credit": credit or BS}
    if slug:
        it["href"] = f"/business/{slug}"
    items.append(it)

# The turtle clip: a short muted loop with a still as its poster.
shutil.copy(f"{SRC}/nassau/sea-turtle-clip.mp4", f"{OUT}/nassau/sea-turtle.mp4")
im = Image.open(f"{SRC}/nassau/sea-turtle-still.jpg").convert("RGB"); im.thumbnail((1400, 1400)); im.save(f"{OUT}/nassau/sea-turtle-poster.jpg", quality=80)
items.insert(9, {"island": N, "src": "/photos/gallery/nassau/sea-turtle-poster.jpg", "video": "/photos/gallery/nassau/sea-turtle.mp4", "alt": "A sea turtle gliding over the reef on a Stuart Cove's dive", "w": im.width, "h": im.height, "credit": BS, "href": "/business/stuart-coves-dive-bahamas"})

# Other clips: (island, base name in docs/photos/<folder>/, caption, position in the island's list)
CLIPS = [
    (SS, "lakes-from-above", "Looking out over San Salvador's inland lakes", 2),
    (SS, "iguana-on-beach", "A rock iguana crossing the beach", 4),
    (SS, "clear-pools-below-cliffs", "Clear pools in the reef flat below the cliffs", 7),
    (SS, "lake-pan", "An inland lake on a still afternoon", 9),
]
for island, base, cap, pos in CLIPS:
    fo = FOLDER[island]
    shutil.copy(f"{SRC}/{fo}/{base}.mp4", f"{OUT}/{fo}/{base}.mp4")
    im = Image.open(f"{SRC}/{fo}/{base}.jpg").convert("RGB"); im.thumbnail((1400, 1400)); im.save(f"{OUT}/{fo}/{base}-poster.jpg", quality=80)
    idx = [i for i, it in enumerate(items) if it["island"] == island]
    at = idx[min(pos, len(idx) - 1)] if idx else len(items)
    items.insert(at, {"island": island, "src": f"/photos/gallery/{fo}/{base}-poster.jpg", "video": f"/photos/gallery/{fo}/{base}.mp4", "alt": cap, "w": im.width, "h": im.height, "credit": BS})

ts = '''// Photos the site owner took around the islands, shown on each island page.
// Generated by the gallery script from docs/photos (see the READMEs there).

export interface GalleryItem {
  island: string;
  src: string;
  alt: string;
  w: number;
  h: number;
  credit: string;
  href?: string;
  video?: string;
}

export const gallery: GalleryItem[] = ''' + json.dumps(items, indent=2, ensure_ascii=False) + ''';

export const galleryFor = (island: string) => gallery.filter((g) => g.island === island);
'''
open(f"{ROOT}/src/lib/data/gallery.ts", "w").write(ts)
total = sum(os.path.getsize(os.path.join(d, x)) for d, _, fs in os.walk(OUT) for x in fs)
print(len(items), "items,", round(total / 1e6, 1), "MB")
