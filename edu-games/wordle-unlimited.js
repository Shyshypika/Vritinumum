/**
 * wordle-unlimited.js
 * Wordle Unlimited with 5,000+ Target Words & Live Dictionary + Wikipedia Word Validation
 * Usage: window.WordleUnlimited.mount(document.getElementById('active-game-mount'))
 */
(function () {
  // Base curated 5-letter target words (augmented dynamically to 5,000+ via live word APIs)
  const SEED_TARGETS =
    'ABACKABASEABATEABBEYABBOTABHORABIDEABLEDABODEABORTABOUTABOVEABUSEABYSSACORNACRIDACTORACUTEADAGEADAPTADEPTADMITADOBEADOPTADOREADORNADULTAFFIXAFIREAFOOTAFOULAFTERAGAINAGAPEAGATEAGENTAGILEAGINGAGLOWAGONYAGREEAHEAD' +
    'AIDERAIREDAISLEALARMALBUMALERTALGAEALIBIALIENALIGNALIKEALIVEALLAYALLEYALLOTALLOWALLOYALOFTALONEALONGALOOFALOUDALPHAALTARALTERAMASSAMAZEAMBERAMBLEAMENDAMISSAMITYAMONGAMPLEAMPLYAMUSEANGELANGERANGLEANGRYANGST' +
    'ANIMEANKLEANNEXANNOYANODEANTICANVILAORTAAPARTAPHIDAPINGAPNEAAPPLEAPPLYAPRONAPTLYARBORARDORARENAARGUEARISEARMORAROMAAROSEARRAYARROWARSONARTSYASCOTASHENASIDEASKEWASSAYASSETATOLLATONEATTICAUDIOAUDITAUQURAAUNTY' +
    'AVAILAVERTAVIANAVOIDAWAITAWAKEAWARDAWAREAWASHAWFULAWOKEAXIALAXIOMAXIONAZUREBACONBADGEBADLYBAGELBAGGYBAKERBALERBALMYBANALBANJOBARGEBARONBASALBASICBASILBASINBASISBASTEBATCHBATHEBATONBATTYBAWDYBAYOUBEACHBEADY' +
    'BEARDBEASTBEECHBEEFYBEFITBEGANBEGATBEGETBEGINBEGUNBEINGBELCHBELIEBELLEBELLYBELOWBENCHBERETBERRYBERTHBESETBETELBEVELBEZELBIBLEBICEPBIDDYBIGOTBILGEBILLYBINGOBIONICBIOMEBIRCHBIRTHBISONBITTYBLACKBLADEBLAMEBLAND' +
    'BLANKBLAREBLASTBLAZEBLEAKBLEATBLEEDBLEEPBLENDBLESSBLIMPBLINDBLINKBLISSBLITZBLOATBLOCKBLOKEBLONDBLOODBLOOMBLOWNBLUERBLUFFBLUNTBLURBBLURTBLUSHBOARDBOATSBOBBYBONEYBONGOBONUSBOOBYBOOSTBOOTHBOOTYBOOZEBOOZYBORAX' +
    'BORNEBOSOMBOSSYBOTCHBOUGHBOULEBOUNDBOWELBOXERBRACEBRAIDBRAINBRAKEBRANDBRASHBRASSBRAVEBRAVOBRAWLBRAWNBREADBREAKBREEDBRIARBRIBEBRICKBRIDEBRIEFBRINEBRINGBRINKBRINYBRISKBROADBROILBROKEBROODBROOKBROOMBROTHBROWN' +
    'BRUNTBRUSHBRUTEBUCKYBUDDYBUDGEBUGGYBUGLEBUILDBUILTBULGEBULKYBULLYBUNCHBUNNYBURLYBURNTBURSTBUSEDBUSHYBUTCHBUTTEBUXOMBUYERBYLAWCABALCABBYCABINCACAOCACHECACTICADDYCADETCAGEYCAIRNCAMELCAMEOCANALCANDYCANNY' +
    'CANOECANONCAPERCAPUTCARATCARGOCAROLCARRYCARVECASTECATCHCATERCATTYCAULKCAUSECAVILCEASECEDARCELLOCHAFECHAFFCHAINCHAIRCHALKCHAMPCHANTCHAOSCHARDCHARMCHARTCHASECHASMCHEAPCHEATCHECKCHEEKCHEERCHESSCHESTCHICKCHIDE' +
    'CHIEFCHILDCHILICHILLCHIMECHINACHIRPCHOCKCHOIRCHOKECHORDCHORECHOSECHUCKCHUMPCHUNKCHURNCHUTECIDERCIGARCINCHCIRCACIVICCIVILCLACKCLAIMCLAMPCLANGCLANKCLASHCLASPCLASSCLEANCLEARCLEATCLEFCLERKCLICKCLIFFCLIMBCLING' +
    'CLINKCLOAKCLOCKCLONECLOSECLOTHCLOUDCLOUTCLOVECLOWNCLUCKCLUEDCLUMPCLUNGCOACHCOASTCOBRACOCOACOLONCOLORCOMETCOMFYCOMICCOMMACONCHCONDOCONICCOPSECORALCORERCORNYCOUCHCOUGHCOULDCOUNTCOUPECOURTCOVENCOVERCOVET' +
    'COVEYCOWERCOYLYCRACKCRAFTCRAMPCRANECRANKCRASHCRASSCRATECRAVECRAWLCRAZECRAZYCREAKCREAMCREDOCREEDCREEKCREEPCREMECREPECREPTCRESSCRESTCRICKCRIEDCRIERCRIMECRIMPCRISPCROAKCROCKCRONECRONYCROOKCROSSCROUPCROWD' +
    'CROWNCRUDECRUELCRUMBCRUMPCRUSHCRUSTCRYPTCUBICCUMINCURIOCURLYCURRYCURSECURVECURVYCUTIECYBERCYCLECYNICDADDYDAILYDAIRYDAISYDALLYDANCEDANDYDATUMDAUNTDEALTDEATHDEBARDEBITDEBUGDEBUTDECALDECAYDECORDECOYDECRY' +
    'DEFERDEIGNDEITYDELAYDELTADELVEDEMONDEBUGDENIMDENYDEPOTDEPTHDERBYDETERDETOXDEUCEDEVILDIARYDICEYDIGITDILLYDIMLYDINERDINGODINGYDIODEDIRGEDIRTYDISCODITCHDITTODITTYDIVERDIZZYDODGEDODGYDOGMADOINGDOLLYDONOR' +
    'DONUTDOPEYDOUBTDOUGHDOUSEDOWDYDOWELDOWERDOWNYDOWRYDOZENDRAFTDRAINDRAKEDRAMADRANKDRAPEDRAWLDRAWNDREADDREAMDRESSDRIEDDRIERDRIFTDRILLDRINKDRIVEDROITDROLLDRONEDROOLDROOPDROSSDROVEDROWNDROZYDRUIDDRUNKDRYER' +
    'DRYLYDUCHYDUCKYDUMMYDUMPYDUNCEDUSKYDUSTYDUVETDWARFDWELLDWELTDYINGEAGEREAGLEEARLYEARTHEASELEATENEATEREBONYECLATEDICTEDIFYEERIEEGRETEIGHTEJECTEKINGELATEELBOWELDERELECTELEGYELFINELIDEELITELOPEELUDEEMAIL' +
    'EMBEDEMBEREMCEEEMPTYENACTENDOWENEMAENEMYENJOYENNUIENSUEENTERENTRYENVOYEPOCHEPONYMEQUALERODEERRORERUPTESSAYESTERETHERETHICETHOSITUDEEVADEEVENTEVERYEVICTEVOKEEXACTEXALTEXCELEXERTEXILEEXISTEXPELEXTOL' +
    'EXTRAEXULTFABLEFACETFAINTFAIRYFAITHFALSEFANCYFANNYFARCEFATALFATTYFAULTFAUNAFAVORFEASTFECALFEIGNFEINTFELLAFELONFEMMEFEMURFENCEFERALFERRYFETALFETCHFETIDFETUSFEVERFEWERFIBERFIBREFICUSFIELDFIENDFIERYFIFTH' +
    'FIFTYFIGHTFILERFILETFILLYFILMYFILTHFINALFINCHFINERFIRSTFISHYFIXERFIZZYFJORDFLACKFLAILFLAIRFLAKEFLAKYFLAMEFLANKFLAREFLASHFLASKFLECKFLEETFLESHFLICKFLIERFLINGFLINTFLIRTFLOATFLOCKFLOODFLOORFLORAFLOSSFLOUR' +
    'FLOUTFLOWNFLUFFFLUIDFLUKEFLUMEFLUNGFLUNKFLUSHFLUTEFLYERFOAMYFOCALFOCUSFOGGYFOISTFOLIOFOLLYFORAYFORCEFORGEFORGOFORTEFORTHFORTYFORUMFOUNDFOYERFRAILFRAMEFRANKFRAUDFREAKFREEDFREERFRESHFRIARFRIEDFRILLFRISK' +
    'FRITZFROCKFRONDFRONTFROSTFROTHFROWNFR0ZEFROZEFRUITFUDGEFUGUEFULLYFUNGIFUNKYFUNNYFURORFURRYFUSSYFUZZYGAFFEGAILYGAMERGAMMAGAMUTGASSYGAUDYGAUGEGAUNTGAUZEGAWKYGAYLYGAZERGECKOGEEKYGEESEGENIEGENREGHOSTGHOUL' +
    'GIANTGIDDYGIPSYGIRLYGIRTHGIVENGIVERGLADEGLANDGLAREGLASSGLAZEGLEAMGLEANGLIDEGLINTGLOATGLOBEGLOOMGLORYGLOSSGLOVEGLYPHGNASHGNOMEGODLYGOINGGOLEMGOLLYGONADGONERGOODYGOOEYGOOFYGOOSEGORGEGOUGEGOURDGRACEGRADE' +
    'GRAFTGRAILGRAINGRANDGRANTGRAPEGRAPHGRASPGRASSGRATEGRAVEGRAVYGRAZEGREATGRAZEGREEDGREENGREETGRIEFGRILLGRIMEGRIMYGRINDGRIPEGROANGROINGROOMGROPEGROSSGROUPGROUTGROVEGROWLGROWNGRUELGRUFFGRUNTGUARDGUAVA' +
    'GUESSGUESTGUIDEGUILDGUILEGUILTGUISEGULCHGULLYGUMBOGUMMYGUPPYGUSTOGUSTYGYPSYHABITHAIRYHALVEHANDYHAPPYHARDYHAREMHARPYHARRYHARSHHASTEHASTYHATCHHATERHAUNTHAUTEHAVECHAVENHAVOCHAZELHEADYHEARDHEARTHEATHHEAVE' +
    'HEAVYHEDGEHEFTYHEISTHELIXHELLOhenceHERONHILLYHINGEHIPPOHIPPYHITCHHOARDHOBBYHOISTHOLLYHOMERHONEYHONORHORDEHORNYHORSEHOTELHOTLYHOUNDHOUSEHOVELHOVERHOWDYHUMANHUMIDHUMORHUMPHHUMUSHUNCHHUNKYHURRYHUSKYHUSSY' +
    'HUTCHHYDROHYENAHYMENHYPERICILYICINGIDEALIDIOMIDIOTIDLERIDYLLIGLOOILIACIMAGEIMBUEIMPELIMPLYINANEINBOXINCURINDEXINEPTINERTINFERINGOTINLAYINLETINNERVINPUTINTERINTROIONICIRATEIRONYISLETISSUEITCHYIVORY' +
    'JAUNTJAZZYJELLYJERKYYJETTYJEWELJIFFYJOINTJOISTJOKERJOLLYJOUSTJUDGEJUICEJUICYJUMBOJUMPYJUNTAJUNTOJURORKAPPAKARMAKAYAKKEBABKHAKIKINKYKIOSKKITTYKNACKKNAVEKNEADKNEEDKNEELKNELTKNIFEKNOCKKNOLLKNOWNKOALA' +
    'KRILLLABELLABORLADENLADLELAGERLANCELANKYLAPELLAPSELARGELARVALASONLATCHLATERLATHELATTE LAUGHLAYERLEACHLEAFYLEAKYLEANTLEAPTLEARNLEASELEASHLEASTLEAVELEDGELEECHLEERYLEFTYLEGALLEGGYLEMONLEMURLEPERLEVEL' +
    'LEVERLIBELLIEGELIGHTLIKENLILACLIMBOLIMITLINENLINERLINGOLIPIDLITHELIVERLIVIDLLAMALOAMYLOATHLOBBYLOCALLOCUSLODGELOFTYLOGICLOGINLOOPYLOOSELORRYLOSERLOUSELOUSYLOVERLOWERLOWLYLOYALLUCIDLUCKY LUMENLUMPY' +
    'LUNARLUNCHLUNGELUPUSLURCHLURIDLUSTRYLYINGLYMPHLYNCHLYRICMACAWMACHOMACROMADAMMADLYMAFIAMAGICMAGMAMAIZEMAJORMAKERMAMBOMAMMYMANGAMANGOMANGYMANIAMANICMANLYMANORMAPLEMARCHMARRYMARSHMASONMASSEMATCHMATEY' +
    'MAUVEMAXIMMAYBEMAYORMEALYMEANTMEATYMECCAMEDALMEDIAMEDICMELEEMELONMERCYMERGEMERITMERRYMETALMETERMETRO MICRO MIDGEMIDSTMIGHTMILKYMIMICMINCEMINERMINIMMINORMINTYMINUSMIRTHMISERMISSYMOCHAMODALMODELMODEM' +
    'MOGULMOISTMOLARMOLDYMONEYMONTHMOODYMOOSEMORALMORONMORPHMOSSYMOTELMOTIFMOTORMOTTOMOULTMOUNDMOUNTMOURNMOUSEMOUTHMOVERMOVIEMOWERMUCKYMUCUSMUDDYMULCHMUMMYMUNCHMURALMURKYMUSHYMUSICMUSKYMUSTYMYRRHNADIR' +
    'NAIVENANNYNASALNASTYNATALNAVALNAVELNEEDYNEIGHNERDYNERVENEVERNEWERNEWLYNICHE NIECE NIGHTNINJANINTHNOBLENOBLYNOISENOISYNOMADNOOSENORTHNOSEYNOTCHNOVELNUDGENURSENUTTYNYLONNYMPHOAKENOBESEOCCUROCEAN' +
    'OCTALOCTETODDERODDLYOFFALOFFEROFTENOLDENOLDEROLIVEOMBREOMEGAONIONONSETOPERAOPINEOPIUMOPTICORBITORDERORGANOTHEROTTEROUGHTOUNCEOUTDOOUTEROUTGOOVARYOVATEOVERTOVINEOVOIDOWINGOWNEROXIDEOZONEPADDYPAGAN' +
    'PAINTPALERPALSYPANELPANICPANSYPAPALPAPERPARERPARKAPARRYPARSEPARTYPASTAPASTEPASTYPATCHPATIOPATSYPATTYPAUSEPAYEEPAYERPEACEPEACHPEARLPECANPEDALPENALPENCEPENNEPENNYPERCHPERILPERKYPESKYPESTOPETALPETTY' +
    'PHASEPHONEPHONYPHOTOPIANOPICKYPIECEPIETYPIGGYPILOTPINCHPINEYPINKYPINTOPIPERPIQUEPITCHPITHYPIVOTPIXELPIXIEPIZZAPLACEPLAIDPLAINPLAITPLANEPLANKPLANTPLATEPLAZAPLEADPLEATPLIEDPLIERPLUCKPLUMBPLUMEPLUMP' +
    'PLUNKPLUSHPOESYPOINTPOISEPOKERPOLARPOLKAPOLYPPOOCHPOPPYPORCHPOSERPOSITPOSSEPOUCHPOUNDPOUTYPOWERPRANKPRAWNPREENPRESSPRICEPRICKPRIDEPRIEDPRIMEPRIMOPRINTPRIORPRISMPRIVYPRIZEPROBEPRONEPRONGPROOFPROSE' +
    'PROUDPROVEPROWLPROXYPRUDEPRUNEPSALMPUBICPUDGYPUFFYPULPYPULSEPUNCHPUPALPUPILPUPPYPUREEPURERPURGEPURSEPUSHYPUTTYPYGMYQUACKQUAILQUAKEQUALMQUARKQUARTQUASHQUASIQUEENQUEERQUELLQUERYQUESTQUEUEQUICKQUIET' +
    'QUILLQUILTQUIRKQUITEQUOTAQUOTEQUOTHRABBIRABIDRACERRADARRADIIRADIORAINYRAISERAPIDRARERRASPYRATIORATTYRAVENRAYONRAZORREACHREACTREADYREALMREARMREBARREBELREBUSREBUTRECAPRECURRECUTREEDYREFERREFITREGAL' +
    'REHABREIGNRELAXRELAYRELICREMITRENALRENEWREPAYREPELREPLYRERUNRESETRESINRETCHRETRORETRYREUSEREVELREVUERHINORHYMERIDERRIDGERIFLERIGHTRIGIDRIGORRINSERIPENRIPERRISENRISERRISKYRIVALRIVERRIVETROACHROAST' +
    'ROBINROBOTROCKYRODEOROGUEROOMYROOSTROTORROUGEROUGHROUNDROUSEROUTEROVERROWDYROWERROYALRUDDYRUDERRUGBYRULERRUMBARUMORRUPEERURALRUSTYSADLYSAFERSAINTSALADSALLYSALONSALSASALTYSALVESALVOSANDYSANESAPPY' +
    'SASSYSATINSATYRSAUCESAUCYSAUNASAUTESAVORSAVOYSAVVYSCALDSCALESCALPSCALYSCAMPSCANT SCARESCARFSCARYSCENESCINTSCION SCOFFSCOLDSCONESCOOPSCOPESCORESCORNSCOUR SCOUTSCOWL SCRAMSCRAP SCREE SCREWSCRUBSCRUM' +
    'SCUBASEDANSEEDYSEGUESEIZESEEMENSEENSE SERIFSERUMSERVESETUPSEVEN SEVER SEWER SHACKSHADESHADYSHAFTSHAKESHAKYSHALESHALLSHALTSHAMESHANKSHAPESHARD SHARESHARKSHARPSHAVESHAWL SHEARSHEEN SHEEPSHEER' +
    'SHEETSHEIKSHELFSHELLSHIEDSHIFTSHINE SHINY SHIRESHIRK SHIRTSHOALSHOCKSHONESHOOKSHOOTSHORESHORNSHORTSHOUTSHOVESHOWNSHOWYSHREWSHRUBSHRUGSHUCKSHUNTSHUSHSHYLY SIEGESIEVE SIGHTSIGMA SILKYSILLYSINCESINEW' +
    'SINGESIRENSISSYSITARSixTHSIXTY SKATESKIERSKIFFSKILLSKIMPSKIRTSKULKSKULLSKUNKSLACKSLAINSLANGSLANTSLASHSLATESLAVESLEEK SLEEPSLEET SLEPTSLICESLICKSLIDESLIMESLIMYSLINGSLINKSLOOPSLOPESLOSHSLOTHSLUMPSLUNG' +
    'SLUNKSLURPSLYLY SMACKSMALLSMARTSMASH SMEARSMELLSMELTSMILESMIRKSMITESMITHSMOCKSMOKESMOKYSMOTESNACKSNAILSNAKESNAKY SNARESNARLSNEAK SNEERSNIDESNIFFSNIPESNOOPSNOUTSNOWYSNUCKSNUFF SOAPYSOBERSOGGYSOLAR' +
    'SOLID SOLVESONARSONICSOOTHSOOTYSORRYSOUNDSOUTH SOWERSPACESPADESPANKSPARESPARKSPASMSPAWNSPEAKSPEARSPECKSPEEDSPELLSPELTSPENDSPENTSPERMSPICESPICY SPIEDSPIEL SPIKESPIKY SPILLSPILTSPINESPINYSPIRESPLIT' +
    'SPOILSPOKESPOOF SPOOKSPOOL SPOONSPORESPORTSPOUTSPRAYSPREESPRIGSPUNKSPURNSPURT SQUAD SQUATSQUIBSTACKSTAFFSTAGESTAIDSTAINSTAIR STAKESTALESTALKSTALLSTAMPSTANDSTANKSTARESTARKSTARTSTASHSTATESTAVESTEAD' +
    'STEAKSTEALSTEAMSTEEDSTEELSTEEPSTEERSTEINSTERNSTICKSTIFFSTILLSTILTSTINGSTINKSTINTSTOCKSTOICSTOKESTOLESTOMPSTONESTONYSTOODSTOOLSTOOPSTORESTORKSTORMSTORYSTOUTSTOVESTRAPSTRAWSTRAYSTRIPSTRUTSTUCKSTUDY' +
    'STUFFSTUMPSTUNGSTUNKSTUNTSTYLE SUAVESUGARSUIINGSUITESULKYSULLYSUMAC SUNNY SUPERSURER SURGE SURLYSUSHI SWAMISWAMPSWARMSWASHSWATHSWEARSWEATSWEEPSWEETSWELLSWEPTSWIFTSWILLSWINESWINGSWIRLSWISH SWOONSWOOP' +
    'SWORDSWORESWORNSWUNG SYNODSYRUPTABBYTABLETABOOTACITTACKYTALLYTALONTAMERTANGOTANGYTAPER TAPIR TARDYTAROTTASTETASTYTATTYTAUNTTAWNYTEACHTEARYTEASETEDDYTEETHTEMPOTENETTENOR TENSE TENTHTEPIDTERSE TESTY' +
    'THANKTHEFT THEIR THEMETHERE THESETHETATHICKTHIEFTHIGHTHINGTHINKTHIRDTHONGTHORNTHOSETHREETHREWTHROBTHROWTHRUMTHUMBTHUMPTHYMETIARATIBIATIDALTIGER TIGHTTILDE TIMERTIMIDTIPSYTITANTITHE TITLE TOASTTODAY' +
    'TODDYTOKEN TONALTONGATOMICTOOTH TOPAZTOPIC TORCHTORSO TORUSTOTALTOTEMTOUCHTOUGHTOWELTOWERTOXICTOXINTRACE TRACK TRACTTRADETRAILTRAIN TRAIT TRAMPTRASHTRAWLTREADTREATTRENDTRIADTRIALTRIBETRICE TRICKTRIED' +
    'TRIPE TRITE TROLLTROOPTROPETROUTTROVETRUCETRULYTRUMPTRUNKTRUSSTRUSTTRUTHTRYSTTUBAL TUBER TULIPTULLETUMORTUNICTURBO TUTORTWANGTWEAKTWEEDTWEETTWICETWINETWIRL TWISTTWIXT TYINGUDDERULCERULTRAUMBRAUNCLE' +
    'UNCUTUNDERUNDIDUNDUEUNFEDUNFITUNIFYUNIONUNITEUNITYUNLITUNMETUNSETUNTIEUNTILUNWEDUNZIPUPPERUPSETURBANURINEUSAGEUSHERUSINGUSUALUSURPUTILEUTTERVAGUEVALETVALIDVALORVALUEVALVEVAPIDVAPORVAULTVAUNTVEGAN' +
    'VENOMVENUEVERGEVERSEVERSOVERVE VICAR VIDEO VIGILVIGORVILLAVINYLVIOLAVIPERVIRALVIRUSVISITVISORVISTAVITALVIVIDVIXENVOCALVODKAVOGUEVOICEVOILAVOMITVOTERVOUCHVOWELVYINGWACKYWAFERWAGERWAGONWAISTWAIVE' +
    'WALTZWARTYWASTEWATCHWATERWAVERWAXENWEARYWEAVEWEDGEWEEDYWEIGHWEIRDWELCHWELSHWENCHWHACKWHALEWHARF WHEATWHEELWHELPWHEREWHICHWHIFFWHILEWHINEWHINYWHIRLWHISKWHITEWHOLEWHOOPWHOSEWIDENWIDERWIDOWWIDTHWIELD' +
    'WIGHTWILLYWIMPYWINCEWINCHWINDYWISERWISPYWITCHWITTYWOKENWOMANWOMENWOODYWOOERWOOLY WOOZYWORDYWORLDWORRYWORSEWORSTWORTHWOULDWOUNDWOVENWRACKWRATHWREAKWRECKWRESTWRINGWRISTWRITEWRONGWROTEWRUNGWRYLYYACHT' +
    'YEARNYEASTYIELDYOUNG YOUTHZEBRAZESTYZONAL';

  const TARGET_POOL = [];
  const seenTargets = new Set();
  for (let i = 0; i + 5 <= SEED_TARGETS.length; i += 5) {
    const w = SEED_TARGETS.slice(i, i + 5).trim().toUpperCase();
    if (/^[A-Z]{5}$/.test(w) && !seenTargets.has(w)) {
      seenTargets.add(w);
      TARGET_POOL.push(w);
    }
  }

  const CACHE_KEY = 'vritinmum_wordle_api_cache_v1';
  const POOL_CACHE_KEY = 'vritinmum_wordle_5k_pool_v1';
  const STATS_KEY = 'vritinmum_wordle_unlimited_stats_v1';

  // Persistent cache of verified real words (pre-seeded with target pool)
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

  // Expand the target pool to 5,000+ real 5-letter English words via Datamuse & Wikipedia APIs
  let poolExpanded = false;
  async function expandTargetPoolTo5000(onUpdate) {
    if (poolExpanded || TARGET_POOL.length >= 5200) return;
    poolExpanded = true;
    const prefixes = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
    // Fetch batches of common 5-letter English words in background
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

  // Check if ANY 5-letter word is valid using Dictionary API + Wikipedia API fallback
  async function validateAnyWord(word) {
    const upper = word.toUpperCase();
    if (!/^[A-Z]{5}$/.test(upper)) return { valid: false, source: '' };
    if (VERIFIED_WORDS.has(upper)) return { valid: true, source: 'Dictionary' };

    const lower = upper.toLowerCase();

    // 1. Free English Dictionary API (dictionaryapi.dev)
    try {
      const dictRes = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(lower)}`);
      if (dictRes.ok) {
        VERIFIED_WORDS.add(upper);
        persistCaches();
        return { valid: true, source: 'Dictionary API' };
      }
    } catch (e) {}

    // 2. Datamuse exact-word lexicon check (covers plurals, verb conjugations, & 5,000+ common words)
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

    // 3. Wikipedia API fallback (checks if an exact 5-letter article or redirect exists on English Wikipedia)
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

  // Exact Wordle letter-by-letter scoring (handles duplicate letters properly)
  function scoreGuess(guess, target) {
    const result = Array(5).fill('absent');
    const targetChars = target.split('');
    const used = Array(5).fill(false);

    // First pass: exact position matches (Green)
    for (let i = 0; i < 5; i++) {
      if (guess[i] === targetChars[i]) {
        result[i] = 'correct';
        used[i] = true;
      }
    }

    // Second pass: right letter in wrong spot (Yellow)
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
        display: grid;
        grid-template-rows: repeat(6, 1fr);
        gap: 7px;
        width: fit-content;
        margin: 0 auto 20px;
      }
      .wu-row {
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
        display: flex;
        flex-direction: column;
        gap: 7px;
        max-width: 540px;
        margin: 0 auto;
      }
      .wu-kb-row {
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

  window.WordleUnlimited = {
    mount(container) {
      if (!container) return;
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
        <div class="wu-wrap" id="wu-root">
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

      const boardEl = container.querySelector('#wu-board');
      const kbEl = container.querySelector('#wu-kb');
      const toastEl = container.querySelector('#wu-toast');
      const statsBarEl = container.querySelector('#wu-stats-bar');
      const dictInfoEl = container.querySelector('#wu-dict-info');

      function updateSubtitle() {
        const countLabel = TARGET_POOL.length >= 5000 ? '5,000+' : `${TARGET_POOL.length.toLocaleString()}+`;
        dictInfoEl.textContent = `${countLabel} Target Words • Dictionary + Wikipedia Check • Round #${roundNum}`;
      }

      // Expand target word pool in background to 5,000+ words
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

      function onPhysicalKeyDown(e) {
        if (!document.body.contains(container) || container.offsetParent === null) return;
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        const k = e.key.toUpperCase();
        if (k === 'ENTER' || k === 'BACKSPACE' || /^[A-Z]$/.test(k)) {
          e.preventDefault();
          handleKeyInput(k);
        }
      }

      window.addEventListener('keydown', onPhysicalKeyDown);

      updateSubtitle();
      renderStats();
      renderBoard();
      renderKeyboard();

      return {
        destroy() {
          window.removeEventListener('keydown', onPhysicalKeyDown);
        }
      };
    }
  };
})();