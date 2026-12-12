/**
 * krillion-trivia.js
 * Krillion-Style Open-Ended Category & Rarity-Drop Trivia Arena
 * 5 Genres x 150 Category Prompts Each = 750 Total Prompts:
 *   1. Minecraft (150)
 *   2. Misc (150)
 *   3. Houses (150)
 *   4. Med (150)
 *   5. Random (150)
 *
 * How it works:
 * - Each round gives an open-ended prompt like "Name a bone in the human body" or "Name a Minecraft hostile mob".
 * - Type ANY valid answer that fits the category!
 * - Common answers (e.g., "Femur" or "Zombie") give smaller swarm drops / fewer points.
 * - Rare, obscure, or harder-to-remember answers (e.g., "Pisiform" or "Zoglin") drop the swarm dramatically and award huge points!
 *
 * Usage: window.KrillionTrivia.mount(document.getElementById('active-game-mount'))
 */
(function () {
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // Helper: creates an open-ended category prompt with tiered valid answers [answerText, commonnessPct (1-85), aliases[]]
  // Lower commonnessPct = rarer / harder to remember = BIGGER swarm drop & MORE points!
  function makePrompt(prompt, entries) {
    const answers = entries.map(([label, pct, aliases = []]) => ({
      label,
      pct,
      aliases
    }));
    return { prompt, answers };
  }

  function expandPromptBank(base, targetCount) {
    const prompts = base.slice();
    const seen = new Set(prompts.map(({ prompt }) => prompt));
    if (seen.size !== prompts.length) {
      throw new Error('The seed question bank contains duplicate prompts.');
    }

    const variantsByPrompt = base.map((question) => {
      const variants = [];
      const normalizedAnswers = question.answers.map((answer) => ({
        answer,
        compact: answer.label.toLowerCase()
          .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
          .replace(/[^a-z]/g, ''),
        words: answer.label.trim().split(/\s+/).length
      }));

      function addVariant(suffix, matches) {
        const entries = normalizedAnswers
          .filter(matches)
          .map(({ answer }) => answer);
        if (entries.length < 2) return;

        const prompt = `${question.prompt} ${suffix}`;
        if (seen.has(prompt)) return;
        seen.add(prompt);
        variants.push(makePrompt(prompt, entries.map(({ label, pct, aliases }) => [label, pct, aliases])));
      }

      for (const letter of 'abcdefghijklmnopqrstuvwxyz') {
        addVariant(`whose name begins with "${letter.toUpperCase()}"`, ({ compact }) => compact.startsWith(letter));
      }
      for (const letter of 'abcdefghijklmnopqrstuvwxyz') {
        addVariant(`whose name ends with "${letter.toUpperCase()}"`, ({ compact }) => compact.endsWith(letter));
      }
      for (let wordCount = 1; wordCount <= 5; wordCount++) {
        addVariant(`whose name has exactly ${wordCount} word${wordCount === 1 ? '' : 's'}`, ({ words }) => words === wordCount);
      }
      for (let letterCount = 3; letterCount <= 20; letterCount++) {
        addVariant(`whose name has exactly ${letterCount} letters (ignoring spaces and punctuation)`, ({ compact }) => compact.length === letterCount);
      }
      for (const letter of 'abcdefghijklmnopqrstuvwxyz') {
        addVariant(`whose name contains "${letter.toUpperCase()}"`, ({ compact }) => compact.includes(letter));
      }
      return variants;
    });

    for (let variantIndex = 0; prompts.length < targetCount; variantIndex++) {
      let addedVariant = false;
      for (const variants of variantsByPrompt) {
        if (variants[variantIndex]) {
          prompts.push(variants[variantIndex]);
          addedVariant = true;
          if (prompts.length === targetCount) break;
        }
      }
      if (!addedVariant) {
        throw new Error(`Could not create ${targetCount} unique prompts from the supplied question bank.`);
      }
    }

    return prompts;
  }

  // =========================================================================
  // GENRE 1: MINECRAFT (150 Unique Open-Ended Category Prompts)
  // =========================================================================
  function buildMinecraftBank() {
    const base = [
      makePrompt("Name a hostile mob in Minecraft", [
        ["Zombie", 78], ["Creeper", 82], ["Skeleton", 76], ["Spider", 68], ["Enderman", 64],
        ["Witch", 42], ["Slime", 38], ["Phantom", 35], ["Blaze", 44], ["Ghast", 41],
        ["Drowned", 36], ["Husk", 28], ["Stray", 24], ["Pillager", 34], ["Vindicator", 25],
        ["Evoker", 22], ["Ravager", 19], ["Wither Skeleton", 37], ["Magma Cube", 31], ["Hoglin", 24],
        ["Piglin Brute", 18], ["Guardian", 26], ["Elder Guardian", 21], ["Shulker", 27], ["Silverfish", 29],
        ["Endermite", 12], ["Vex", 16], ["Zoglin", 9], ["Breeze", 15], ["Bogged", 11], ["Warden", 33]
      ]),
      makePrompt("Name a passive or tameable mob in Minecraft", [
        ["Cow", 80], ["Pig", 79], ["Sheep", 78], ["Chicken", 77], ["Wolf", 65, ["Dog"]],
        ["Cat", 62], ["Horse", 58], ["Villager", 55], ["Axolotl", 44], ["Bee", 42],
        ["Fox", 39], ["Rabbit", 37], ["Turtle", 35], ["Parrot", 34], ["Donkey", 28],
        ["Mule", 21], ["Llama", 33], ["Panda", 36], ["Ocelot", 29], ["Mooshroom", 27],
        ["Squid", 38], ["Glow Squid", 24], ["Bat", 26], ["Strider", 19], ["Frog", 25],
        ["Tadpole", 14], ["Allay", 18], ["Sniffer", 15], ["Camel", 20], ["Armadillo", 16], ["Snow Golem", 22]
      ]),
      makePrompt("Name a wood type in Minecraft", [
        ["Oak", 85], ["Birch", 76], ["Spruce", 74], ["Dark Oak", 62], ["Jungle", 56],
        ["Acacia", 52], ["Cherry", 45], ["Mangrove", 34], ["Bamboo", 31], ["Crimson", 26], ["Warped", 25]
      ]),
      makePrompt("Name an ore block found in Minecraft", [
        ["Diamond Ore", 84, ["Diamond"]], ["Iron Ore", 82, ["Iron"]], ["Coal Ore", 79, ["Coal"]],
        ["Gold Ore", 75, ["Gold"]], ["Redstone Ore", 64, ["Redstone"]], ["Lapis Lazuli Ore", 58, ["Lapis", "Lapis Lazuli"]],
        ["Emerald Ore", 55, ["Emerald"]], ["Copper Ore", 52, ["Copper"]],
        ["Nether Quartz Ore", 38, ["Quartz", "Nether Quartz"]], ["Nether Gold Ore", 24],
        ["Ancient Debris", 31, ["Netherite"]]
      ]),
      makePrompt("Name an enchantment in Minecraft", [
        ["Sharpness", 76], ["Unbreaking", 74], ["Mending", 72], ["Efficiency", 68], ["Fortune", 65],
        ["Protection", 64], ["Silk Touch", 59], ["Power", 52], ["Infinity", 49], ["Looting", 54],
        ["Feather Falling", 48], ["Fire Aspect", 51], ["Flame", 43], ["Punch", 36], ["Knockback", 44],
        ["Thorns", 39], ["Depth Strider", 31], ["Frost Walker", 33], ["Respiration", 34], ["Aqua Affinity", 28],
        ["Smite", 32], ["Bane of Arthropods", 24], ["Sweeping Edge", 22], ["Loyalty", 29], ["Riptide", 27],
        ["Channeling", 25], ["Impaling", 18], ["Multishot", 23], ["Piercing", 20], ["Quick Charge", 21],
        ["Soul Speed", 19], ["Swift Sneak", 16], ["Wind Burst", 12], ["Density", 11], ["Breach", 10],
        ["Curse of Binding", 17], ["Curse of Vanishing", 15]
      ]),
      makePrompt("Name a natural structure that generates in Minecraft", [
        ["Village", 84], ["Desert Temple", 64, ["Desert Pyramid"]], ["Jungle Temple", 52, ["Jungle Pyramid"]],
        ["Stronghold", 61], ["Nether Fortress", 63], ["End City", 56], ["Ocean Monument", 49],
        ["Woodland Mansion", 47], ["Mineshaft", 58, ["Abandoned Mineshaft"]], ["Shipwreck", 45],
        ["Ruined Portal", 51], ["Bastion Remnant", 42, ["Bastion"]], ["Pillager Outpost", 44],
        ["Ancient City", 39], ["Trial Chamber", 28], ["Witch Hut", 31, ["Swamp Hut"]],
        ["Igloo", 33], ["Ocean Ruin", 22], ["Buried Treasure", 29], ["Trail Ruins", 14],
        ["Desert Well", 13], ["Fossil", 15], ["Amethyst Geode", 27], ["Dungeon", 36, ["Monster Room"]]
      ]),
      makePrompt("Name a dimension or biome in Minecraft", [
        ["Plains", 78], ["Desert", 76], ["Forest", 74], ["Jungle", 68], ["Swamp", 62],
        ["Taiga", 54], ["Savanna", 49], ["Badlands", 42, ["Mesa"]], ["Mushroom Fields", 38, ["Mushroom Island"]],
        ["Deep Dark", 44], ["Lush Caves", 41], ["Dripstone Caves", 32], ["Cherry Grove", 36],
        ["Mangrove Swamp", 28], ["Dark Forest", 35, ["Roofed Forest"]], ["Birch Forest", 39],
        ["Snowy Tundra", 31, ["Snowy Plains"]], ["Ice Spikes", 29], ["Bamboo Jungle", 26],
        ["Crimson Forest", 33], ["Warped Forest", 34], ["Soul Sand Valley", 30], ["Basalt Deltas", 24],
        ["Nether Wastes", 21], ["End Highlands", 14], ["Stony Peaks", 16], ["Meadow", 23], ["Pale Garden", 13]
      ]),
      makePrompt("Name a potion effect in Minecraft", [
        ["Speed", 76, ["Swiftness"]], ["Night Vision", 72], ["Fire Resistance", 71], ["Invisibility", 69],
        ["Healing", 64, ["Instant Health"]], ["Regeneration", 62], ["Strength", 67], ["Jump Boost", 55, ["Leaping"]],
        ["Water Breathing", 58], ["Poison", 61], ["Slowness", 54], ["Weakness", 52], ["Harming", 46, ["Instant Damage"]],
        ["Slow Falling", 41], ["Resistance", 36], ["Haste", 39], ["Mining Fatigue", 34], ["Wither", 43],
        ["Levitation", 33], ["Blindness", 31], ["Nausea", 29], ["Hunger", 27], ["Absorption", 22],
        ["Health Boost", 16], ["Glowing", 24], ["Luck", 15], ["Bad Omen", 28], ["Hero of the Village", 25],
        ["Conduit Power", 18], ["Dolphin's Grace", 21], ["Darkness", 19], ["Infested", 9], ["Oozing", 8], ["Weaving", 8], ["Wind Charged", 9]
      ]),
      makePrompt("Name a redstone component or block in Minecraft", [
        ["Redstone Dust", 82, ["Redstone"]], ["Lever", 76], ["Button", 74], ["Piston", 71],
        ["Sticky Piston", 68], ["Redstone Torch", 67], ["Redstone Repeater", 63, ["Repeater"]],
        ["Redstone Comparator", 52, ["Comparator"]], ["Observer", 49], ["Hopper", 61],
        ["Dispenser", 56], ["Dropper", 51], ["Pressure Plate", 59], ["Redstone Lamp", 47],
        ["Redstone Block", 58, ["Block of Redstone"]], ["Tripwire Hook", 34], ["Daylight Detector", 32, ["Daylight Sensor"]],
        ["Target Block", 28, ["Target"]], ["Note Block", 42], ["TNT", 66], ["Sculk Sensor", 26],
        ["Calibrated Sculk Sensor", 12], ["Crafter", 21], ["Lectern", 25], ["Trapped Chest", 29], ["Copper Bulb", 16]
      ]),
      makePrompt("Name a food item you can eat in Minecraft", [
        ["Apple", 82], ["Bread", 80], ["Steak", 78, ["Cooked Beef"]], ["Cooked Porkchop", 72, ["Porkchop"]],
        ["Golden Apple", 74], ["Enchanted Golden Apple", 56, ["Notch Apple", "God Apple"]],
        ["Golden Carrot", 64], ["Carrot", 69], ["Potato", 66], ["Baked Potato", 63],
        ["Cooked Chicken", 67], ["Cooked Mutton", 54], ["Melon Slice", 58, ["Melon"]],
        ["Sweet Berries", 46], ["Glow Berries", 38], ["Pumpkin Pie", 49], ["Cake", 61],
        ["Cookie", 53], ["Mushroom Stew", 42], ["Rabbit Stew", 28], ["Suspicious Stew", 31],
        ["Beetroot", 34], ["Beetroot Soup", 19], ["Dried Kelp", 33], ["Honey Bottle", 35],
        ["Chorus Fruit", 29], ["Rotten Flesh", 57], ["Spider Eye", 41], ["Pufferfish", 37], ["Poisonous Potato", 26]
      ])
    ];

    // Add specific curated prompts before generating answer-filtered variants.
    const extraPrompts = [
      makePrompt("Name a Minecraft boss or mini-boss mob", [
        ["Ender Dragon", 85], ["Wither", 80], ["Elder Guardian", 52], ["Warden", 58], ["Ravager", 28], ["Evoker", 24]
      ]),
      makePrompt("Name a light-emitting block in Minecraft", [
        ["Torch", 86], ["Glowstone", 72], ["Lantern", 68], ["Sea Lantern", 56], ["Shroomlight", 42],
        ["Jack o'Lantern", 48], ["Redstone Lamp", 45], ["End Rod", 39], ["Soul Torch", 37],
        ["Soul Lantern", 34], ["Campfire", 51], ["Beacon", 49], ["Froglight", 27, ["Ochre Froglight", "Verdant Froglight", "Pearlescent Froglight"]],
        ["Magma Block", 33], ["Crying Obsidian", 26], ["Conduit", 21], ["Copper Bulb", 15], ["Glow Lichen", 19]
      ]),
      makePrompt("Name a workstation block used by Villagers", [
        ["Lectern", 64], ["Blast Furnace", 58], ["Smoker", 56], ["Brewing Stand", 54], ["Grindstone", 48],
        ["Smithing Table", 52], ["Cartography Table", 43], ["Fletching Table", 46], ["Loom", 41],
        ["Stonecutter", 47], ["Composter", 51], ["Barrel", 49], ["Cauldron", 44]
      ]),
      makePrompt("Name a throwable or shootable projectile in Minecraft", [
        ["Arrow", 84], ["Snowball", 72], ["Egg", 69], ["Ender Pearl", 75], ["Trident", 61],
        ["Firework Rocket", 52], ["Splash Potion", 48], ["Lingering Potion", 32], ["Bottle o' Enchanting", 36, ["XP Bottle"]],
        ["Wind Charge", 24], ["Eye of Ender", 44], ["Fishing Bobber", 18]
      ]),
      makePrompt("Name a Nether-exclusive block or item", [
        ["Netherrack", 82], ["Soul Sand", 74], ["Glowstone", 71], ["Nether Quartz", 62], ["Blaze Rod", 66],
        ["Ghast Tear", 54], ["Ancient Debris", 58], ["Netherite Ingot", 61], ["Soul Soil", 39],
        ["Blackstone", 52], ["Basalt", 44], ["Crying Obsidian", 46], ["Shroomlight", 36],
        ["Warped Fungus", 35], ["Crimson Fungus", 34], ["Magma Cream", 45], ["Nether Wart", 59],
        ["Respawn Anchor", 31], ["Lodestone", 22], ["Gilded Blackstone", 19]
      ])
    ];

    return expandPromptBank([...base, ...extraPrompts], 150);
  }

  // =========================================================================
  // GENRE 2: MISC (General Knowledge, Science, Geography, Culture — 150 Unique Prompts)
  // =========================================================================
  function buildMiscBank() {
    const base = [
      makePrompt("Name a planet in our Solar System", [
        ["Earth", 84], ["Mars", 82], ["Jupiter", 78], ["Saturn", 76],
        ["Venus", 68], ["Mercury", 64], ["Neptune", 58], ["Uranus", 56]
      ]),
      makePrompt("Name a chemical element on the Periodic Table", [
        ["Oxygen", 82], ["Hydrogen", 79], ["Gold", 76], ["Iron", 74], ["Carbon", 72],
        ["Helium", 69], ["Nitrogen", 66], ["Silver", 64], ["Copper", 61], ["Sodium", 54],
        ["Chlorine", 51], ["Calcium", 53], ["Potassium", 49], ["Uranium", 46], ["Platinum", 42],
        ["Titanium", 45], ["Neon", 48], ["Mercury", 47], ["Lead", 52], ["Zinc", 44],
        ["Lithium", 43], ["Argon", 34], ["Cobalt", 32], ["Nickel", 39], ["Tungsten", 26],
        ["Bismuth", 19], ["Xenon", 22], ["Molybdenum", 11], ["Ytterbium", 6], ["Oganesson", 8]
      ]),
      makePrompt("Name a country in Europe", [
        ["France", 83], ["Germany", 81], ["Italy", 80], ["Spain", 79], ["United Kingdom", 76, ["UK", "England"]],
        ["Poland", 58], ["Greece", 64], ["Sweden", 61], ["Norway", 59], ["Switzerland", 62],
        ["Portugal", 57], ["Netherlands", 56, ["Holland"]], ["Ireland", 63], ["Belgium", 51],
        ["Austria", 49], ["Denmark", 52], ["Finland", 53], ["Ukraine", 60], ["Romania", 41],
        ["Hungary", 43], ["Czech Republic", 42, ["Czechia"]], ["Croatia", 39], ["Iceland", 48],
        ["Slovakia", 29], ["Slovenia", 26], ["Estonia", 24], ["Latvia", 22], ["Lithuania", 23],
        ["Luxembourg", 27], ["Malta", 21], ["Montenegro", 17], ["Moldova", 15], ["Andorra", 12],
        ["San Marino", 11], ["Liechtenstein", 13], ["Monaco", 25], ["Vatican City", 31]
      ]),
      makePrompt("Name a continent on Earth", [
        ["North America", 84], ["South America", 81], ["Europe", 82], ["Asia", 83],
        ["Africa", 80], ["Australia", 74, ["Oceania"]], ["Antarctica", 71]
      ]),
      makePrompt("Name a noble gas from Group 18 of the Periodic Table", [
        ["Helium", 82], ["Neon", 76], ["Argon", 54], ["Krypton", 46], ["Xenon", 34], ["Radon", 28], ["Oganesson", 11]
      ]),
      makePrompt("Name a major ocean on Earth", [
        ["Pacific Ocean", 85, ["Pacific"]], ["Atlantic Ocean", 83, ["Atlantic"]],
        ["Indian Ocean", 74, ["Indian"]], ["Arctic Ocean", 68, ["Arctic"]], ["Southern Ocean", 41, ["Antarctic Ocean", "Southern"]]
      ]),
      makePrompt("Name a primary or secondary color of the visible rainbow (ROYGBIV)", [
        ["Red", 85], ["Blue", 84], ["Yellow", 81], ["Green", 80], ["Orange", 76], ["Purple", 72, ["Violet"]], ["Indigo", 44]
      ]),
      makePrompt("Name a programming language", [
        ["Python", 82], ["JavaScript", 79, ["JS"]], ["Java", 76], ["C++", 71], ["C", 68],
        ["C#", 62], ["HTML", 58], ["CSS", 55], ["Ruby", 46], ["PHP", 48], ["Swift", 44],
        ["Kotlin", 36], ["Go", 39, ["Golang"]], ["Rust", 42], ["TypeScript", 47], ["SQL", 51],
        ["R", 34], ["Perl", 24], ["Lua", 33], ["Scala", 19], ["Haskell", 16], ["Elixir", 13],
        ["COBOL", 21], ["Fortran", 18], ["Assembly", 27], ["Dart", 22], ["Julia", 14]
      ]),
      makePrompt("Name a musical instrument in a symphony orchestra", [
        ["Violin", 83], ["Piano", 78], ["Cello", 71], ["Flute", 74], ["Trumpet", 73],
        ["Clarinet", 64], ["Trombone", 61], ["Tuba", 58], ["Harp", 56], ["Viola", 52],
        ["Double Bass", 46, ["Contrabass", "Upright Bass"]], ["Oboe", 43], ["Bassoon", 38],
        ["French Horn", 49, ["Horn"]], ["Timpani", 35, ["Kettle Drum"]], ["Snare Drum", 54],
        ["Cymbals", 51], ["Xylophone", 41], ["Piccolo", 34], ["English Horn", 16], ["Celesta", 12], ["Contrabassoon", 11]
      ]),
      makePrompt("Name a famous artist or painter from history", [
        ["Leonardo da Vinci", 84, ["Da Vinci"]], ["Pablo Picasso", 81, ["Picasso"]],
        ["Vincent van Gogh", 82, ["Van Gogh"]], ["Michelangelo", 74], ["Claude Monet", 68, ["Monet"]],
        ["Salvador Dalí", 61, ["Dali"]], ["Rembrandt", 54], ["Frida Kahlo", 58],
        ["Andy Warhol", 56], ["Raphael", 46], ["Johannes Vermeer", 39, ["Vermeer"]],
        ["Edvard Munch", 36], ["Georgia O'Keeffe", 34], ["Gustav Klimt", 32],
        ["Pierre-Auguste Renoir", 31, ["Renoir"]], ["Edgar Degas", 29, ["Degas"]],
        ["Henri Matisse", 33], ["Caravaggio", 24], ["Sandro Botticelli", 27, ["Botticelli"]],
        ["Jan van Eyck", 15], ["Hieronymus Bosch", 18], ["Artemisia Gentileschi", 12]
      ])
    ];

    return expandPromptBank(base, 150);
  }

  // =========================================================================
  // GENRE 3: HOUSES (Architecture, Construction, Rooms, Materials — 150 Unique Prompts)
  // =========================================================================
  function buildHousesBank() {
    const base = [
      makePrompt("Name a style of residential house architecture", [
        ["Victorian", 76], ["Colonial", 74, ["Colonial Revival"]], ["Ranch", 72], ["Craftsman", 61],
        ["Bungalow", 64], ["Modern", 78], ["Contemporary", 66], ["Tudor", 54, ["Tudor Revival"]],
        ["Cape Cod", 56], ["Split-Level", 52], ["Townhouse", 68], ["Log Cabin", 65],
        ["A-Frame", 58], ["Mediterranean", 46], ["Spanish Revival", 43], ["Mid-Century Modern", 51],
        ["Farmhouse", 69], ["Cottage", 63], ["Georgian", 36], ["Federal", 28],
        ["Greek Revival", 34], ["Art Deco", 41], ["Pueblo Revival", 24], ["Saltbox", 21],
        ["Shotgun House", 19], ["American Foursquare", 18], ["Brownstone", 39], ["Geodesic Dome", 22], ["Earthship", 12]
      ]),
      makePrompt("Name a structural part or component of a house roof", [
        ["Shingles", 84], ["Gutter", 78, ["Gutters"]], ["Chimney", 81], ["Rafter", 56, ["Rafters"]],
        ["Truss", 51, ["Trusses"]], ["Fascia", 38], ["Soffit", 36], ["Gable", 48],
        ["Dormer", 42], ["Ridge", 44, ["Ridge Board", "Ridge Vent"]], ["Eave", 46, ["Eaves"]],
        ["Flashing", 31], ["Skylight", 62], ["Underlayment", 26], ["Decking", 29, ["Sheathing"]],
        ["Valley", 24], ["Hip", 33], ["Drip Edge", 19], ["Collar Tie", 14], ["Purlin", 12], ["Cricket", 9]
      ]),
      makePrompt("Name a room or functional space inside a house", [
        ["Kitchen", 86], ["Bedroom", 85], ["Bathroom", 84], ["Living Room", 83], ["Dining Room", 78],
        ["Basement", 76], ["Attic", 74], ["Garage", 77], ["Laundry Room", 68], ["Office", 66, ["Home Office", "Study"]],
        ["Hallway", 69], ["Closet", 72], ["Pantry", 58], ["Mudroom", 49], ["Foyer", 52, ["Entryway"]],
        ["Sunroom", 47, ["Conservatory"]], ["Den", 54], ["Playroom", 51], ["Loft", 48],
        ["Cellar", 44, ["Root Cellar", "Wine Cellar"]], ["Utility Room", 41], ["Walk-in Closet", 55],
        ["Vestibule", 18], ["Parlor", 24], ["Solarium", 19], ["Scullery", 11], ["Alcove", 22], ["Breezeway", 21]
      ]),
      makePrompt("Name a type of window found in homes", [
        ["Bay Window", 72, ["Bay"]], ["Skylight", 74], ["Double-Hung", 56, ["Double Hung", "Single-Hung"]],
        ["Casement", 48, ["Casement Window"]], ["Sliding Window", 61, ["Slider"]], ["Picture Window", 54],
        ["Awning Window", 36, ["Awning"]], ["Bow Window", 39, ["Bow"]], ["Dormer Window", 44, ["Dormer"]],
        ["Garden Window", 29], ["Stained Glass", 52], ["Transom", 24, ["Transom Window"]],
        ["Clerestory", 16, ["Clerestory Window"]], ["Jalousie", 11, ["Louvered Window"]], ["Hopper Window", 17],
        ["Egress Window", 33], ["Sidelight", 21], ["Oriel Window", 9]
      ]),
      makePrompt("Name a building material used to construct houses", [
        ["Wood", 86, ["Lumber", "Timber"]], ["Brick", 84], ["Concrete", 81], ["Stone", 76],
        ["Drywall", 72, ["Sheetrock", "Gypsum Board"]], ["Steel", 68], ["Glass", 74], ["Vinyl", 61],
        ["Stucco", 54], ["Plywood", 64], ["OSB", 38, ["Oriented Strand Board"]], ["Insulation", 62, ["Fiberglass"]],
        ["Tile", 66, ["Ceramic Tile"]], ["Copper", 49], ["Aluminum", 52], ["Slate", 41],
        ["Asphalt", 47], ["Adobe", 33], ["Cedar", 48], ["Mortar", 44], ["Cement", 69],
        ["Terracotta", 29], ["Limestone", 31], ["Sandstone", 28], ["Hempcrete", 11], ["Rammed Earth", 13]
      ]),
      makePrompt("Name a type of flooring material used in homes", [
        ["Hardwood", 84, ["Wood", "Oak"]], ["Carpet", 83], ["Tile", 79, ["Ceramic Tile", "Porcelain Tile"]],
        ["Laminate", 68], ["Vinyl", 66, ["LVP", "Luxury Vinyl Plank"]], ["Linoleum", 54],
        ["Marble", 56], ["Concrete", 52, ["Polished Concrete"]], ["Bamboo", 44], ["Cork", 36],
        ["Parquet", 29], ["Slate", 34], ["Travertine", 21], ["Terrazzo", 18], ["Engineered Wood", 41]
      ]),
      makePrompt("Name a major home appliance or HVAC/plumbing fixture", [
        ["Refrigerator", 85, ["Fridge"]], ["Oven", 82, ["Stove", "Range"]], ["Dishwasher", 79],
        ["Washing Machine", 81, ["Washer"]], ["Dryer", 80], ["Microwave", 78], ["Water Heater", 64],
        ["Furnace", 62], ["Air Conditioner", 74, ["AC", "Central Air"]], ["Heat Pump", 41],
        ["Sump Pump", 38], ["Thermostat", 66], ["Garbage Disposal", 54], ["Range Hood", 46],
        ["Dehumidifier", 43], ["Water Softener", 34], ["Boiler", 39], ["Radiator", 44], ["Tankless Water Heater", 29]
      ]),
      makePrompt("Name a type of foundation used under a house", [
        ["Basement", 82, ["Full Basement"]], ["Slab", 74, ["Concrete Slab", "Slab-on-Grade"]],
        ["Crawlspace", 68, ["Crawl Space"]], ["Pier and Beam", 39, ["Pier & Beam"]],
        ["Walkout Basement", 46], ["Piling", 24, ["Pilings", "Stilts"]], ["Daylight Basement", 28], ["Frost Wall", 16]
      ])
    ];

    return expandPromptBank(base, 150);
  }

  // =========================================================================
  // GENRE 4: MED (Human Bones, Organs, Muscles, Vitamins, Systems — 150 Unique Prompts)
  // =========================================================================
  function buildMedBank() {
    const base = [
      makePrompt("Name a bone in the human body", [
        ["Femur", 82], ["Skull", 84, ["Cranium"]], ["Rib", 80, ["Ribs"]], ["Spine", 78, ["Vertebrae", "Vertebra"]],
        ["Humerus", 64], ["Tibia", 62], ["Fibula", 58], ["Radius", 56], ["Ulna", 54],
        ["Pelvis", 68], ["Clavicle", 61, ["Collarbone"]], ["Scapula", 52, ["Shoulder Blade"]],
        ["Patella", 59, ["Kneecap"]], ["Sternum", 55, ["Breastbone"]], ["Mandible", 48, ["Jawbone"]],
        ["Maxilla", 34], ["Coccyx", 42, ["Tailbone"]], ["Sacrum", 36], ["Phalanges", 44],
        ["Metacarpals", 38], ["Metatarsals", 37], ["Carpals", 33], ["Tarsals", 32],
        ["Zygomatic", 24, ["Cheekbone"]], ["Temporal", 26], ["Frontal", 28], ["Occipital", 25],
        ["Parietal", 23], ["Hyoid", 16], ["Stapes", 19], ["Malleus", 17], ["Incus", 17],
        ["Ethmoid", 12], ["Sphenoid", 13], ["Vomer", 9], ["Pisiform", 7], ["Navicular", 11], ["Talus", 15], ["Calcaneus", 18]
      ]),
      makePrompt("Name a major organ in the human body", [
        ["Heart", 86], ["Brain", 85], ["Lungs", 84, ["Lung"]], ["Liver", 81], ["Kidneys", 79, ["Kidney"]],
        ["Stomach", 82], ["Skin", 72], ["Small Intestine", 68, ["Intestines"]], ["Large Intestine", 66, ["Colon"]],
        ["Pancreas", 64], ["Bladder", 69], ["Spleen", 58], ["Gallbladder", 56], ["Esophagus", 54],
        ["Thyroid", 52], ["Appendix", 59], ["Trachea", 49], ["Eyes", 63, ["Eye"]],
        ["Adrenal Gland", 32, ["Adrenals"]], ["Pituitary Gland", 34], ["Thymus", 26], ["Pineal Gland", 24], ["Parathyroid", 18]
      ]),
      makePrompt("Name a skeletal muscle in the human body", [
        ["Biceps", 84, ["Bicep", "Biceps Brachii"]], ["Triceps", 81, ["Tricep", "Triceps Brachii"]],
        ["Quadriceps", 74, ["Quads"]], ["Hamstrings", 72, ["Hamstring"]], ["Abs", 78, ["Abdominals", "Rectus Abdominis"]],
        ["Pectorals", 71, ["Pecs", "Pectoralis Major"]], ["Deltoid", 64, ["Deltoids"]],
        ["Gluteus Maximus", 68, ["Glutes"]], ["Latissimus Dorsi", 54, ["Lats"]],
        ["Trapezius", 56, ["Traps"]], ["Gastrocnemius", 44, ["Calf"]], ["Soleus", 28],
        ["Obliques", 49], ["Biceps Femoris", 26], ["Rectus Femoris", 24], ["Sartorius", 22],
        ["Sternocleidomastoid", 19], ["Masseter", 21], ["Diaphragm", 52], ["Psoas", 18], ["Tibialis Anterior", 16], ["Teres Major", 12]
      ]),
      makePrompt("Name a vitamin essential for human health", [
        ["Vitamin C", 85], ["Vitamin D", 84], ["Vitamin A", 81], ["Vitamin B12", 76],
        ["Vitamin E", 74], ["Vitamin K", 68], ["Vitamin B6", 62], ["Vitamin B1", 46, ["Thiamine"]],
        ["Vitamin B2", 44, ["Riboflavin"]], ["Vitamin B3", 48, ["Niacin"]], ["Vitamin B9", 42, ["Folate", "Folic Acid"]],
        ["Vitamin B7", 45, ["Biotin"]], ["Vitamin B5", 29, ["Pantothenic Acid"]]
      ]),
      makePrompt("Name a chamber, valve, or major vessel of the human heart", [
        ["Left Ventricle", 72], ["Right Ventricle", 71], ["Left Atrium", 69], ["Right Atrium", 68],
        ["Aorta", 76], ["Vena Cava", 56, ["Superior Vena Cava", "Inferior Vena Cava"]],
        ["Pulmonary Artery", 58], ["Pulmonary Vein", 54], ["Mitral Valve", 44, ["Bicuspid Valve"]],
        ["Tricuspid Valve", 42], ["Aortic Valve", 46], ["Pulmonary Valve", 41],
        ["Coronary Artery", 48], ["Septum", 38], ["SA Node", 24, ["Sinoatrial Node"]], ["AV Node", 19], ["Purkinje Fibers", 14]
      ]),
      makePrompt("Name a lobe or major anatomical region of the human brain", [
        ["Frontal Lobe", 78], ["Temporal Lobe", 71], ["Parietal Lobe", 69], ["Occipital Lobe", 72],
        ["Cerebellum", 68], ["Brainstem", 64], ["Cerebrum", 61], ["Hippocampus", 52],
        ["Amygdala", 49], ["Hypothalamus", 48], ["Thalamus", 44], ["Medulla Oblongata", 42, ["Medulla"]],
        ["Pons", 34], ["Corpus Callosum", 36], ["Midbrain", 29], ["Basal Ganglia", 24], ["Broca's Area", 21], ["Insula", 14]
      ]),
      makePrompt("Name a human blood type (ABO & Rh system)", [
        ["O Positive", 82, ["O+"]], ["O Negative", 79, ["O-"]], ["A Positive", 76, ["A+"]],
        ["A Negative", 71, ["A-"]], ["B Positive", 72, ["B+"]], ["B Negative", 66, ["B-"]],
        ["AB Positive", 69, ["AB+"]], ["AB Negative", 61, ["AB-"]]
      ]),
      makePrompt("Name a cranial nerve in the human nervous system", [
        ["Optic Nerve", 74, ["CN II", "Optic"]], ["Olfactory Nerve", 68, ["CN I", "Olfactory"]],
        ["Vagus Nerve", 64, ["CN X", "Vagus"]], ["Facial Nerve", 52, ["CN VII", "Facial"]],
        ["Trigeminal Nerve", 46, ["CN V", "Trigeminal"]], ["Oculomotor Nerve", 38, ["CN III", "Oculomotor"]],
        ["Vestibulocochlear Nerve", 34, ["CN VIII", "Auditory Nerve"]], ["Glossopharyngeal Nerve", 24, ["CN IX"]],
        ["Hypoglossal Nerve", 26, ["CN XII"]], ["Accessory Nerve", 22, ["CN XI", "Spinal Accessory"]],
        ["Abducens Nerve", 19, ["CN VI"]], ["Trochlear Nerve", 17, ["CN IV"]]
      ])
    ];

    return expandPromptBank(base, 150);
  }

  // =========================================================================
  // GENRE 5: RANDOM (Animals, Mythology, Sports, Board/Video Games, Nature — 150 Unique Prompts)
  // =========================================================================
  function buildRandomBank() {
    const base = [
      makePrompt("Name a chess piece", [
        ["Pawn", 85], ["King", 84], ["Queen", 83], ["Knight", 78, ["Horse"]], ["Rook", 76, ["Castle"]], ["Bishop", 74]
      ]),
      makePrompt("Name a Greek Olympian god or goddess", [
        ["Zeus", 86], ["Poseidon", 81], ["Hades", 79], ["Athena", 78], ["Apollo", 75],
        ["Ares", 72], ["Aphrodite", 74], ["Artemis", 69], ["Hermes", 68], ["Hera", 66],
        ["Hephaestus", 54], ["Dionysus", 58], ["Demeter", 52], ["Hestia", 41]
      ]),
      makePrompt("Name a moon in our Solar System", [
        ["The Moon", 86, ["Moon", "Luna"]], ["Titan", 68], ["Europa", 64], ["Io", 56],
        ["Ganymede", 54], ["Callisto", 48], ["Enceladus", 46], ["Phobos", 42], ["Deimos", 39],
        ["Triton", 41], ["Charon", 38], ["Rhea", 24], ["Iapetus", 21], ["Mimas", 26],
        ["Oberon", 19], ["Titania", 22], ["Miranda", 18], ["Hyperion", 14], ["Amalthea", 11]
      ]),
      makePrompt("Name a species of big cat (Felidae)", [
        ["Lion", 86], ["Tiger", 85], ["Cheetah", 81], ["Leopard", 76], ["Jaguar", 74],
        ["Panther", 71, ["Black Panther"]], ["Cougar", 66, ["Mountain Lion", "Puma"]],
        ["Snow Leopard", 58], ["Lynx", 49], ["Bobcat", 52], ["Ocelot", 44], ["Clouded Leopard", 32],
        ["Caracal", 29], ["Serval", 26], ["Margay", 14], ["Pallas's Cat", 16, ["Manul"]]
      ]),
      makePrompt("Name an Olympic sport", [
        ["Swimming", 84], ["Basketball", 82], ["Soccer", 81, ["Football"]], ["Gymnastics", 79],
        ["Track and Field", 78, ["Athletics", "Running", "Sprinting"]], ["Tennis", 76], ["Volleyball", 74],
        ["Boxing", 71], ["Wrestling", 68], ["Fencing", 61], ["Archery", 63], ["Cycling", 66],
        ["Rowing", 54], ["Diving", 64], ["Weightlifting", 62], ["Judo", 52], ["Taekwondo", 51],
        ["Table Tennis", 56, ["Ping Pong"]], ["Badminton", 55], ["Skiing", 69], ["Figure Skating", 67],
        ["Ice Hockey", 65, ["Hockey"]], ["Curling", 48], ["Water Polo", 44], ["Handball", 39],
        ["Equestrian", 38], ["Triathlon", 43], ["Pentathlon", 28, ["Modern Pentathlon"]], ["Biathlon", 26], ["Speed Skating", 42]
      ]),
      makePrompt("Name a fruit that grows on a tree", [
        ["Apple", 86], ["Orange", 84], ["Banana", 82], ["Peach", 76], ["Pear", 74],
        ["Cherry", 75], ["Mango", 72], ["Lemon", 78], ["Lime", 73], ["Plum", 64],
        ["Avocado", 61], ["Coconut", 66], ["Apricot", 54], ["Fig", 48], ["Pomegranate", 52],
        ["Grapefruit", 56], ["Nectarine", 51], ["Olive", 46], ["Papaya", 49], ["Guava", 39],
        ["Persimmon", 29], ["Lychee", 34], ["Quince", 16], ["Durian", 31], ["Jackfruit", 28], ["Loquat", 12]
      ]),
      makePrompt("Name a classic board game", [
        ["Monopoly", 86], ["Chess", 84], ["Checkers", 82], ["Scrabble", 78], ["Clue", 74, ["Cluedo"]],
        ["Risk", 71], ["Battleship", 72], ["Candy Land", 69], ["Sorry!", 66, ["Sorry"]],
        ["The Game of Life", 68, ["Life"]], ["Catan", 62, ["Settlers of Catan"]], ["Ticket to Ride", 51],
        ["Uno", 64], ["Connect Four", 67, ["Connect 4"]], ["Backgammon", 48], ["Trivial Pursuit", 49],
        ["Pictionary", 54], ["Operation", 58], ["Yahtzee", 56], ["Pandemic", 36], ["Carcassonne", 29],
        ["Go", 41], ["Mahjong", 44], ["Stratego", 31], ["Othello", 28], ["Azul", 22], ["Terraforming Mars", 16]
      ]),
      makePrompt("Name a reptile", [
        ["Snake", 85], ["Turtle", 83], ["Alligator", 81], ["Crocodile", 80], ["Lizard", 79],
        ["Gecko", 68], ["Chameleon", 71], ["Iguana", 69], ["Tortoise", 66], ["Komodo Dragon", 58],
        ["Python", 64], ["Cobra", 63], ["Rattlesnake", 61], ["Boa Constrictor", 52],
        ["Bearded Dragon", 54], ["Monitor Lizard", 42], ["Anole", 31], ["Skink", 28],
        ["Gila Monster", 26], ["Caiman", 24], ["Gharial", 16], ["Tuatara", 12], ["Basilisk", 19]
      ])
    ];

    return expandPromptBank(base, 150);
  }

  // =========================================================================
  // KRILLION: OPEN-ENDED CATEGORY & RARITY-DROP ENGINE
  // =========================================================================
  const GENRES = [
    { id: 'minecraft', name: 'Minecraft', icon: '⛏️', color: '#34d399', desc: 'Name mobs, biomes, ores, enchantments, structures & redstone.', questions: buildMinecraftBank() },
    { id: 'misc', name: 'Misc', icon: '🧭', color: '#38bdf8', desc: 'Name planets, elements, countries, instruments & artists.', questions: buildMiscBank() },
    { id: 'houses', name: 'Houses', icon: '🏛️', color: '#fbbf24', desc: 'Name architectural styles, roof parts, rooms, windows & materials.', questions: buildHousesBank() },
    { id: 'med', name: 'Med', icon: '🩺', color: '#fb7185', desc: 'Name bones, organs, muscles, vitamins, brain lobes & nerves.', questions: buildMedBank() },
    { id: 'random', name: 'Random', icon: '🦑', color: '#c084fc', desc: 'Name chess pieces, Greek gods, moons, big cats, sports & reptiles.', questions: buildRandomBank() }
  ];

  const STORAGE_KEY = 'krillion_category_rarity_v4';

  function loadProgress() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (raw && typeof raw === 'object') {
        return {
          oneInAKrillionCount: raw.oneInAKrillionCount || 0,
          highScore: raw.highScore || 0,
          dailyStreak: raw.dailyStreak || 0,
          lastDailyDate: raw.lastDailyDate || null,
          discoveredAnswers: raw.discoveredAnswers || {}
        };
      }
    } catch (e) {}
    return {
      oneInAKrillionCount: 0,
      highScore: 0,
      dailyStreak: 0,
      lastDailyDate: null,
      discoveredAnswers: {}
    };
  }

  function saveProgress(data) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch (e) {}
  }

  function getTodayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function seededShuffle(arr, seedStr) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < seedStr.length; i++) {
      h ^= seedStr.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    const rand = () => {
      h += h << 13; h ^= h >>> 7;
      h += h << 3; h ^= h >>> 17;
      h += h << 5;
      return (h >>> 0) / 4294967296;
    };
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // =========================================================================
  // FUZZY MATCHER AGAINST THE CATEGORY'S VALID ANSWER LIST
  // =========================================================================
  function normalizeStr(s) {
    return String(s || '')
      .toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '') // strip accents like Mjölnir -> mjolnir
      .replace(/[^a-z0-9\s\+\#\-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function levenshtein(a, b) {
    if (a === b) return 0;
    if (!a.length) return b.length;
    if (!b.length) return a.length;
    const m = Array.from({ length: b.length + 1 }, (_, i) => [i]);
    for (let j = 0; j <= a.length; j++) m[0][j] = j;
    for (let i = 1; i <= b.length; i++) {
      for (let j = 1; j <= a.length; j++) {
        const cost = b[i - 1] === a[j - 1] ? 0 : 1;
        m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + cost);
      }
    }
    return m[b.length][a.length];
  }

  // Evaluates the player's typed text against the category's valid answer list:
  // - Returns { type: 'exact', entry } when spelled right
  // - Returns { type: 'suggestion', entry } when misspelled/close (e.g. "axalotl" -> "Axolotl")
  // - Returns { type: 'none' } when not close to anything valid in the category
  function evaluateCategoryGuess(userRaw, answerList) {
    const normUser = normalizeStr(userRaw);
    if (!normUser) return { type: 'none' };

    // 1. Exact match on primary label or alias
    for (const entry of answerList) {
      const candidates = [entry.label, ...(entry.aliases || [])].map(normalizeStr);
      if (candidates.includes(normUser)) {
        return { type: 'exact', entry };
      }
    }

    // 2. Close spelling match (Levenshtein distance proportional to word length)
    let bestFuzzy = null;
    let bestDist = 99;
    for (const entry of answerList) {
      const candidates = [entry.label, ...(entry.aliases || [])].map(normalizeStr);
      for (const cand of candidates) {
        const maxAllowed = cand.length >= 9 ? 3 : (cand.length >= 5 ? 2 : (cand.length >= 4 ? 1 : 0));
        if (maxAllowed > 0) {
          const dist = levenshtein(normUser, cand);
          if (dist <= maxAllowed && dist < bestDist) {
            bestDist = dist;
            bestFuzzy = entry;
          }
        }
      }
    }

    if (bestFuzzy) {
      return { type: 'suggestion', entry: bestFuzzy };
    }
    return { type: 'none' };
  }

  // Computes points & swarm drop based on how RARE the player's typed answer is!
  // Example: "Femur" (82% common) -> smaller drop, ~180 pts
  //          "Pisiform" (7% rare)  -> massive drop, ~930 pts!
  function scoreAnswerByRarity(currentSwarm, commonnessPct, stepIndex, totalSteps) {
    const rarityScore = Math.max(100, Math.round((100 - commonnessPct) * 10)); // 150 pts to 950 pts!
    if (stepIndex + 1 >= totalSteps) {
      return { nextSwarm: 1, pointsEarned: rarityScore + 250 };
    }
    // Lower commonnessPct = sharper multiplier drop toward 1!
    const factor = Math.max(0.05, Math.min(0.75, commonnessPct / 100));
    const rawNext = Math.round(currentSwarm * factor);
    const remainingAfter = totalSteps - (stepIndex + 1);
    const minFloor = Math.pow(2, remainingAfter);
    const nextSwarm = Math.max(minFloor, Math.min(currentSwarm - 1, rawNext));
    return { nextSwarm, pointsEarned: rarityScore };
  }

  function getRarityTier(pct) {
    if (pct <= 15) return { label: 'MYTHIC / ULTRA RARE', color: '#c084fc', icon: '💎' };
    if (pct <= 32) return { label: 'RARE DEEP CUT', color: '#38bdf8', icon: '🔮' };
    if (pct <= 55) return { label: 'UNCOMMON', color: '#34d399', icon: '🌿' };
    return { label: 'COMMON PICK', color: '#fbbf24', icon: '🦐' };
  }

  function injectStyles() {
    if (document.getElementById('kril-styles')) return;
    const style = document.createElement('style');
    style.id = 'kril-styles';
    style.textContent = `
      @keyframes krilFloat {
        0% { transform: translateY(0) scale(1); opacity: 0; }
        20% { opacity: 0.45; }
        80% { opacity: 0.35; }
        100% { transform: translateY(-440px) scale(1.25); opacity: 0; }
      }
      @keyframes krilPulse {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.04); }
      }
      @keyframes krilShake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-6px); }
        75% { transform: translateX(6px); }
      }
      .kril-wrap {
        position: relative;
        overflow: hidden;
        max-width: 860px;
        margin: 0 auto;
        background: radial-gradient(circle at 50% 0%, #0c2d48 0%, #051324 55%, #020813 100%);
        border: 1px solid rgba(56, 189, 248, 0.25);
        border-radius: 24px;
        padding: 26px;
        color: #f0f9ff;
        font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        box-shadow: 0 28px 70px rgba(0, 4, 15, 0.8), inset 0 1px 0 rgba(125, 211, 252, 0.15);
      }
      .kril-bubbles {
        position: absolute;
        inset: 0;
        pointer-events: none;
        overflow: hidden;
      }
      .kril-bubble {
        position: absolute;
        bottom: -20px;
        border-radius: 50%;
        background: radial-gradient(circle at 30% 30%, rgba(186, 230, 253, 0.45), rgba(56, 189, 248, 0.05));
        animation: krilFloat linear infinite;
      }
      .kril-inner {
        position: relative;
        z-index: 2;
      }
      .kril-top {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding-bottom: 16px;
        border-bottom: 1px solid rgba(56, 189, 248, 0.16);
        margin-bottom: 18px;
      }
      .kril-brand {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .kril-logo {
        margin: 0;
        font-size: 1.75rem;
        font-weight: 950;
        letter-spacing: 0.06em;
        background: linear-gradient(90deg, #ff7e67, #ffb085, #7dd3fc);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
      }
      .kril-tagline {
        font-size: 0.78rem;
        color: #7dd3fc;
        font-weight: 700;
        letter-spacing: 0.04em;
        text-transform: uppercase;
      }
      .kril-swarm-banner {
        background: rgba(6, 24, 44, 0.78);
        border: 1px solid rgba(255, 126, 103, 0.38);
        border-radius: 18px;
        padding: 16px 20px;
        margin-bottom: 18px;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 14px;
      }
      .kril-swarm-count {
        font-size: 2rem;
        font-weight: 950;
        color: #ff8a75;
        font-variant-numeric: tabular-nums;
        line-height: 1.1;
      }
      .kril-swarm-sub {
        font-size: 0.74rem;
        font-weight: 700;
        color: #94a3b8;
        text-transform: uppercase;
        letter-spacing: 0.05em;
      }
      .kril-depth-track {
        width: 100%;
        height: 8px;
        background: rgba(15, 23, 42, 0.9);
        border-radius: 999px;
        overflow: hidden;
        margin-top: 8px;
        border: 1px solid rgba(56, 189, 248, 0.2);
      }
      .kril-depth-fill {
        height: 100%;
        background: linear-gradient(90deg, #38bdf8, #ff7e67);
        transition: width 0.4s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .kril-mode-cards {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
        gap: 12px;
        margin-bottom: 20px;
      }
      .kril-mode-card {
        background: linear-gradient(155deg, rgba(14, 44, 72, 0.75), rgba(7, 22, 40, 0.9));
        border: 1px solid rgba(56, 189, 248, 0.28);
        border-radius: 16px;
        padding: 16px;
        cursor: pointer;
        text-align: left;
        color: #f0f9ff;
        transition: transform 0.16s ease, border-color 0.16s ease, box-shadow 0.16s ease;
      }
      .kril-mode-card:hover {
        transform: translateY(-3px);
        border-color: #ff8a75;
        box-shadow: 0 12px 28px rgba(0, 0, 0, 0.5);
      }
      .kril-mode-card.daily {
        border-color: rgba(255, 138, 117, 0.55);
        background: linear-gradient(155deg, rgba(45, 28, 46, 0.75), rgba(8, 26, 48, 0.95));
      }
      .kril-genre-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
        gap: 12px;
      }
      .kril-genre-card {
        background: rgba(8, 25, 46, 0.72);
        border: 1px solid rgba(56, 189, 248, 0.2);
        border-radius: 16px;
        padding: 16px;
        cursor: pointer;
        transition: transform 0.16s ease, border-color 0.16s ease;
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .kril-genre-card:hover {
        transform: translateY(-2px);
        border-color: var(--g-color, #38bdf8);
      }
      .kril-btn {
        background: rgba(14, 38, 64, 0.85);
        border: 1px solid rgba(56, 189, 248, 0.3);
        color: #e0f2fe;
        padding: 9px 16px;
        border-radius: 999px;
        font-size: 0.83rem;
        font-weight: 700;
        cursor: pointer;
        transition: all 0.15s ease;
      }
      .kril-btn:hover:not(:disabled) {
        border-color: #ff8a75;
        background: rgba(23, 56, 92, 0.95);
        transform: translateY(-1px);
      }
      .kril-btn.primary {
        background: linear-gradient(135deg, #ff7e67, #f43f5e);
        border: none;
        color: #fff;
        font-weight: 800;
      }
      .kril-btn:disabled {
        opacity: 0.4;
        cursor: not-allowed;
      }
      .kril-timer-bar {
        height: 6px;
        background: rgba(15, 23, 42, 0.85);
        border-radius: 999px;
        overflow: hidden;
        margin-bottom: 16px;
      }
      .kril-timer-fill {
        height: 100%;
        background: linear-gradient(90deg, #ff7e67, #38bdf8);
        transition: width 0.1s linear;
      }
      .kril-q-box {
        background: rgba(7, 22, 40, 0.85);
        border: 1px solid rgba(56, 189, 248, 0.24);
        border-radius: 18px;
        padding: 22px;
        margin-bottom: 16px;
      }
      .kril-q-meta {
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: 0.76rem;
        font-weight: 800;
        color: #7dd3fc;
        margin-bottom: 10px;
        text-transform: uppercase;
        letter-spacing: 0.04em;
      }
      .kril-q-text {
        margin: 0;
        font-size: 1.32rem;
        font-weight: 900;
        line-height: 1.4;
        color: #f8fafc;
      }
      .kril-input-form {
        display: flex;
        gap: 10px;
        margin-bottom: 14px;
      }
      .kril-text-input {
        flex: 1;
        background: rgba(4, 16, 32, 0.95);
        border: 2px solid rgba(56, 189, 248, 0.38);
        border-radius: 14px;
        padding: 14px 18px;
        font-size: 1.05rem;
        font-weight: 700;
        color: #f8fafc;
        outline: none;
        transition: border-color 0.16s ease, box-shadow 0.16s ease;
      }
      .kril-text-input::placeholder {
        color: #64748b;
        font-weight: 600;
      }
      .kril-text-input:focus {
        border-color: #ff8a75;
        box-shadow: 0 0 0 4px rgba(255, 138, 117, 0.16);
      }
      .kril-text-input.correct {
        border-color: #34d399;
        background: rgba(16, 185, 129, 0.14);
        color: #a7f3d0;
      }
      .kril-text-input.wrong {
        border-color: #fb7185;
        background: rgba(244, 63, 94, 0.14);
        color: #fecdd3;
        animation: krilShake 0.3s ease;
      }
      .kril-submit-btn {
        background: linear-gradient(135deg, #ff7e67, #f43f5e);
        border: none;
        border-radius: 14px;
        padding: 0 24px;
        font-size: 0.98rem;
        font-weight: 900;
        color: #fff;
        cursor: pointer;
        transition: transform 0.14s ease, opacity 0.14s ease;
      }
      .kril-submit-btn:hover:not(:disabled) {
        transform: translateY(-2px);
      }
      .kril-submit-btn:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }
      .kril-hint-box {
        background: rgba(56, 189, 248, 0.1);
        border: 1px dashed rgba(56, 189, 248, 0.35);
        border-radius: 12px;
        padding: 10px 14px;
        font-size: 0.88rem;
        font-weight: 700;
        color: #bae6fd;
        margin-bottom: 14px;
      }
      .kril-feedback-card {
        border-radius: 14px;
        padding: 14px 18px;
        margin-bottom: 14px;
        font-size: 0.92rem;
        font-weight: 700;
      }
      .kril-feedback-card.good {
        background: rgba(16, 185, 129, 0.16);
        border: 1px solid rgba(52, 211, 153, 0.45);
        color: #a7f3d0;
      }
      .kril-feedback-card.bad {
        background: rgba(244, 63, 94, 0.16);
        border: 1px solid rgba(251, 113, 133, 0.45);
        color: #fecdd3;
      }
      .kril-pill-row {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-top: 8px;
      }
      .kril-pill {
        font-size: 0.74rem;
        font-weight: 800;
        padding: 3px 9px;
        border-radius: 999px;
        background: rgba(15, 23, 42, 0.65);
        border: 1px solid rgba(255, 255, 255, 0.15);
        color: #e2e8f0;
      }
      .kril-powerups {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        justify-content: space-between;
        align-items: center;
      }
    `;
    document.head.appendChild(style);
  }

  function renderBubbleLayer() {
    const bubbles = Array.from({ length: 12 }).map((_, i) => {
      const left = (i * 8.3 + 4) % 96;
      const size = 6 + (i % 4) * 5;
      const dur = 7 + (i % 5) * 2.4;
      const delay = -(i * 1.3);
      return `<div class="kril-bubble" style="left:${left}%; width:${size}px; height:${size}px; animation-duration:${dur}s; animation-delay:${delay}s;"></div>`;
    }).join('');
    return `<div class="kril-bubbles">${bubbles}</div>`;
  }

  window.KrillionTrivia = {
    mount(container) {
      if (!container) return;
      injectStyles();

      let progress = loadProgress();
      let currentMode = 'unlimited';
      let selectedGenre = null;
      let queue = [];
      let qIndex = 0;
      let swarmCount = 1000000;
      let score = 0;
      let diveLog = [];
      let shields = 1;
      let locked = false;
      let timerVal = 100;
      let timerInterval = null;
      let lifelines = { sonar: 1, freeze: 1, shield: 1 };
      let timeFrozen = false;

      function stopTimer() {
        if (timerInterval) {
          clearInterval(timerInterval);
          timerInterval = null;
        }
      }

      // Deduplicate prompts by prompt text while keeping all 5 genres' full 150-prompt banks intact
      function getUniqueCategoryPool() {
        const seen = new Set();
        const combined = [];
        GENRES.forEach((g) => {
          g.questions.forEach((item) => {
            if (!seen.has(item.prompt)) {
              seen.add(item.prompt);
              combined.push({
                ...item,
                genreLabel: `${g.icon} ${g.name}`
              });
            }
          });
        });
        return combined;
      }

      function renderLobby() {
        stopTimer();
        const today = getTodayKey();
        const playedDailyToday = progress.lastDailyDate === today;
        const discoveredCount = Object.keys(progress.discoveredAnswers || {}).length;

        container.innerHTML = `
          <div class="kril-wrap">
            ${renderBubbleLayer()}
            <div class="kril-inner">
              <div class="kril-top">
                <div class="kril-brand">
                  <span style="font-size:2rem;">🦐</span>
                  <div>
                    <h2 class="kril-logo">KRILLION</h2>
                    <div class="kril-tagline">Name Anything in the Category &bull; Rarer Answers = Huge Points &amp; Swarm Drops</div>
                  </div>
                </div>
                <div style="display:flex; gap:14px; font-size:0.82rem; font-weight:800; color:#bae6fd;">
                  <span>⭐ Best Score: ${progress.highScore.toLocaleString()}</span>
                  <span>👑 1-in-a-Krillion: ${progress.oneInAKrillionCount}</span>
                  <span>💎 Unique Finds: ${discoveredCount}</span>
                </div>
              </div>

              <div class="kril-mode-cards">
                <button type="button" class="kril-mode-card daily" id="kril-daily-btn">
                  <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
                    <span style="font-size:1.05rem; font-weight:900; color:#ff9e8a;">🌊 Daily Dive</span>
                    <span style="font-size:0.7rem; font-weight:800; padding:3px 9px; border-radius:999px; background:rgba(255,126,103,0.2); color:#ff9e8a;">
                      ${playedDailyToday ? 'COMPLETED' : today}
                    </span>
                  </div>
                  <div style="font-size:0.82rem; color:#cbd5e1; line-height:1.4;">
                    8 category prompts (e.g. <em>"Name a bone in the human body"</em>). Type a rare answer like <strong>Pisiform</strong> instead of <strong>Femur</strong> for massive points!
                  </div>
                </button>

                <button type="button" class="kril-mode-card" id="kril-unlimited-mix-btn">
                  <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
                    <span style="font-size:1.05rem; font-weight:900; color:#7dd3fc;">∞ Unlimited Dive</span>
                    <span style="font-size:0.7rem; font-weight:800; padding:3px 9px; border-radius:999px; background:rgba(56,189,248,0.18); color:#7dd3fc;">
                      ALL GENRES
                    </span>
                  </div>
                  <div style="font-size:0.82rem; color:#cbd5e1; line-height:1.4;">
                    8-fathom dives mixing open-ended categories across Minecraft, Med, Houses, Misc &amp; Random.
                  </div>
                </button>

                <button type="button" class="kril-mode-card" id="kril-puffer-btn">
                  <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
                    <span style="font-size:1.05rem; font-weight:900; color:#fde047;">🐡 Puffer Party</span>
                    <span style="font-size:0.7rem; font-weight:800; padding:3px 9px; border-radius:999px; background:rgba(250,204,21,0.18); color:#fde047;">
                      SUDDEN DEATH
                    </span>
                  </div>
                  <div style="font-size:0.82rem; color:#cbd5e1; line-height:1.4;">
                    10-prompt sudden-death run with zero shields. Aim for maximum rarity points!
                  </div>
                </button>
              </div>

              <div style="font-size:0.78rem; font-weight:800; color:#7dd3fc; text-transform:uppercase; letter-spacing:0.06em; margin-bottom:10px;">
                Themed Category Packs
              </div>

              <div class="kril-genre-grid">
                ${GENRES.map((g) => `
                  <div class="kril-genre-card" data-genre="${g.id}" style="--g-color:${g.color};">
                    <div style="display:flex; justify-content:space-between; align-items:center;">
                      <span style="font-size:1.05rem; font-weight:900; color:#f8fafc;">${g.icon} ${g.name}</span>
                      <span style="font-size:0.72rem; font-weight:800; color:${g.color};">150 PROMPTS</span>
                    </div>
                    <p style="margin:0; font-size:0.8rem; color:#94a3b8; line-height:1.4;">${g.desc}</p>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
        `;

        container.querySelector('#kril-daily-btn').addEventListener('click', () => {
          currentMode = 'daily';
          selectedGenre = null;
          const dailyPool = seededShuffle(getUniqueCategoryPool(), `krillion-cat-daily-${today}`).slice(0, 8);
          startDive(`🌊 Daily Dive (${today})`, dailyPool, 1);
        });

        container.querySelector('#kril-unlimited-mix-btn').addEventListener('click', () => {
          currentMode = 'unlimited';
          selectedGenre = null;
          startDive('∞ Unlimited Ocean Mix', shuffle(getUniqueCategoryPool()).slice(0, 8), 1);
        });

        container.querySelector('#kril-puffer-btn').addEventListener('click', () => {
          currentMode = 'puffer';
          selectedGenre = null;
          startDive('🐡 Puffer Party (Sudden Death)', shuffle(getUniqueCategoryPool()).slice(0, 10), 0);
        });

        container.querySelectorAll('[data-genre]').forEach((card) => {
          card.addEventListener('click', () => {
            const gid = card.getAttribute('data-genre');
            const gObj = GENRES.find((item) => item.id === gid);
            if (!gObj) return;
            currentMode = 'unlimited';
            selectedGenre = gObj;
            const seen = new Set();
            const uniqueGenrePrompts = [];
            gObj.questions.forEach((item) => {
              if (!seen.has(item.prompt)) {
                seen.add(item.prompt);
                uniqueGenrePrompts.push({ ...item, genreLabel: `${gObj.icon} ${gObj.name}` });
              }
            });
            startDive(`${gObj.icon} ${gObj.name} Pack`, shuffle(uniqueGenrePrompts).slice(0, 8), 1);
          });
        });
      }

      function startDive(title, promptList, startingShields) {
        queue = promptList;
        qIndex = 0;
        swarmCount = 1000000;
        score = 0;
        diveLog = [];
        shields = startingShields;
        lifelines = {
          sonar: 1,
          freeze: 1,
          shield: currentMode === 'puffer' ? 0 : 1
        };
        renderQuestion(title);
      }

      function renderQuestion(diveTitle) {
        stopTimer();
        const depthMeters = Math.round((qIndex / queue.length) * 1000);

        if (qIndex >= queue.length || shields < 0) {
          renderSummary(diveTitle, swarmCount, score, shields >= 0);
          return;
        }

        const current = queue[qIndex];
        locked = false;
        timeFrozen = false;
        timerVal = 100;

        const progressPct = Math.round((qIndex / queue.length) * 100);

        container.innerHTML = `
          <div class="kril-wrap">
            ${renderBubbleLayer()}
            <div class="kril-inner">
              <div class="kril-top">
                <div>
                  <h2 class="kril-logo" style="font-size:1.3rem;">${diveTitle}</h2>
                  <div class="kril-tagline">Depth: ${depthMeters}m &bull; Prompt ${qIndex + 1} of ${queue.length}</div>
                </div>
                <button type="button" class="kril-btn" id="kril-quit-btn">Surface (Exit)</button>
              </div>

              <div class="kril-swarm-banner">
                <div>
                  <div class="kril-swarm-sub">Swarm Remaining</div>
                  <div class="kril-swarm-count" id="kril-swarm-display">🦐 ${swarmCount.toLocaleString()}</div>
                </div>
                <div style="text-align:right;">
                  <div class="kril-swarm-sub">Rarity Points</div>
                  <div style="font-size:1.5rem; font-weight:950; color:#fde047;" id="kril-score-display">${score.toLocaleString()} pts</div>
                  <div style="font-size:0.82rem; font-weight:800; color:#7dd3fc; margin-top:2px;">
                    ${currentMode === 'puffer' ? '🐡 Sudden Death (0 Shields)' : `🛡️ Bubble Shields: ${shields}`}
                  </div>
                </div>
                <div class="kril-depth-track">
                  <div class="kril-depth-fill" style="width:${progressPct}%;"></div>
                </div>
              </div>

              <div class="kril-timer-bar">
                <div class="kril-timer-fill" id="kril-timer-fill" style="width:100%;"></div>
              </div>

              <div class="kril-q-box">
                <div class="kril-q-meta">
                  <span>${current.genreLabel} &bull; ${current.answers.length} Valid Answers</span>
                  <span id="kril-status-tag">Think of the rarest valid answer!</span>
                </div>
                <p class="kril-q-text">${current.prompt}</p>
              </div>

              <div id="kril-hint-slot"></div>

              <form class="kril-input-form" id="kril-answer-form" autocomplete="off">
                <input
                  type="text"
                  class="kril-text-input"
                  id="kril-text-input"
                  placeholder="Type a rare answer and press Enter..."
                  autofocus
                />
                <button type="submit" class="kril-submit-btn" id="kril-submit-btn">Dive ↵</button>
              </form>

              <div id="kril-feedback-slot"></div>

              <div class="kril-powerups">
                <div style="display:flex; gap:8px; flex-wrap:wrap;">
                  <button type="button" class="kril-btn" id="kril-pu-sonar" ${lifelines.sonar <= 0 ? 'disabled' : ''}>📡 Rare Starting Letters (${lifelines.sonar})</button>
                  <button type="button" class="kril-btn" id="kril-pu-freeze" ${lifelines.freeze <= 0 ? 'disabled' : ''}>🧊 Deep Freeze (${lifelines.freeze})</button>
                  <button type="button" class="kril-btn" id="kril-pu-shield" ${lifelines.shield <= 0 ? 'disabled' : ''}>🫧 +1 Bubble Shield (${lifelines.shield})</button>
                </div>
                <span style="font-size:0.75rem; color:#7dd3fc;">Rarer = higher points + bigger swarm drop</span>
              </div>
            </div>
          </div>
        `;

        const timerFill = container.querySelector('#kril-timer-fill');
        const statusTag = container.querySelector('#kril-status-tag');
        const inputEl = container.querySelector('#kril-text-input');
        const submitBtn = container.querySelector('#kril-submit-btn');
        const feedbackSlot = container.querySelector('#kril-feedback-slot');
        const swarmDisplay = container.querySelector('#kril-swarm-display');
        const scoreDisplay = container.querySelector('#kril-score-display');

        setTimeout(() => inputEl && inputEl.focus(), 30);

        timerInterval = setInterval(() => {
          if (locked || timeFrozen || awaitingSuggestion) return;
          timerVal -= 0.36;
          if (timerVal <= 0) {
            timerVal = 0;
            timerFill.style.width = '0%';
            submitTypedAnswer('', true);
          } else {
            timerFill.style.width = `${timerVal}%`;
          }
        }, 100);

        let awaitingSuggestion = false;

        function finalizeMatchedEntry(matched) {
          locked = true;
          awaitingSuggestion = false;
          stopTimer();
          inputEl.value = matched.label;
          inputEl.disabled = true;
          submitBtn.disabled = true;
          inputEl.classList.remove('wrong');
          inputEl.classList.add('correct');

          const sortedByRarity = current.answers.slice().sort((a, b) => a.pct - b.pct);
          const rarestGems = sortedByRarity.slice(0, 4);

          const prevSwarm = swarmCount;
          const { nextSwarm, pointsEarned } = scoreAnswerByRarity(prevSwarm, matched.pct, qIndex, queue.length);
          const droppedBy = prevSwarm - nextSwarm;
          const tier = getRarityTier(matched.pct);

          swarmCount = nextSwarm;
          score += pointsEarned;
          progress.discoveredAnswers[matched.label.toLowerCase()] = true;

          diveLog.push({
            emoji: tier.icon,
            prompt: current.prompt,
            ans: matched.label,
            commonness: matched.pct,
            points: pointsEarned,
            swarmAfter: nextSwarm
          });

          swarmDisplay.textContent = `🦐 ${swarmCount.toLocaleString()}`;
          scoreDisplay.textContent = `${score.toLocaleString()} pts`;
          statusTag.textContent = `${tier.icon} +${pointsEarned} PTS!`;
          statusTag.style.color = tier.color;

          feedbackSlot.innerHTML = `
            <div class="kril-feedback-card good">
              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
                <div>
                  <div style="font-size:1rem;">${tier.icon} <strong>${matched.label}</strong> &mdash; <span style="color:${tier.color};">${tier.label}</span></div>
                  <div style="font-size:0.82rem; opacity:0.95; margin-top:3px;">
                    Only <strong>${matched.pct}%</strong> of players think of this!
                    Earned <strong>+${pointsEarned} pts</strong> &bull; Swarm dropped by <strong>${droppedBy.toLocaleString()}</strong> to <strong>${nextSwarm.toLocaleString()}</strong>
                  </div>
                </div>
              </div>
              <div class="kril-pill-row">
                <span style="font-size:0.72rem; opacity:0.85; align-self:center;">Rarest gems in this category:</span>
                ${rarestGems.map((g) => `<span class="kril-pill">💎 ${g.label} (${g.pct}%)</span>`).join('')}
              </div>
            </div>
          `;

          saveProgress(progress);
          setTimeout(() => {
            qIndex++;
            renderQuestion(diveTitle);
          }, 2350);
        }

        function finalizeMissedAnswer(rawGuess, timedOut = false) {
          locked = true;
          awaitingSuggestion = false;
          stopTimer();
          inputEl.disabled = true;
          submitBtn.disabled = true;
          inputEl.classList.add('wrong');

          const sortedByRarity = current.answers.slice().sort((a, b) => a.pct - b.pct);
          const rarestGems = sortedByRarity.slice(0, 4);
          const popularExamples = sortedByRarity.slice(-3).reverse();

          shields--;

          diveLog.push({
            emoji: currentMode === 'puffer' ? '🐡' : '🫧',
            prompt: current.prompt,
            ans: rawGuess ? `"${rawGuess}" (Not a real word)` : '(Timed Out)',
            commonness: null,
            points: 0,
            swarmAfter: swarmCount
          });

          statusTag.textContent = timedOut ? '⏰ Time Expired!' : '✕ Not a real word!';
          statusTag.style.color = '#fb7185';

          feedbackSlot.innerHTML = `
            <div class="kril-feedback-card bad">
              <div>
                <div>${timedOut ? '⏰ Out of time!' : `✕ Not a real word — "${rawGuess}" didn't match anything in this category.`}</div>
                <div style="font-size:0.82rem; opacity:0.92; margin-top:3px;">
                  ${shields >= 0 ? '🫧 Bubble Shield absorbed the miss! Swarm stayed at ' + swarmCount.toLocaleString() : '🌊 No shields left — swept away by the current!'}
                </div>
              </div>
              <div class="kril-pill-row">
                <span style="font-size:0.72rem; opacity:0.85; align-self:center;">Examples:</span>
                ${popularExamples.map((g) => `<span class="kril-pill">🦐 ${g.label} (${g.pct}%)</span>`).join('')}
                ${rarestGems.slice(0, 2).map((g) => `<span class="kril-pill">💎 ${g.label} (${g.pct}%)</span>`).join('')}
              </div>
            </div>
          `;

          saveProgress(progress);
          setTimeout(() => {
            qIndex++;
            renderQuestion(diveTitle);
          }, 2350);
        }

        function submitTypedAnswer(rawGuess, timedOut = false) {
          if (locked || awaitingSuggestion) return;

          if (timedOut) {
            finalizeMissedAnswer('', true);
            return;
          }

          const result = evaluateCategoryGuess(rawGuess, current.answers);

          if (result.type === 'exact') {
            finalizeMatchedEntry(result.entry);
            return;
          }

          if (result.type === 'suggestion') {
            // Pause timer while asking "Not a real word — did you mean X?"
            awaitingSuggestion = true;
            inputEl.disabled = true;
            submitBtn.disabled = true;
            statusTag.textContent = '🤔 Spelling Check...';
            statusTag.style.color = '#fde047';

            feedbackSlot.innerHTML = `
              <div class="kril-hint-box" style="border-color:rgba(253,224,71,0.5); background:rgba(250,204,21,0.12); color:#fef08a;">
                <div style="font-size:0.96rem; margin-bottom:10px;">
                  ⚠️ Not a real word — did you mean <strong>${result.entry.label}</strong>?
                </div>
                <div style="display:flex; gap:10px; flex-wrap:wrap;">
                  <button type="button" class="kril-btn primary" id="kril-didyoumean-yes">✓ Yes, I meant "${result.entry.label}"</button>
                  <button type="button" class="kril-btn" id="kril-didyoumean-no">✕ No, let me retype</button>
                </div>
              </div>
            `;

            const yesBtn = feedbackSlot.querySelector('#kril-didyoumean-yes');
            const noBtn = feedbackSlot.querySelector('#kril-didyoumean-no');

            yesBtn.focus();

            yesBtn.addEventListener('click', () => {
              finalizeMatchedEntry(result.entry);
            });

            noBtn.addEventListener('click', () => {
              awaitingSuggestion = false;
              feedbackSlot.innerHTML = '';
              inputEl.disabled = false;
              submitBtn.disabled = false;
              inputEl.value = '';
              statusTag.textContent = 'Think of the rarest valid answer!';
              statusTag.style.color = '#7dd3fc';
              inputEl.focus();
            });
            return;
          }

          // Not close to anything -> immediately mark as not a real word without suggesting anything
          finalizeMissedAnswer(rawGuess, false);
        }

        container.querySelector('#kril-answer-form').addEventListener('submit', (e) => {
          e.preventDefault();
          if (!inputEl.value.trim()) return;
          submitTypedAnswer(inputEl.value, false);
        });

        container.querySelector('#kril-pu-sonar').addEventListener('click', (e) => {
          if (locked || lifelines.sonar <= 0) return;
          lifelines.sonar--;
          e.currentTarget.disabled = true;
          e.currentTarget.textContent = '📡 Sonar Pinged';
          const sortedRare = current.answers.slice().sort((a, b) => a.pct - b.pct).slice(0, 3);
          const clues = sortedRare.map((item) => `"${item.label[0]}..." (${item.label.length} letters, ${item.pct}% rare)`).join('  •  ');
          container.querySelector('#kril-hint-slot').innerHTML = `
            <div class="kril-hint-box">📡 ULTRA-RARE SONAR CLUES: <span style="color:#fff;">${clues}</span></div>
          `;
          inputEl.focus();
        });

        container.querySelector('#kril-pu-freeze').addEventListener('click', (e) => {
          if (locked || lifelines.freeze <= 0 || timeFrozen) return;
          lifelines.freeze--;
          timeFrozen = true;
          e.currentTarget.disabled = true;
          e.currentTarget.textContent = '🧊 Frozen';
          statusTag.textContent = '🧊 Timer frozen for this prompt!';
          statusTag.style.color = '#38bdf8';
          inputEl.focus();
        });

        container.querySelector('#kril-pu-shield').addEventListener('click', (e) => {
          if (locked || lifelines.shield <= 0) return;
          lifelines.shield--;
          shields++;
          e.currentTarget.disabled = true;
          e.currentTarget.textContent = '🫧 Shield Added';
          statusTag.textContent = `🫧 Bubble Shield reinforced (${shields} active)!`;
          statusTag.style.color = '#7dd3fc';
          inputEl.focus();
        });

        container.querySelector('#kril-quit-btn').addEventListener('click', renderLobby);
      }

      function renderSummary(diveTitle, finalSwarm, finalScore, survived) {
        stopTimer();
        const isOneInAKrillion = survived && finalSwarm === 1;
        const today = getTodayKey();

        if (isOneInAKrillion) {
          progress.oneInAKrillionCount++;
        }
        if (finalScore > progress.highScore) {
          progress.highScore = finalScore;
        }
        if (currentMode === 'daily' && progress.lastDailyDate !== today) {
          progress.lastDailyDate = today;
          progress.dailyStreak = isOneInAKrillion ? progress.dailyStreak + 1 : 0;
        }
        saveProgress(progress);

        const emojiLine = diveLog.map((d) => d.emoji).join('');
        const shareText = `🦐 KRILLION · ${diveTitle}
${isOneInAKrillion ? '👑 ONE IN A KRILLION (1 / 1,000,000)' : `🌊 Narrowed to ${finalSwarm.toLocaleString()} / 1,000,000`}
⭐ Rarity Score: ${finalScore.toLocaleString()} pts
${emojiLine}`;

        container.innerHTML = `
          <div class="kril-wrap" style="text-align:center;">
            ${renderBubbleLayer()}
            <div class="kril-inner">
              <div style="font-size:3rem; margin-bottom:6px; animation: krilPulse 2s infinite;">
                ${isOneInAKrillion ? '🦐👑' : (currentMode === 'puffer' ? '🐡' : '🌊')}
              </div>
              <h2 class="kril-logo" style="font-size:1.85rem; margin-bottom:6px;">
                ${isOneInAKrillion ? 'ONE IN A KRILLION!' : 'SWEPT BY THE CURRENT'}
              </h2>
              <p class="kril-tagline" style="margin-bottom:18px;">${diveTitle}</p>

              <div class="kril-swarm-banner" style="justify-content:space-around;">
                <div>
                  <div class="kril-swarm-sub">Final Swarm</div>
                  <div class="kril-swarm-count">${finalSwarm.toLocaleString()} <span style="font-size:0.95rem; color:#7dd3fc;">/ 1M</span></div>
                </div>
                <div>
                  <div class="kril-swarm-sub">Total Rarity Points</div>
                  <div class="kril-swarm-count" style="color:#fde047;">${finalScore.toLocaleString()}</div>
                </div>
                <div style="width:100%; font-size:1.35rem; letter-spacing:3px; margin-top:4px;">${emojiLine}</div>
              </div>

              <div style="text-align:left; background:rgba(7,22,40,0.75); border:1px solid rgba(56,189,248,0.2); border-radius:16px; padding:14px 16px; margin-bottom:18px; max-height:220px; overflow-y:auto;">
                <div style="font-size:0.74rem; font-weight:800; color:#7dd3fc; text-transform:uppercase; margin-bottom:8px;">Fathom Rarity Breakdown</div>
                ${diveLog.map((item, i) => `
                  <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; font-size:0.82rem; padding:6px 0; border-bottom:1px solid rgba(56,189,248,0.1);">
                    <span>${item.emoji} <strong>F${i + 1}:</strong> ${item.ans}</span>
                    <span style="color:#94a3b8; white-space:nowrap;">
                      ${item.commonness !== null ? `${item.commonness}% common &bull; <strong style="color:#fde047;">+${item.points} pts</strong>` : 'Missed'}
                    </span>
                  </div>
                `).join('')}
              </div>

              <div style="display:flex; gap:12px; justify-content:center; flex-wrap:wrap;">
                <button type="button" class="kril-btn primary" id="kril-share-btn">📋 Share Dive Result</button>
                <button type="button" class="kril-btn" id="kril-replay-btn">↻ Dive Again</button>
                <button type="button" class="kril-btn" id="kril-back-btn">🧭 Return to Surface</button>
              </div>
              <div id="kril-copy-toast" style="font-size:0.78rem; color:#34d399; margin-top:10px; min-height:18px;"></div>
            </div>
          </div>
        `;

        container.querySelector('#kril-share-btn').addEventListener('click', () => {
          if (navigator.clipboard) {
            navigator.clipboard.writeText(shareText).catch(() => {});
          }
          container.querySelector('#kril-copy-toast').textContent = '✓ Dive result copied to clipboard!';
        });

        container.querySelector('#kril-replay-btn').addEventListener('click', () => {
          if (selectedGenre) {
            const seen = new Set();
            const uniqueGenrePrompts = [];
            selectedGenre.questions.forEach((item) => {
              if (!seen.has(item.prompt)) {
                seen.add(item.prompt);
                uniqueGenrePrompts.push({ ...item, genreLabel: `${selectedGenre.icon} ${selectedGenre.name}` });
              }
            });
            startDive(`${selectedGenre.icon} ${selectedGenre.name} Pack`, shuffle(uniqueGenrePrompts).slice(0, 8), 1);
          } else if (currentMode === 'puffer') {
            startDive('🐡 Puffer Party (Sudden Death)', shuffle(getUniqueCategoryPool()).slice(0, 10), 0);
          } else {
            startDive('∞ Unlimited Ocean Mix', shuffle(getUniqueCategoryPool()).slice(0, 8), 1);
          }
        });

        container.querySelector('#kril-back-btn').addEventListener('click', renderLobby);
      }

      renderLobby();

      return {
        destroy() {
          stopTimer();
        }
      };
    }
  };
})();