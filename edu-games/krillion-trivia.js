/**
 * krillion-trivia.js
 * Krillion-Style Open-Ended Category & Rarity-Drop Trivia Arena
 * 5 Genres x 50 Unique Category Prompts Each = 250 Total Unique Prompts:
 *   1. Minecraft (50)
 *   2. Misc (50)
 *   3. Houses (50)
 *   4. Med (50)
 *   5. Random (50)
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

  // Helper: creates an open-ended category prompt with tiered valid answers [answerText, commonnessPct (1-88), aliases[]]
  // Lower commonnessPct = rarer / harder to remember = BIGGER swarm drop & MORE points!
  function makePrompt(prompt, entries) {
    const answers = entries.map(([label, pct, aliases = []]) => ({
      label,
      pct,
      aliases
    }));
    return { prompt, answers };
  }

  // =========================================================================
  // GENRE 1: MINECRAFT (50 Unique Open-Ended Category Prompts)
  // =========================================================================
  function buildMinecraftBank() {
    return [
      makePrompt("Name a hostile mob in Minecraft", [
        ["Zombie", 78], ["Creeper", 82], ["Skeleton", 76], ["Spider", 68], ["Enderman", 64],
        ["Witch", 42], ["Slime", 38], ["Phantom", 35], ["Blaze", 44], ["Ghast", 41],
        ["Drowned", 36], ["Husk", 28], ["Stray", 24], ["Pillager", 34], ["Vindicator", 25],
        ["Evoker", 22], ["Ravager", 19], ["Wither Skeleton", 37], ["Magma Cube", 31], ["Hoglin", 24],
        ["Piglin Brute", 18], ["Guardian", 26], ["Elder Guardian", 21], ["Shulker", 27], ["Silverfish", 29],
        ["Endermite", 12], ["Vex", 16], ["Zoglin", 9], ["Breeze", 15], ["Bogged", 11],
        ["Warden", 33], ["Creaking", 10]
      ]),
      makePrompt("Name a passive or tameable mob in Minecraft", [
        ["Cow", 80], ["Pig", 79], ["Sheep", 78], ["Chicken", 77], ["Wolf", 65, ["Dog"]],
        ["Cat", 62], ["Horse", 58], ["Villager", 55], ["Axolotl", 44], ["Bee", 42],
        ["Fox", 39], ["Rabbit", 37], ["Turtle", 35], ["Parrot", 34], ["Donkey", 28],
        ["Mule", 21], ["Llama", 33], ["Panda", 36], ["Ocelot", 29], ["Mooshroom", 27],
        ["Squid", 38], ["Glow Squid", 24], ["Bat", 26], ["Strider", 19], ["Frog", 25],
        ["Tadpole", 14], ["Allay", 18], ["Sniffer", 15], ["Camel", 20], ["Armadillo", 16],
        ["Snow Golem", 22]
      ]),
      makePrompt("Name a wood type in Minecraft", [
        ["Oak", 85], ["Birch", 76], ["Spruce", 74], ["Dark Oak", 62], ["Jungle", 56],
        ["Acacia", 52], ["Cherry", 45], ["Mangrove", 34], ["Bamboo", 31], ["Crimson", 26],
        ["Warped", 25], ["Pale Oak", 14]
      ]),
      makePrompt("Name an ore block found in Minecraft", [
        ["Diamond Ore", 84, ["Diamond"]], ["Iron Ore", 82, ["Iron"]], ["Coal Ore", 79, ["Coal"]], ["Gold Ore", 75, ["Gold"]], ["Redstone Ore", 64, ["Redstone"]],
        ["Lapis Lazuli Ore", 58, ["Lapis", "Lapis Lazuli"]], ["Emerald Ore", 55, ["Emerald"]], ["Copper Ore", 52, ["Copper"]], ["Nether Quartz Ore", 38, ["Quartz", "Nether Quartz"]], ["Nether Gold Ore", 24],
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
        ["Village", 84], ["Desert Temple", 64, ["Desert Pyramid"]], ["Jungle Temple", 52, ["Jungle Pyramid"]], ["Stronghold", 61], ["Nether Fortress", 63],
        ["End City", 56], ["Ocean Monument", 49], ["Woodland Mansion", 47], ["Mineshaft", 58, ["Abandoned Mineshaft"]], ["Shipwreck", 45],
        ["Ruined Portal", 51], ["Bastion Remnant", 42, ["Bastion"]], ["Pillager Outpost", 44], ["Ancient City", 39], ["Trial Chamber", 28],
        ["Witch Hut", 31, ["Swamp Hut"]], ["Igloo", 33], ["Ocean Ruin", 22], ["Buried Treasure", 29], ["Trail Ruins", 14],
        ["Desert Well", 13], ["Fossil", 15], ["Amethyst Geode", 27], ["Dungeon", 36, ["Monster Room"]]
      ]),
      makePrompt("Name a biome in Minecraft", [
        ["Plains", 78], ["Desert", 76], ["Forest", 74], ["Jungle", 68], ["Swamp", 62],
        ["Taiga", 54], ["Savanna", 49], ["Badlands", 42, ["Mesa"]], ["Mushroom Fields", 38, ["Mushroom Island"]], ["Deep Dark", 44],
        ["Lush Caves", 41], ["Dripstone Caves", 32], ["Cherry Grove", 36], ["Mangrove Swamp", 28], ["Dark Forest", 35, ["Roofed Forest"]],
        ["Birch Forest", 39], ["Snowy Tundra", 31, ["Snowy Plains"]], ["Ice Spikes", 29], ["Bamboo Jungle", 26], ["Crimson Forest", 33],
        ["Warped Forest", 34], ["Soul Sand Valley", 30], ["Basalt Deltas", 24], ["Nether Wastes", 21], ["End Highlands", 14],
        ["Stony Peaks", 16], ["Meadow", 23], ["Pale Garden", 13]
      ]),
      makePrompt("Name a potion effect in Minecraft", [
        ["Speed", 76, ["Swiftness"]], ["Night Vision", 72], ["Fire Resistance", 71], ["Invisibility", 69], ["Healing", 64, ["Instant Health"]],
        ["Regeneration", 62], ["Strength", 67], ["Jump Boost", 55, ["Leaping"]], ["Water Breathing", 58], ["Poison", 61],
        ["Slowness", 54], ["Weakness", 52], ["Harming", 46, ["Instant Damage"]], ["Slow Falling", 41], ["Resistance", 36],
        ["Haste", 39], ["Mining Fatigue", 34], ["Wither", 43], ["Levitation", 33], ["Blindness", 31],
        ["Nausea", 29], ["Hunger", 27], ["Absorption", 22], ["Health Boost", 16], ["Glowing", 24],
        ["Luck", 15], ["Bad Omen", 28], ["Hero of the Village", 25], ["Conduit Power", 18], ["Dolphin's Grace", 21],
        ["Darkness", 19], ["Infested", 9], ["Oozing", 8], ["Weaving", 8], ["Wind Charged", 9]
      ]),
      makePrompt("Name a redstone component or block in Minecraft", [
        ["Redstone Dust", 82, ["Redstone"]], ["Lever", 76], ["Button", 74], ["Piston", 71], ["Sticky Piston", 68],
        ["Redstone Torch", 67], ["Redstone Repeater", 63, ["Repeater"]], ["Redstone Comparator", 52, ["Comparator"]], ["Observer", 49], ["Hopper", 61],
        ["Dispenser", 56], ["Dropper", 51], ["Pressure Plate", 59], ["Redstone Lamp", 47], ["Redstone Block", 58, ["Block of Redstone"]],
        ["Tripwire Hook", 34], ["Daylight Detector", 32, ["Daylight Sensor"]], ["Target Block", 28, ["Target"]], ["Note Block", 42], ["TNT", 66],
        ["Sculk Sensor", 26], ["Calibrated Sculk Sensor", 12], ["Crafter", 21], ["Lectern", 25], ["Trapped Chest", 29],
        ["Copper Bulb", 16]
      ]),
      makePrompt("Name a food item you can eat in Minecraft", [
        ["Apple", 82], ["Bread", 80], ["Steak", 78, ["Cooked Beef"]], ["Cooked Porkchop", 72, ["Porkchop"]], ["Golden Apple", 74],
        ["Enchanted Golden Apple", 56, ["Notch Apple", "God Apple"]], ["Golden Carrot", 64], ["Carrot", 69], ["Potato", 66], ["Baked Potato", 63],
        ["Cooked Chicken", 67], ["Cooked Mutton", 54], ["Melon Slice", 58, ["Melon"]], ["Sweet Berries", 46], ["Glow Berries", 38],
        ["Pumpkin Pie", 49], ["Cake", 61], ["Cookie", 53], ["Mushroom Stew", 42], ["Rabbit Stew", 28],
        ["Suspicious Stew", 31], ["Beetroot", 34], ["Beetroot Soup", 19], ["Dried Kelp", 33], ["Honey Bottle", 35],
        ["Chorus Fruit", 29], ["Rotten Flesh", 57], ["Spider Eye", 41], ["Pufferfish", 37], ["Poisonous Potato", 26]
      ]),
      makePrompt("Name a Minecraft boss or mini-boss mob", [
        ["Ender Dragon", 85], ["Wither", 80], ["Elder Guardian", 52], ["Warden", 58], ["Ravager", 28],
        ["Evoker", 24]
      ]),
      makePrompt("Name a light-emitting block in Minecraft", [
        ["Torch", 86], ["Glowstone", 72], ["Lantern", 68], ["Sea Lantern", 56], ["Shroomlight", 42],
        ["Jack o'Lantern", 48], ["Redstone Lamp", 45], ["End Rod", 39], ["Soul Torch", 37], ["Soul Lantern", 34],
        ["Campfire", 51], ["Beacon", 49], ["Froglight", 27, ["Ochre Froglight", "Verdant Froglight", "Pearlescent Froglight"]], ["Magma Block", 33], ["Crying Obsidian", 26],
        ["Conduit", 21], ["Copper Bulb", 15], ["Glow Lichen", 19]
      ]),
      makePrompt("Name a workstation block used by Villagers", [
        ["Lectern", 64], ["Blast Furnace", 58], ["Smoker", 56], ["Brewing Stand", 54], ["Grindstone", 48],
        ["Smithing Table", 52], ["Cartography Table", 43], ["Fletching Table", 46], ["Loom", 41], ["Stonecutter", 47],
        ["Composter", 51], ["Barrel", 49], ["Cauldron", 44]
      ]),
      makePrompt("Name a throwable or shootable projectile in Minecraft", [
        ["Arrow", 84], ["Snowball", 72], ["Egg", 69], ["Ender Pearl", 75], ["Trident", 61],
        ["Firework Rocket", 52], ["Splash Potion", 48], ["Lingering Potion", 32], ["Bottle o' Enchanting", 36, ["XP Bottle"]], ["Wind Charge", 24],
        ["Eye of Ender", 44], ["Fishing Bobber", 18]
      ]),
      makePrompt("Name a Nether-exclusive block or item", [
        ["Netherrack", 82], ["Soul Sand", 74], ["Glowstone", 71], ["Nether Quartz", 62], ["Blaze Rod", 66],
        ["Ghast Tear", 54], ["Ancient Debris", 58], ["Netherite Ingot", 61], ["Soul Soil", 39], ["Blackstone", 52],
        ["Basalt", 44], ["Crying Obsidian", 46], ["Shroomlight", 36], ["Warped Fungus", 35], ["Crimson Fungus", 34],
        ["Magma Cream", 45], ["Nether Wart", 59], ["Respawn Anchor", 31], ["Lodestone", 22], ["Gilded Blackstone", 19]
      ]),
      makePrompt("Name a tool or weapon in Minecraft", [
        ["Sword", 86, ["Diamond Sword", "Netherite Sword"]], ["Pickaxe", 85, ["Diamond Pickaxe"]], ["Axe", 82], ["Shovel", 79], ["Hoe", 74],
        ["Bow", 78], ["Crossbow", 64], ["Trident", 61], ["Shield", 69], ["Fishing Rod", 63],
        ["Flint and Steel", 66], ["Shears", 58], ["Mace", 34], ["Spyglass", 36], ["Brush", 26]
      ]),
      makePrompt("Name a piece of armor or wearable gear in Minecraft", [
        ["Helmet", 85], ["Chestplate", 84], ["Leggings", 82], ["Boots", 83], ["Elytra", 68],
        ["Turtle Shell", 41, ["Turtle Helmet"]], ["Carved Pumpkin", 46], ["Mob Head", 31, ["Dragon Head", "Creeper Head", "Wither Skeleton Skull"]], ["Wolf Armor", 24], ["Horse Armor", 49]
      ]),
      makePrompt("Name an item found in The End dimension", [
        ["End Stone", 82], ["Ender Pearl", 78], ["Chorus Fruit", 54], ["Chorus Flower", 42], ["Purpur Block", 51, ["Purpur"]],
        ["End Rod", 49], ["Shulker Shell", 58], ["Shulker Box", 64], ["Elytra", 72], ["Dragon Egg", 69],
        ["Dragon Head", 46], ["Dragon's Breath", 38], ["End Crystal", 56]
      ]),
      makePrompt("Name a villager profession in Minecraft", [
        ["Librarian", 78], ["Farmer", 76], ["Armorer", 64], ["Weaponsmith", 62], ["Toolsmith", 61],
        ["Cleric", 58], ["Butcher", 54], ["Fletcher", 66], ["Cartographer", 52], ["Fisherman", 51],
        ["Shepherd", 46], ["Leatherworker", 42], ["Mason", 39, ["Stone Mason"]], ["Nitwit", 34]
      ]),
      makePrompt("Name a dye color in Minecraft", [
        ["Red Dye", 84, ["Red"]], ["Blue Dye", 82, ["Blue"]], ["Yellow Dye", 80, ["Yellow"]], ["Green Dye", 78, ["Green"]], ["White Dye", 74, ["White"]],
        ["Black Dye", 73, ["Black"]], ["Purple Dye", 68, ["Purple"]], ["Pink Dye", 66, ["Pink"]], ["Orange Dye", 69, ["Orange"]], ["Cyan Dye", 54, ["Cyan"]],
        ["Lime Dye", 56, ["Lime"]], ["Magenta Dye", 48, ["Magenta"]], ["Light Blue Dye", 51, ["Light Blue"]], ["Gray Dye", 44, ["Gray"]], ["Light Gray Dye", 38, ["Light Gray"]],
        ["Brown Dye", 42, ["Brown"]]
      ]),
      makePrompt("Name a music disc in Minecraft", [
        ["Cat", 74], ["13", 72], ["Pigstep", 78], ["Otherside", 64], ["Mellohi", 42],
        ["Stal", 49], ["Chirp", 44], ["Blocks", 39], ["Mall", 36], ["Far", 33],
        ["Strad", 29], ["Ward", 38], ["Wait", 35], ["11", 58], ["5", 31],
        ["Relic", 24], ["Creator", 21], ["Precipice", 16]
      ]),
      makePrompt("Name a vehicle or rideable entity in Minecraft", [
        ["Horse", 84], ["Minecart", 81], ["Boat", 82], ["Pig", 68], ["Strider", 54],
        ["Donkey", 56], ["Mule", 46], ["Llama", 48], ["Camel", 44], ["Chest Boat", 36, ["Boat with Chest"]],
        ["Happy Ghast", 14]
      ]),
      makePrompt("Name a brewing ingredient used to make potions in Minecraft", [
        ["Nether Wart", 82], ["Blaze Powder", 76], ["Redstone", 74, ["Redstone Dust"]], ["Glowstone Dust", 72, ["Glowstone"]], ["Spider Eye", 64],
        ["Fermented Spider Eye", 58], ["Golden Carrot", 62], ["Glistering Melon Slice", 56, ["Glistering Melon"]], ["Magma Cream", 61], ["Sugar", 59],
        ["Ghast Tear", 54], ["Rabbit's Foot", 48], ["Pufferfish", 52], ["Phantom Membrane", 49], ["Turtle Shell", 36],
        ["Gunpowder", 66], ["Dragon's Breath", 44], ["Slimeball", 21], ["Cobweb", 16], ["Breeze Rod", 18],
        ["Stone", 14]
      ]),
      makePrompt("Name a type of flower in Minecraft", [
        ["Poppy", 82], ["Dandelion", 80], ["Rose Bush", 68], ["Sunflower", 72], ["Oxeye Daisy", 48, ["Daisy"]],
        ["Cornflower", 46], ["Lily of the Valley", 44], ["Blue Orchid", 51], ["Allium", 42], ["Azure Bluet", 36],
        ["Tulip", 56, ["Red Tulip", "Orange Tulip", "White Tulip", "Pink Tulip"]], ["Peony", 38], ["Lilac", 39], ["Wither Rose", 54], ["Torchflower", 28],
        ["Pitcher Plant", 24], ["Eyeblossom", 14]
      ]),
      makePrompt("Name a stone or rock block variant in Minecraft", [
        ["Stone", 86], ["Cobblestone", 85], ["Granite", 74], ["Diorite", 73], ["Andesite", 72],
        ["Deepslate", 68], ["Blackstone", 62], ["Basalt", 56], ["Tuff", 48], ["Calcite", 36],
        ["Smooth Stone", 64], ["Mossy Cobblestone", 58], ["End Stone", 61], ["Netherrack", 66], ["Sandstone", 69],
        ["Red Sandstone", 44], ["Prismarine", 49], ["Dripstone Block", 38], ["Mud Bricks", 32]
      ]),
      makePrompt("Name an undead mob in Minecraft", [
        ["Zombie", 86], ["Skeleton", 84], ["Drowned", 71], ["Husk", 66], ["Stray", 62],
        ["Zombie Villager", 68], ["Zombified Piglin", 64, ["Zombie Pigman"]], ["Wither Skeleton", 72], ["Wither", 74], ["Phantom", 59],
        ["Zoglin", 44], ["Skeleton Horse", 48], ["Zombie Horse", 32], ["Bogged", 36]
      ]),
      makePrompt("Name an arthropod mob in Minecraft", [
        ["Spider", 86], ["Cave Spider", 79], ["Bee", 74], ["Silverfish", 68], ["Endermite", 56]
      ]),
      makePrompt("Name a block that is affected by gravity in Minecraft", [
        ["Sand", 86], ["Gravel", 85], ["Anvil", 76], ["Red Sand", 64], ["Concrete Powder", 58],
        ["Dragon Egg", 62], ["Scaffolding", 44], ["Pointed Dripstone", 48], ["Suspicious Sand", 32], ["Suspicious Gravel", 29]
      ]),
      makePrompt("Name a container block that stores items in Minecraft", [
        ["Chest", 88], ["Ender Chest", 78], ["Shulker Box", 76], ["Barrel", 72], ["Trapped Chest", 64],
        ["Hopper", 66], ["Dispenser", 61], ["Dropper", 59], ["Furnace", 68], ["Blast Furnace", 54],
        ["Smoker", 52], ["Brewing Stand", 48], ["Chiseled Bookshelf", 34], ["Decorated Pot", 28]
      ]),
      makePrompt("Name a type of rail in Minecraft", [
        ["Rail", 86, ["Normal Rail", "Regular Rail"]], ["Powered Rail", 82], ["Detector Rail", 66], ["Activator Rail", 58]
      ]),
      makePrompt("Name a dimension in vanilla Minecraft", [
        ["Overworld", 86], ["The Nether", 85, ["Nether"]], ["The End", 84, ["End"]]
      ]),
      makePrompt("Name a crop you can farm in Minecraft", [
        ["Wheat", 86], ["Carrot", 82, ["Carrots"]], ["Potato", 81, ["Potatoes"]], ["Beetroot", 68, ["Beetroots"]], ["Melon", 74],
        ["Pumpkin", 75], ["Sugar Cane", 76], ["Nether Wart", 66], ["Cocoa Beans", 58], ["Sweet Berries", 52],
        ["Glow Berries", 46], ["Bamboo", 59], ["Cactus", 61], ["Kelp", 49], ["Torchflower", 24],
        ["Pitcher Pod", 21]
      ]),
      makePrompt("Name a Nether wood or Nether biome in Minecraft", [
        ["Crimson Forest", 76], ["Warped Forest", 75], ["Soul Sand Valley", 68], ["Basalt Deltas", 58], ["Nether Wastes", 54],
        ["Crimson", 64], ["Warped", 63]
      ]),
      makePrompt("Name an aquatic or ocean mob in Minecraft", [
        ["Squid", 82], ["Glow Squid", 71], ["Dolphin", 78], ["Turtle", 76], ["Cod", 72],
        ["Salmon", 73], ["Tropical Fish", 68], ["Pufferfish", 74], ["Drowned", 69], ["Guardian", 64],
        ["Elder Guardian", 58], ["Axolotl", 75], ["Tadpole", 46]
      ]),
      makePrompt("Name a mob that spawns in The End", [
        ["Enderman", 86], ["Ender Dragon", 84], ["Shulker", 74], ["Endermite", 56]
      ]),
      makePrompt("Name a type of banner pattern in Minecraft", [
        ["Creeper Charge", 74], ["Skull Charge", 68], ["Thing", 62, ["Mojang"]], ["Flower Charge", 58], ["Snout", 54],
        ["Globe", 46], ["Flow", 28], ["Guster", 26], ["Bordure Indented", 22], ["Field Masoned", 24]
      ]),
      makePrompt("Name an armor trim smithing template in Minecraft", [
        ["Silence", 72], ["Ward", 64], ["Eye", 62], ["Vex", 56], ["Tide", 54],
        ["Snout", 58], ["Rib", 52], ["Spire", 49], ["Wayfinder", 41], ["Raiser", 38],
        ["Shaper", 39], ["Host", 37], ["Coast", 46], ["Dune", 45], ["Wild", 44],
        ["Sentry", 48], ["Bolt", 32], ["Flow", 31]
      ]),
      makePrompt("Name a block made of copper in Minecraft", [
        ["Block of Copper", 82, ["Copper Block"]], ["Cut Copper", 68], ["Chiseled Copper", 48], ["Copper Grate", 44], ["Copper Bulb", 54],
        ["Copper Door", 46], ["Copper Trapdoor", 42], ["Lightning Rod", 74], ["Oxidized Copper", 64], ["Weathered Copper", 52],
        ["Exposed Copper", 51]
      ]),
      makePrompt("Name an item used to tame a mob in Minecraft", [
        ["Bone", 86], ["Wheat", 78], ["Raw Cod", 72, ["Cod", "Fish"]], ["Raw Salmon", 71, ["Salmon"]], ["Apple", 68],
        ["Golden Apple", 64], ["Golden Carrot", 62], ["Carrot", 58], ["Seeds", 66, ["Wheat Seeds"]], ["Hay Bale", 49],
        ["Sweet Berries", 46], ["Slimeball", 38], ["Bucket of Tropical Fish", 44]
      ]),
      makePrompt("Name a music composer who worked on Minecraft's official soundtrack", [
        ["C418", 86, ["Daniel Rosenfeld"]], ["Lena Raine", 78], ["Aaron Cherof", 44], ["Kumi Tanioka", 41], ["Samuel \u00c5berg", 22, ["Samuel Aberg"]]
      ]),
      makePrompt("Name a sculk-related block in Minecraft", [
        ["Sculk", 82], ["Sculk Sensor", 76], ["Sculk Shrieker", 72], ["Sculk Catalyst", 68], ["Sculk Vein", 61],
        ["Calibrated Sculk Sensor", 48]
      ]),
      makePrompt("Name a mob that can fly or glide in Minecraft", [
        ["Ender Dragon", 84], ["Ghast", 80], ["Blaze", 76], ["Phantom", 78], ["Bat", 74],
        ["Bee", 72], ["Parrot", 69], ["Allay", 58], ["Vex", 54], ["Wither", 71],
        ["Breeze", 36]
      ]),
      makePrompt("Name an illager or raid mob in Minecraft", [
        ["Pillager", 84], ["Vindicator", 76], ["Evoker", 74], ["Ravager", 71], ["Witch", 66],
        ["Illusioner", 38]
      ]),
      makePrompt("Name a type of door or trapdoor material in Minecraft", [
        ["Oak", 84], ["Iron", 82], ["Spruce", 74], ["Birch", 72], ["Dark Oak", 68],
        ["Acacia", 58], ["Jungle", 56], ["Crimson", 52], ["Warped", 51], ["Mangrove", 46],
        ["Cherry", 54], ["Bamboo", 48], ["Copper", 42], ["Pale Oak", 24]
      ]),
      makePrompt("Name a block found in Ocean Monuments", [
        ["Prismarine", 84], ["Prismarine Bricks", 76], ["Dark Prismarine", 74], ["Sea Lantern", 82], ["Sponge", 78, ["Wet Sponge"]],
        ["Gold Block", 68, ["Block of Gold"]]
      ]),
      makePrompt("Name a mob that drops bones or bone meal", [
        ["Skeleton", 86], ["Wither Skeleton", 74], ["Stray", 66], ["Bogged", 48], ["Fish", 34, ["Cod", "Salmon", "Pufferfish", "Tropical Fish"]]
      ]),
      makePrompt("Name an item crafted with Blaze Powder or Blaze Rods", [
        ["Eye of Ender", 84], ["Brewing Stand", 80], ["Magma Cream", 68], ["Fire Charge", 62], ["End Rod", 56]
      ]),
      makePrompt("Name a mob that can wear player armor in Minecraft", [
        ["Zombie", 84], ["Skeleton", 82], ["Piglin", 68], ["Zombified Piglin", 64], ["Drowned", 61],
        ["Husk", 58], ["Stray", 54], ["Wither Skeleton", 56], ["Bogged", 36]
      ]),
      makePrompt("Name a type of boat or raft wood in Minecraft", [
        ["Oak", 85], ["Spruce", 76], ["Birch", 74], ["Jungle", 64], ["Acacia", 61],
        ["Dark Oak", 66], ["Mangrove", 48], ["Cherry", 54], ["Bamboo", 52, ["Bamboo Raft"]], ["Pale Oak", 22]
      ]),
      makePrompt("Name an achievement or advancement in Minecraft", [
        ["Taking Inventory", 76], ["Getting Wood", 78], ["Free the End", 72], ["The End?", 68], ["Diamonds!", 74],
        ["We Need to Go Deeper", 66], ["Return to Sender", 58], ["Uneasy Alliance", 44], ["How Did We Get Here?", 64], ["A Furious Cocktail", 46],
        ["Cover Me in Debris", 52], ["Subspace Bubble", 36], ["Arbalistic", 28]
      ])
    ];
  }

  // =========================================================================
  // GENRE 2: MISC (General Knowledge, Science, Geography, Culture — 50 Unique Prompts)
  // =========================================================================
  function buildMiscBank() {
    return [
      makePrompt("Name a planet in our Solar System", [
        ["Earth", 84], ["Mars", 82], ["Jupiter", 78], ["Saturn", 76], ["Venus", 68],
        ["Mercury", 64], ["Neptune", 58], ["Uranus", 56]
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
        ["Portugal", 57], ["Netherlands", 56, ["Holland"]], ["Ireland", 63], ["Belgium", 51], ["Austria", 49],
        ["Denmark", 52], ["Finland", 53], ["Ukraine", 60], ["Romania", 41], ["Hungary", 43],
        ["Czech Republic", 42, ["Czechia"]], ["Croatia", 39], ["Iceland", 48], ["Slovakia", 29], ["Slovenia", 26],
        ["Estonia", 24], ["Latvia", 22], ["Lithuania", 23], ["Luxembourg", 27], ["Malta", 21],
        ["Montenegro", 17], ["Moldova", 15], ["Andorra", 12], ["San Marino", 11], ["Liechtenstein", 13],
        ["Monaco", 25], ["Vatican City", 31]
      ]),
      makePrompt("Name a continent on Earth", [
        ["North America", 84], ["South America", 81], ["Europe", 82], ["Asia", 83], ["Africa", 80],
        ["Australia", 74, ["Oceania"]], ["Antarctica", 71]
      ]),
      makePrompt("Name a noble gas from Group 18 of the Periodic Table", [
        ["Helium", 82], ["Neon", 76], ["Argon", 54], ["Krypton", 46], ["Xenon", 34],
        ["Radon", 28], ["Oganesson", 11]
      ]),
      makePrompt("Name a major ocean on Earth", [
        ["Pacific Ocean", 85, ["Pacific"]], ["Atlantic Ocean", 83, ["Atlantic"]], ["Indian Ocean", 74, ["Indian"]], ["Arctic Ocean", 68, ["Arctic"]], ["Southern Ocean", 41, ["Antarctic Ocean", "Southern"]]
      ]),
      makePrompt("Name a color of the visible rainbow (ROYGBIV)", [
        ["Red", 85], ["Blue", 84], ["Yellow", 81], ["Green", 80], ["Orange", 76],
        ["Purple", 72, ["Violet"]], ["Indigo", 44]
      ]),
      makePrompt("Name a programming language", [
        ["Python", 82], ["JavaScript", 79, ["JS"]], ["Java", 76], ["C++", 71], ["C", 68],
        ["C#", 62], ["HTML", 58], ["CSS", 55], ["Ruby", 46], ["PHP", 48],
        ["Swift", 44], ["Kotlin", 36], ["Go", 39, ["Golang"]], ["Rust", 42], ["TypeScript", 47],
        ["SQL", 51], ["R", 34], ["Perl", 24], ["Lua", 33], ["Scala", 19],
        ["Haskell", 16], ["Elixir", 13], ["COBOL", 21], ["Fortran", 18], ["Assembly", 27],
        ["Dart", 22], ["Julia", 14]
      ]),
      makePrompt("Name a musical instrument in a symphony orchestra", [
        ["Violin", 83], ["Piano", 78], ["Cello", 71], ["Flute", 74], ["Trumpet", 73],
        ["Clarinet", 64], ["Trombone", 61], ["Tuba", 58], ["Harp", 56], ["Viola", 52],
        ["Double Bass", 46, ["Contrabass", "Upright Bass"]], ["Oboe", 43], ["Bassoon", 38], ["French Horn", 49, ["Horn"]], ["Timpani", 35, ["Kettle Drum"]],
        ["Snare Drum", 54], ["Cymbals", 51], ["Xylophone", 41], ["Piccolo", 34], ["English Horn", 16],
        ["Celesta", 12], ["Contrabassoon", 11]
      ]),
      makePrompt("Name a famous artist or painter from history", [
        ["Leonardo da Vinci", 84, ["Da Vinci"]], ["Pablo Picasso", 81, ["Picasso"]], ["Vincent van Gogh", 82, ["Van Gogh"]], ["Michelangelo", 74], ["Claude Monet", 68, ["Monet"]],
        ["Salvador Dal\u00ed", 61, ["Dali"]], ["Rembrandt", 54], ["Frida Kahlo", 58], ["Andy Warhol", 56], ["Raphael", 46],
        ["Johannes Vermeer", 39, ["Vermeer"]], ["Edvard Munch", 36], ["Georgia O'Keeffe", 34], ["Gustav Klimt", 32], ["Pierre-Auguste Renoir", 31, ["Renoir"]],
        ["Edgar Degas", 29, ["Degas"]], ["Henri Matisse", 33], ["Caravaggio", 24], ["Sandro Botticelli", 27, ["Botticelli"]], ["Jan van Eyck", 15],
        ["Hieronymus Bosch", 18], ["Artemisia Gentileschi", 12]
      ]),
      makePrompt("Name a country in South America", [
        ["Brazil", 86], ["Argentina", 82], ["Colombia", 76], ["Peru", 74], ["Chile", 73],
        ["Venezuela", 68], ["Ecuador", 61], ["Bolivia", 56], ["Uruguay", 52], ["Paraguay", 49],
        ["Guyana", 34], ["Suriname", 28]
      ]),
      makePrompt("Name a country in Asia", [
        ["China", 86], ["Japan", 85], ["India", 84], ["South Korea", 79, ["Korea"]], ["Thailand", 72],
        ["Vietnam", 71], ["Indonesia", 66], ["Philippines", 68], ["Malaysia", 58], ["Singapore", 62],
        ["Saudi Arabia", 64], ["Turkey", 61], ["Iran", 59], ["Iraq", 56], ["Israel", 57],
        ["Pakistan", 63], ["Bangladesh", 52], ["Nepal", 54], ["Mongolia", 48], ["Kazakhstan", 42],
        ["Sri Lanka", 44], ["Cambodia", 41], ["Laos", 36], ["Myanmar", 34, ["Burma"]], ["Bhutan", 24],
        ["Brunei", 19]
      ]),
      makePrompt("Name a country in Africa", [
        ["Egypt", 85], ["South Africa", 83], ["Nigeria", 76], ["Kenya", 74], ["Morocco", 71],
        ["Ethiopia", 66], ["Ghana", 62], ["Algeria", 56], ["Tunisia", 51], ["Tanzania", 54],
        ["Uganda", 52], ["Madagascar", 64], ["Zimbabwe", 48], ["Sudan", 46], ["Libya", 44],
        ["Senegal", 38], ["Cameroon", 36], ["Rwanda", 39], ["Botswana", 34], ["Namibia", 32],
        ["Zambia", 31], ["Mali", 29], ["Djibouti", 24], ["Eswatini", 14, ["Swaziland"]], ["Lesotho", 16]
      ]),
      makePrompt("Name a U.S. state that borders Canada", [
        ["New York", 78], ["Washington", 76], ["Michigan", 74], ["Minnesota", 71], ["Montana", 68],
        ["North Dakota", 64], ["Maine", 69], ["Alaska", 72], ["Vermont", 58], ["New Hampshire", 54],
        ["Idaho", 46], ["Ohio", 38], ["Pennsylvania", 36]
      ]),
      makePrompt("Name a U.S. state that borders Mexico", [
        ["Texas", 86], ["California", 85], ["Arizona", 79], ["New Mexico", 76]
      ]),
      makePrompt("Name a world currency", [
        ["US Dollar", 86, ["Dollar", "USD"]], ["Euro", 84], ["British Pound", 78, ["Pound", "Pound Sterling", "GBP"]], ["Japanese Yen", 76, ["Yen"]], ["Canadian Dollar", 68, ["CAD"]],
        ["Australian Dollar", 64, ["AUD"]], ["Swiss Franc", 56, ["Franc"]], ["Chinese Yuan", 62, ["Yuan", "Renminbi"]], ["Indian Rupee", 59, ["Rupee"]], ["Mexican Peso", 66, ["Peso"]],
        ["Russian Ruble", 52, ["Ruble"]], ["South Korean Won", 48, ["Won"]], ["Brazilian Real", 41, ["Real"]], ["Swedish Krona", 34, ["Krona"]], ["Thai Baht", 29, ["Baht"]],
        ["South African Rand", 31, ["Rand"]], ["Polish Zloty", 19, ["Zloty"]], ["Hungarian Forint", 14, ["Forint"]]
      ]),
      makePrompt("Name a famous scientist or physicist from history", [
        ["Albert Einstein", 88, ["Einstein"]], ["Isaac Newton", 85, ["Newton"]], ["Marie Curie", 79, ["Curie"]], ["Nikola Tesla", 76, ["Tesla"]], ["Charles Darwin", 74, ["Darwin"]],
        ["Galileo Galilei", 72, ["Galileo"]], ["Stephen Hawking", 75, ["Hawking"]], ["Thomas Edison", 71, ["Edison"]], ["Louis Pasteur", 56], ["Rosalind Franklin", 48],
        ["Richard Feynman", 44], ["Niels Bohr", 42], ["Max Planck", 36], ["Michael Faraday", 39], ["Johannes Kepler", 38],
        ["Nicolaus Copernicus", 46, ["Copernicus"]], ["Gregor Mendel", 41], ["Dmitri Mendeleev", 34], ["Erwin Schr\u00f6dinger", 32, ["Schrodinger"]], ["Lise Meitner", 18]
      ]),
      makePrompt("Name a famous classical music composer", [
        ["Ludwig van Beethoven", 86, ["Beethoven"]], ["Wolfgang Amadeus Mozart", 85, ["Mozart"]], ["Johann Sebastian Bach", 81, ["Bach"]], ["Pyotr Ilyich Tchaikovsky", 72, ["Tchaikovsky"]], ["Fr\u00e9d\u00e9ric Chopin", 66, ["Chopin"]],
        ["Antonio Vivaldi", 64, ["Vivaldi"]], ["Johannes Brahms", 54, ["Brahms"]], ["Franz Schubert", 48, ["Schubert"]], ["Claude Debussy", 52, ["Debussy"]], ["George Frideric Handel", 49, ["Handel"]],
        ["Joseph Haydn", 44, ["Haydn"]], ["Richard Wagner", 46, ["Wagner"]], ["Sergei Rachmaninoff", 39, ["Rachmaninoff"]], ["Igor Stravinsky", 36, ["Stravinsky"]], ["Anton\u00edn Dvo\u0159\u00e1k", 31, ["Dvorak"]],
        ["Gustav Mahler", 28, ["Mahler"]], ["Maurice Ravel", 33, ["Ravel"]], ["Camille Saint-Sa\u00ebns", 22]
      ]),
      makePrompt("Name a zodiac sign", [
        ["Leo", 82], ["Aries", 81], ["Scorpio", 80], ["Gemini", 79], ["Libra", 78],
        ["Taurus", 77], ["Virgo", 76], ["Cancer", 75], ["Sagittarius", 74], ["Capricorn", 73],
        ["Aquarius", 72], ["Pisces", 71]
      ]),
      makePrompt("Name a birthstone gem", [
        ["Diamond", 86], ["Ruby", 82], ["Emerald", 81], ["Sapphire", 79], ["Amethyst", 68],
        ["Pearl", 66], ["Opal", 64], ["Topaz", 58], ["Garnet", 54], ["Turquoise", 52],
        ["Aquamarine", 56], ["Peridot", 44], ["Citrine", 36], ["Tanzanite", 28], ["Alexandrite", 19],
        ["Zircon", 22]
      ]),
      makePrompt("Name a layer of Earth's atmosphere", [
        ["Troposphere", 78], ["Stratosphere", 82], ["Mesosphere", 72], ["Thermosphere", 68], ["Exosphere", 64],
        ["Ionosphere", 48]
      ]),
      makePrompt("Name a layer of the Earth's interior", [
        ["Crust", 85], ["Mantle", 84], ["Outer Core", 76], ["Inner Core", 75, ["Core"]]
      ]),
      makePrompt("Name a unit of measurement in the Metric (SI) system", [
        ["Meter", 86, ["Metre"]], ["Kilogram", 84], ["Gram", 82], ["Liter", 81, ["Litre"]], ["Centimeter", 78],
        ["Millimeter", 76], ["Kilometer", 79], ["Second", 74], ["Kelvin", 58], ["Newton", 54],
        ["Joule", 49], ["Watt", 56], ["Ampere", 46, ["Amp"]], ["Volt", 52], ["Pascal", 38],
        ["Hertz", 48], ["Mole", 44], ["Candela", 24]
      ]),
      makePrompt("Name a Shakespeare play", [
        ["Romeo and Juliet", 88], ["Hamlet", 85], ["Macbeth", 82], ["Othello", 74], ["A Midsummer Night's Dream", 72],
        ["King Lear", 68], ["Julius Caesar", 66], ["The Tempest", 61], ["Much Ado About Nothing", 56], ["Twelfth Night", 54],
        ["The Merchant of Venice", 52], ["The Taming of the Shrew", 48], ["Richard III", 44], ["As You Like It", 42], ["The Winter's Tale", 31],
        ["Coriolanus", 22], ["Cymbeline", 18], ["Timon of Athens", 14]
      ]),
      makePrompt("Name a major world religion", [
        ["Christianity", 86], ["Islam", 85], ["Judaism", 83], ["Hinduism", 81], ["Buddhism", 80],
        ["Sikhism", 58], ["Taoism", 48], ["Shinto", 46], ["Jainism", 34], ["Zoroastrianism", 26],
        ["Bah\u00e1'\u00ed", 22, ["Bahai"]]
      ]),
      makePrompt("Name a language spoken by over 100 million people", [
        ["English", 88], ["Spanish", 86], ["Mandarin Chinese", 84, ["Mandarin", "Chinese"]], ["Hindi", 78], ["French", 79],
        ["Arabic", 76], ["Russian", 74], ["Portuguese", 71], ["Japanese", 68], ["German", 69],
        ["Bengali", 52], ["Urdu", 48], ["Indonesian", 46], ["Swahili", 44], ["Punjabi", 39]
      ]),
      makePrompt("Name a type of cloud in meteorology", [
        ["Cumulus", 82], ["Stratus", 76], ["Cirrus", 78], ["Cumulonimbus", 74], ["Nimbus", 64],
        ["Nimbostratus", 46], ["Stratocumulus", 44], ["Altocumulus", 38], ["Altostratus", 36], ["Cirrocumulus", 32],
        ["Cirrostratus", 31], ["Mammatus", 22], ["Lenticular", 24]
      ]),
      makePrompt("Name a major desert on Earth", [
        ["Sahara", 88, ["Sahara Desert"]], ["Gobi", 76, ["Gobi Desert"]], ["Mojave", 72, ["Mojave Desert"]], ["Antarctica", 62, ["Antarctic Desert"]], ["Arabian Desert", 64],
        ["Kalahari", 58, ["Kalahari Desert"]], ["Atacama", 54, ["Atacama Desert"]], ["Sonoran", 48, ["Sonoran Desert"]], ["Patagonian", 42], ["Great Victoria", 34],
        ["Namib", 36], ["Thar", 31], ["Karakum", 21], ["Taklamakan", 24]
      ]),
      makePrompt("Name a famous mountain peak", [
        ["Mount Everest", 88, ["Everest"]], ["K2", 78], ["Kilimanjaro", 76, ["Mount Kilimanjaro"]], ["Mount Fuji", 74, ["Fuji"]], ["Denali", 64, ["Mount McKinley"]],
        ["Matterhorn", 62], ["Mont Blanc", 58], ["Mount Rainier", 54], ["Mount St. Helens", 56], ["Mount Olympus", 52],
        ["Aconcagua", 42], ["Kangchenjunga", 31], ["Lhotse", 24], ["Makalu", 21], ["Annapurna", 34],
        ["Eiger", 28]
      ]),
      makePrompt("Name a major river in the world", [
        ["Nile", 86, ["Nile River"]], ["Amazon", 85, ["Amazon River"]], ["Mississippi", 82, ["Mississippi River"]], ["Yangtze", 72], ["Thames", 74],
        ["Danube", 68], ["Rhine", 64], ["Ganges", 66], ["Colorado", 62], ["Rio Grande", 61],
        ["Yellow River", 58, ["Huang He"]], ["Mekong", 49], ["Congo", 52], ["Volga", 46], ["Tigris", 44],
        ["Euphrates", 43], ["Seine", 54], ["Zambezi", 34], ["Lena", 22]
      ]),
      makePrompt("Name a state of matter", [
        ["Solid", 88], ["Liquid", 87], ["Gas", 86], ["Plasma", 74], ["Bose-Einstein Condensate", 36]
      ]),
      makePrompt("Name a dwarf planet in our Solar System", [
        ["Pluto", 88], ["Ceres", 58], ["Eris", 52], ["Makemake", 42], ["Haumea", 39]
      ]),
      makePrompt("Name a bone of the middle ear or a fundamental force of physics", [
        ["Gravity", 86], ["Electromagnetism", 74, ["Electromagnetic Force"]], ["Strong Nuclear Force", 64, ["Strong Force"]], ["Weak Nuclear Force", 61, ["Weak Force"]]
      ]),
      makePrompt("Name an Ancient Wonder of the World", [
        ["Great Pyramid of Giza", 86, ["Pyramids", "Great Pyramid"]], ["Hanging Gardens of Babylon", 78, ["Hanging Gardens"]], ["Colossus of Rhodes", 68], ["Lighthouse of Alexandria", 64], ["Statue of Zeus at Olympia", 58, ["Statue of Zeus"]],
        ["Temple of Artemis", 54], ["Mausoleum at Halicarnassus", 46]
      ]),
      makePrompt("Name a major sea on Earth", [
        ["Mediterranean Sea", 84, ["Mediterranean"]], ["Red Sea", 78], ["Black Sea", 76], ["Caribbean Sea", 79, ["Caribbean"]], ["Dead Sea", 74],
        ["Baltic Sea", 64], ["North Sea", 66], ["South China Sea", 62], ["Bering Sea", 58], ["Caspian Sea", 61],
        ["Aegean Sea", 52], ["Adriatic Sea", 48], ["Arabian Sea", 49], ["Coral Sea", 46], ["Sargasso Sea", 34],
        ["Weddell Sea", 24]
      ]),
      makePrompt("Name a subatomic particle", [
        ["Proton", 86], ["Neutron", 85], ["Electron", 84], ["Quark", 68], ["Photon", 66],
        ["Neutrino", 54], ["Boson", 52, ["Higgs Boson"]], ["Gluon", 44], ["Muon", 38], ["Positron", 42],
        ["Tau", 26], ["Pion", 21], ["Graviton", 32]
      ]),
      makePrompt("Name a precious metal", [
        ["Gold", 88], ["Silver", 86], ["Platinum", 81], ["Palladium", 54], ["Rhodium", 44],
        ["Titanium", 48], ["Iridium", 34], ["Osmium", 28], ["Ruthenium", 22]
      ]),
      makePrompt("Name an island nation", [
        ["Japan", 86], ["United Kingdom", 82, ["UK", "Great Britain"]], ["Australia", 79], ["Iceland", 78], ["Cuba", 74],
        ["Philippines", 72], ["Indonesia", 71], ["New Zealand", 76], ["Madagascar", 68], ["Ireland", 69],
        ["Jamaica", 66], ["Taiwan", 64], ["Sri Lanka", 58], ["Singapore", 61], ["Fiji", 54],
        ["Maldives", 52], ["Malta", 46], ["Cyprus", 48], ["Bahamas", 56], ["Barbados", 42],
        ["Seychelles", 28], ["Tuvalu", 22]
      ]),
      makePrompt("Name a musical tempo marking in Italian", [
        ["Allegro", 76], ["Adagio", 72], ["Andante", 68], ["Presto", 74], ["Largo", 64],
        ["Moderato", 58], ["Vivace", 52], ["Forte", 54], ["Piano", 51], ["Crescendo", 61],
        ["Staccato", 56], ["Legato", 48], ["Prestissimo", 38], ["Larghissimo", 24], ["Rubato", 32]
      ]),
      makePrompt("Name a geometric shape with 3 or more sides", [
        ["Triangle", 88], ["Square", 87], ["Rectangle", 85], ["Pentagon", 81], ["Hexagon", 80],
        ["Octagon", 79], ["Heptagon", 64], ["Nonagon", 56], ["Decagon", 58], ["Trapezoid", 72],
        ["Rhombus", 71], ["Parallelogram", 68], ["Dodecagon", 44], ["Icosagon", 24], ["Hendecagon", 18]
      ]),
      makePrompt("Name a spice or culinary herb", [
        ["Cinnamon", 86], ["Pepper", 85, ["Black Pepper"]], ["Salt", 78], ["Garlic", 81], ["Basil", 79],
        ["Oregano", 76], ["Rosemary", 74], ["Thyme", 72], ["Paprika", 71], ["Cumin", 68],
        ["Nutmeg", 66], ["Ginger", 73], ["Turmeric", 64], ["Saffron", 58], ["Clove", 56, ["Cloves"]],
        ["Cardamom", 48], ["Cilantro", 69, ["Coriander"]], ["Parsley", 75], ["Sage", 62], ["Dill", 61],
        ["Cayenne", 63], ["Allspice", 44], ["Star Anise", 42], ["Fenugreek", 24], ["Sumac", 22]
      ]),
      makePrompt("Name a font or typeface", [
        ["Times New Roman", 86], ["Arial", 85], ["Comic Sans", 82, ["Comic Sans MS"]], ["Calibri", 78], ["Helvetica", 76],
        ["Courier", 66, ["Courier New"]], ["Georgia", 64], ["Verdana", 62], ["Impact", 68], ["Garamond", 54],
        ["Futura", 48], ["Papyrus", 58], ["Tahoma", 46], ["Trebuchet MS", 42], ["Baskerville", 36],
        ["Roboto", 52], ["Open Sans", 44], ["Wingdings", 61]
      ]),
      makePrompt("Name a famous museum in the world", [
        ["The Louvre", 86, ["Louvre"]], ["Smithsonian", 81], ["British Museum", 78], ["The Met", 76, ["Metropolitan Museum of Art"]], ["MoMA", 72, ["Museum of Modern Art"]],
        ["Vatican Museums", 66], ["Uffizi", 54], ["Prado", 52], ["Hermitage", 48], ["Rijksmuseum", 44],
        ["Guggenheim", 64], ["Tate Modern", 49], ["Mus\u00e9e d'Orsay", 46, ["Musee d'Orsay"]]
      ]),
      makePrompt("Name a Greek letter in the Greek alphabet", [
        ["Alpha", 88], ["Beta", 86], ["Omega", 85], ["Gamma", 81], ["Delta", 82],
        ["Pi", 84], ["Sigma", 79], ["Theta", 72], ["Lambda", 68], ["Epsilon", 66],
        ["Zeta", 61], ["Eta", 54], ["Iota", 58], ["Kappa", 62], ["Mu", 56],
        ["Nu", 48], ["Xi", 44], ["Omicron", 64], ["Rho", 52], ["Tau", 59],
        ["Upsilon", 46], ["Phi", 65], ["Chi", 55], ["Psi", 57]
      ]),
      makePrompt("Name a major fault line or tectonic plate", [
        ["San Andreas Fault", 84, ["San Andreas"]], ["Pacific Plate", 76], ["North American Plate", 74], ["Eurasian Plate", 68], ["African Plate", 66],
        ["Ring of Fire", 62], ["Nazca Plate", 48], ["Indo-Australian Plate", 46], ["Antarctic Plate", 54], ["Cocos Plate", 34],
        ["Juan de Fuca Plate", 32]
      ]),
      makePrompt("Name a famous bridge in the world", [
        ["Golden Gate Bridge", 88, ["Golden Gate"]], ["Brooklyn Bridge", 82], ["London Bridge", 84], ["Tower Bridge", 78], ["Sydney Harbour Bridge", 68],
        ["George Washington Bridge", 62], ["Mackinac Bridge", 48], ["Rialto Bridge", 44], ["Ponte Vecchio", 42], ["Akashi Kaikyo Bridge", 28],
        ["Millau Viaduct", 24]
      ]),
      makePrompt("Name a type of renewable energy", [
        ["Solar", 88, ["Solar Power", "Solar Energy"]], ["Wind", 86, ["Wind Power", "Wind Energy"]], ["Hydroelectric", 78, ["Hydropower", "Water"]], ["Geothermal", 72], ["Biomass", 61],
        ["Tidal", 54, ["Wave"]]
      ]),
      makePrompt("Name a NASA space shuttle or Apollo mission", [
        ["Apollo 11", 86], ["Apollo 13", 82], ["Challenger", 78], ["Columbia", 74], ["Discovery", 72],
        ["Atlantis", 68], ["Endeavour", 66], ["Apollo 8", 54], ["Apollo 17", 48], ["Enterprise", 52]
      ]),
      makePrompt("Name a type of pasta", [
        ["Spaghetti", 88], ["Penne", 82], ["Macaroni", 84], ["Fettuccine", 79], ["Lasagna", 81],
        ["Ravioli", 78], ["Linguine", 74], ["Rigatoni", 72], ["Fusilli", 64], ["Farfalle", 62, ["Bowtie"]],
        ["Tortellini", 71], ["Gnocchi", 66], ["Orzo", 58], ["Angel Hair", 68, ["Capellini"]], ["Rotini", 69],
        ["Ziti", 63], ["Cavatappi", 42], ["Orecchiette", 36], ["Bucatini", 38], ["Pappardelle", 41]
      ]),
      makePrompt("Name a branch of mathematics", [
        ["Algebra", 86], ["Geometry", 85], ["Calculus", 82], ["Arithmetic", 78], ["Trigonometry", 76],
        ["Statistics", 74], ["Probability", 71], ["Linear Algebra", 58], ["Number Theory", 48], ["Topology", 42],
        ["Combinatorics", 36], ["Differential Equations", 46], ["Discrete Mathematics", 38]
      ])
    ];
  }

  // =========================================================================
  // GENRE 3: HOUSES (Architecture, Construction, Rooms, Materials — 50 Unique Prompts)
  // =========================================================================
  function buildHousesBank() {
    return [
      makePrompt("Name a style of residential house architecture", [
        ["Victorian", 76], ["Colonial", 74, ["Colonial Revival"]], ["Ranch", 72], ["Craftsman", 61], ["Bungalow", 64],
        ["Modern", 78], ["Contemporary", 66], ["Tudor", 54, ["Tudor Revival"]], ["Cape Cod", 56], ["Split-Level", 52],
        ["Townhouse", 68], ["Log Cabin", 65], ["A-Frame", 58], ["Mediterranean", 46], ["Spanish Revival", 43],
        ["Mid-Century Modern", 51], ["Farmhouse", 69], ["Cottage", 63], ["Georgian", 36], ["Federal", 28],
        ["Greek Revival", 34], ["Art Deco", 41], ["Pueblo Revival", 24], ["Saltbox", 21], ["Shotgun House", 19],
        ["American Foursquare", 18], ["Brownstone", 39], ["Geodesic Dome", 22], ["Earthship", 12]
      ]),
      makePrompt("Name a structural part or component of a house roof", [
        ["Shingles", 84], ["Gutter", 78, ["Gutters"]], ["Chimney", 81], ["Rafter", 56, ["Rafters"]], ["Truss", 51, ["Trusses"]],
        ["Fascia", 38], ["Soffit", 36], ["Gable", 48], ["Dormer", 42], ["Ridge", 44, ["Ridge Board", "Ridge Vent"]],
        ["Eave", 46, ["Eaves"]], ["Flashing", 31], ["Skylight", 62], ["Underlayment", 26], ["Decking", 29, ["Sheathing"]],
        ["Valley", 24], ["Hip", 33], ["Drip Edge", 19], ["Collar Tie", 14], ["Purlin", 12],
        ["Cricket", 9]
      ]),
      makePrompt("Name a room or functional space inside a house", [
        ["Kitchen", 86], ["Bedroom", 85], ["Bathroom", 84], ["Living Room", 83], ["Dining Room", 78],
        ["Basement", 76], ["Attic", 74], ["Garage", 77], ["Laundry Room", 68], ["Office", 66, ["Home Office", "Study"]],
        ["Hallway", 69], ["Closet", 72], ["Pantry", 58], ["Mudroom", 49], ["Foyer", 52, ["Entryway"]],
        ["Sunroom", 47, ["Conservatory"]], ["Den", 54], ["Playroom", 51], ["Loft", 48], ["Cellar", 44, ["Root Cellar", "Wine Cellar"]],
        ["Utility Room", 41], ["Walk-in Closet", 55], ["Vestibule", 18], ["Parlor", 24], ["Solarium", 19],
        ["Scullery", 11], ["Alcove", 22], ["Breezeway", 21]
      ]),
      makePrompt("Name a type of window found in homes", [
        ["Bay Window", 72, ["Bay"]], ["Skylight", 74], ["Double-Hung", 56, ["Double Hung", "Single-Hung"]], ["Casement", 48, ["Casement Window"]], ["Sliding Window", 61, ["Slider"]],
        ["Picture Window", 54], ["Awning Window", 36, ["Awning"]], ["Bow Window", 39, ["Bow"]], ["Dormer Window", 44, ["Dormer"]], ["Garden Window", 29],
        ["Stained Glass", 52], ["Transom", 24, ["Transom Window"]], ["Clerestory", 16, ["Clerestory Window"]], ["Jalousie", 11, ["Louvered Window"]], ["Hopper Window", 17],
        ["Egress Window", 33], ["Sidelight", 21], ["Oriel Window", 9]
      ]),
      makePrompt("Name a building material used to construct houses", [
        ["Wood", 86, ["Lumber", "Timber"]], ["Brick", 84], ["Concrete", 81], ["Stone", 76], ["Drywall", 72, ["Sheetrock", "Gypsum Board"]],
        ["Steel", 68], ["Glass", 74], ["Vinyl", 61], ["Stucco", 54], ["Plywood", 64],
        ["OSB", 38, ["Oriented Strand Board"]], ["Insulation", 62, ["Fiberglass"]], ["Tile", 66, ["Ceramic Tile"]], ["Copper", 49], ["Aluminum", 52],
        ["Slate", 41], ["Asphalt", 47], ["Adobe", 33], ["Cedar", 48], ["Mortar", 44],
        ["Cement", 69], ["Terracotta", 29], ["Limestone", 31], ["Sandstone", 28], ["Hempcrete", 11],
        ["Rammed Earth", 13]
      ]),
      makePrompt("Name a type of flooring material used in homes", [
        ["Hardwood", 84, ["Wood", "Oak"]], ["Carpet", 83], ["Tile", 79, ["Ceramic Tile", "Porcelain Tile"]], ["Laminate", 68], ["Vinyl", 66, ["LVP", "Luxury Vinyl Plank"]],
        ["Linoleum", 54], ["Marble", 56], ["Concrete", 52, ["Polished Concrete"]], ["Bamboo", 44], ["Cork", 36],
        ["Parquet", 29], ["Slate", 34], ["Travertine", 21], ["Terrazzo", 18], ["Engineered Wood", 41]
      ]),
      makePrompt("Name a major home appliance or HVAC/plumbing fixture", [
        ["Refrigerator", 85, ["Fridge"]], ["Oven", 82, ["Stove", "Range"]], ["Dishwasher", 79], ["Washing Machine", 81, ["Washer"]], ["Dryer", 80],
        ["Microwave", 78], ["Water Heater", 64], ["Furnace", 62], ["Air Conditioner", 74, ["AC", "Central Air"]], ["Heat Pump", 41],
        ["Sump Pump", 38], ["Thermostat", 66], ["Garbage Disposal", 54], ["Range Hood", 46], ["Dehumidifier", 43],
        ["Water Softener", 34], ["Boiler", 39], ["Radiator", 44], ["Tankless Water Heater", 29]
      ]),
      makePrompt("Name a type of foundation used under a house", [
        ["Basement", 82, ["Full Basement"]], ["Slab", 74, ["Concrete Slab", "Slab-on-Grade"]], ["Crawlspace", 68, ["Crawl Space"]], ["Pier and Beam", 39, ["Pier & Beam"]], ["Walkout Basement", 46],
        ["Piling", 24, ["Pilings", "Stilts"]], ["Daylight Basement", 28], ["Frost Wall", 16]
      ]),
      makePrompt("Name a type of door found in or on a house", [
        ["Front Door", 84], ["Sliding Glass Door", 78, ["Sliding Door", "Patio Door"]], ["French Doors", 72, ["French Door"]], ["Garage Door", 81], ["Screen Door", 74],
        ["Storm Door", 66], ["Pocket Door", 52], ["Bifold Door", 48], ["Barn Door", 58], ["Dutch Door", 34],
        ["Louvered Door", 26], ["Revolving Door", 32], ["Pet Door", 54, ["Doggy Door"]], ["Cellar Door", 44], ["Pivot Door", 18]
      ]),
      makePrompt("Name a type of roofing material", [
        ["Asphalt Shingles", 84, ["Shingles"]], ["Metal", 76, ["Metal Roof", "Standing Seam"]], ["Tile", 68, ["Clay Tile", "Terracotta Tile"]], ["Slate", 62], ["Wood Shake", 54, ["Cedar Shake", "Wood Shingles"]],
        ["Thatch", 42], ["EPDM", 22, ["Rubber"]], ["TPO", 18], ["Copper", 36], ["Concrete Tile", 34],
        ["Green Roof", 26]
      ]),
      makePrompt("Name a type of exterior house siding", [
        ["Vinyl", 84, ["Vinyl Siding"]], ["Brick", 82], ["Wood", 78, ["Clapboard", "Lap Siding"]], ["Stucco", 74], ["Stone", 72, ["Stone Veneer"]],
        ["Fiber Cement", 54, ["Hardie Board"]], ["Aluminum", 62], ["Cedar Shingles", 48, ["Shake Siding"]], ["Board and Batten", 44], ["Log", 52]
      ]),
      makePrompt("Name a piece of furniture commonly found in a living room", [
        ["Sofa", 86, ["Couch"]], ["Coffee Table", 82], ["TV Stand", 76, ["Entertainment Center"]], ["Armchair", 74, ["Chair", "Recliner"]], ["Bookshelf", 72, ["Bookcase"]],
        ["End Table", 68, ["Side Table"]], ["Ottoman", 64], ["Rug", 78, ["Area Rug"]], ["Lamp", 75, ["Floor Lamp"]], ["Loveseat", 61],
        ["Chaise Lounge", 36], ["Credenza", 28], ["Futon", 54], ["Console Table", 38]
      ]),
      makePrompt("Name a piece of furniture found in a bedroom", [
        ["Bed", 88, ["Mattress"]], ["Dresser", 84], ["Nightstand", 81, ["Bedside Table"]], ["Wardrobe", 66, ["Armoire"]], ["Desk", 72],
        ["Mirror", 74], ["Chest of Drawers", 62], ["Bookshelf", 68], ["Vanity", 56], ["Headboard", 64],
        ["Bench", 46], ["Bunk Bed", 69], ["Daybed", 42]
      ]),
      makePrompt("Name a plumbing fixture or pipe component in a home", [
        ["Sink", 86], ["Toilet", 85], ["Bathtub", 82, ["Tub"]], ["Shower", 84, ["Showerhead"]], ["Faucet", 78],
        ["P-Trap", 44], ["Shutoff Valve", 48, ["Valve"]], ["Drain", 74], ["Water Heater", 68], ["Sump Pump", 52],
        ["Bidet", 56], ["Garbage Disposal", 64], ["PVC Pipe", 62, ["PVC"]], ["Copper Pipe", 58], ["PEX", 38],
        ["Flange", 26], ["Wax Ring", 28]
      ]),
      makePrompt("Name an electrical component or fixture in a house", [
        ["Outlet", 86, ["Socket", "Receptacle"]], ["Light Switch", 85, ["Switch"]], ["Circuit Breaker", 76, ["Breaker Box", "Breaker"]], ["Ceiling Fan", 78], ["Chandelier", 68],
        ["GFCI Outlet", 46, ["GFCI"]], ["Dimmer Switch", 58], ["Smoke Detector", 74], ["Thermostat", 71], ["Doorbell", 72],
        ["Junction Box", 36], ["Conduit", 34], ["Romex", 24], ["Recessed Light", 52, ["Can Light"]], ["Sconce", 38]
      ]),
      makePrompt("Name a type of home insulation", [
        ["Fiberglass", 84, ["Fiberglass Batt"]], ["Spray Foam", 76], ["Cellulose", 54], ["Mineral Wool", 44, ["Rockwool"]], ["Foam Board", 58, ["Rigid Foam"]],
        ["Blown-In", 62], ["Reflective", 28, ["Radiant Barrier"]], ["Cotton", 24, ["Denim"]]
      ]),
      makePrompt("Name a type of staircase part", [
        ["Step", 84, ["Tread", "Stair Tread"]], ["Handrail", 82, ["Railing", "Banister"]], ["Riser", 56], ["Baluster", 42, ["Spindle"]], ["Newel Post", 34, ["Newel"]],
        ["Landing", 68], ["Stringer", 28], ["Nosing", 22]
      ]),
      makePrompt("Name a type of residential roof shape", [
        ["Gable", 78, ["Gable Roof"]], ["Hip", 68, ["Hip Roof"]], ["Flat", 82, ["Flat Roof"]], ["Mansard", 44], ["Gambrel", 42, ["Barn Roof"]],
        ["Shed", 56, ["Skillion", "Mono-Pitch"]], ["Butterfly", 32], ["A-Frame", 64], ["Saltbox", 36], ["Sawtooth", 24],
        ["Dome", 48]
      ]),
      makePrompt("Name a type of kitchen countertop material", [
        ["Granite", 86], ["Quartz", 84], ["Marble", 81], ["Laminate", 74, ["Formica"]], ["Butcher Block", 68, ["Wood"]],
        ["Concrete", 58], ["Stainless Steel", 62], ["Soapstone", 42], ["Tile", 64], ["Quartzite", 46],
        ["Corian", 38, ["Solid Surface"]], ["Porcelain", 44]
      ]),
      makePrompt("Name a type of fence used around a house yard", [
        ["Picket Fence", 84, ["White Picket Fence", "Picket"]], ["Chain Link", 82, ["Chain-Link"]], ["Privacy Fence", 76, ["Wood Fence"]], ["Wrought Iron", 68, ["Iron"]], ["Vinyl Fence", 66, ["Vinyl"]],
        ["Split Rail", 54], ["Bamboo", 44], ["Electric Fence", 52], ["Stone Wall", 58], ["Hedge", 48],
        ["Lattice", 36]
      ]),
      makePrompt("Name a type of outdoor residential structure", [
        ["Deck", 86], ["Patio", 85], ["Porch", 84], ["Gazebo", 74], ["Shed", 81],
        ["Pergola", 62], ["Carport", 68], ["Greenhouse", 66], ["Balcony", 76], ["Treehouse", 64],
        ["Pool House", 54], ["Lanai", 32], ["Veranda", 42], ["Portico", 28], ["Pavilion", 48]
      ]),
      makePrompt("Name a type of architectural column order", [
        ["Doric", 78], ["Ionic", 76], ["Corinthian", 74], ["Tuscan", 44], ["Composite", 38]
      ]),
      makePrompt("Name a type of lock or door hardware", [
        ["Deadbolt", 84], ["Doorknob", 86, ["Knob"]], ["Lever Handle", 68, ["Door Handle"]], ["Hinge", 76, ["Hinges"]], ["Padlock", 74],
        ["Smart Lock", 64, ["Keypad Lock"]], ["Chain Lock", 62], ["Latch", 58], ["Strike Plate", 36], ["Peephole", 66],
        ["Doorstop", 61], ["Mortise Lock", 26], ["Escutcheon", 16]
      ]),
      makePrompt("Name a type of paint finish used on house walls", [
        ["Matte", 82, ["Flat"]], ["Eggshell", 78], ["Satin", 76], ["Semi-Gloss", 79], ["Gloss", 74, ["High Gloss"]]
      ]),
      makePrompt("Name a tool used in house framing and carpentry", [
        ["Hammer", 88], ["Saw", 85, ["Circular Saw", "Hand Saw"]], ["Drill", 86, ["Power Drill"]], ["Tape Measure", 84], ["Level", 78, ["Spirit Level"]],
        ["Nail Gun", 74], ["Speed Square", 52, ["Framing Square"]], ["Chisel", 64], ["Stud Finder", 72], ["Sander", 66],
        ["Plumb Bob", 34], ["Chalk Line", 44], ["Miter Saw", 58]
      ]),
      makePrompt("Name a type of multi-family residential building", [
        ["Apartment", 88, ["Apartment Building"]], ["Condominium", 82, ["Condo"]], ["Townhouse", 79, ["Townhome"]], ["Duplex", 76], ["Triplex", 62],
        ["Fourplex", 54, ["Quadplex"]], ["Co-op", 44], ["Tenement", 36], ["Row House", 52]
      ]),
      makePrompt("Name a famous historic house or mansion in the United States", [
        ["The White House", 88, ["White House"]], ["Monticello", 72], ["Mount Vernon", 74], ["Biltmore Estate", 66, ["Biltmore"]], ["Fallingwater", 64],
        ["Hearst Castle", 62], ["Graceland", 76], ["Winchester Mystery House", 58], ["The Breakers", 42], ["Iolani Palace", 34],
        ["Gamble House", 24], ["Robie House", 28]
      ]),
      makePrompt("Name a type of fireplace or hearth fuel/style", [
        ["Wood-Burning", 84, ["Wood"]], ["Gas", 82, ["Natural Gas"]], ["Electric", 78], ["Pellet Stove", 54, ["Pellet"]], ["Propane", 64],
        ["Ethanol", 34, ["Bioethanol"]], ["Coal", 52], ["Chiminea", 38]
      ]),
      makePrompt("Name a type of ceiling design in houses", [
        ["Vaulted Ceiling", 82, ["Vaulted"]], ["Popcorn Ceiling", 78, ["Popcorn"]], ["Tray Ceiling", 64, ["Tray"]], ["Coffered Ceiling", 52, ["Coffered"]], ["Cathedral Ceiling", 72, ["Cathedral"]],
        ["Drop Ceiling", 68, ["Suspended Ceiling"]], ["Beamed Ceiling", 58, ["Exposed Beams"]], ["Flat Ceiling", 74], ["Shed Ceiling", 36], ["Cove Ceiling", 32]
      ]),
      makePrompt("Name a part of a house chimney", [
        ["Flue", 72], ["Damper", 64], ["Firebox", 58], ["Hearth", 74], ["Mantel", 78, ["Mantle"]],
        ["Chimney Cap", 62, ["Cap"]], ["Crown", 34], ["Flashing", 46], ["Ash Dump", 26], ["Smoke Shelf", 22]
      ]),
      makePrompt("Name a type of residential window covering", [
        ["Curtains", 86, ["Drapes"]], ["Blinds", 85, ["Venetian Blinds", "Mini Blinds"]], ["Shutters", 76, ["Plantation Shutters"]], ["Shades", 74, ["Roller Shades", "Roman Shades"]], ["Valance", 42],
        ["Cellular Shades", 46, ["Honeycomb Shades"]], ["Sheers", 48]
      ]),
      makePrompt("Name a type of lawn grass used around houses", [
        ["Kentucky Bluegrass", 78, ["Bluegrass"]], ["Bermuda", 74, ["Bermuda Grass"]], ["Fescue", 66, ["Tall Fescue"]], ["St. Augustine", 58], ["Zoysia", 52],
        ["Ryegrass", 56, ["Perennial Ryegrass"]], ["Crabgrass", 64], ["Bahia", 32], ["Centipede", 34]
      ]),
      makePrompt("Name a type of house foundation waterproofing or drainage feature", [
        ["French Drain", 74], ["Sump Pump", 82], ["Gutter", 78, ["Gutters"]], ["Downspout", 76], ["Weeping Tile", 38],
        ["Vapor Barrier", 54], ["Grading", 48], ["Window Well", 52], ["Swale", 28]
      ]),
      makePrompt("Name a famous architect", [
        ["Frank Lloyd Wright", 86], ["Frank Gehry", 72], ["Zaha Hadid", 64], ["Le Corbusier", 58], ["Ludwig Mies van der Rohe", 52, ["Mies van der Rohe"]],
        ["I. M. Pei", 62], ["Antoni Gaud\u00ed", 66, ["Gaudi"]], ["Walter Gropius", 42], ["Buckminster Fuller", 48], ["Philip Johnson", 38],
        ["Louis Sullivan", 44], ["Renzo Piano", 36], ["Norman Foster", 34], ["Andrea Palladio", 32], ["Christopher Wren", 46]
      ]),
      makePrompt("Name a type of closet or storage feature in a home", [
        ["Walk-In Closet", 86], ["Linen Closet", 78], ["Coat Closet", 76], ["Pantry", 82], ["Reach-In Closet", 54],
        ["Wardrobe", 66], ["Attic", 72], ["Under-Stair Storage", 48], ["Cedar Closet", 38]
      ]),
      makePrompt("Name a type of house porch", [
        ["Front Porch", 86], ["Screened Porch", 78, ["Screened-In Porch"]], ["Wrap-Around Porch", 74, ["Wraparound Porch"]], ["Back Porch", 82], ["Sun Porch", 62],
        ["Sleeping Porch", 32], ["Veranda", 54], ["Portico", 42], ["Stoop", 58]
      ]),
      makePrompt("Name a type of wall framing member in wood-frame houses", [
        ["Stud", 84, ["Wall Stud"]], ["Top Plate", 58], ["Bottom Plate", 56, ["Sole Plate", "Sill Plate"]], ["Header", 62], ["King Stud", 36],
        ["Jack Stud", 38, ["Trimmer Stud"]], ["Cripple Stud", 32], ["Blocking", 44, ["Fire Blocking"]]
      ]),
      makePrompt("Name a type of residential heating system", [
        ["Furnace", 84, ["Forced Air"]], ["Heat Pump", 72], ["Boiler", 68], ["Radiator", 74], ["Space Heater", 76],
        ["Baseboard Heater", 64], ["Radiant Floor Heating", 56, ["In-Floor Heating"]], ["Wood Stove", 66], ["Geothermal", 48], ["Mini-Split", 54, ["Ductless Mini-Split"]]
      ]),
      makePrompt("Name a type of house architectural trim or molding", [
        ["Baseboard", 84, ["Baseboards"]], ["Crown Molding", 82], ["Wainscoting", 64], ["Chair Rail", 62], ["Casing", 48, ["Window Casing", "Door Casing"]],
        ["Quarter Round", 56], ["Shoe Molding", 44], ["Picture Rail", 34], ["Dentil Molding", 28], ["Beadboard", 52]
      ]),
      makePrompt("Name a type of cabinet or drawer hardware", [
        ["Knob", 86, ["Cabinet Knob"]], ["Handle", 84, ["Drawer Pull", "Pull"]], ["Hinge", 78], ["Drawer Slide", 58, ["Slider"]], ["Magnetic Catch", 42],
        ["Lazy Susan", 66], ["Soft-Close Hinge", 52]
      ]),
      makePrompt("Name a type of stone used in home architecture", [
        ["Granite", 86], ["Marble", 85], ["Limestone", 74], ["Slate", 76], ["Sandstone", 72],
        ["Travertine", 54], ["Quartzite", 58], ["Fieldstone", 48], ["Flagstone", 56], ["Basalt", 44],
        ["Bluestone", 42], ["Soapstone", 46]
      ]),
      makePrompt("Name a type of garage configuration", [
        ["Attached Garage", 84], ["Detached Garage", 82], ["Two-Car Garage", 78], ["One-Car Garage", 76], ["Three-Car Garage", 68],
        ["Carport", 72], ["Tandem Garage", 38], ["Tuck-Under Garage", 28]
      ]),
      makePrompt("Name a type of lighting fixture inside a home", [
        ["Chandelier", 84], ["Ceiling Fan Light", 78], ["Lamp", 86, ["Table Lamp", "Floor Lamp"]], ["Recessed Light", 72, ["Can Light"]], ["Pendant Light", 68],
        ["Wall Sconce", 62, ["Sconce"]], ["Track Lighting", 64], ["Flush Mount", 54], ["Under-Cabinet Lighting", 58], ["Vanity Light", 56],
        ["Cove Lighting", 32]
      ]),
      makePrompt("Name a traditional dwelling type from around the world", [
        ["Igloo", 86], ["Tipi", 82, ["Teepee"]], ["Yurt", 76], ["Log Cabin", 84], ["Wigwam", 68],
        ["Adobe", 72], ["Chalet", 66], ["Villa", 74], ["Hacienda", 62], ["Longhouse", 58],
        ["Pagoda", 64], ["Stilt House", 54], ["Rondavel", 22], ["Trullo", 24], ["Dacha", 32]
      ]),
      makePrompt("Name a type of kitchen sink style", [
        ["Farmhouse Sink", 78, ["Apron Sink"]], ["Undermount", 74, ["Undermount Sink"]], ["Drop-In", 72, ["Top-Mount"]], ["Double Basin", 76, ["Double Bowl"]], ["Single Basin", 75],
        ["Bar Sink", 54, ["Prep Sink"]], ["Corner Sink", 44], ["Vessel Sink", 48]
      ]),
      makePrompt("Name a smart home device", [
        ["Smart Thermostat", 84, ["Nest", "Ecobee"]], ["Smart Speaker", 86, ["Alexa", "Google Home"]], ["Video Doorbell", 82, ["Ring"]], ["Smart Lock", 76], ["Smart Light Bulb", 78, ["Philips Hue"]],
        ["Security Camera", 81], ["Robot Vacuum", 79, ["Roomba"]], ["Smart Plug", 72], ["Smart Smoke Detector", 58], ["Smart Blinds", 48]
      ]),
      makePrompt("Name a type of bathroom fixture", [
        ["Toilet", 88], ["Sink", 86], ["Bathtub", 84], ["Shower", 85], ["Vanity", 76],
        ["Bidet", 68], ["Towel Rack", 72, ["Towel Bar"]], ["Medicine Cabinet", 74], ["Exhaust Fan", 66], ["Jacuzzi", 64, ["Whirlpool Tub"]]
      ]),
      makePrompt("Name a type of home hazard or structural issue", [
        ["Mold", 84, ["Black Mold"]], ["Termites", 82], ["Water Damage", 81, ["Leak"]], ["Asbestos", 74], ["Radon", 66],
        ["Lead Paint", 72], ["Foundation Crack", 68], ["Dry Rot", 54], ["Carbon Monoxide", 76], ["Ice Dam", 44]
      ]),
      makePrompt("Name a room or area found in a luxury mansion", [
        ["Home Theater", 82, ["Movie Theater"]], ["Wine Cellar", 78], ["Indoor Pool", 76], ["Gym", 81, ["Home Gym"]], ["Sauna", 72],
        ["Library", 79], ["Ballroom", 68], ["Bowling Alley", 58], ["Panic Room", 54], ["Conservatory", 52],
        ["Billiard Room", 56, ["Game Room"]], ["Butler's Pantry", 46]
      ]),
      makePrompt("Name a type of brick bond pattern in masonry", [
        ["Running Bond", 76, ["Stretcher Bond"]], ["Herringbone", 74], ["Basketweave", 64], ["Flemish Bond", 48], ["English Bond", 46],
        ["Stack Bond", 52], ["Header Bond", 36]
      ])
    ];
  }

  // =========================================================================
  // GENRE 4: MED (Human Bones, Organs, Muscles, Vitamins, Systems — 50 Unique Prompts)
  // =========================================================================
  function buildMedBank() {
    return [
      makePrompt("Name a bone in the human body", [
        ["Femur", 82], ["Skull", 84, ["Cranium"]], ["Rib", 80, ["Ribs"]], ["Spine", 78, ["Vertebrae", "Vertebra"]], ["Humerus", 64],
        ["Tibia", 62], ["Fibula", 58], ["Radius", 56], ["Ulna", 54], ["Pelvis", 68],
        ["Clavicle", 61, ["Collarbone"]], ["Scapula", 52, ["Shoulder Blade"]], ["Patella", 59, ["Kneecap"]], ["Sternum", 55, ["Breastbone"]], ["Mandible", 48, ["Jawbone"]],
        ["Maxilla", 34], ["Coccyx", 42, ["Tailbone"]], ["Sacrum", 36], ["Phalanges", 44], ["Metacarpals", 38],
        ["Metatarsals", 37], ["Carpals", 33], ["Tarsals", 32], ["Zygomatic", 24, ["Cheekbone"]], ["Temporal", 26],
        ["Frontal", 28], ["Occipital", 25], ["Parietal", 23], ["Hyoid", 16], ["Stapes", 19],
        ["Malleus", 17], ["Incus", 17], ["Ethmoid", 12], ["Sphenoid", 13], ["Vomer", 9],
        ["Pisiform", 7], ["Navicular", 11], ["Talus", 15], ["Calcaneus", 18]
      ]),
      makePrompt("Name a major organ in the human body", [
        ["Heart", 86], ["Brain", 85], ["Lungs", 84, ["Lung"]], ["Liver", 81], ["Kidneys", 79, ["Kidney"]],
        ["Stomach", 82], ["Skin", 72], ["Small Intestine", 68, ["Intestines"]], ["Large Intestine", 66, ["Colon"]], ["Pancreas", 64],
        ["Bladder", 69], ["Spleen", 58], ["Gallbladder", 56], ["Esophagus", 54], ["Thyroid", 52],
        ["Appendix", 59], ["Trachea", 49], ["Eyes", 63, ["Eye"]], ["Adrenal Gland", 32, ["Adrenals"]], ["Pituitary Gland", 34],
        ["Thymus", 26], ["Pineal Gland", 24], ["Parathyroid", 18]
      ]),
      makePrompt("Name a skeletal muscle in the human body", [
        ["Biceps", 84, ["Bicep", "Biceps Brachii"]], ["Triceps", 81, ["Tricep", "Triceps Brachii"]], ["Quadriceps", 74, ["Quads"]], ["Hamstrings", 72, ["Hamstring"]], ["Abs", 78, ["Abdominals", "Rectus Abdominis"]],
        ["Pectorals", 71, ["Pecs", "Pectoralis Major"]], ["Deltoid", 64, ["Deltoids"]], ["Gluteus Maximus", 68, ["Glutes"]], ["Latissimus Dorsi", 54, ["Lats"]], ["Trapezius", 56, ["Traps"]],
        ["Gastrocnemius", 44, ["Calf"]], ["Soleus", 28], ["Obliques", 49], ["Biceps Femoris", 26], ["Rectus Femoris", 24],
        ["Sartorius", 22], ["Sternocleidomastoid", 19], ["Masseter", 21], ["Diaphragm", 52], ["Psoas", 18],
        ["Tibialis Anterior", 16], ["Teres Major", 12]
      ]),
      makePrompt("Name a vitamin essential for human health", [
        ["Vitamin C", 85], ["Vitamin D", 84], ["Vitamin A", 81], ["Vitamin B12", 76], ["Vitamin E", 74],
        ["Vitamin K", 68], ["Vitamin B6", 62], ["Vitamin B1", 46, ["Thiamine"]], ["Vitamin B2", 44, ["Riboflavin"]], ["Vitamin B3", 48, ["Niacin"]],
        ["Vitamin B9", 42, ["Folate", "Folic Acid"]], ["Vitamin B7", 45, ["Biotin"]], ["Vitamin B5", 29, ["Pantothenic Acid"]]
      ]),
      makePrompt("Name a chamber, valve, or major vessel of the human heart", [
        ["Left Ventricle", 72], ["Right Ventricle", 71], ["Left Atrium", 69], ["Right Atrium", 68], ["Aorta", 76],
        ["Vena Cava", 56, ["Superior Vena Cava", "Inferior Vena Cava"]], ["Pulmonary Artery", 58], ["Pulmonary Vein", 54], ["Mitral Valve", 44, ["Bicuspid Valve"]], ["Tricuspid Valve", 42],
        ["Aortic Valve", 46], ["Pulmonary Valve", 41], ["Coronary Artery", 48], ["Septum", 38], ["SA Node", 24, ["Sinoatrial Node"]],
        ["AV Node", 19], ["Purkinje Fibers", 14]
      ]),
      makePrompt("Name a lobe or major anatomical region of the human brain", [
        ["Frontal Lobe", 78], ["Temporal Lobe", 71], ["Parietal Lobe", 69], ["Occipital Lobe", 72], ["Cerebellum", 68],
        ["Brainstem", 64], ["Cerebrum", 61], ["Hippocampus", 52], ["Amygdala", 49], ["Hypothalamus", 48],
        ["Thalamus", 44], ["Medulla Oblongata", 42, ["Medulla"]], ["Pons", 34], ["Corpus Callosum", 36], ["Midbrain", 29],
        ["Basal Ganglia", 24], ["Broca's Area", 21], ["Insula", 14]
      ]),
      makePrompt("Name a human blood type (ABO & Rh system)", [
        ["O Positive", 82, ["O+"]], ["O Negative", 79, ["O-"]], ["A Positive", 76, ["A+"]], ["A Negative", 71, ["A-"]], ["B Positive", 72, ["B+"]],
        ["B Negative", 66, ["B-"]], ["AB Positive", 69, ["AB+"]], ["AB Negative", 61, ["AB-"]]
      ]),
      makePrompt("Name a cranial nerve in the human nervous system", [
        ["Optic Nerve", 74, ["CN II", "Optic"]], ["Olfactory Nerve", 68, ["CN I", "Olfactory"]], ["Vagus Nerve", 64, ["CN X", "Vagus"]], ["Facial Nerve", 52, ["CN VII", "Facial"]], ["Trigeminal Nerve", 46, ["CN V", "Trigeminal"]],
        ["Oculomotor Nerve", 38, ["CN III", "Oculomotor"]], ["Vestibulocochlear Nerve", 34, ["CN VIII", "Auditory Nerve"]], ["Glossopharyngeal Nerve", 24, ["CN IX"]], ["Hypoglossal Nerve", 26, ["CN XII"]], ["Accessory Nerve", 22, ["CN XI", "Spinal Accessory"]],
        ["Abducens Nerve", 19, ["CN VI"]], ["Trochlear Nerve", 17, ["CN IV"]]
      ]),
      makePrompt("Name an organ system of the human body", [
        ["Nervous System", 84], ["Digestive System", 82], ["Respiratory System", 81], ["Circulatory System", 79, ["Cardiovascular System"]], ["Skeletal System", 78],
        ["Muscular System", 76], ["Immune System", 74], ["Endocrine System", 58], ["Urinary System", 62, ["Excretory System"]], ["Reproductive System", 68],
        ["Integumentary System", 44], ["Lymphatic System", 48]
      ]),
      makePrompt("Name a type of blood cell or blood component", [
        ["Red Blood Cell", 86, ["Red Blood Cells", "Erythrocyte"]], ["White Blood Cell", 85, ["White Blood Cells", "Leukocyte"]], ["Platelet", 78, ["Platelets", "Thrombocyte"]], ["Plasma", 76], ["Neutrophil", 38],
        ["Lymphocyte", 44], ["Monocyte", 32], ["Eosinophil", 26], ["Basophil", 24], ["Macrophage", 42],
        ["T Cell", 48], ["B Cell", 46]
      ]),
      makePrompt("Name a hormone produced by the human body", [
        ["Adrenaline", 84, ["Epinephrine"]], ["Insulin", 82], ["Testosterone", 79], ["Estrogen", 78], ["Dopamine", 76],
        ["Serotonin", 74], ["Melatonin", 72], ["Cortisol", 64], ["Oxytocin", 62], ["Progesterone", 54],
        ["Glucagon", 44], ["Thyroxine", 38, ["T4"]], ["Growth Hormone", 56, ["HGH"]], ["Aldosterone", 26], ["Leptin", 28],
        ["Ghrelin", 24], ["Calcitonin", 21]
      ]),
      makePrompt("Name an anatomical part of the human eye", [
        ["Pupil", 86], ["Iris", 84], ["Cornea", 78], ["Retina", 79], ["Lens", 74],
        ["Optic Nerve", 72], ["Sclera", 52], ["Eyelid", 76], ["Macula", 36], ["Fovea", 28],
        ["Vitreous Humor", 34], ["Aqueous Humor", 31], ["Choroid", 24], ["Conjunctiva", 38], ["Ciliary Body", 19]
      ]),
      makePrompt("Name an anatomical part of the human ear", [
        ["Eardrum", 86, ["Tympanic Membrane"]], ["Cochlea", 72], ["Ear Canal", 78], ["Earlobe", 81], ["Stapes", 52, ["Stirrup"]],
        ["Malleus", 48, ["Hammer"]], ["Incus", 46, ["Anvil"]], ["Eustachian Tube", 54], ["Semicircular Canals", 44], ["Pinna", 34, ["Auricle"]],
        ["Vestibule", 26], ["Organ of Corti", 18]
      ]),
      makePrompt("Name a type of human tooth", [
        ["Molar", 86, ["Molars"]], ["Incisor", 78, ["Incisors"]], ["Canine", 82, ["Canines", "Cuspid"]], ["Premolar", 64, ["Premolars", "Bicuspid"]], ["Wisdom Tooth", 79, ["Third Molar"]]
      ]),
      makePrompt("Name a bone in the human skull (cranium or face)", [
        ["Mandible", 74, ["Jawbone"]], ["Maxilla", 58], ["Frontal", 64], ["Temporal", 61], ["Parietal", 56],
        ["Occipital", 59], ["Zygomatic", 48, ["Cheekbone"]], ["Nasal", 54], ["Sphenoid", 34], ["Ethmoid", 31],
        ["Vomer", 24], ["Lacrimal", 26], ["Palatine", 22]
      ]),
      makePrompt("Name a carpal bone in the human wrist", [
        ["Scaphoid", 62], ["Lunate", 48], ["Pisiform", 44], ["Triquetrum", 36], ["Hamate", 42],
        ["Capitate", 41], ["Trapezium", 38], ["Trapezoid", 34]
      ]),
      makePrompt("Name a tarsal bone in the human foot/ankle", [
        ["Calcaneus", 66, ["Heel Bone"]], ["Talus", 62], ["Navicular", 48], ["Cuboid", 46], ["Medial Cuneiform", 32, ["Cuneiform"]],
        ["Intermediate Cuneiform", 26], ["Lateral Cuneiform", 28]
      ]),
      makePrompt("Name an essential dietary mineral for humans", [
        ["Calcium", 86], ["Iron", 85], ["Potassium", 82], ["Sodium", 81], ["Magnesium", 78],
        ["Zinc", 76], ["Phosphorus", 62], ["Iodine", 64], ["Copper", 54], ["Selenium", 46],
        ["Manganese", 38], ["Chromium", 32], ["Molybdenum", 22], ["Fluoride", 58], ["Chloride", 48]
      ]),
      makePrompt("Name an organelle inside a eukaryotic human cell", [
        ["Nucleus", 88], ["Mitochondria", 86, ["Mitochondrion"]], ["Ribosome", 78, ["Ribosomes"]], ["Cell Membrane", 82, ["Plasma Membrane"]], ["Cytoplasm", 79],
        ["Golgi Apparatus", 68, ["Golgi Body"]], ["Endoplasmic Reticulum", 66, ["Rough ER", "Smooth ER"]], ["Lysosome", 64], ["Vacuole", 62], ["Peroxisome", 36],
        ["Centrosome", 38], ["Centriole", 42], ["Nucleolus", 54], ["Cytoskeleton", 46]
      ]),
      makePrompt("Name a nitrogenous base found in DNA or RNA", [
        ["Adenine", 84], ["Thymine", 82], ["Cytosine", 81], ["Guanine", 80], ["Uracil", 72]
      ]),
      makePrompt("Name one of the 20 standard amino acids", [
        ["Glycine", 68], ["Alanine", 64], ["Tryptophan", 74], ["Lysine", 66], ["Leucine", 58],
        ["Valine", 54], ["Glutamine", 62], ["Tyrosine", 56], ["Cysteine", 52], ["Methionine", 51],
        ["Proline", 48], ["Serine", 49], ["Arginine", 55], ["Histidine", 46], ["Phenylalanine", 53],
        ["Isoleucine", 44], ["Threonine", 41], ["Aspartate", 36, ["Aspartic Acid"]], ["Glutamate", 42, ["Glutamic Acid"]], ["Asparagine", 34]
      ]),
      makePrompt("Name a medical imaging technique used in hospitals", [
        ["X-Ray", 88], ["MRI", 86, ["Magnetic Resonance Imaging"]], ["CT Scan", 84, ["CAT Scan"]], ["Ultrasound", 82, ["Sonogram"]], ["PET Scan", 66],
        ["Mammogram", 64], ["Fluoroscopy", 34], ["DEXA Scan", 28]
      ]),
      makePrompt("Name a medical specialty or type of physician", [
        ["Cardiologist", 84], ["Neurologist", 82], ["Pediatrician", 85], ["Dermatologist", 83], ["Surgeon", 86],
        ["Oncologist", 76], ["Psychiatrist", 79], ["Radiologist", 72], ["Anesthesiologist", 74], ["Orthopedist", 68, ["Orthopedic Surgeon"]],
        ["Ophthalmologist", 64], ["Gastroenterologist", 62], ["Endocrinologist", 54], ["Nephrologist", 46], ["Urologist", 66],
        ["Pulmonologist", 52], ["Hematologist", 44], ["Pathologist", 58], ["Otolaryngologist", 34, ["ENT"]], ["Rheumatologist", 38]
      ]),
      makePrompt("Name a major artery in the human body", [
        ["Aorta", 86], ["Carotid Artery", 78, ["Carotid"]], ["Femoral Artery", 74, ["Femoral"]], ["Coronary Artery", 76], ["Pulmonary Artery", 72],
        ["Brachial Artery", 56], ["Radial Artery", 62], ["Subclavian Artery", 44], ["Renal Artery", 52], ["Iliac Artery", 42],
        ["Mesenteric Artery", 28], ["Popliteal Artery", 26], ["Ulnar Artery", 46]
      ]),
      makePrompt("Name a major vein in the human body", [
        ["Jugular Vein", 82, ["Jugular"]], ["Vena Cava", 78, ["Superior Vena Cava", "Inferior Vena Cava"]], ["Pulmonary Vein", 72], ["Femoral Vein", 64], ["Saphenous Vein", 42],
        ["Renal Vein", 52], ["Portal Vein", 48, ["Hepatic Portal Vein"]], ["Subclavian Vein", 44], ["Basilic Vein", 28], ["Cephalic Vein", 31]
      ]),
      makePrompt("Name a section of the human vertebral column (spine)", [
        ["Cervical", 78, ["Cervical Spine"]], ["Thoracic", 74, ["Thoracic Spine"]], ["Lumbar", 82, ["Lumbar Spine"]], ["Sacrum", 68, ["Sacral"]], ["Coccyx", 72, ["Coccygeal", "Tailbone"]]
      ]),
      makePrompt("Name a section of the human small intestine", [
        ["Duodenum", 74], ["Jejunum", 66], ["Ileum", 68]
      ]),
      makePrompt("Name a section of the human large intestine (colon)", [
        ["Cecum", 52], ["Ascending Colon", 68], ["Transverse Colon", 66], ["Descending Colon", 67], ["Sigmoid Colon", 58],
        ["Rectum", 78], ["Appendix", 72]
      ]),
      makePrompt("Name a layer of human skin", [
        ["Epidermis", 86], ["Dermis", 84], ["Hypodermis", 68, ["Subcutaneous Tissue", "Subcutis"]]
      ]),
      makePrompt("Name a sense organ or special human sense", [
        ["Sight", 86, ["Vision", "Eyes"]], ["Hearing", 85, ["Ears"]], ["Smell", 84, ["Olfaction", "Nose"]], ["Taste", 83, ["Gustation", "Tongue"]], ["Touch", 82, ["Skin"]],
        ["Balance", 58, ["Equilibrioception"]], ["Proprioception", 36]
      ]),
      makePrompt("Name a class of antibody (immunoglobulin) in humans", [
        ["IgG", 72], ["IgA", 64], ["IgM", 62], ["IgE", 58], ["IgD", 44]
      ]),
      makePrompt("Name a type of joint in the human skeletal system", [
        ["Ball and Socket", 82, ["Ball-and-Socket"]], ["Hinge Joint", 80, ["Hinge"]], ["Pivot Joint", 68, ["Pivot"]], ["Saddle Joint", 56, ["Saddle"]], ["Gliding Joint", 48, ["Plane Joint"]],
        ["Condyloid Joint", 36], ["Suture", 42]
      ]),
      makePrompt("Name a hormone secreted by the pituitary gland", [
        ["Growth Hormone", 78, ["GH"]], ["Oxytocin", 72], ["Prolactin", 62], ["TSH", 54, ["Thyroid-Stimulating Hormone"]], ["ACTH", 44],
        ["FSH", 48], ["LH", 46, ["Luteinizing Hormone"]], ["ADH", 52, ["Vasopressin"]]
      ]),
      makePrompt("Name a neurotransmitter in the human nervous system", [
        ["Dopamine", 86], ["Serotonin", 84], ["Adrenaline", 78, ["Epinephrine"]], ["Norepinephrine", 64, ["Noradrenaline"]], ["Acetylcholine", 62],
        ["GABA", 58], ["Glutamate", 54], ["Endorphin", 72, ["Endorphins"]], ["Histamine", 56], ["Glycine", 38]
      ]),
      makePrompt("Name a common diagnostic blood test", [
        ["CBC", 76, ["Complete Blood Count"]], ["Basic Metabolic Panel", 58, ["BMP"]], ["Comprehensive Metabolic Panel", 54, ["CMP"]], ["Lipid Panel", 64, ["Cholesterol"]], ["A1C", 72, ["Hemoglobin A1C"]],
        ["TSH", 56, ["Thyroid Panel"]], ["Blood Glucose", 78, ["Glucose"]], ["Troponin", 38], ["D-Dimer", 32], ["CRP", 34, ["C-Reactive Protein"]]
      ]),
      makePrompt("Name a part of the human respiratory tract", [
        ["Lungs", 88], ["Trachea", 82, ["Windpipe"]], ["Bronchi", 74, ["Bronchus"]], ["Bronchioles", 66], ["Alveoli", 72],
        ["Larynx", 76, ["Voice Box"]], ["Pharynx", 68, ["Throat"]], ["Diaphragm", 78], ["Epiglottis", 58], ["Nasal Cavity", 71, ["Nose"]]
      ]),
      makePrompt("Name a gland in the human endocrine system", [
        ["Thyroid", 84, ["Thyroid Gland"]], ["Pituitary Gland", 82, ["Pituitary"]], ["Adrenal Gland", 78, ["Adrenals"]], ["Pancreas", 80], ["Pineal Gland", 66],
        ["Hypothalamus", 72], ["Parathyroid", 58], ["Thymus", 56], ["Ovaries", 68], ["Testes", 67]
      ]),
      makePrompt("Name a stage of mitosis or cell division", [
        ["Prophase", 82], ["Metaphase", 81], ["Anaphase", 80], ["Telophase", 79], ["Interphase", 74],
        ["Cytokinesis", 72], ["Prometaphase", 36]
      ]),
      makePrompt("Name a type of human tissue", [
        ["Muscle Tissue", 82, ["Muscle"]], ["Nervous Tissue", 80, ["Nerve"]], ["Connective Tissue", 78, ["Connective"]], ["Epithelial Tissue", 74, ["Epithelial"]], ["Bone", 68],
        ["Blood", 72], ["Cartilage", 66], ["Adipose Tissue", 54, ["Fat"]]
      ]),
      makePrompt("Name a vital sign routinely measured in a clinic", [
        ["Heart Rate", 86, ["Pulse"]], ["Blood Pressure", 88], ["Temperature", 85, ["Body Temperature"]], ["Respiratory Rate", 74, ["Breathing Rate"]], ["Oxygen Saturation", 72, ["SpO2", "Pulse Oximetry"]]
      ]),
      makePrompt("Name a bone in the human arm or hand", [
        ["Humerus", 82], ["Radius", 80], ["Ulna", 78], ["Phalanges", 68], ["Metacarpals", 64],
        ["Carpals", 62], ["Scaphoid", 36], ["Pisiform", 24], ["Lunate", 28], ["Hamate", 26]
      ]),
      makePrompt("Name a bone in the human leg or foot", [
        ["Femur", 86], ["Tibia", 82], ["Fibula", 80], ["Patella", 78, ["Kneecap"]], ["Metatarsals", 64],
        ["Tarsals", 62], ["Phalanges", 66], ["Calcaneus", 44, ["Heel Bone"]], ["Talus", 38], ["Navicular", 32]
      ]),
      makePrompt("Name a rotator cuff muscle in the shoulder", [
        ["Supraspinatus", 64], ["Infraspinatus", 62], ["Teres Minor", 58], ["Subscapularis", 56]
      ]),
      makePrompt("Name a quadriceps muscle in the thigh", [
        ["Rectus Femoris", 66], ["Vastus Lateralis", 62], ["Vastus Medialis", 61], ["Vastus Intermedius", 54]
      ]),
      makePrompt("Name a hamstring muscle in the back of the thigh", [
        ["Biceps Femoris", 68], ["Semitendinosus", 56], ["Semimembranosus", 54]
      ]),
      makePrompt("Name a structure of the human kidney or nephron", [
        ["Nephron", 74], ["Glomerulus", 64], ["Bowman's Capsule", 58], ["Loop of Henle", 62], ["Renal Cortex", 54],
        ["Renal Medulla", 52], ["Ureter", 68], ["Collecting Duct", 48], ["Renal Pelvis", 44]
      ]),
      makePrompt("Name a type of human leukocyte (white blood cell)", [
        ["Neutrophil", 68], ["Lymphocyte", 72], ["Monocyte", 62], ["Eosinophil", 56], ["Basophil", 54],
        ["Macrophage", 64]
      ]),
      makePrompt("Name a membrane layer (meninges) surrounding the brain", [
        ["Dura Mater", 74], ["Arachnoid Mater", 66, ["Arachnoid"]], ["Pia Mater", 68]
      ]),
      makePrompt("Name a region of the human stomach", [
        ["Fundus", 62], ["Body", 64], ["Antrum", 48, ["Pyloric Antrum"]], ["Cardia", 52], ["Pylorus", 58]
      ]),
      makePrompt("Name a bone of the pelvic girdle", [
        ["Ilium", 68], ["Ischium", 64], ["Pubis", 66], ["Sacrum", 62], ["Coccyx", 60]
      ])
    ];
  }

  // =========================================================================
  // GENRE 5: RANDOM (Animals, Mythology, Sports, Board/Video Games, Nature — 50 Unique Prompts)
  // =========================================================================
  function buildRandomBank() {
    return [
      makePrompt("Name a chess piece", [
        ["Pawn", 85], ["King", 84], ["Queen", 83], ["Knight", 78, ["Horse"]], ["Rook", 76, ["Castle"]],
        ["Bishop", 74]
      ]),
      makePrompt("Name a Greek Olympian god or goddess", [
        ["Zeus", 86], ["Poseidon", 81], ["Hades", 79], ["Athena", 78], ["Apollo", 75],
        ["Ares", 72], ["Aphrodite", 74], ["Artemis", 69], ["Hermes", 68], ["Hera", 66],
        ["Hephaestus", 54], ["Dionysus", 58], ["Demeter", 52], ["Hestia", 41]
      ]),
      makePrompt("Name a moon in our Solar System", [
        ["The Moon", 86, ["Moon", "Luna"]], ["Titan", 68], ["Europa", 64], ["Io", 56], ["Ganymede", 54],
        ["Callisto", 48], ["Enceladus", 46], ["Phobos", 42], ["Deimos", 39], ["Triton", 41],
        ["Charon", 38], ["Rhea", 24], ["Iapetus", 21], ["Mimas", 26], ["Oberon", 19],
        ["Titania", 22], ["Miranda", 18], ["Hyperion", 14], ["Amalthea", 11]
      ]),
      makePrompt("Name a species of big cat (Felidae)", [
        ["Lion", 86], ["Tiger", 85], ["Cheetah", 81], ["Leopard", 76], ["Jaguar", 74],
        ["Panther", 71, ["Black Panther"]], ["Cougar", 66, ["Mountain Lion", "Puma"]], ["Snow Leopard", 58], ["Lynx", 49], ["Bobcat", 52],
        ["Ocelot", 44], ["Clouded Leopard", 32], ["Caracal", 29], ["Serval", 26], ["Margay", 14],
        ["Pallas's Cat", 16, ["Manul"]]
      ]),
      makePrompt("Name an Olympic sport", [
        ["Swimming", 84], ["Basketball", 82], ["Soccer", 81, ["Football"]], ["Gymnastics", 79], ["Track and Field", 78, ["Athletics", "Running", "Sprinting"]],
        ["Tennis", 76], ["Volleyball", 74], ["Boxing", 71], ["Wrestling", 68], ["Fencing", 61],
        ["Archery", 63], ["Cycling", 66], ["Rowing", 54], ["Diving", 64], ["Weightlifting", 62],
        ["Judo", 52], ["Taekwondo", 51], ["Table Tennis", 56, ["Ping Pong"]], ["Badminton", 55], ["Skiing", 69],
        ["Figure Skating", 67], ["Ice Hockey", 65, ["Hockey"]], ["Curling", 48], ["Water Polo", 44], ["Handball", 39],
        ["Equestrian", 38], ["Triathlon", 43], ["Pentathlon", 28, ["Modern Pentathlon"]], ["Biathlon", 26], ["Speed Skating", 42]
      ]),
      makePrompt("Name a fruit that grows on a tree", [
        ["Apple", 86], ["Orange", 84], ["Banana", 82], ["Peach", 76], ["Pear", 74],
        ["Cherry", 75], ["Mango", 72], ["Lemon", 78], ["Lime", 73], ["Plum", 64],
        ["Avocado", 61], ["Coconut", 66], ["Apricot", 54], ["Fig", 48], ["Pomegranate", 52],
        ["Grapefruit", 56], ["Nectarine", 51], ["Olive", 46], ["Papaya", 49], ["Guava", 39],
        ["Persimmon", 29], ["Lychee", 34], ["Quince", 16], ["Durian", 31], ["Jackfruit", 28],
        ["Loquat", 12]
      ]),
      makePrompt("Name a classic board game", [
        ["Monopoly", 86], ["Chess", 84], ["Checkers", 82], ["Scrabble", 78], ["Clue", 74, ["Cluedo"]],
        ["Risk", 71], ["Battleship", 72], ["Candy Land", 69], ["Sorry!", 66, ["Sorry"]], ["The Game of Life", 68, ["Life"]],
        ["Catan", 62, ["Settlers of Catan"]], ["Ticket to Ride", 51], ["Uno", 64], ["Connect Four", 67, ["Connect 4"]], ["Backgammon", 48],
        ["Trivial Pursuit", 49], ["Pictionary", 54], ["Operation", 58], ["Yahtzee", 56], ["Pandemic", 36],
        ["Carcassonne", 29], ["Go", 41], ["Mahjong", 44], ["Stratego", 31], ["Othello", 28],
        ["Azul", 22], ["Terraforming Mars", 16]
      ]),
      makePrompt("Name a reptile", [
        ["Snake", 85], ["Turtle", 83], ["Alligator", 81], ["Crocodile", 80], ["Lizard", 79],
        ["Gecko", 68], ["Chameleon", 71], ["Iguana", 69], ["Tortoise", 66], ["Komodo Dragon", 58],
        ["Python", 64], ["Cobra", 63], ["Rattlesnake", 61], ["Boa Constrictor", 52], ["Bearded Dragon", 54],
        ["Monitor Lizard", 42], ["Anole", 31], ["Skink", 28], ["Gila Monster", 26], ["Caiman", 24],
        ["Gharial", 16], ["Tuatara", 12], ["Basilisk", 19]
      ]),
      makePrompt("Name a Norse god or goddess", [
        ["Thor", 86], ["Odin", 84], ["Loki", 85], ["Freya", 72, ["Freyja"]], ["Frigg", 54, ["Frigga"]],
        ["Heimdall", 64], ["Baldur", 58, ["Baldr"]], ["Tyr", 52], ["Hel", 56], ["Freyr", 42],
        ["Sif", 48], ["Skadi", 32], ["Njord", 28], ["Bragi", 24], ["Idunn", 26]
      ]),
      makePrompt("Name a Roman god or goddess", [
        ["Jupiter", 84], ["Mars", 83], ["Venus", 82], ["Neptune", 81], ["Mercury", 78],
        ["Pluto", 76], ["Apollo", 74], ["Diana", 68], ["Minerva", 66], ["Juno", 64],
        ["Vulcan", 58], ["Bacchus", 54], ["Ceres", 48], ["Vesta", 44], ["Janus", 46],
        ["Saturn", 62]
      ]),
      makePrompt("Name a species of shark", [
        ["Great White Shark", 86, ["Great White"]], ["Hammerhead Shark", 82, ["Hammerhead"]], ["Tiger Shark", 76], ["Bull Shark", 74], ["Whale Shark", 72],
        ["Mako Shark", 64, ["Mako"]], ["Nurse Shark", 58], ["Goblin Shark", 52], ["Basking Shark", 48], ["Thresher Shark", 44],
        ["Lemon Shark", 46], ["Blacktip Reef Shark", 42, ["Blacktip"]], ["Greenland Shark", 38], ["Cookiecutter Shark", 28], ["Sawshark", 31],
        ["Wobbegong", 22]
      ]),
      makePrompt("Name a flightless bird", [
        ["Penguin", 88], ["Ostrich", 86], ["Emu", 81], ["Kiwi", 78], ["Cassowary", 62],
        ["Dodo", 74], ["Rhea", 48], ["Kakapo", 34], ["Weka", 18], ["Takahe", 16]
      ]),
      makePrompt("Name a dinosaur species", [
        ["Tyrannosaurus Rex", 88, ["T-Rex", "T. Rex"]], ["Triceratops", 84], ["Velociraptor", 82], ["Stegosaurus", 81], ["Brachiosaurus", 76],
        ["Brontosaurus", 74], ["Pterodactyl", 72, ["Pteranodon"]], ["Ankylosaurus", 64], ["Spinosaurus", 68], ["Diplodocus", 58],
        ["Allosaurus", 54], ["Parasaurolophus", 46], ["Iguanodon", 44], ["Pachycephalosaurus", 42], ["Deinonychus", 28],
        ["Carnotaurus", 36]
      ]),
      makePrompt("Name a breed of dog", [
        ["Golden Retriever", 86], ["Labrador Retriever", 85, ["Labrador", "Lab"]], ["German Shepherd", 84], ["Poodle", 81], ["Bulldog", 82],
        ["Beagle", 78], ["Chihuahua", 79], ["Pug", 77], ["Siberian Husky", 76, ["Husky"]], ["Rottweiler", 74],
        ["Dachshund", 72, ["Wiener Dog"]], ["Corgi", 71, ["Pembroke Welsh Corgi"]], ["Boxer", 68], ["Doberman", 66], ["Shih Tzu", 64],
        ["Border Collie", 62], ["Great Dane", 69], ["Dalmatian", 73], ["Australian Shepherd", 58], ["Basset Hound", 52],
        ["Samoyed", 44], ["Akita", 46], ["Basenji", 26], ["Xoloitzcuintli", 18]
      ]),
      makePrompt("Name a breed of domestic cat", [
        ["Siamese", 84], ["Persian", 82], ["Maine Coon", 78], ["Sphynx", 76, ["Hairless Cat"]], ["Bengal", 72],
        ["Ragdoll", 68], ["British Shorthair", 64], ["Scottish Fold", 62], ["Abyssinian", 48], ["Russian Blue", 54],
        ["Calico", 66], ["Tabby", 74], ["Birman", 36], ["Burmese", 42], ["Norwegian Forest Cat", 44],
        ["Munchkin", 52], ["Chartreux", 22], ["Korat", 18]
      ]),
      makePrompt("Name a video game console", [
        ["PlayStation 5", 84, ["PS5", "PlayStation"]], ["Xbox Series X", 82, ["Xbox"]], ["Nintendo Switch", 86, ["Switch"]], ["PlayStation 4", 81, ["PS4"]], ["PlayStation 2", 79, ["PS2"]],
        ["Nintendo Wii", 78, ["Wii"]], ["Nintendo 64", 74, ["N64"]], ["GameCube", 71], ["Game Boy", 76], ["Nintendo DS", 75, ["DS"]],
        ["Xbox 360", 77], ["SNES", 68, ["Super Nintendo"]], ["NES", 69], ["Sega Genesis", 64], ["PlayStation 3", 73, ["PS3"]],
        ["PSP", 61], ["PS Vita", 48], ["Sega Dreamcast", 52, ["Dreamcast"]], ["Atari 2600", 58, ["Atari"]], ["Steam Deck", 62],
        ["Wii U", 56], ["Neo Geo", 26], ["TurboGrafx-16", 19]
      ]),
      makePrompt("Name a card game played with a standard 52-card deck", [
        ["Poker", 88, ["Texas Hold'em"]], ["Blackjack", 86, ["21"]], ["Go Fish", 84], ["Solitaire", 82], ["War", 81],
        ["Crazy Eights", 72], ["Hearts", 68], ["Spades", 71], ["Rummy", 74, ["Gin Rummy"]], ["Bridge", 64],
        ["Euchre", 54], ["Old Maid", 69], ["Slapjack", 62], ["Egyptian Ratscrew", 44], ["Cribbage", 48],
        ["Baccarat", 46]
      ]),
      makePrompt("Name a superhero in Marvel Comics", [
        ["Spider-Man", 88, ["Spiderman"]], ["Iron Man", 86], ["Captain America", 85], ["Thor", 84], ["Hulk", 83],
        ["Black Widow", 78], ["Wolverine", 79], ["Deadpool", 81], ["Black Panther", 77], ["Doctor Strange", 74],
        ["Ant-Man", 71], ["Scarlet Witch", 68], ["Hawkeye", 72], ["Daredevil", 64], ["Punisher", 58],
        ["Storm", 62], ["Cyclops", 59], ["Silver Surfer", 52], ["Moon Knight", 54], ["Ghost Rider", 56],
        ["Luke Cage", 48], ["Jessica Jones", 46], ["Squirrel Girl", 34], ["Beta Ray Bill", 24]
      ]),
      makePrompt("Name a superhero in DC Comics", [
        ["Batman", 88], ["Superman", 87], ["Wonder Woman", 85], ["The Flash", 82, ["Flash"]], ["Aquaman", 79],
        ["Green Lantern", 78], ["Cyborg", 74], ["Robin", 76], ["Nightwing", 62], ["Batgirl", 68],
        ["Supergirl", 71], ["Shazam", 64], ["Green Arrow", 66], ["Martian Manhunter", 54], ["Hawkman", 48],
        ["Hawkgirl", 49], ["Zatanna", 42], ["John Constantine", 44, ["Constantine"]], ["Blue Beetle", 46], ["Booster Gold", 28]
      ]),
      makePrompt("Name a constellation in the night sky", [
        ["Orion", 84], ["Ursa Major", 78, ["Big Dipper"]], ["Ursa Minor", 74, ["Little Dipper"]], ["Cassiopeia", 66], ["Scorpius", 72, ["Scorpio"]],
        ["Leo", 76], ["Taurus", 75], ["Gemini", 73], ["Andromeda", 64], ["Pegasus", 62],
        ["Draco", 54], ["Cygnus", 48], ["Lyra", 46], ["Perseus", 52], ["Aquarius", 68],
        ["Pisces", 67], ["Virgo", 69], ["Libra", 65], ["Sagittarius", 71], ["Capricornus", 63],
        ["Aries", 70], ["Cancer", 61], ["Canis Major", 56], ["Centaurus", 44], ["Crux", 36, ["Southern Cross"]]
      ]),
      makePrompt("Name a breed of horse", [
        ["Arabian", 82], ["Thoroughbred", 81], ["Quarter Horse", 74], ["Clydesdale", 78], ["Mustang", 79],
        ["Appaloosa", 64], ["Palomino", 68], ["Pinto", 62], ["Shetland Pony", 72], ["Friesian", 54],
        ["Morgan", 48], ["Andalusian", 46], ["Belgian", 44], ["Percheron", 38], ["Lipizzaner", 36],
        ["Akhal-Teke", 22]
      ]),
      makePrompt("Name a type of whale or dolphin (cetacean)", [
        ["Blue Whale", 86], ["Orca", 84, ["Killer Whale"]], ["Humpback Whale", 81, ["Humpback"]], ["Sperm Whale", 78], ["Beluga Whale", 76, ["Beluga"]],
        ["Narwhal", 74], ["Bottlenose Dolphin", 79, ["Dolphin"]], ["Gray Whale", 64], ["Fin Whale", 54], ["Minke Whale", 48],
        ["Right Whale", 52], ["Pilot Whale", 44], ["Bowhead Whale", 38], ["Porpoise", 62], ["Vaquita", 26]
      ]),
      makePrompt("Name a type of bear", [
        ["Polar Bear", 88], ["Grizzly Bear", 86, ["Grizzly"]], ["Black Bear", 84, ["American Black Bear"]], ["Giant Panda", 82, ["Panda"]], ["Brown Bear", 81],
        ["Kodiak Bear", 62], ["Sun Bear", 54], ["Sloth Bear", 48], ["Spectacled Bear", 36], ["Asiatic Black Bear", 34, ["Moon Bear"]]
      ]),
      makePrompt("Name a martial art", [
        ["Karate", 88], ["Judo", 82], ["Taekwondo", 84], ["Kung Fu", 85], ["Boxing", 81],
        ["Jiu-Jitsu", 78, ["Brazilian Jiu-Jitsu", "BJJ"]], ["Muay Thai", 74], ["Wrestling", 79], ["Kickboxing", 76], ["Aikido", 62],
        ["Krav Maga", 58], ["Capoeira", 54], ["Sumo", 68], ["Fencing", 64], ["Wing Chun", 48],
        ["Kendo", 46], ["Sambo", 34], ["Savate", 24]
      ]),
      makePrompt("Name a dance style", [
        ["Ballet", 86], ["Hip Hop", 84], ["Salsa", 81], ["Tango", 79], ["Waltz", 78],
        ["Tap", 76, ["Tap Dance"]], ["Jazz", 74], ["Breakdancing", 75, ["Breaking"]], ["Swing", 68], ["Flamenco", 62],
        ["Cha-Cha", 64], ["Foxtrot", 58], ["Polka", 61], ["Rumba", 54], ["Samba", 56],
        ["Merengue", 46], ["Bachata", 48], ["Krumping", 38], ["Kathak", 22]
      ]),
      makePrompt("Name a type of natural disaster or severe weather event", [
        ["Earthquake", 88], ["Tornado", 87], ["Hurricane", 86], ["Tsunami", 84], ["Flood", 82],
        ["Wildfire", 81, ["Forest Fire"]], ["Volcanic Eruption", 78, ["Volcano"]], ["Blizzard", 76], ["Drought", 74], ["Avalanche", 72],
        ["Landslide", 68, ["Mudslide"]], ["Cyclone", 66], ["Typhoon", 69], ["Hailstorm", 64], ["Sinkhole", 58],
        ["Heatwave", 62], ["Derecho", 24]
      ]),
      makePrompt("Name a mythical creature from folklore or legend", [
        ["Dragon", 88], ["Unicorn", 86], ["Phoenix", 82], ["Mermaid", 84], ["Vampire", 85],
        ["Werewolf", 83], ["Centaur", 74], ["Minotaur", 72], ["Griffin", 71, ["Gryphon"]], ["Pegasus", 76],
        ["Kraken", 68], ["Cyclops", 73], ["Hydra", 64], ["Medusa", 75, ["Gorgon"]], ["Bigfoot", 78, ["Sasquatch"]],
        ["Yeti", 69], ["Goblin", 77], ["Troll", 75], ["Fairy", 79], ["Chimera", 52],
        ["Banshee", 54], ["Basilisk", 56], ["Manticore", 42], ["Kitsune", 46], ["Wendigo", 48],
        ["Chupacabra", 58]
      ]),
      makePrompt("Name a type of tree", [
        ["Oak", 88], ["Pine", 86], ["Maple", 85], ["Birch", 79], ["Willow", 76, ["Weeping Willow"]],
        ["Redwood", 74], ["Palm", 81, ["Palm Tree"]], ["Apple Tree", 72], ["Cherry Blossom", 75, ["Cherry Tree"]], ["Spruce", 68],
        ["Cedar", 69], ["Elm", 64], ["Ash", 58], ["Sycamore", 54], ["Sequoia", 66],
        ["Mahogany", 56], ["Bamboo", 62], ["Eucalyptus", 61], ["Cypress", 52], ["Baobab", 42],
        ["Ginkgo", 38], ["Banyan", 34], ["Aspen", 59], ["Dogwood", 48]
      ]),
      makePrompt("Name a type of flower", [
        ["Rose", 88], ["Sunflower", 86], ["Tulip", 84], ["Daisy", 83], ["Lily", 81],
        ["Dandelion", 82], ["Orchid", 76], ["Daffodil", 74], ["Carnation", 68], ["Lavender", 75],
        ["Marigold", 64], ["Poppy", 72], ["Hibiscus", 62], ["Peony", 58], ["Hydrangea", 61],
        ["Iris", 66], ["Violet", 69], ["Chrysanthemum", 48], ["Jasmine", 63], ["Lotus", 65],
        ["Azalea", 46], ["Camellia", 38], ["Dahlia", 52], ["Snapdragon", 44], ["Gardenia", 42]
      ]),
      makePrompt("Name a breed of penguin", [
        ["Emperor Penguin", 86, ["Emperor"]], ["King Penguin", 72, ["King"]], ["Ad\u00e9lie Penguin", 52, ["Adelie"]], ["Rockhopper Penguin", 64, ["Rockhopper"]], ["Macaroni Penguin", 62, ["Macaroni"]],
        ["Chinstrap Penguin", 54, ["Chinstrap"]], ["Gentoo Penguin", 48, ["Gentoo"]], ["Little Blue Penguin", 46, ["Fairy Penguin"]], ["Gal\u00e1pagos Penguin", 42, ["Galapagos"]], ["Magellanic Penguin", 34]
      ]),
      makePrompt("Name a Pixar animated movie", [
        ["Toy Story", 88], ["Finding Nemo", 86], ["The Incredibles", 84, ["Incredibles"]], ["Monsters, Inc.", 85, ["Monsters Inc"]], ["Up", 83],
        ["WALL-E", 81, ["Wall E"]], ["Inside Out", 82], ["Coco", 79], ["Cars", 80], ["Ratatouille", 78],
        ["Brave", 72], ["Soul", 68], ["Luca", 66], ["Turning Red", 64], ["A Bug's Life", 74],
        ["Finding Dory", 75], ["Onward", 56], ["Elemental", 61], ["The Good Dinosaur", 54]
      ]),
      makePrompt("Name a type of cheese", [
        ["Cheddar", 88], ["Mozzarella", 86], ["Swiss", 84], ["Parmesan", 85], ["American", 82],
        ["Gouda", 78], ["Brie", 76], ["Provolone", 79], ["Pepper Jack", 77], ["Feta", 75],
        ["Blue Cheese", 74, ["Bleu Cheese"]], ["Monterey Jack", 71], ["Ricotta", 68], ["Colby", 66, ["Colby Jack"]], ["Gruy\u00e8re", 54, ["Gruyere"]],
        ["Havarti", 52], ["Muenster", 58], ["Camembert", 44], ["Manchego", 42], ["Gorgonzola", 56],
        ["Asiago", 61], ["Roquefort", 36], ["Halloumi", 38], ["Burrata", 48]
      ]),
      makePrompt("Name a sport played with a ball", [
        ["Basketball", 88], ["Soccer", 87, ["Football"]], ["Baseball", 86], ["American Football", 85], ["Tennis", 84],
        ["Golf", 82], ["Volleyball", 81], ["Bowling", 78], ["Ping Pong", 76, ["Table Tennis"]], ["Rugby", 72],
        ["Cricket", 71], ["Dodgeball", 75], ["Softball", 79], ["Handball", 58], ["Water Polo", 62],
        ["Lacrosse", 66], ["Field Hockey", 61], ["Squash", 48], ["Racquetball", 52], ["Polo", 54],
        ["Bocce", 44]
      ]),
      makePrompt("Name a type of amphibian", [
        ["Frog", 88], ["Toad", 85], ["Salamander", 78], ["Newt", 74], ["Axolotl", 76],
        ["Tree Frog", 72], ["Bullfrog", 75], ["Poison Dart Frog", 68], ["Caecilian", 24], ["Hellbender", 26]
      ]),
      makePrompt("Name a venomous snake", [
        ["Rattlesnake", 86], ["Cobra", 85, ["King Cobra"]], ["Viper", 78], ["Cottonmouth", 64, ["Water Moccasin"]], ["Copperhead", 68],
        ["Black Mamba", 76], ["Coral Snake", 66], ["Puff Adder", 44], ["Boomslang", 38], ["Taipan", 42, ["Inland Taipan"]],
        ["Sea Snake", 52], ["Fer-de-Lance", 28], ["Gaboon Viper", 36]
      ]),
      makePrompt("Name a Mario franchise character", [
        ["Mario", 88], ["Luigi", 87], ["Princess Peach", 85, ["Peach"]], ["Bowser", 86], ["Yoshi", 84],
        ["Toad", 82], ["Wario", 79], ["Waluigi", 78], ["Donkey Kong", 81], ["Daisy", 74, ["Princess Daisy"]],
        ["Rosalina", 71], ["Bowser Jr.", 72], ["Koopa Troopa", 68], ["Goomba", 73], ["Boo", 69],
        ["Shy Guy", 66], ["Birdo", 56], ["Kamek", 48], ["King Boo", 58], ["Diddy Kong", 64],
        ["Dry Bones", 52], ["Toadette", 54]
      ]),
      makePrompt("Name a Pok\u00e9mon from the original 151 (Generation 1)", [
        ["Pikachu", 88], ["Charizard", 86], ["Bulbasaur", 84], ["Squirtle", 83], ["Charmander", 85],
        ["Mewtwo", 81], ["Mew", 78], ["Eevee", 82], ["Snorlax", 79], ["Gengar", 76],
        ["Jigglypuff", 77], ["Meowth", 75], ["Psyduck", 72], ["Gyarados", 74], ["Dragonite", 71],
        ["Magikarp", 73], ["Onix", 68], ["Blastoise", 76], ["Venusaur", 75], ["Lapras", 66],
        ["Arcanine", 62], ["Alakazam", 64], ["Machamp", 61], ["Ditto", 69], ["Porygon", 48],
        ["Tangela", 42], ["Farfetch'd", 46]
      ]),
      makePrompt("Name a type of berry", [
        ["Strawberry", 88], ["Blueberry", 87], ["Raspberry", 85], ["Blackberry", 84], ["Cranberry", 78],
        ["Boysenberry", 54], ["Elderberry", 62], ["Gooseberry", 48], ["Huckleberry", 56], ["Mulberry", 52],
        ["Acai", 58], ["Goji Berry", 46], ["Lingonberry", 36], ["Cloudberry", 28], ["Currant", 44]
      ]),
      makePrompt("Name a famous ship in history or pop culture", [
        ["Titanic", 88], ["Mayflower", 82], ["Santa Maria", 72], ["USS Arizona", 64], ["Bismarck", 58],
        ["Lusitania", 62], ["HMS Victory", 44], ["USS Constitution", 48], ["Black Pearl", 76], ["Millennium Falcon", 78],
        ["USS Enterprise", 74], ["Queen Mary", 56], ["Endurance", 42]
      ]),
      makePrompt("Name a card suit in a standard deck", [
        ["Hearts", 88], ["Spades", 87], ["Diamonds", 86], ["Clubs", 85]
      ]),
      makePrompt("Name a winter sport", [
        ["Skiing", 88], ["Snowboarding", 86], ["Ice Hockey", 84, ["Hockey"]], ["Figure Skating", 82], ["Ice Skating", 81],
        ["Sledding", 78], ["Bobsled", 72, ["Bobsleigh"]], ["Curling", 74], ["Speed Skating", 68], ["Luge", 62],
        ["Skeleton", 54], ["Biathlon", 52], ["Ski Jumping", 64], ["Snowshoeing", 48]
      ]),
      makePrompt("Name a type of nut or seed", [
        ["Peanut", 88], ["Almond", 86], ["Walnut", 84], ["Cashew", 85], ["Pecan", 81],
        ["Pistachio", 82], ["Hazelnut", 76], ["Macadamia", 72], ["Chestnut", 74], ["Brazil Nut", 64],
        ["Pine Nut", 62], ["Sunflower Seed", 79], ["Pumpkin Seed", 75], ["Sesame Seed", 68], ["Acorn", 66],
        ["Chia Seed", 61]
      ]),
      makePrompt("Name a type of shark or ray (cartilaginous fish)", [
        ["Great White Shark", 86, ["Great White"]], ["Stingray", 84], ["Manta Ray", 78], ["Hammerhead Shark", 82], ["Tiger Shark", 74],
        ["Whale Shark", 72], ["Electric Ray", 44], ["Skate", 42], ["Sawfish", 48], ["Eagle Ray", 38]
      ]),
      makePrompt("Name a Disney princess", [
        ["Cinderella", 88], ["Snow White", 87], ["Ariel", 86], ["Belle", 85], ["Jasmine", 84],
        ["Rapunzel", 82], ["Elsa", 83], ["Anna", 81], ["Mulan", 80], ["Tiana", 78],
        ["Pocahontas", 76], ["Aurora", 79, ["Sleeping Beauty"]], ["Moana", 82], ["Merida", 74], ["Raya", 56]
      ]),
      makePrompt("Name a type of tropical fruit", [
        ["Banana", 88], ["Pineapple", 87], ["Mango", 86], ["Coconut", 84], ["Papaya", 78],
        ["Kiwi", 81], ["Guava", 72], ["Passion Fruit", 74], ["Dragon Fruit", 76], ["Lychee", 66],
        ["Starfruit", 62], ["Jackfruit", 58], ["Durian", 61], ["Plantain", 68], ["Rambutan", 42],
        ["Mangosteen", 34]
      ]),
      makePrompt("Name a species of penguin or seal/pinniped", [
        ["Walrus", 84], ["Sea Lion", 82], ["Harbor Seal", 74, ["Seal"]], ["Elephant Seal", 68], ["Leopard Seal", 64],
        ["Harp Seal", 62], ["Monk Seal", 38], ["Fur Seal", 52], ["Weddell Seal", 32]
      ]),
      makePrompt("Name a type of volcano", [
        ["Shield Volcano", 74, ["Shield"]], ["Composite Volcano", 72, ["Stratovolcano"]], ["Cinder Cone", 68], ["Caldera", 58], ["Supervolcano", 64]
      ]),
      makePrompt("Name a prehistoric mammal from the Ice Age", [
        ["Woolly Mammoth", 88, ["Mammoth"]], ["Saber-Toothed Tiger", 86, ["Smilodon", "Saber-Toothed Cat"]], ["Dire Wolf", 76], ["Giant Ground Sloth", 66, ["Megatherium"]], ["Mastodon", 72],
        ["Woolly Rhinoceros", 58], ["Irish Elk", 42], ["Glyptodon", 36], ["Short-Faced Bear", 34]
      ]),
      makePrompt("Name a board game currency or resource", [
        ["Monopoly Money", 84], ["Wood", 72, ["Lumber"]], ["Brick", 71], ["Sheep", 74, ["Wool"]], ["Wheat", 73, ["Grain"]],
        ["Ore", 70], ["Gold", 76], ["Victory Points", 64]
      ]),
      makePrompt("Name a type of cloud forest or rainforest animal", [
        ["Jaguar", 84], ["Sloth", 86], ["Toucan", 82], ["Tree Frog", 79, ["Poison Dart Frog"]], ["Monkey", 85, ["Howler Monkey", "Spider Monkey"]],
        ["Macaw", 76, ["Parrot"]], ["Anaconda", 78], ["Orangutan", 74], ["Gorilla", 77], ["Tapir", 54],
        ["Capybara", 72], ["Okapi", 38], ["Quetzal", 34]
      ])
    ];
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
    const rarityScore = Math.max(100, Math.round((100 - commonnessPct) * 10)); // 120 pts to 950 pts!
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

      // Combine all 5 genres' 50-prompt banks (250 unique prompts total)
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
                      250 PROMPTS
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
                      <span style="font-size:0.72rem; font-weight:800; color:${g.color};">${g.questions.length} PROMPTS</span>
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
