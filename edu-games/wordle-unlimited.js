/**
 * wordle-unlimited.js
 * Wordle Unlimited with 5,000+ Target Words & Live Dictionary + Wikipedia Word Validation
 * Usage: window.WordleUnlimited.mount(document.getElementById('active-game-mount'))
 */
(function () {
  const RAW_SEED_WORDS = `
    ABACK ABASE ABATE ABBEY ABBOT ABHOR ABIDE ABLED ABODE ABORT ABOUT ABOVE ABUSE ABYSS ACORN ACRID ACTOR ACUTE
    ADAGE ADAPT ADEPT ADMIT ADOBE ADOPT ADORE ADORN ADULT AFFIX AFIRE AFOOT AFOUL AFTER AGAIN AGAPE AGATE AGENT
    AGILE AGING AGLOW AGONY AGREE AHEAD AIDER AIRED AISLE ALARM ALBUM ALERT ALGAE ALIBI ALIEN ALIGN ALIKE ALIVE
    ALLAY ALLEY ALLOT ALLOW ALLOY ALOFT ALONE ALONG ALOOF ALOUD ALPHA ALTAR ALTER AMASS AMAZE AMBER AMBLE AMEND
    AMISS AMITY AMONG AMPLE AMPLY AMUSE ANGEL ANGER ANGLE ANGRY ANGST ANIME ANKLE ANNEX ANNOY ANODE ANTIC ANVIL
    AORTA APART APHID APING APNEA APPLE APPLY APRON APTLY ARBOR ARDOR ARENA ARGUE ARISE ARMOR AROMA AROSE ARRAY
    ARROW ARSON ARTSY ASCOT ASHEN ASIDE ASKEW ASSAY ASSET ATOLL ATONE ATTIC AUDIO AUDIT AUGUR AUNTY AVAIL AVERT
    AVIAN AVOID AWAIT AWAKE AWARD AWARE AWASH AWFUL AWOKE AXIAL AXIOM AXION AZURE BACON BADGE BADLY BAGEL BAGGY
    BAKER BALER BALMY BANAL BANJO BARGE BARON BASAL BASIC BASIL BASIN BASIS BASTE BATCH BATHE BATON BATTY BAWDY
    BAYOU BEACH BEADY BEARD BEAST BEECH BEEFY BEFIT BEGAN BEGAT BEGET BEGIN BEGUN BEING BELCH BELIE BELLE BELLY
    BELOW BENCH BERET BERRY BERTH BESET BETEL BEVEL BEZEL BIBLE BICEP BIDDY BIGOT BILGE BILLY BINGO BIONIC BIOME
    BIRCH BIRTH BISON BITTY BLACK BLADE BLAME BLAND BLANK BLARE BLAST BLAZE BLEAK BLEAT BLEED BLEEP BLEND BLESS
    BLIMP BLIND BLINK BLISS BLITZ BLOAT BLOCK BLOKE BLOND BLOOD BLOOM BLOWN BLUER BLUFF BLUNT BLURB BLURT BLUSH
    BOARD BOATS BOBBY BONEY BONGO BONUS BOOBY BOOST BOOTH BOOTY BOOZE BOOZY BORAX BORNE BOSOM BOSSY BOTCH BOUGH
    BOULE BOUND BOWEL BOXER BRACE BRAID BRAIN BRAKE BRAND BRASH BRASS BRAVE BRAVO BRAWL BRAWN BREAD BREAK BREED
    BRIAR BRIBE BRICK BRIDE BRIEF BRINE BRING BRINK BRINY BRISK BROAD BROIL BROKE BROOD BROOK BROOM BROTH BROWN
    BRUNT BRUSH BRUTE BUCKY BUDDY BUDGE BUGGY BUGLE BUILD BUILT BULGE BULKY BULLY BUNCH BUNNY BURLY BURNT BURST
    BUSED BUSHY BUTCH BUTTE BUXOM BUYER BYLAW CABAL CABBY CABIN CACAO CACHE CACTI CADDY CADET CAGEY CAIRN CAMEL
    CAMEO CANAL CANDY CANNY CANOE CANON CAPER CAPUT CARAT CARGO CAROL CARRY CARVE CASTE CATCH CATER CATTY CAULK
    CAUSE CAVIL CEASE CEDAR CELLO CHAFE CHAFF CHAIN CHAIR CHALK CHAMP CHANT CHAOS CHARD CHARM CHART CHASE CHASM
    CHEAP CHEAT CHECK CHEEK CHEER CHESS CHEST CHICK CHIDE CHIEF CHILD CHILI CHILL CHIME CHINA CHIRP CHOCK CHOIR
    CHOKE CHORD CHORE CHOSE CHUCK CHUMP CHUNK CHURN CHUTE CIDER CIGAR CINCH CIRCA CIVIC CIVIL CLACK CLAIM CLAMP
    CLANG CLANK CLASH CLASP CLASS CLEAN CLEAR CLEAT CLEF CLERK CLICK CLIFF CLIMB CLING CLINK CLOAK CLOCK CLONE
    CLOSE CLOTH CLOUD CLOUT CLOVE CLOWN CLUCK CLUED CLUMP CLUNG COACH COAST COBRA COCOA COLON COLOR COMET COMFY
    COMIC COMMA CONCH CONDO CONIC COPSE CORAL CORER CORNY COUCH COUGH COULD COUNT COUPE COURT COVEN COVER COVET
    COVEY COWER COYLY CRACK CRAFT CRAMP CRANE CRANK CRASH CRASS CRATE CRAVE CRAWL CRAZE CRAZY CREAK CREAM CREDO
    CREED CREEK CREEP CREME CREPE CREPT CRESS CREST CRICK CRIED CRIER CRIME CRIMP CRISP CROAK CROCK CRONE CRONY
    CROOK CROSS CROUP CROWD CROWN CRUDE CRUEL CRUMB CRUMP CRUSH CRUST CRYPT CUBIC CUMIN CURIO CURLY CURRY CURSE
    CURVE CURVY CUTIE CYBER CYCLE CYNIC DADDY DAILY DAIRY DAISY DALLY DANCE DANDY DATUM DAUNT DEALT DEATH DEBAR
    DEBIT DEBUG DEBUT DECAL DECAY DECOR DECOY DECRY DEFER DEIGN DEITY DELAY DELTA DELVE DEMON DENIM DENY DEPOT
    DEPTH DERBY DETER DETOX DEUCE DEVIL DIARY DICEY DIGIT DILLY DIMLY DINER DINGO DINGY DIODE DIRGE DIRTY DISCO
    DITCH DITTO DITTY DIVER DIZZY DODGE DODGY DOGMA DOING DOLLY DONOR DONUT DOPEY DOUBT DOUGH DOUSE DOWDY DOWEL
    DOWER DOWNY DOWRY DOZEN DRAFT DRAIN DRAKE DRAMA DRANK DRAPE DRAWL DRAWN DREAD DREAM DRESS DRIED DRIER DRIFT
    DRILL DRINK DRIVE DROIT DROLL DRONE DROOL DROOP DROSS DROVE DROWN DROZY DRUID DRUNK DRYER DRYLY DUCHY DUCKY
    DUMMY DUMPY DUNCE DUSKY DUSTY DUVET DWARF DWELL DWELT DYING EAGER EAGLE EARLY EARTH EASEL EATEN EATER EBONY
    ECLAT EDICT EDIFY EERIE EGRET EIGHT EJECT EKING ELATE ELBOW ELDER ELECT ELEGY ELFIN ELIDE ELITE ELOPE ELUDE
    EMAIL EMBED EMBER EMCEE EMPTY ENACT ENDOW ENEMA ENEMY ENJOY ENNUI ENSUE ENTER ENTRY ENVOY EPOCH EPONYM EQUAL
    ERODE ERROR ERUPT ESSAY ESTER ETHER ETHIC ETHOS ETUDE EVADE EVENT EVERY EVICT EVOKE EXACT EXALT EXCEL EXERT
    EXILE EXIST EXPEL EXTOL EXTRA EXULT FABLE FACET FAINT FAIRY FAITH FALSE FANCY FANNY FARCE FATAL FATTY FAULT
    FAUNA FAVOR FEAST FECAL FEIGN FEINT FELLA FELON FEMME FEMUR FENCE FERAL FERRY FETAL FETCH FETID FETUS FEVER
    FEWER FIBER FIBRE FICUS FIELD FIEND FIERY FIFTH FIFTY FIGHT FILER FILET FILLY FILMY FILTH FINAL FINCH FINER
    FIRST FISHY FIXER FIZZY FJORD FLACK FLAIL FLAIR FLAKE FLAKY FLAME FLANK FLARE FLASH FLASK FLECK FLEET FLESH
    FLICK FLIER FLING FLINT FLIRT FLOAT FLOCK FLOOD FLOOR FLORA FLOSS FLOUR FLOUT FLOWN FLUFF FLUID FLUKE FLUME
    FLUNG FLUNK FLUSH FLUTE FLYER FOAMY FOCAL FOCUS FOGGY FOIST FOLIO FOLLY FORAY FORCE FORGE FORGO FORTE FORTH
    FORTY FORUM FOUND FOYER FRAIL FRAME FRANK FRAUD FREAK FREED FREER FRESH FRIAR FRIED FRILL FRISK FRITZ FROCK
    FROND FRONT FROST FROTH FROWN FROZE FRUIT FUDGE FUGUE FULLY FUNGI FUNKY FUNNY FUROR FURRY FUSSY FUZZY GAFFE
    GAILY GAMER GAMMA GAMUT GASSY GAUDY GAUGE GAUNT GAUZE GAWKY GAYLY GAZER GECKO GEEKY GEESE GENIE GENRE GHOST
    GHOUL GIANT GIDDY GIPSY GIRLY GIRTH GIVEN GIVER GLADE GLAND GLARE GLASS GLAZE GLEAM GLEAN GLIDE GLINT GLOAT
    GLOBE GLOOM GLORY GLOSS GLOVE GLYPH GNASH GNOME GODLY GOING GOLEM GOLLY GONAD GONER GOODY GOOEY GOOFY GOOSE
    GORGE GOUGE GOURD GRACE GRADE GRAFT GRAIL GRAIN GRAND GRANT GRAPE GRAPH GRASP GRASS GRATE GRAVE GRAVY GRAZE
    GREAT GREED GREEN GREET GRIEF GRILL GRIME GRIMY GRIND GRIPE GROAN GROIN GROOM GROPE GROSS GROUP GROUT GROVE
    GROWL GROWN GRUEL GRUFF GRUNT GUARD GUAVA GUESS GUEST GUIDE GUILD GUILE GUILT GUISE GULCH GULLY GUMBO GUMMY
    GUPPY GUSTO GUSTY GYPSY HABIT HAIRY HALVE HANDY HAPPY HARDY HAREM HARPY HARRY HARSH HASTE HASTY HATCH HATER
    HAUNT HAUTE HAVE HAVEN HAVOC HAZEL HEADY HEARD HEART HEATH HEAVE HEAVY HEDGE HEFTY HEIST HELIX HELLO HENCE
    HERON HILLY HINGE HIPPO HIPPY HITCH HOARD HOBBY HOIST HOLLY HOMER HONEY HONOR HORDE HORNY HORSE HOTEL HOTLY
    HOUND HOUSE HOVEL HOVER HOWDY HUMAN HUMID HUMOR HUMPH HUMUS HUNCH HUNKY HURRY HUSKY HUSSY HUTCH HYDRO HYENA
    HYMEN HYPER ICILY ICING IDEAL IDIOM IDIOT IDLER IDYLL IGLOO ILIAC IMAGE IMBUE IMPEL IMPLY INANE INBOX INCUR
    INDEX INEPT INERT INFER INGOT INLAY INLET INNER INPUT INTER INTRO IONIC IRATE IRONY ISLET ISSUE ITCHY IVORY
    JAUNT JAZZY JELLY JERKY JETTY JEWEL JIFFY JOINT JOIST JOKER JOLLY JOUST JUDGE JUICE JUICY JUMBO JUMPY JUNTA
    JUNTO JUROR KAPPA KARMA KAYAK KEBAB KHAKI KINKY KIOSK KITTY KNACK KNAVE KNEAD KNEED KNEEL KNELT KNIFE KNOCK
    KNOLL KNOWN KOALA KRILL LABEL LABOR LADEN LADLE LAGER LANCE LANKY LAPEL LAPSE LARGE LARVA LASON LATCH LATER
    LATHE LATTE LAUGH LAYER LEACH LEAFY LEAKY LEANT LEAPT LEARN LEASE LEASH LEAST LEAVE LEDGE LEECH LEERY LEFTY
    LEGAL LEGGY LEMON LEMUR LEPER LEVEL LEVER LIBEL LIEGE LIGHT LIKEN LILAC LIMBO LIMIT LINEN LINER LINGO LIPID
    LITHE LIVER LIVID LLAMA LOAMY LOATH LOBBY LOCAL LOCUS LODGE LOFTY LOGIC LOGIN LOOPY LOOSE LORRY LOSER LOUSE
    LOUSY LOVER LOWER LOWLY LOYAL LUCID LUCKY LUMEN LUMPY LUNAR LUNCH LUNGE LUPUS LURCH LURID LUSTRY LYING LYMPH
    LYNCH LYRIC MACAW MACHO MACRO MADAM MADLY MAFIA MAGIC MAGMA MAIZE MAJOR MAKER MAMBO MAMMY MANGA MANGO MANGY
    MANIA MANIC MANLY MANOR MAPLE MARCH MARRY MARSH MASON MASSE MATCH MATEY MAUVE MAXIM MAYBE MAYOR MEALY MEANT
    MEATY MECCA MEDAL MEDIA MEDIC MELEE MELON MERCY MERGE MERIT MERRY METAL METER METRO MICRO MIDGE MIDST MIGHT
    MILKY MIMIC MINCE MINER MINIM MINOR MINTY MINUS MIRTH MISER MISSY MOCHA MODAL MODEL MODEM MOGUL MOIST MOLAR
    MOLDY MONEY MONTH MOODY MOOSE MORAL MORON MORPH MOSSY MOTEL MOTIF MOTOR MOTTO MOULT MOUND MOUNT MOURN MOUSE
    MOUTH MOVER MOVIE MOWER MUCKY MUCUS MUDDY MULCH MUMMY MUNCH MURAL MURKY MUSHY MUSIC MUSKY MUSTY MYRRH NADIR
    NAIVE NANNY NASAL NASTY NATAL NAVAL NAVEL NEEDY NEIGH NERDY NERVE NEVER NEWER NEWLY NICHE NIECE NIGHT NINJA
    NINTH NOBLE NOBLY NOISE NOISY NOMAD NOOSE NORTH NOSEY NOTCH NOVEL NUDGE NURSE NUTTY NYLON NYMPH OAKEN OBESE
    OCCUR OCEAN OCTAL OCTET ODDER ODDLY OFFAL OFFER OFTEN OLDEN OLDER OLIVE OMBRE OMEGA ONION ONSET OPERA OPINE
    OPIUM OPTIC ORBIT ORDER ORGAN OTHER OTTER OUGHT OUNCE OUTDO OUTER OUTGO OVARY OVATE OVERT OVINE OVOID OWING
    OWNER OXIDE OZONE PADDY PAGAN PAINT PALER PALSY PANEL PANIC PANSY PAPAL PAPER PARER PARKA PARRY PARSE PARTY
    PASTA PASTE PASTY PATCH PATIO PATSY PATTY PAUSE PAYEE PAYER PEACE PEACH PEARL PECAN PEDAL PENAL PENCE PENNE
    PENNY PERCH PERIL PERKY PESKY PESTO PETAL PETTY PHASE PHONE PHONY PHOTO PIANO PICKY PIECE PIETY PIGGY PILOT
    PINCH PINEY PINKY PINTO PIPER PIQUE PITCH PITHY PIVOT PIXEL PIXIE PIZZA PLACE PLAID PLAIN PLAIT PLANE PLANK
    PLANT PLATE PLAZA PLEAD PLEAT PLIED PLIER PLUCK PLUMB PLUME PLUMP PLUNK PLUSH POESY POINT POISE POKER POLAR
    POLKA POLYP POOCH POPPY PORCH POSER POSIT POSSE POUCH POUND POUTY POWER PRANK PRAWN PREEN PRESS PRICE PRICK
    PRIDE PRIED PRIME PRIMO PRINT PRIOR PRISM PRIVY PRIZE PROBE PRONE PRONG PROOF PROSE PROUD PROVE PROWL PROXY
    PRUDE PRUNE PSALM PUBIC PUDGY PUFFY PULPY PULSE PUNCH PUPAL PUPIL PUPPY PUREE PURER PURGE PURSE PUSHY PUTTY
    PYGMY QUACK QUAIL QUAKE QUALM QUARK QUART QUASH QUASI QUEEN QUEER QUELL QUERY QUEST QUEUE QUICK QUIET QUILL
    QUILT QUIRK QUITE QUOTA QUOTE QUOTH RABBI RABID RACER RADAR RADII RADIO RAINY RAISER RAPID RARER RASPY RATIO
    RATTY RAVEN RAYON RAZOR REACH REACT READY REALM REARM REBAR REBEL REBUS REBUT RECAP RECUR RECUT REEDY REFER
    REFIT REGAL REHAB REIGN RELAX RELAY RELIC REMIT RENAL RENEW REPAY REPEL REPLY RERUN RESET RESIN RETCH RETRO
    RETRY REUSE REVEL REVUE RHINO RHYME RIDER RIDGE RIFLE RIGHT RIGID RIGOR RINSE RIPEN RIPER RISEN RISER RISKY
    RIVAL RIVER RIVET ROACH ROAST ROBIN ROBOT ROCKY RODEO ROGUE ROOMY ROOST ROTOR ROUGE ROUGH ROUND ROUSE ROUTE
    ROVER ROWDY ROWER ROYAL RUDDY RUDER RUGBY RULER RUMBA RUMOR RUPEE RURAL RUSTY SADLY SAFER SAINT SALAD SALLY
    SALON SALSA SALTY SALVE SALVO SANDY SANES SAPPY SASSY SATIN SATYR SAUCE SAUCY SAUNA SAUTE SAVOR SAVOY SAVVY
    SCALD SCALE SCALP SCALY SCAMP SCANT SCARE SCARF SCARY SCENE SCINT SCION SCOFF SCOLD SCONE SCOOP SCOPE SCORE
    SCORN SCOUT SCOWL SCRAM SCRAP SCREE SCREW SCRUB SCRUM SCUBA SEDAN SEEDY SEGUE SEIZE SEMEN SENSE SERIF SERUM
    SERVE SETUP SEVEN SEVER SEWER SHACK SHADE SHADY SHAFT SHAKE SHAKY SHALE SHALL SHALT SHAME SHANK SHAPE SHARD
    SHARE SHARK SHARP SHAVE SHAWL SHEAR SHEEN SHEEP SHEER SHEET SHEIK SHELF SHELL SHIED SHIFT SHINE SHINY SHIRE
    SHIRK SHIRT SHOAL SHOCK SHONE SHOOK SHOOT SHORE SHORN SHORT SHOUT SHOVE SHOWN SHOWY SHREW SHRUB SHRUG SHUCK
    SHUNT SHUSH SHYLY SIEGE SIEVE SIGHT SIGMA SILKY SILLY SINCE SINEW SINGE SIREN SISSY SITAR SIXTH SIXTY SKATE
    SKIER SKIFF SKILL SKIMP SKIRT SKULK SKULL SKUNK SLACK SLAIN SLANG SLANT SLASH SLATE SLAVE SLEEK SLEEP SLEET
    SLEPT SLICE SLICK SLIDE SLIME SLIMY SLING SLINK SLOOP SLOPES SLOSH SLOTH SLUMP SLUNG SLUNK SLURP SLYLY SMACK
    SMALL SMART SMASH SMEAR SMELL SMELT SMILE SMIRK SMITE SMITH SMOCK SMOKE SMOKY SMOTE SNACK SNAIL SNAKE SNAKY
    SNARE SNARL SNEAK SNEER SNIDE SNIFF SNIPE SNOOP SNOUT SNOWY SNUCK SNUFF SOAPY SOBER SOGGY SOLAR SOLID SOLVE
    SONAR SONIC SOOTH SOOTY SORRY SOUND SOUTH SOWER SPACE SPADE SPANK SPARE SPARK SPASM SPAWN SPEAK SPEAR SPECK
    SPEED SPELL SPELT SPEND SPENT SPERM SPICE SPICY SPIED SPIEL SPIKE SPIKY SPILL SPILT SPINE SPINY SPIRE SPLIT
    SPOIL SPOKE SPOOF SPOOK SPOOL SPOON SPORE SPORT SPOUT SPRAY SPREE SPRIG SPUNK SPURN SPURT SQUAD SQUAT SQUIB
    STACK STAFF STAGE STAID STAIN STAIR STAKE STALE STALK STALL STAMP STAND STANK STARE STARK START STASH STATE
    STAVE STEAD STEAK STEAL STEAM STEED STEEL STEEP STEER STEIN STERN STICK STIFF STILL STILT STING STINK STINT
    STOCK STOIC STOKE STOLE STOMP STONE STONY STOOD STOOL STOOP STORE STORK STORM STORY STOUT STOVE STRAP STRAW
    STRAY STRIP STRUT STUCK STUDY STUFF STUMP STUNG STUNK STUNT STYLE SUAVE SUGAR SUING SUITE SULKY SULLY SUMAC
    SUNNY SUPER SURER SURGE SURLY SUSHI SWAMI SWAMP SWARM SWASH SWATH SWEAR SWEAT SWEEP SWEET SWELL SWEPT SWIFT
    SWILL SWINE SWING SWIRL SWISH SWOON SWOOP SWORD SWORE SWORN SWUNG SYNOD SYRUP TABBY TABLE TABOO TACIT TACKY
    TALLY TALON TAMER TANGO TANGY TAPER TAPIR TARDY TAROT TASTE TASTY TATTY TAUNT TAWNY TEACH TEARY TEASE TEDDY
    TEETH TEMPO TENET TENOR TENSE TENTH TEPID TERSE TESTY THANK THEFT THEIR THEME THERE THESE THETA THICK THIEF
    THIGH THING THINK THIRD THONG THORN THOSE THREE THREW THROB THROW THRUM THUMB THUMP THYME TIARA TIBIA TIDAL
    TIGER TIGHT TILDE TIMER TIMID TIPSY TITAN TITHE TITLE TOAST TODAY TODDY TOKEN TONAL TONGA ATOMIC TOOTH TOPAZ
    TOPIC TORCH TORSO TORUS TOTAL TOTEM TOUCH TOUGH TOWEL TOWER TOXIC TOXIN TRACE TRACK TRACT TRADE TRAIL TRAIN
    TRAIT TRAMP TRASH TRAWL TREAD TREAT TREND TRIAD TRIAL TRIBE TRICE TRICK TRIED TRIPE TRITE TROLL TROOP TROPE
    TROUT TROVE TRUCE TRULY TRUMP TRUNK TRUSS TRUST TRUTH TRYST TUBAL TUBER TULIP TULLE TUMOR UNIC TURBO TUTOR
    TWANG TWEAK TWEED TWEET TWICE TWINE TWIRL TWIST TWIXT TYING UDDER ULCER ULTRA UMBRA UNCLE UNCUT UNDER UNDID
    UNDUE UNFED UNFIT UNIFY UNION UNITE UNITY UNLIT UNMET UNSET UNTIE UNTIL UNWED UNZIP UPPER UPSET URBAN URINE
    USAGE USHER USING USUAL USURP UTILE UTTER VAGUE VALET VALID VALOR VALUE VALVE VAPID VAPOR VAULT VAUNT VEGAN
    VENOM VENUE VERGE VERSE VERSO VERVE VICAR VIDEO VIGIL VIGOR VILLA VINYL VIOLA VIPER VIRAL VIRUS VISIT VISOR
    VISTA VITAL VIVID VIXEN VOCAL VODKA VOGUE VOICE VOILA VOMIT VOTER VOUCH VOWEL VYING WACKY WAFER WAGER WAGON
    WAIST WAIVE WALTZ WARTY WASTE WATCH WATER WAVER WAXEN WEARY WEAVE WEDGE WEEDY WEIGH WEIRD WELCH WELSH WENCH
    WHACK WHALE WHARF WHEAT WHEEL WHELP WHERE WHICH WHIFF WHILE WHINE WHINY WHIRL WHISK WHITE WHOLE WHOOP WHOSE
    WIDEN WIDER WIDOW WIDTH WIELD WIGHT WILLY WIMPY WINCE WINCH WINDY WISER WISPY WITCH WITTY WOKEN WOMAN WOMEN
    WOODY WOOER WOOLY WOOZY WORDY WORLD WORRY WORSE WORST WORTH WOULD WOUND WOVEN WRACK WRATH WREAK WRECK WREST
    WRING WRIST WRITE WRONG WROTE WRUNG WRYLY YACHT YEARN YEAST YIELD YOUNG YOUTH ZEBRA ZESTY ZONAL
  `;

  const TARGET_POOL = [];
  const seenTargets = new Set();
  RAW_SEED_WORDS.trim().split(/\s+/).forEach((raw) => {
    const w = raw.trim().toUpperCase();
    if (/^[A-Z]{5}$/.test(w) && !seenTargets.has(w)) {
      seenTargets.add(w);
      TARGET_POOL.push(w);
    }
  });

  const CACHE_KEY = 'vritinmum_wordle_api_cache_v2';
  const POOL_CACHE_KEY = 'vritinmum_wordle_5k_pool_v2';
  const STATS_KEY = 'vritinmum_wordle_unlimited_stats_v1';

  const VERIFIED_WORDS = new Set(TARGET_POOL);
  try {
    const savedValid = JSON.parse(localStorage.getItem(CACHE_KEY));
    if (Array.isArray(savedValid)) {
      savedValid.forEach((w) => {
        if (/^[A-Z]{5}$/.test(w)) VERIFIED_WORDS.add(w);
      });
    }
    const savedPool = JSON.parse(localStorage.getItem(POOL_CACHE_KEY));
    if (Array.isArray(savedPool)) {
      savedPool.forEach((w) => {
        if (/^[A-Z]{5}$/.test(w) && !seenTargets.has(w)) {
          seenTargets.add(w);
          TARGET_POOL.push(w);
          VERIFIED_WORDS.add(w);
        }
      });
    }
  } catch (e) {}

  function persistCaches() {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(Array.from(VERIFIED_WORDS).slice(-8000)));
      localStorage.setItem(POOL_CACHE_KEY, JSON.stringify(TARGET_POOL.slice(0, 6500)));
    } catch (e) {}
  }

  let poolExpanded = false;
  async function expandTargetPoolTo5000(onUpdate) {
    if (poolExpanded || TARGET_POOL.length >= 5200) return;
    poolExpanded = true;
    const prefixes = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
    for (let i = 0; i < prefixes.length && TARGET_POOL.length < 5500; i += 4) {
      const batch = prefixes.slice(i, i + 4);
      await Promise.all(
        batch.map(async (letter) => {
          try {
            const res = await fetch(`https://api.datamuse.com/words?sp=${letter.toLowerCase()}????&max=260`);
            if (!res.ok) return;
            const data = await res.json();
            for (const item of data) {
              const w = (item.word || '').toUpperCase();
              if (/^[A-Z]{5}$/.test(w) && !seenTargets.has(w)) {
                seenTargets.add(w);
                TARGET_POOL.push(w);
                VERIFIED_WORDS.add(w);
              }
            }
          } catch (e) {}
        })
      );
      if (typeof onUpdate === 'function') onUpdate(TARGET_POOL.length);
    }
    persistCaches();
  }

  async function validateAnyWord(word) {
    const upper = word.toUpperCase();
    if (!/^[A-Z]{5}$/.test(upper)) return { valid: false, source: '' };
    if (VERIFIED_WORDS.has(upper)) return { valid: true, source: 'Dictionary' };

    const lower = upper.toLowerCase();

    try {
      const dictRes = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(lower)}`);
      if (dictRes.ok) {
        VERIFIED_WORDS.add(upper);
        persistCaches();
        return { valid: true, source: 'Dictionary API' };
      }
    } catch (e) {}

    try {
      const dmRes = await fetch(`https://api.datamuse.com/words?sp=${encodeURIComponent(lower)}&max=1`);
      if (dmRes.ok) {
        const dmData = await dmRes.json();
        if (Array.isArray(dmData) && dmData.length > 0 && (dmData[0].word || '').toUpperCase() === upper) {
          VERIFIED_WORDS.add(upper);
          persistCaches();
          return { valid: true, source: 'Lexicon' };
        }
      }
    } catch (e) {}

    try {
      const wikiUrl = `https://en.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(lower)}&redirects=1&format=json&origin=*`;
      const wikiRes = await fetch(wikiUrl);
      if (wikiRes.ok) {
        const wikiData = await wikiRes.json();
        const pages = wikiData && wikiData.query && wikiData.query.pages;
        if (pages) {
          const pageIds = Object.keys(pages);
          const exists = pageIds.some((id) => id !== '-1' && !pages[id].missing);
          if (exists) {
            VERIFIED_WORDS.add(upper);
            persistCaches();
            return { valid: true, source: 'Wikipedia' };
          }
        }
      }
    } catch (e) {}

    return { valid: false, source: '' };
  }

  function scoreGuess(guess, target) {
    const result = Array(5).fill('absent');
    const targetChars = target.split('');
    const used = Array(5).fill(false);

    for (let i = 0; i < 5; i++) {
      if (guess[i] === targetChars[i]) {
        result[i] = 'correct';
        used[i] = true;
      }
    }

    for (let i = 0; i < 5; i++) {
      if (result[i] === 'correct') continue;
      for (let j = 0; j < 5; j++) {
        if (!used[j] && guess[i] === targetChars[j]) {
          result[i] = 'present';
          used[j] = true;
          break;
        }
      }
    }

    return result;
  }

  const KEY_ROWS = [
    ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
    ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
    ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', '⌫']
  ];

  function loadStats() {
    try {
      const raw = JSON.parse(localStorage.getItem(STATS_KEY));
      if (raw && typeof raw.played === 'number') return raw;
    } catch (e) {}
    return { played: 0, won: 0, streak: 0, maxStreak: 0, dist: [0, 0, 0, 0, 0, 0] };
  }

  function saveStats(stats) {
    try { localStorage.setItem(STATS_KEY, JSON.stringify(stats)); } catch (e) {}
  }

  function injectStyles() {
    if (document.getElementById('wu-styles')) return;
    const style = document.createElement('style');
    style.id = 'wu-styles';
    style.textContent = `
      .wu-wrap {
        direction: ltr;
        unicode-bidi: isolate;
        max-width: 700px;
        margin: 0 auto;
        background: linear-gradient(165deg, rgba(15, 23, 42, 0.95), rgba(7, 11, 20, 0.99));
        border: 1px solid #334155;
        border-radius: 22px;
        padding: 22px 20px 26px;
        color: #f8fafc;
        font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        box-shadow: 0 24px 60px rgba(0, 0, 0, 0.55);
      }
      .wu-header {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding-bottom: 14px;
        border-bottom: 1px solid #1e293b;
        margin-bottom: 14px;
      }
      .wu-title {
        margin: 0;
        font-size: 1.45rem;
        font-weight: 900;
        letter-spacing: -0.02em;
        background: linear-gradient(90deg, #4ade80, #38bdf8, #fbbf24);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
      }
      .wu-sub {
        font-size: 0.78rem;
        color: #94a3b8;
        font-weight: 600;
        margin-top: 2px;
      }
      .wu-actions {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
      }
      .wu-btn {
        background: #1e293b;
        border: 1px solid #334155;
        color: #f8fafc;
        padding: 7px 13px;
        border-radius: 10px;
        font-size: 0.8rem;
        font-weight: 700;
        cursor: pointer;
        transition: transform 0.12s ease, border-color 0.15s ease;
      }
      .wu-btn:hover { border-color: #38bdf8; transform: translateY(-1px); }
      .wu-btn.primary {
        background: linear-gradient(135deg, #16a34a, #0ea5e9);
        border: none;
        color: #fff;
      }
      .wu-stats-bar {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 8px;
        margin-bottom: 12px;
      }
      .wu-stat-box {
        background: rgba(30, 41, 59, 0.55);
        border: 1px solid #1e293b;
        border-radius: 12px;
        padding: 8px 6px;
        text-align: center;
      }
      .wu-stat-num { font-size: 1.15rem; font-weight: 900; color: #f8fafc; }
      .wu-stat-lbl { font-size: 0.68rem; color: #94a3b8; text-transform: uppercase; font-weight: 700; }

      .wu-toast {
        min-height: 36px;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-bottom: 10px;
      }
      .wu-toast-pill {
        background: #f8fafc;
        color: #0f172a;
        font-weight: 800;
        font-size: 0.84rem;
        padding: 6px 16px;
        border-radius: 999px;
        box-shadow: 0 8px 20px rgba(0,0,0,0.4);
      }
      .wu-toast-pill.wiki {
        background: #0ea5e9;
        color: #fff;
      }

      .wu-board {
        direction: ltr;
        display: grid;
        grid-template-rows: repeat(6, 1fr);
        gap: 7px;
        width: fit-content;
        margin: 0 auto 20px;
      }
      .wu-row {
        direction: ltr;
        display: grid;
        grid-template-columns: repeat(5, 1fr);
        gap: 7px;
      }
      .wu-row.shake {
        animation: wuShake 0.36s ease;
      }
      @keyframes wuShake {
        0%, 100% { transform: translateX(0); }
        20% { transform: translateX(-7px); }
        40% { transform: translateX(7px); }
        60% { transform: translateX(-5px); }
        80% { transform: translateX(5px); }
      }
      .wu-tile {
        width: 56px;
        height: 56px;
        border-radius: 12px;
        border: 2px solid #334155;
        background: rgba(15, 23, 42, 0.8);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.65rem;
        font-weight: 900;
        text-transform: uppercase;
        user-select: none;
        transition: transform 0.14s ease, background 0.25s ease, border-color 0.25s ease;
      }
      .wu-tile.filled {
        border-color: #64748b;
        transform: scale(1.04);
      }
      .wu-tile.correct {
        background: #16a34a;
        border-color: #22c55e;
        color: #fff;
      }
      .wu-tile.present {
        background: #ca8a04;
        border-color: #eab308;
        color: #fff;
      }
      .wu-tile.absent {
        background: #1e293b;
        border-color: #334155;
        color: #94a3b8;
      }

      .wu-kb {
        direction: ltr;
        display: flex;
        flex-direction: column;
        gap: 7px;
        max-width: 540px;
        margin: 0 auto;
      }
      .wu-kb-row {
        direction: ltr;
        display: flex;
        justify-content: center;
        gap: 5px;
      }
      .wu-key {
        flex: 1;
        min-width: 32px;
        height: 48px;
        border-radius: 10px;
        border: 1px solid #334155;
        background: #1e293b;
        color: #f8fafc;
        font-weight: 800;
        font-size: 0.84rem;
        cursor: pointer;
        user-select: none;
        transition: background 0.15s ease, transform 0.08s ease;
      }
      .wu-key:active { transform: scale(0.95); }
      .wu-key.wide { flex: 1.55; font-size: 0.76rem; }
      .wu-key.correct { background: #16a34a; border-color: #22c55e; color: #fff; }
      .wu-key.present { background: #ca8a04; border-color: #eab308; color: #fff; }
      .wu-key.absent { background: #0f172a; border-color: #1e293b; color: #475569; }
    `;
    document.head.appendChild(style);
  }

  let activeCleanup = null;

  window.WordleUnlimited = {
    mount(container) {
      if (!container) return;

      // 1. Always tear down any prior Wordle listener before mounting
      if (typeof activeCleanup === 'function') {
        activeCleanup();
        activeCleanup = null;
      }

      injectStyles();

      let stats = loadStats();
      let roundNum = 1;
      let targetWord = TARGET_POOL[Math.floor(Math.random() * TARGET_POOL.length)];
      let guesses = [];
      let currentInput = '';
      let gameOver = false;
      let isChecking = false;
      let keyStates = {};

      container.innerHTML = `
        <div class="wu-wrap" id="wu-root" tabindex="0">
          <div class="wu-header">
            <div>
              <h2 class="wu-title">🟩 Wordle Unlimited</h2>
              <div class="wu-sub" id="wu-dict-info">${TARGET_POOL.length.toLocaleString()}+ Target Words &bull; Dictionary + Wikipedia Lookup &bull; Round #1</div>
            </div>
            <div class="wu-actions">
              <button type="button" class="wu-btn" id="wu-wiki-btn" title="Look up the answer on Wikipedia">📖 Define Answer</button>
              <button type="button" class="wu-btn" id="wu-hint-btn" title="Reveal one unguessed letter">💡 Hint</button>
              <button type="button" class="wu-btn primary" id="wu-next-btn">Next Word ➔</button>
            </div>
          </div>

          <div class="wu-stats-bar" id="wu-stats-bar"></div>
          <div class="wu-toast" id="wu-toast"></div>
          <div class="wu-board" id="wu-board"></div>
          <div class="wu-kb" id="wu-kb"></div>
        </div>
      `;

      const rootEl = container.querySelector('#wu-root');
      const boardEl = container.querySelector('#wu-board');
      const kbEl = container.querySelector('#wu-kb');
      const toastEl = container.querySelector('#wu-toast');
      const statsBarEl = container.querySelector('#wu-stats-bar');
      const dictInfoEl = container.querySelector('#wu-dict-info');

      function updateSubtitle() {
        const countLabel = TARGET_POOL.length >= 5000 ? '5,000+' : `${TARGET_POOL.length.toLocaleString()}+`;
        dictInfoEl.textContent = `${countLabel} Target Words • Dictionary + Wikipedia Check • Round #${roundNum}`;
      }

      expandTargetPoolTo5000(() => updateSubtitle());

      let toastTimer = null;
      function showToast(msg, sticky = false, extraClass = '') {
        clearTimeout(toastTimer);
        toastEl.innerHTML = msg ? `<span class="wu-toast-pill ${extraClass}">${msg}</span>` : '';
        if (msg && !sticky) {
          toastTimer = setTimeout(() => { toastEl.innerHTML = ''; }, 2300);
        }
      }

      function renderStats() {
        const winPct = stats.played ? Math.round((stats.won / stats.played) * 100) : 0;
        statsBarEl.innerHTML = `
          <div class="wu-stat-box"><div class="wu-stat-num">${stats.played}</div><div class="wu-stat-lbl">Played</div></div>
          <div class="wu-stat-box"><div class="wu-stat-num">${winPct}%</div><div class="wu-stat-lbl">Win %</div></div>
          <div class="wu-stat-box"><div class="wu-stat-num">${stats.streak}</div><div class="wu-stat-lbl">Streak</div></div>
          <div class="wu-stat-box"><div class="wu-stat-num">${stats.maxStreak}</div><div class="wu-stat-lbl">Best Streak</div></div>
        `;
      }

      function renderBoard() {
        let html = '';
        for (let r = 0; r < 6; r++) {
          html += `<div class="wu-row" data-row="${r}">`;
          for (let c = 0; c < 5; c++) {
            let letter = '';
            let cls = 'wu-tile';
            if (r < guesses.length) {
              letter = guesses[r].word[c];
              cls += ' ' + guesses[r].states[c];
            } else if (r === guesses.length && c < currentInput.length) {
              letter = currentInput[c];
              cls += ' filled';
            }
            html += `<div class="${cls}">${letter}</div>`;
          }
          html += `</div>`;
        }
        boardEl.innerHTML = html;
      }

      function renderKeyboard() {
        kbEl.innerHTML = KEY_ROWS.map((row) => {
          const keysHtml = row.map((k) => {
            const isWide = k === 'ENTER' || k === '⌫';
            const st = keyStates[k] || '';
            return `<button type="button" class="wu-key ${isWide ? 'wide' : ''} ${st}" data-key="${k}">${k}</button>`;
          }).join('');
          return `<div class="wu-kb-row">${keysHtml}</div>`;
        }).join('');
      }

      function shakeActiveRow() {
        const rowEl = boardEl.querySelector(`[data-row="${guesses.length}"]`);
        if (!rowEl) return;
        rowEl.classList.remove('shake');
        void rowEl.offsetWidth;
        rowEl.classList.add('shake');
      }

      async function submitGuess() {
        if (gameOver || isChecking) return;
        if (currentInput.length < 5) {
          showToast('Not enough letters');
          shakeActiveRow();
          return;
        }

        const guessWord = currentInput;
        isChecking = true;
        showToast('Checking Dictionary & Wikipedia...', true, 'wiki');

        const check = await validateAnyWord(guessWord);
        isChecking = false;

        if (!check.valid) {
          showToast(`"${guessWord}" not found in Dictionary or Wikipedia`);
          shakeActiveRow();
          return;
        }

        const states = scoreGuess(guessWord, targetWord);
        guesses.push({ word: guessWord, states });

        const rank = { correct: 3, present: 2, absent: 1 };
        for (let i = 0; i < 5; i++) {
          const ch = guessWord[i];
          const st = states[i];
          if (!keyStates[ch] || rank[st] > rank[keyStates[ch]]) {
            keyStates[ch] = st;
          }
        }

        const solved = guessWord === targetWord;
        currentInput = '';
        renderBoard();
        renderKeyboard();

        if (solved) {
          gameOver = true;
          stats.played++;
          stats.won++;
          stats.streak++;
          stats.maxStreak = Math.max(stats.maxStreak, stats.streak);
          stats.dist[guesses.length - 1]++;
          saveStats(stats);
          renderStats();
          const praise = ['Genius!', 'Magnificent!', 'Impressive!', 'Splendid!', 'Great!', 'Phew!'];
          showToast(`${praise[guesses.length - 1]} Solved in ${guesses.length}/6 — click Next Word ➔`, true);
        } else if (guesses.length >= 6) {
          gameOver = true;
          stats.played++;
          stats.streak = 0;
          saveStats(stats);
          renderStats();
          showToast(`Answer: ${targetWord} — click Next Word ➔`, true);
        } else {
          showToast('');
        }
      }

      function handleKeyInput(key) {
        if (isChecking) return;
        if (gameOver) {
          if (key === 'ENTER') startNewRound();
          return;
        }
        if (key === '⌫' || key === 'BACKSPACE') {
          currentInput = currentInput.slice(0, -1);
          renderBoard();
        } else if (key === 'ENTER') {
          submitGuess();
        } else if (/^[A-Z]$/.test(key) && currentInput.length < 5) {
          currentInput += key;
          renderBoard();
        }
      }

      function startNewRound() {
        if (isChecking) return;
        roundNum++;
        targetWord = TARGET_POOL[Math.floor(Math.random() * TARGET_POOL.length)];
        guesses = [];
        currentInput = '';
        gameOver = false;
        keyStates = {};
        updateSubtitle();
        showToast('');
        renderBoard();
        renderKeyboard();
      }

      kbEl.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-key]');
        if (btn) handleKeyInput(btn.getAttribute('data-key'));
      });

      container.querySelector('#wu-next-btn').addEventListener('click', startNewRound);

      container.querySelector('#wu-hint-btn').addEventListener('click', () => {
        if (gameOver || isChecking) return;
        const unrevealed = targetWord.split('').filter((ch) => keyStates[ch] !== 'correct');
        const pick = unrevealed.length ? unrevealed[Math.floor(Math.random() * unrevealed.length)] : targetWord[0];
        const pos = targetWord.indexOf(pick) + 1;
        showToast(`💡 Hint: Letter #${pos} is "${pick}"`);
      });

      container.querySelector('#wu-wiki-btn').addEventListener('click', async () => {
        if (!gameOver) {
          showToast('Finish or skip the round first to inspect the word!');
          return;
        }
        showToast(`Fetching Wikipedia summary for ${targetWord}...`, true, 'wiki');
        try {
          const res = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(targetWord.toLowerCase())}`);
          if (res.ok) {
            const data = await res.json();
            const snippet = (data.extract || '').split('. ')[0];
            showToast(snippet ? `📖 ${targetWord}: ${snippet}.` : `📖 "${targetWord}" is a verified English entry.`, true);
          } else {
            showToast(`📖 "${targetWord}" is a verified 5-letter English word.`, true);
          }
        } catch (e) {
          showToast(`📖 "${targetWord}" is a verified 5-letter English word.`, true);
        }
      });

      // 2. Check if Wordle is genuinely active and visible on screen
      function isWordleActiveAndVisible() {
        if (!rootEl || !document.body.contains(rootEl)) return false;
        const rect = rootEl.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return false;
        // Walk up ancestors to catch display:none, visibility:hidden, or opacity:0
        let el = rootEl;
        while (el && el !== document.body) {
          const style = window.getComputedStyle(el);
          if (style.display === 'none' || style.visibility === 'hidden' || parseFloat(style.opacity) === 0) {
            return false;
          }
          el = el.parentElement;
        }
        // Do not hijack typing if user focused an input/textarea or another game container
        const active = document.activeElement;
        if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.isContentEditable)) {
          return false;
        }
        return true;
      }

      function onPhysicalKeyDown(e) {
        if (!isWordleActiveAndVisible()) {
          // If #wu-root was removed from DOM when switching to Quordle, self-destruct
          if (!rootEl || !document.body.contains(rootEl)) {
            cleanup();
          }
          return;
        }
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        const k = e.key.toUpperCase();
        if (k === 'ENTER' || k === 'BACKSPACE' || /^[A-Z]$/.test(k)) {
          e.preventDefault();
          handleKeyInput(k);
        }
      }

      // 3. Auto-cleanup when container is cleared or replaced by Quordle
      const observer = new MutationObserver(() => {
        if (!document.body.contains(rootEl)) {
          cleanup();
        }
      });
      observer.observe(container, { childList: true });

      function cleanup() {
        clearTimeout(toastTimer);
        observer.disconnect();
        window.removeEventListener('keydown', onPhysicalKeyDown);
        if (activeCleanup === cleanup) activeCleanup = null;
      }

      activeCleanup = cleanup;
      window.addEventListener('keydown', onPhysicalKeyDown);

      updateSubtitle();
      renderStats();
      renderBoard();
      renderKeyboard();

      return { destroy: cleanup };
    }
  };
})();
