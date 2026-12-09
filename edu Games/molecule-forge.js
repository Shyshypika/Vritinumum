/**
 * Molecule Forge - Interactive Drag-and-Drop Chemistry Sandbox & 1,500 Molecule Index
 * File: edu Games/molecule-forge.js
 * Works on both file:// protocol and GitHub Pages.
 */

(function () {
  // ==========================================
  // 1. ELEMENTS & UNLOCK PROGRESSION
  // ==========================================
  const ELEMENTS = [
    { sym: 'H',  name: 'Hydrogen',   num: 1,  color: '#38bdf8', maxBonds: 1, cost: 0,    desc: 'Lightest element; forms 1 covalent bond.' },
    { sym: 'C',  name: 'Carbon',     num: 6,  color: '#94a3b8', maxBonds: 4, cost: 0,    desc: 'Backbone of organic chemistry; forms 4 bonds.' },
    { sym: 'N',  name: 'Nitrogen',   num: 7,  color: '#818cf8', maxBonds: 3, cost: 0,    desc: 'Essential for amino acids, DNA, and atmospheres.' },
    { sym: 'O',  name: 'Oxygen',     num: 8,  color: '#f87171', maxBonds: 2, cost: 0,    desc: 'Reactive nonmetal vital for respiration and combustion.' },
    { sym: 'Na', name: 'Sodium',     num: 11, color: '#fbbf24', maxBonds: 1, cost: 0,    desc: 'Soft alkali metal; forms ionic bonds with halogens & OH.' },
    { sym: 'Cl', name: 'Chlorine',   num: 17, color: '#4ade80', maxBonds: 1, cost: 35,   desc: 'Reactive halogen used in salts and water purification.' },
    { sym: 'S',  name: 'Sulfur',     num: 16, color: '#facc15', maxBonds: 6, cost: 90,   desc: 'Yellow multivalent nonmetal key to proteins and acids.' },
    { sym: 'P',  name: 'Phosphorus', num: 15, color: '#fb923c', maxBonds: 5, cost: 160,  desc: 'Essential for ATP energy transfer and DNA backbones.' },
    { sym: 'Ca', name: 'Calcium',    num: 20, color: '#e2e8f0', maxBonds: 2, cost: 250,  desc: 'Alkaline earth metal building bones, shells, and limestone.' },
    { sym: 'Fe', name: 'Iron',       num: 26, color: '#f97316', maxBonds: 3, cost: 380,  desc: 'Transition metal core of hemoglobin and industrial steel.' },
    { sym: 'Cu', name: 'Copper',     num: 29, color: '#d97706', maxBonds: 2, cost: 520,  desc: 'Ductile conductive metal known since antiquity.' },
    { sym: 'Si', name: 'Silicon',    num: 14, color: '#64748b', maxBonds: 4, cost: 700,  desc: 'Metalloid foundation of Earth’s crust and semiconductors.' },
    { sym: 'K',  name: 'Potassium',  num: 19, color: '#c084fc', maxBonds: 1, cost: 900,  desc: 'Vital electrolyte for nerve signaling and plant growth.' },
    { sym: 'Mg', name: 'Magnesium',  num: 12, color: '#2dd4bf', maxBonds: 2, cost: 1150, desc: 'Light structural metal at the center of chlorophyll.' },
    { sym: 'Al', name: 'Aluminum',   num: 13, color: '#cbd5e1', maxBonds: 3, cost: 1450, desc: 'Lightweight, corrosion-resistant post-transition metal.' },
    { sym: 'F',  name: 'Fluorine',   num: 9,  color: '#a3e635', maxBonds: 1, cost: 1800, desc: 'Most electronegative element; forms ultra-strong bonds.' },
    { sym: 'Br', name: 'Bromine',    num: 35, color: '#b91c1c', maxBonds: 1, cost: 2200, desc: 'Red-brown liquid halogen used in flame retardants and optics.' },
    { sym: 'I',  name: 'Iodine',     num: 53, color: '#a855f7', maxBonds: 1, cost: 2650, desc: 'Heavy halogen essential for thyroid hormones.' },
    { sym: 'Zn', name: 'Zinc',       num: 30, color: '#7dd3fc', maxBonds: 2, cost: 3150, desc: 'Essential enzyme cofactor and galvanizing metal.' },
    { sym: 'Ag', name: 'Silver',     num: 47, color: '#f1f5f9', maxBonds: 1, cost: 3700, desc: 'Highest electrical conductivity of any metal.' },
    { sym: 'Au', name: 'Gold',       num: 79, color: '#eab308', maxBonds: 3, cost: 4400, desc: 'Noble metal prized for electronics and chemical stability.' },
    { sym: 'Ti', name: 'Titanium',   num: 22, color: '#9ca3af', maxBonds: 4, cost: 5200, desc: 'High-strength, low-density aerospace transition metal.' }
  ];

  // ==========================================
  // 2. CORE SYNTHESIZABLE RECIPES
  // ==========================================
  const CORE_RECIPES = [
    { id: 'H2', formula: 'H₂', name: 'Molecular Hydrogen', atoms: { H: 2 }, process: 'spark', rp: 15, year: '1766 (Henry Cavendish)', category: 'Diatomic Gas', blurb: 'The most abundant molecule in the universe, fueling stars and clean fuel cells.' },
    { id: 'O2', formula: 'O₂', name: 'Dioxygen', atoms: { O: 2 }, process: 'ambient', rp: 15, year: '1774 (Joseph Priestley & Carl Scheele)', category: 'Diatomic Gas', blurb: 'Makes up 21% of Earth’s atmosphere and drives aerobic cellular respiration.' },
    { id: 'N2', formula: 'N₂', name: 'Dinitrogen', atoms: { N: 2 }, process: 'ambient', rp: 15, year: '1772 (Daniel Rutherford)', category: 'Diatomic Gas', blurb: 'Bound by one of the strongest triple bonds in nature, comprising 78% of air.' },
    { id: 'H2O', formula: 'H₂O', name: 'Water', atoms: { H: 2, O: 1 }, process: 'spark', rp: 25, year: '1781 (Henry Cavendish)', category: 'Oxide / Solvent', blurb: 'The universal solvent of life; its bent polar geometry gives it high surface tension.' },
    { id: 'CO2', formula: 'CO₂', name: 'Carbon Dioxide', atoms: { C: 1, O: 2 }, process: 'heat', rp: 25, year: '1754 (Joseph Black)', category: 'Oxide', blurb: 'Linear greenhouse gas exhaled by animals and fixed by plants during photosynthesis.' },
    { id: 'CO', formula: 'CO', name: 'Carbon Monoxide', atoms: { C: 1, O: 1 }, process: 'heat', rp: 20, year: '1776 (Joseph de Lassone)', category: 'Oxide', blurb: 'Colorless, triple-bonded gas formed during incomplete combustion of carbon.' },
    { id: 'CH4', formula: 'CH₄', name: 'Methane', atoms: { C: 1, H: 4 }, process: 'pressure', rp: 30, year: '1776 (Alessandro Volta)', category: 'Hydrocarbon', blurb: 'Simplest tetrahedral alkane and primary component of natural gas.' },
    { id: 'NH3', formula: 'NH₃', name: 'Ammonia', atoms: { N: 1, H: 3 }, process: 'pressure', rp: 35, year: '1774 (Joseph Priestley; Haber process 1909)', category: 'Hydride', blurb: 'Trigonal pyramidal gas foundational to modern agricultural fertilizers.' },
    { id: 'NO2', formula: 'NO₂', name: 'Nitrogen Dioxide', atoms: { N: 1, O: 2 }, process: 'spark', rp: 30, year: '1772 (Joseph Priestley)', category: 'Oxide', blurb: 'Reddish-brown paramagnetic gas formed during lightning strikes and high-heat combustion.' },
    { id: 'H2O2', formula: 'H₂O₂', name: 'Hydrogen Peroxide', atoms: { H: 2, O: 2 }, process: 'electro', rp: 40, year: '1818 (Louis Jacques Thénard)', category: 'Peroxide', blurb: 'Unstable oxidizer with an oxygen-oxygen single bond, used as an antiseptic and propellant.' },
    { id: 'C2H2', formula: 'C₂H₂', name: 'Acetylene', atoms: { C: 2, H: 2 }, process: 'spark', rp: 45, year: '1836 (Edmund Davy)', category: 'Alkyne', blurb: 'Linear carbon-carbon triple-bonded hydrocarbon burning at over 3,000 °C in welding torches.' },
    { id: 'C2H4', formula: 'C₂H₄', name: 'Ethylene', atoms: { C: 2, H: 4 }, process: 'heat', rp: 45, year: '1795 (Dutch chemists Deiman et al.)', category: 'Alkene', blurb: 'Planar double-bonded molecule acting as a plant ripening hormone and polymer building block.' },
    { id: 'C2H5OH', formula: 'C₂H₆O', name: 'Ethanol', atoms: { C: 2, H: 6, O: 1 }, process: 'ambient', rp: 55, year: 'Ancient (Pure 1796)', category: 'Alcohol', blurb: 'Two-carbon alcohol produced by yeast fermentation, used as a biofuel and solvent.' },
    { id: 'CH3COOH', formula: 'C₂H₄O₂', name: 'Acetic Acid', atoms: { C: 2, H: 4, O: 2 }, process: 'ambient', rp: 60, year: 'Ancient (Pure 1700 by Georg Stahl)', category: 'Carboxylic Acid', blurb: 'Gives vinegar its sour taste and pungent smell.' },
    { id: 'NaOH', formula: 'NaOH', name: 'Sodium Hydroxide', atoms: { Na: 1, O: 1, H: 1 }, process: 'ambient', rp: 45, year: '1807 (Humphry Davy)', category: 'Base / Alkali', blurb: 'Strong caustic base (lye) essential for soap making and paper pulping.' },
    { id: 'Na2CO3', formula: 'Na₂CO₃', name: 'Sodium Carbonate', atoms: { Na: 2, C: 1, O: 3 }, process: 'heat', rp: 55, year: '1791 (Nicolas Leblanc)', category: 'Salt', blurb: 'Soda ash used for millennia in glass manufacturing and water softening.' },
    { id: 'NaCl', formula: 'NaCl', name: 'Sodium Chloride', atoms: { Na: 1, Cl: 1 }, process: 'ambient', rp: 50, year: 'Prehistoric (Crystal structure 1913)', category: 'Ionic Halide', blurb: 'Table salt; forms a cubic crystal lattice vital for nerve impulses and fluid balance.' },
    { id: 'HCl', formula: 'HCl', name: 'Hydrogen Chloride', atoms: { H: 1, Cl: 1 }, process: 'spark', rp: 55, year: 'c. 800 AD (Jabir ibn Hayyan)', category: 'Acid', blurb: 'Forms hydrochloric acid in water—the primary digestive acid in the human stomach.' },
    { id: 'NaClO', formula: 'NaClO', name: 'Sodium Hypochlorite', atoms: { Na: 1, Cl: 1, O: 1 }, process: 'electro', rp: 65, year: '1789 (Claude Louis Berthollet)', category: 'Oxidizer', blurb: 'Active disinfecting agent in household bleach and municipal water sanitation.' },
    { id: 'CHCl3', formula: 'CHCl₃', name: 'Chloroform', atoms: { C: 1, H: 1, Cl: 3 }, process: 'heat', rp: 75, year: '1831 (Liebig, Soubeiran & Guthrie)', category: 'Haloalkane', blurb: 'Dense sweet-smelling organic solvent introduced as an early surgical anesthetic in 1847.' },
    { id: 'SO2', formula: 'SO₂', name: 'Sulfur Dioxide', atoms: { S: 1, O: 2 }, process: 'heat', rp: 70, year: 'Ancient (Isolated 1775 by Priestley)', category: 'Oxide', blurb: 'Volcanic gas used as a wine preservative and precursor to sulfuric acid.' },
    { id: 'H2SO4', formula: 'H₂SO₄', name: 'Sulfuric Acid', atoms: { H: 2, S: 1, O: 4 }, process: 'heat', rp: 95, year: 'c. 8th century (Contact process 1831)', category: 'Mineral Acid', blurb: 'The "King of Chemicals," produced in massive quantities for fertilizers and batteries.' },
    { id: 'H2S', formula: 'H₂S', name: 'Hydrogen Sulfide', atoms: { H: 2, S: 1 }, process: 'pressure', rp: 75, year: '1777 (Carl Wilhelm Scheele)', category: 'Hydride', blurb: 'Chalcogen hydride famous for its rotten-egg odor and role in hydrothermal vents.' },
    { id: 'H3PO4', formula: 'H₃PO₄', name: 'Phosphoric Acid', atoms: { H: 3, P: 1, O: 4 }, process: 'heat', rp: 110, year: '1777 (Carl Wilhelm Scheele)', category: 'Mineral Acid', blurb: 'Triprotic acid used in fertilizers, rust removal, and food acidulants.' },
    { id: 'PH3', formula: 'PH₃', name: 'Phosphine', atoms: { P: 1, H: 3 }, process: 'pressure', rp: 105, year: '1783 (Philippe Gengembre)', category: 'Pnictogen Hydride', blurb: 'Flammable, toxic gas used in semiconductor doping and fumigation.' },
    { id: 'CaCO3', formula: 'CaCO₃', name: 'Calcium Carbonate', atoms: { Ca: 1, C: 1, O: 3 }, process: 'pressure', rp: 130, year: 'Prehistoric (Analyzed c. 1750s)', category: 'Mineral / Salt', blurb: 'Primary mineral in limestone, marble, chalk, pearls, and marine shells.' },
    { id: 'CaO', formula: 'CaO', name: 'Calcium Oxide', atoms: { Ca: 1, O: 1 }, process: 'heat', rp: 120, year: 'Prehistoric (Ancient mortars)', category: 'Oxide', blurb: 'Quicklime produced by roasting limestone; essential ingredient in Portland cement.' },
    { id: 'Fe2O3', formula: 'Fe₂O₃', name: 'Iron(III) Oxide', atoms: { Fe: 2, O: 3 }, process: 'heat', rp: 150, year: 'Prehistoric (Hematite pigment)', category: 'Transition Oxide', blurb: 'Hematite and rust; primary iron ore smelted to produce steel and gives Mars its red hue.' },
    { id: 'FeS2', formula: 'FeS₂', name: 'Iron Disulfide (Pyrite)', atoms: { Fe: 1, S: 2 }, process: 'pressure', rp: 160, year: 'Ancient ("Fool’s Gold")', category: 'Sulfide Mineral', blurb: 'Brassy metallic crystals that spark when struck against steel.' },
    { id: 'CuSO4', formula: 'CuSO₄', name: 'Copper(II) Sulfate', atoms: { Cu: 1, S: 1, O: 4 }, process: 'electro', rp: 185, year: 'Ancient (Blue vitriol)', category: 'Transition Salt', blurb: 'Forms vibrant bright-blue pentahydrate crystals used in electroplating and agriculture.' },
    { id: 'SiO2', formula: 'SiO₂', name: 'Silicon Dioxide', atoms: { Si: 1, O: 2 }, process: 'heat', rp: 210, year: 'Prehistoric (Quartz; identified 1811)', category: 'Network Covalent', blurb: 'Quartz and silica sand; forms covalent network lattices used in glass and fiber optics.' },
    { id: 'SiC', formula: 'SiC', name: 'Silicon Carbide', atoms: { Si: 1, C: 1 }, process: 'heat', rp: 230, year: '1891 (Edward Goodrich Acheson)', category: 'Ceramic', blurb: 'Carborundum—an ultra-hard synthetic diamond-like abrasive and high-power semiconductor.' },
    { id: 'KNO3', formula: 'KNO₃', name: 'Potassium Nitrate', atoms: { K: 1, N: 1, O: 3 }, process: 'ambient', rp: 250, year: 'c. 9th century (Saltpeter)', category: 'Nitrate Salt', blurb: 'Saltpeter—a crucial oxidizer in historical black powder, fertilizers, and food preservation.' },
    { id: 'MgO', formula: 'MgO', name: 'Magnesium Oxide', atoms: { Mg: 1, O: 1 }, process: 'spark', rp: 275, year: '1755 (Joseph Black)', category: 'Oxide', blurb: 'White refractory mineral formed when magnesium burns with a blinding ultraviolet flame.' },
    { id: 'Al2O3', formula: 'Al₂O₃', name: 'Aluminum Oxide', atoms: { Al: 2, O: 3 }, process: 'heat', rp: 310, year: '1886 (Hall–Héroult process)', category: 'Oxide / Mineral', blurb: 'Corundum—with trace chromium it becomes ruby; with titanium and iron, sapphire.' },
    { id: 'C2F4', formula: 'C₂F₄', name: 'Tetrafluoroethylene', atoms: { C: 2, F: 4 }, process: 'pressure', rp: 360, year: '1938 (Roy Plunkett)', category: 'Fluorocarbon', blurb: 'Monomer that polymerizes into Teflon, famous for ultra-low friction and chemical inertness.' },
    { id: 'AgBr', formula: 'AgBr', name: 'Silver Bromide', atoms: { Ag: 1, Br: 1 }, process: 'ambient', rp: 420, year: '1826 (Carl Löwig & Antoine Balard)', category: 'Halide', blurb: 'Light-sensitive pale-yellow salt that powered traditional photographic film.' },
    { id: 'TiO2', formula: 'TiO₂', name: 'Titanium Dioxide', atoms: { Ti: 1, O: 2 }, process: 'heat', rp: 500, year: '1791 (William Gregor; pigment 1916)', category: 'Oxide', blurb: 'Brilliant white pigment with a high refractive index used in paints, sunscreens, and photocatalysts.' }
  ];

  // ==========================================
  // 3. PROCEDURAL GENERATOR FOR 1,500 MOLECULES
  // ==========================================
  function generate1500Index() {
    const db = [];
    const seen = new Set();

    function addEntry(formula, name, category, year, blurb, synthesizable = false) {
      if (db.length >= 1500) return;
      const key = formula + '|' + name;
      if (seen.has(key)) return;
      seen.add(key);
      db.push({
        id: db.length + 1,
        formula,
        name,
        category,
        year,
        blurb,
        synthesizable
      });
    }

    CORE_RECIPES.forEach((m) => {
      addEntry(m.formula, m.name, m.category, m.year, m.blurb, true);
    });

    const notableMolecules = [
      { formula: 'C₆H₆', name: 'Benzene', category: 'Aromatic Hydrocarbon', year: '1825 (Michael Faraday; ring structure 1865 by Kekulé)', blurb: 'Planar hexagonal ring with delocalized pi electrons; cornerstone of aromatic organic chemistry.' },
      { formula: 'C₆H₁₂O₆', name: 'Glucose', category: 'Monosaccharide', year: '1747 (Andreas Marggraf; structure 1891 by Emil Fischer)', blurb: 'Primary energy sugar fueling cellular respiration across nearly all living organisms.' },
      { formula: 'C₁₂H₂₂O₁₁', name: 'Sucrose', category: 'Disaccharide', year: 'c. 500 BC (Crystallized from sugarcane in ancient India)', blurb: 'Table sugar formed by linking glucose and fructose via a glycosidic bond.' },
      { formula: 'C₉H₈O₄', name: 'Aspirin (Acetylsalicylic Acid)', category: 'Pharmaceutical', year: '1897 (Felix Hoffmann at Bayer)', blurb: 'Cyclooxygenase-inhibiting analgesic and anti-inflammatory derived from willow bark salicin.' },
      { formula: 'C₈H₁₀N₄O₂', name: 'Caffeine', category: 'Alkaloid', year: '1819 (Friedlieb Ferdinand Runge)', blurb: 'Adenosine-receptor antagonist found in coffee and tea that promotes alertness.' },
      { formula: 'C₁₆H₁₈N₂O₄S', name: 'Penicillin G', category: 'Antibiotic', year: '1928 (Alexander Fleming; structure 1945 by Dorothy Hodgkin)', blurb: 'First mass-produced beta-lactam antibiotic that revolutionized modern medicine.' },
      { formula: 'C₂₀H₂₅N₃O', name: 'Retinol (Vitamin A)', category: 'Vitamin', year: '1913 (McCollum & Davis; synthesized 1947)', blurb: 'Fat-soluble terpenoid essential for low-light vision and epithelial cell health.' },
      { formula: 'C₆H₈O₆', name: 'Ascorbic Acid (Vitamin C)', category: 'Vitamin', year: '1928 (Albert Szent-Györgyi)', blurb: 'Essential antioxidant cofactor required for collagen synthesis and scurvy prevention.' },
      { formula: 'C₆₀', name: 'Buckminsterfullerene', category: 'Allotrope', year: '1985 (Kroto, Curl & Smalley)', blurb: 'Soccer-ball-shaped cage of 60 carbon atoms that launched modern fullerene nanotechnology.' },
      { formula: 'CH₄N₂O', name: 'Urea', category: 'Organic Amide', year: '1828 (Friedrich Wöhler)', blurb: 'First organic compound synthesized from inorganic precursors, disproving vitalism.' },
      { formula: 'C₈H₉NO₂', name: 'Acetaminophen (Paracetamol)', category: 'Pharmaceutical', year: '1877 (Harmon Northrop Morse)', blurb: 'Widely used antipyretic and analgesic synthesized via acetylation of para-aminophenol.' },
      { formula: 'C₂₁H₃₀O₂', name: 'Progesterone', category: 'Steroid Hormone', year: '1934 (Isolated independently by four research groups)', blurb: 'Endogenous steroid hormone vital to the menstrual cycle and pregnancy.' },
      { formula: 'C₁₀H₁₆N₅O₁₃P₃', name: 'Adenosine Triphosphate (ATP)', category: 'Nucleotide', year: '1929 (Karl Lohmann, Cyrus Fiske & Yellapragada Subbarow)', blurb: 'Universal molecular currency of intracellular energy transfer in biology.' },
      { formula: 'O₃', name: 'Ozone', category: 'Allotrope', year: '1839 (Christian Friedrich Schönbein)', blurb: 'Triatomic oxygen allotrope shielding Earth’s biosphere from ultraviolet radiation.' },
      { formula: 'N₂O', name: 'Nitrous Oxide', category: 'Oxide', year: '1772 (Joseph Priestley)', blurb: 'Laughing gas; used as a medical anesthetic, propellant, and oxidizer.' },
      { formula: 'SF₆', name: 'Sulfur Hexafluoride', category: 'Inorganic Gas', year: '1901 (Henri Moissan & Paul Lebeau)', blurb: 'Dense octahedral electrical insulator gas six times heavier than air.' },
      { formula: 'XeF₄', name: 'Xenon Tetrafluoride', category: 'Noble Gas Compound', year: '1962 (Howard Claassen, Henry Selig & John Malm)', blurb: 'Square-planar crystal proving noble gases can form stable covalent bonds.' },
      { formula: 'C₃H₅N₃O₉', name: 'Nitroglycerin', category: 'Nitrate Ester', year: '1847 (Ascanio Sobrero)', blurb: 'High-energy explosive stabilized by Alfred Nobel into dynamite, also used as a vasodilator.' },
      { formula: 'C₈H₈', name: 'Cubane', category: 'Polycyclic Hydrocarbon', year: '1964 (Philip Eaton & Thomas Cole)', blurb: 'Eight carbon atoms arranged at the vertices of a cube with strained 90-degree bond angles.' },
      { formula: 'C₄H₁₀O', name: 'Diethyl Ether', category: 'Ether', year: '1540 (Valerius Cordus)', blurb: 'Volatile organic solvent used in the first public surgical anesthesia demonstration in 1846.' }
    ];

    notableMolecules.forEach((m) => addEntry(m.formula, m.name, m.category, m.year, m.blurb, false));

    const subDigits = ['₀', '₁', '₂', '₃', '₄', '₅', '₆', '₇', '₈', '₉'];
    const toSub = (n) => String(n).split('').map((d) => subDigits[Number(d)]).join('');

    const greekPrefixes = [
      '', 'Meth', 'Eth', 'Prop', 'But', 'Pent', 'Hex', 'Hept', 'Oct', 'Non', 'Dec',
      'Undec', 'Dodec', 'Tridec', 'Tetradec', 'Pentadec', 'Hexadec', 'Heptadec', 'Octadec', 'Nonadec', 'Icos',
      'Henicos', 'Docos', 'Tricos', 'Tetracos', 'Pentacos', 'Hexacos', 'Heptacos', 'Octacos', 'Nonacos', 'Triacont',
      'Hentriacont', 'Dotriacont', 'Tritriacont', 'Tetratriacont', 'Pentatriacont', 'Hexatriacont', 'Heptatriacont', 'Octatriacont', 'Nonatriacont', 'Tetracont',
      'Hentetracont', 'Dotetracont', 'Tritetracont', 'Tetratetracont', 'Pentatetracont', 'Hexatetracont', 'Heptatetracont', 'Octatetracont', 'Nonatetracont', 'Pentacont'
    ];

    for (let n = 1; n <= 50; n++) {
      addEntry(`C${n > 1 ? toSub(n) : ''}H${toSub(2 * n + 2)}`, greekPrefixes[n] + 'ane', 'Alkane Hydrocarbon',
        n <= 4 ? '1776–1849 (Early gas & petroleum isolation)' : '1850s–1920s (Fractional distillation & Wurtz synthesis)',
        `Saturated linear alkane with ${n} carbon atom${n > 1 ? 's' : ''}; exhibits predictable boiling-point scaling via van der Waals forces.`);
    }

    for (let n = 2; n <= 45; n++) {
      addEntry(`C${toSub(n)}H${toSub(2 * n)}`, (n > 3 ? '1-' : '') + greekPrefixes[n] + 'ene', 'Alkene Hydrocarbon',
        n <= 6 ? '1795–1860s (Dehydration of alcohols)' : '1870s–1930s (Catalytic cracking)',
        `Unsaturated hydrocarbon containing a terminal carbon-carbon double bond (C=C), used in polymerization.`);
    }

    for (let n = 2; n <= 40; n++) {
      addEntry(`C${toSub(n)}H${toSub(2 * n - 2)}`, (n > 3 ? '1-' : '') + greekPrefixes[n] + 'yne', 'Alkyne Hydrocarbon',
        n === 2 ? '1836 (Edmund Davy)' : '1860s–1920s (Dehydrohalogenation)',
        `Linear-geometry triple-bonded hydrocarbon (C≡C) with acidic terminal sp-hybridized C–H protons.`);
    }

    for (let n = 1; n <= 40; n++) {
      addEntry(`C${n > 1 ? toSub(n) : ''}H${toSub(2 * n + 2)}O`, (n > 2 ? '1-' : '') + greekPrefixes[n] + 'anol', 'Primary Alcohol',
        n === 1 ? '1661 (Robert Boyle)' : n === 2 ? 'Ancient fermentation' : '1850s–1910s (Aldehyde reduction)',
        `Primary hydroxyl (-OH) organic compound capable of hydrogen bonding and oxidation to aldehydes.`);
    }

    const commonAcidNames = {
      1: 'Formic Acid (Methanoic Acid)', 2: 'Acetic Acid (Ethanoic Acid)', 3: 'Propionic Acid',
      4: 'Butyric Acid', 5: 'Valeric Acid', 6: 'Caproic Acid', 7: 'Enanthic Acid',
      8: 'Caprylic Acid', 9: 'Pelargonic Acid', 10: 'Capric Acid', 12: 'Lauric Acid',
      14: 'Myristic Acid', 16: 'Palmitic Acid', 18: 'Stearic Acid', 20: 'Arachidic Acid'
    };
    for (let n = 1; n <= 40; n++) {
      addEntry(`C${n > 1 ? toSub(n) : ''}H${toSub(2 * n)}O₂`, commonAcidNames[n] || (greekPrefixes[n] + 'anoic Acid'), 'Carboxylic Acid',
        n <= 4 ? '1671–1814 (Distillation of ants, vinegar & butter)' : '1840s–1890s (Chevreul lipid saponification)',
        `Organic acid bearing a carboxyl (-COOH) functional group; higher members form natural fatty acids.`);
    }

    for (let n = 1; n <= 35; n++) {
      addEntry(`C${n > 1 ? toSub(n) : ''}H${toSub(2 * n)}O`, n === 1 ? 'Formaldehyde' : n === 2 ? 'Acetaldehyde' : greekPrefixes[n] + 'anal', 'Aldehyde',
        n <= 2 ? '1774–1859 (Scheele & Butlerov)' : '1870s–1920s (Alcohol dehydrogenation)',
        `Terminal carbonyl (R-CHO) compound valued in fragrance chemistry, resins, and organic synthesis.`);
    }

    for (let n = 3; n <= 35; n++) {
      addEntry(`C${toSub(n)}H${toSub(2 * n)}O`, n === 3 ? 'Acetone (Propanone)' : n === 4 ? 'Butanone (MEK)' : `2-${greekPrefixes[n]}anone`, 'Ketone',
        n === 3 ? '1606 (Andreas Libavius)' : '1860s–1910s (Ketonic decarboxylation)',
        `Internal carbonyl (R₂C=O) solvent and metabolic intermediate resistant to mild oxidation.`);
    }

    for (let n = 3; n <= 30; n++) {
      addEntry(`C${toSub(n)}H${toSub(2 * n)}`, 'Cyclo' + greekPrefixes[n].toLowerCase() + 'ane', 'Cycloalkane',
        n === 3 ? '1882 (August Freund)' : n === 6 ? '1894 (Adolf von Baeyer)' : '1926 (Leopold Ružička)',
        `Saturated monocyclic hydrocarbon ring with ${n} carbons; ring strain varies with geometry.`);
    }

    const halogens = [
      { sym: 'F', prefix: 'Fluoro', year: '1835–1930s (Dumas & Swarts fluorination)' },
      { sym: 'Cl', prefix: '1-Chloro', year: '1800–1870s (Hydrochlorination of alcohols)' },
      { sym: 'Br', prefix: '1-Bromo', year: '1826–1880s (Balard & PBr₃ reactions)' },
      { sym: 'I', prefix: '1-Iodo', year: '1815–1875 (Gay-Lussac & Williamson synthesis)' }
    ];
    halogens.forEach((hal) => {
      for (let n = 1; n <= 35; n++) {
        const cleanPrefix = n <= 2 ? hal.prefix.replace('1-', '') : hal.prefix;
        addEntry(`C${n > 1 ? toSub(n) : ''}H${toSub(2 * n + 1)}${hal.sym}`, cleanPrefix + greekPrefixes[n].toLowerCase() + 'ane', 'Organohalide',
          hal.year, `Alkyl halide reagent widely used in nucleophilic substitution (SN1/SN2) and Grignard reactions.`);
      }
    });

    for (let n = 1; n <= 35; n++) {
      addEntry(`C${n > 1 ? toSub(n) : ''}H${toSub(2 * n + 3)}N`, (n > 2 ? '1-' : '') + greekPrefixes[n] + 'anamine', 'Primary Amine',
        n <= 3 ? '1849 (Charles-Adolphe Wurtz)' : '1860s–1910s (Hofmann & Gabriel synthesis)',
        `Basic nitrogenous compound with a lone electron pair, acting as a nucleophile and proton acceptor.`);
    }

    for (let n = 1; n <= 30; n++) {
      addEntry(`C${n > 1 ? toSub(n) : ''}H${toSub(2 * n + 2)}S`, (n > 2 ? '1-' : '') + greekPrefixes[n] + 'anethiol', 'Thiol (Mercaptan)',
        n <= 2 ? '1834 (William Christopher Zeise)' : '1850s–1900s (Sulfhydryl synthesis)',
        `Sulfur analog of an alcohol (-SH) known for strong odor and high affinity for gold and heavy metals.`);
    }

    const aminoAcids = [
      ['Glycine', 'C₂H₅NO₂', '1820 (Henri Braconnot)'], ['Alanine', 'C₃H₇NO₂', '1850 (Adolph Strecker)'],
      ['Valine', 'C₅H₁₁NO₂', '1856 (Gorup-Besanez)'], ['Leucine', 'C₆H₁₃NO₂', '1819 (Joseph Louis Proust)'],
      ['Isoleucine', 'C₆H₁₃NO₂', '1904 (Felix Ehrlich)'], ['Proline', 'C₅H₉NO₂', '1900 (Richard Willstätter)'],
      ['Phenylalanine', 'C₉H₁₁NO₂', '1879 (Schulze & Barbieri)'], ['Tyrosine', 'C₉H₁₁NO₃', '1846 (Justus von Liebig)'],
      ['Tryptophan', 'C₁₁H₁₂N₂O₂', '1901 (Frederick Gowland Hopkins)'], ['Serine', 'C₃H₇NO₃', '1865 (Emil Cramer)'],
      ['Threonine', 'C₄H₉NO₃', '1936 (William Cumming Rose)'], ['Cysteine', 'C₃H₇NO₂S', '1884 (Eugen Baumann)'],
      ['Methionine', 'C₅H₁₁NO₂S', '1922 (John Howard Mueller)'], ['Asparagine', 'C₄H₈N₂O₃', '1806 (Vauquelin & Robiquet)'],
      ['Glutamine', 'C₅H₁₀N₂O₃', '1883 (Schulze & Bosshard)'], ['Aspartic Acid', 'C₄H₇NO₄', '1827 (Auguste-Arthur Plisson)'],
      ['Glutamic Acid', 'C₅H₉NO₄', '1866 (Karl Heinrich Ritthausen)'], ['Lysine', 'C₆H₁₄N₂O₂', '1889 (Edmund Drechsel)'],
      ['Arginine', 'C₆H₁₄N₄O₂', '1886 (Schulze & Steiger)'], ['Histidine', 'C₆H₉N₃O₂', '1896 (Albrecht Kossel)']
    ];
    aminoAcids.forEach(([name, formula, year]) => {
      addEntry(formula, name, 'Amino Acid', year, `Essential building block of proteins forming peptide bonds on cellular ribosomes.`);
    });

    const cations = [
      { sym: 'Li', name: 'Lithium', charge: 1, year: '1817 (Johan August Arfwedson)' },
      { sym: 'Na', name: 'Sodium', charge: 1, year: '1807 (Humphry Davy)' },
      { sym: 'K', name: 'Potassium', charge: 1, year: '1807 (Humphry Davy)' },
      { sym: 'Rb', name: 'Rubidium', charge: 1, year: '1861 (Bunsen & Kirchhoff)' },
      { sym: 'Cs', name: 'Cesium', charge: 1, year: '1860 (Bunsen & Kirchhoff)' },
      { sym: 'Ag', name: 'Silver', charge: 1, year: 'Ancient metallurgy & alchemy' },
      { sym: 'NH₄', name: 'Ammonium', charge: 1, year: '1808 (Humphry Davy)' },
      { sym: 'Mg', name: 'Magnesium', charge: 2, year: '1808 (Humphry Davy)' },
      { sym: 'Ca', name: 'Calcium', charge: 2, year: '1808 (Humphry Davy)' },
      { sym: 'Sr', name: 'Strontium', charge: 2, year: '1790 (Adair Crawford)' },
      { sym: 'Ba', name: 'Barium', charge: 2, year: '1774 (Carl Wilhelm Scheele)' },
      { sym: 'Fe', name: 'Iron(II)', charge: 2, year: '18th-century analytical chemistry' },
      { sym: 'Co', name: 'Cobalt(II)', charge: 2, year: '1735 (Georg Brandt)' },
      { sym: 'Ni', name: 'Nickel(II)', charge: 2, year: '1751 (Axel Fredrik Cronstedt)' },
      { sym: 'Cu', name: 'Copper(II)', charge: 2, year: 'Ancient vitriol & mineral chemistry' },
      { sym: 'Zn', name: 'Zinc', charge: 2, year: '1746 (Andreas Marggraf)' },
      { sym: 'Mn', name: 'Manganese(II)', charge: 2, year: '1774 (Johan Gottlieb Gahn)' },
      { sym: 'Pb', name: 'Lead(II)', charge: 2, year: 'Ancient Roman & alchemical salts' },
      { sym: 'Sn', name: 'Tin(II)', charge: 2, year: 'Ancient metallurgy & 18th-century salts' },
      { sym: 'Al', name: 'Aluminum', charge: 3, year: '1825 (Hans Christian Ørsted)' },
      { sym: 'Fe', name: 'Iron(III)', charge: 3, year: '18th-century ferric salt characterization' },
      { sym: 'Cr', name: 'Chromium(III)', charge: 3, year: '1797 (Louis Nicolas Vauquelin)' },
      { sym: 'Bi', name: 'Bismuth(III)', charge: 3, year: '1753 (Claude François Geoffroy)' },
      { sym: 'La', name: 'Lanthanum', charge: 3, year: '1839 (Carl Gustaf Mosander)' },
      { sym: 'Ce', name: 'Cerium(III)', charge: 3, year: '1803 (Berzelius, Hisinger & Klaproth)' },
      { sym: 'Nd', name: 'Neodymium', charge: 3, year: '1885 (Carl Auer von Welsbach)' },
      { sym: 'Y', name: 'Yttrium', charge: 3, year: '1794 (Johan Gadolin)' },
      { sym: 'Ga', name: 'Gallium', charge: 3, year: '1875 (Paul-Émile Lecoq de Boisbaudran)' },
      { sym: 'In', name: 'Indium', charge: 3, year: '1863 (Ferdinand Reich & Hieronymous Richter)' },
      { sym: 'Ti', name: 'Titanium(IV)', charge: 4, year: '1791 (William Gregor)' },
      { sym: 'Zr', name: 'Zirconium(IV)', charge: 4, year: '1789 (Martin Heinrich Klaproth)' }
    ];

    const anions = [
      { sym: 'F', name: 'Fluoride', charge: 1, poly: false, desc: 'Ionic halide salt used in optics, metallurgy, and electrolytes.' },
      { sym: 'Cl', name: 'Chloride', charge: 1, poly: false, desc: 'Crystalline water-soluble ionic chloride salt.' },
      { sym: 'Br', name: 'Bromide', charge: 1, poly: false, desc: 'Heavy halide salt used in synthesis and photochemical materials.' },
      { sym: 'I', name: 'Iodide', charge: 1, poly: false, desc: 'Polarizable iodide salt prized in catalysis and scintillation crystals.' },
      { sym: 'OH', name: 'Hydroxide', charge: 1, poly: true, desc: 'Basic metal hydroxide forming alkaline solutions or amphoteric precipitates.' },
      { sym: 'NO₃', name: 'Nitrate', charge: 1, poly: true, desc: 'Trigonal planar nitrate salt known for high water solubility and oxidizing behavior.' },
      { sym: 'NO₂', name: 'Nitrite', charge: 1, poly: true, desc: 'Bent oxyanion salt used as a chemical intermediate and corrosion inhibitor.' },
      { sym: 'ClO₃', name: 'Chlorate', charge: 1, poly: true, desc: 'Strong oxidizing oxyhalide salt used in pyrotechnics and oxygen generators.' },
      { sym: 'ClO₄', name: 'Perchlorate', charge: 1, poly: true, desc: 'Tetrahedral high-energy oxidizer used in solid rocket propellants.' },
      { sym: 'MnO₄', name: 'Permanganate', charge: 1, poly: true, desc: 'Deep-violet transition-metal oxyanion functioning as a potent analytical oxidant.' },
      { sym: 'CH₃COO', name: 'Acetate', charge: 1, poly: true, desc: 'Organometallic carboxylate salt widely used in buffers and textile mordants.' },
      { sym: 'CN', name: 'Cyanide', charge: 1, poly: true, desc: 'Linear pseudohalide salt used in electroplating and gold extraction.' },
      { sym: 'SCN', name: 'Thiocyanate', charge: 1, poly: true, desc: 'Ambidentate pseudohalide ligand forming vivid coordination complexes.' },
      { sym: 'HCO₃', name: 'Bicarbonate', charge: 1, poly: true, desc: 'Amphoteric hydrogen carbonate salt acting as a pH buffer.' },
      { sym: 'O', name: 'Oxide', charge: 2, poly: false, desc: 'Refractory binary metal oxide forming ceramic and mineral lattices.' },
      { sym: 'S', name: 'Sulfide', charge: 2, poly: false, desc: 'Chalcogenide compound commonly occurring as natural ore minerals and semiconductors.' },
      { sym: 'SO₄', name: 'Sulfate', charge: 2, poly: true, desc: 'Tetrahedral sulfate salt occurring widely in evaporite minerals and hydrates.' },
      { sym: 'SO₃', name: 'Sulfite', charge: 2, poly: true, desc: 'Reducing oxyanion salt used in pulping, dechlorination, and preservation.' },
      { sym: 'CO₃', name: 'Carbonate', charge: 2, poly: true, desc: 'Trigonal planar carbonate mineral decomposing into metal oxides upon heating.' },
      { sym: 'CrO₄', name: 'Chromate', charge: 2, poly: true, desc: 'Brightly colored tetrahedral oxyanion salt used in pigments and corrosion inhibitors.' },
      { sym: 'Cr₂O₇', name: 'Dichromate', charge: 2, poly: true, desc: 'Orange bridged oxyanion salt serving as a classic laboratory oxidizing agent.' },
      { sym: 'C₂O₄', name: 'Oxalate', charge: 2, poly: true, desc: 'Bidentate dicarboxylate ligand forming low-solubility chelate salts.' },
      { sym: 'SiO₃', name: 'Metasilicate', charge: 2, poly: true, desc: 'Chain-forming silicate compound central to geology, ceramics, and cements.' },
      { sym: 'HPO₄', name: 'Hydrogen Phosphate', charge: 2, poly: true, desc: 'Dibasic phosphate salt vital to biological buffering and fertilizer chemistry.' },
      { sym: 'PO₄', name: 'Phosphate', charge: 3, poly: true, desc: 'Tetrahedral orthophosphate mineral forming apatites, ceramics, and nutrients.' },
      { sym: 'BO₃', name: 'Orthoborate', charge: 3, poly: true, desc: 'Boron-oxygen salt valued in nonlinear optics, glasses, and flame retardants.' }
    ];

    const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));

    cations.forEach((cat) => {
      anions.forEach((an) => {
        if (db.length >= 1500) return;
        const g = gcd(cat.charge, an.charge);
        const cCount = an.charge / g;
        const aCount = cat.charge / g;
        const catPart = cCount > 1 ? (cat.sym === 'NH₄' ? `(NH₄)${toSub(cCount)}` : `${cat.sym}${toSub(cCount)}`) : cat.sym;
        const anPart = aCount > 1 ? (an.poly ? `(${an.sym})${toSub(aCount)}` : `${an.sym}${toSub(aCount)}`) : an.sym;
        const formula = catPart + anPart;
        const name = `${cat.name} ${an.name}`;
        addEntry(formula, name, 'Inorganic Salt / Compound', cat.year, `${name} (${formula}): ${an.desc}`);
      });
    });

    const metals = ['Ti', 'Zr', 'Hf', 'V', 'Nb', 'Ta', 'Cr', 'Mo', 'W', 'Fe', 'Co', 'Ni', 'Cu', 'Zn', 'Al', 'Si', 'B', 'Y', 'La', 'Ce'];
    const metalNames = {
      Ti: 'Titanium', Zr: 'Zirconium', Hf: 'Hafnium', V: 'Vanadium', Nb: 'Niobium', Ta: 'Tantalum',
      Cr: 'Chromium', Mo: 'Molybdenum', W: 'Tungsten', Fe: 'Iron', Co: 'Cobalt', Ni: 'Nickel',
      Cu: 'Copper', Zn: 'Zinc', Al: 'Aluminum', Si: 'Silicon', B: 'Boron', Y: 'Yttrium', La: 'Lanthanum', Ce: 'Cerium'
    };
    const nonMetals = [
      { sym: 'C', name: 'Carbide', desc: 'Ultra-hard interstitial refractory carbide used in cutting tools and armor.' },
      { sym: 'N', name: 'Nitride', desc: 'High-melting refractory nitride ceramic valued for wear resistance and electronics.' },
      { sym: 'B₂', name: 'Diboride', desc: 'Layered hexagonal ceramic exhibiting high thermal and electrical conductivity.' },
      { sym: 'Si₂', name: 'Disilicide', desc: 'Oxidation-resistant refractory silicide used in high-temperature heating elements.' },
      { sym: 'P', name: 'Phosphide', desc: 'Semiconducting or metallic binary phosphide used in optoelectronics and metallurgy.' },
      { sym: 'Se', name: 'Selenide', desc: 'Chalcogenide compound with tunable bandgaps for photovoltaics and infrared optics.' },
      { sym: 'Te', name: 'Telluride', desc: 'Heavy chalcogenide material prized for thermoelectric power generation and sensors.' }
    ];

    metals.forEach((m) => {
      nonMetals.forEach((nm) => {
        if (db.length >= 1500 || m === nm.sym) return;
        addEntry(`${m}${nm.sym}`, `${metalNames[m]} ${nm.name}`, 'Refractory / Semiconductor', '1890s–1950s (High-temperature solid-state synthesis)', nm.desc);
      });
    });

    return db.slice(0, 1500);
  }

  const MOLECULE_INDEX = generate1500Index();

  // ==========================================
  // 4. GAME STATE & PERSISTENCE
  // ==========================================
  const STORAGE_KEY = 'vritinmum_molecule_forge_v2';
  const defaultState = {
    rp: 0,
    unlockedElements: ['H', 'C', 'N', 'O', 'Na'],
    discoveredMolecules: []
  };

  let state = loadState();

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return JSON.parse(JSON.stringify(defaultState));
      const parsed = JSON.parse(raw);
      return {
        rp: typeof parsed.rp === 'number' ? parsed.rp : 0,
        unlockedElements: Array.isArray(parsed.unlockedElements) && parsed.unlockedElements.length >= 5
          ? parsed.unlockedElements
          : ['H', 'C', 'N', 'O', 'Na'],
        discoveredMolecules: Array.isArray(parsed.discoveredMolecules) ? parsed.discoveredMolecules : []
      };
    } catch (e) {
      return JSON.parse(JSON.stringify(defaultState));
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  // ==========================================
  // 5. INTERACTIVE CANVAS SANDBOX STATE
  // ==========================================
  const TOOLS = [
    { id: 'hand',     label: 'Drag & Bond', icon: '🖐️', color: '#38bdf8', desc: 'Drag atoms onto each other to bond them, or move clusters around.' },
    { id: 'ambient',  label: 'Catalyst',    icon: '🧪', color: '#4ade80', desc: 'Click or drag onto a bonded cluster to stabilize Room Temp reactions.' },
    { id: 'heat',     label: 'Bunsen Heat', icon: '🔥', color: '#f97316', desc: 'Click or drag onto a bonded cluster to apply 1200 °C thermal energy.' },
    { id: 'spark',    label: 'Arc Spark',   icon: '⚡', color: '#facc15', desc: 'Click or drag onto a bonded cluster to fire a high-voltage plasma spark.' },
    { id: 'pressure', label: 'Compressor',  icon: '🗜️', color: '#a855f7', desc: 'Click or drag onto a bonded cluster to apply 250 atm pressure.' },
    { id: 'electro',  label: 'Electrolysis',icon: '🔋', color: '#2dd4bf', desc: 'Click or drag onto a bonded cluster to run DC electrolysis.' },
    { id: 'cut',      label: 'Break Bond',  icon: '✂️', color: '#f87171', desc: 'Click a bond line or atom to split bonds apart.' }
  ];

  let activeTool = 'hand';
  let activeTab = 'forge';
  let indexSearch = '';
  let indexFilter = 'ALL';
  let indexPage = 1;
  const PAGE_SIZE = 30;
  let selectedIndexMol = MOLECULE_INDEX[0];

  let banner = {
    type: 'info',
    text: 'Spawn or drag elements into the Reaction Canvas, drag atoms onto each other to bond them, then apply a Tool (Heat, Spark, Pressure, etc.) directly onto the bonded cluster!'
  };

  // Workspace entities
  let nextAtomId = 1;
  let atoms = []; // { id, sym, x, y, vx, vy }
  let bonds = []; // { a, b, order }
  let particles = []; // visual sparks/flames/rings
  let dragState = null; // { mode: 'atom'|'tool', atomId?, clusterIds?, toolId?, x, y, offsetX, offsetY }
  let animFrameId = null;

  function initDefaultAtoms() {
    if (atoms.length === 0) {
      spawnAtom('O', 310, 175);
      spawnAtom('H', 225, 135);
      spawnAtom('H', 225, 215);
    }
  }

  function spawnAtom(sym, x, y) {
    if (atoms.length >= 24) {
      banner = { type: 'warn', text: 'Workbench limit reached (24 atoms). Clear or synthesize existing clusters first.' };
      return null;
    }
    const px = typeof x === 'number' ? x : 140 + Math.random() * 340;
    const py = typeof y === 'number' ? y : 90 + Math.random() * 190;
    const atom = { id: nextAtomId++, sym, x: px, y: py };
    atoms.push(atom);
    spawnParticles(px, py, '#38bdf8', 10);
    return atom;
  }

  function getElementMeta(sym) {
    return ELEMENTS.find((e) => e.sym === sym) || ELEMENTS[0];
  }

  function getConnectedCluster(startAtomId) {
    const visited = new Set([startAtomId]);
    const queue = [startAtomId];
    while (queue.length > 0) {
      const curr = queue.shift();
      bonds.forEach((b) => {
        if (b.a === curr && !visited.has(b.b)) {
          visited.add(b.b);
          queue.push(b.b);
        } else if (b.b === curr && !visited.has(b.a)) {
          visited.add(b.a);
          queue.push(b.a);
        }
      });
    }
    return Array.from(visited);
  }

  function bondAtoms(id1, id2) {
    if (id1 === id2) return false;
    const existing = bonds.find((b) => (b.a === id1 && b.b === id2) || (b.a === id2 && b.b === id1));
    const a1 = atoms.find((a) => a.id === id1);
    const a2 = atoms.find((a) => a.id === id2);
    if (!a1 || !a2) return false;

    if (existing) {
      if (existing.order < 3) {
        existing.order += 1;
        spawnParticles((a1.x + a2.x) / 2, (a1.y + a2.y) / 2, '#facc15', 12);
        return true;
      }
      return false;
    }

    bonds.push({ a: id1, b: id2, order: 1 });
    // Gently position them at clean bond distance if overlapping
    const dx = a2.x - a1.x;
    const dy = a2.y - a1.y;
    const dist = Math.hypot(dx, dy) || 1;
    const targetDist = 56;
    a1.x = a2.x - (dx / dist) * targetDist;
    a1.y = a2.y - (dy / dist) * targetDist;

    spawnParticles((a1.x + a2.x) / 2, (a1.y + a2.y) / 2, '#4ade80', 14);
    return true;
  }

  function spawnParticles(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const speed = 1.2 + Math.random() * 2.8;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1.0,
        color
      });
    }
  }

  function formatFormulaFromCounts(counts) {
    const subDigits = ['₀', '₁', '₂', '₃', '₄', '₅', '₆', '₇', '₈', '₉'];
    const toSub = (n) => String(n).split('').map((d) => subDigits[Number(d)]).join('');
    const keys = Object.keys(counts).sort((a, b) => {
      if (a === 'C') return -1;
      if (b === 'C') return 1;
      if (a === 'H') return -1;
      if (b === 'H') return 1;
      return a.localeCompare(b);
    });
    return keys.map((k) => k + (counts[k] > 1 ? toSub(counts[k]) : '')).join('');
  }

  function applyProcessToCluster(atomId, processId, container) {
    const clusterIds = getConnectedCluster(atomId);
    const clusterAtoms = atoms.filter((a) => clusterIds.includes(a.id));
    if (clusterAtoms.length === 0) return;

    const cx = clusterAtoms.reduce((s, a) => s + a.x, 0) / clusterAtoms.length;
    const cy = clusterAtoms.reduce((s, a) => s + a.y, 0) / clusterAtoms.length;
    const toolObj = TOOLS.find((t) => t.id === processId);
    spawnParticles(cx, cy, toolObj ? toolObj.color : '#38bdf8', 24);

    if (processId === 'cut') {
      bonds = bonds.filter((b) => !clusterIds.includes(b.a) && !clusterIds.includes(b.b));
      banner = { type: 'info', text: 'Split all chemical bonds in that cluster.' };
      updateBannerUI(container);
      return;
    }

    const counts = {};
    clusterAtoms.forEach((a) => {
      counts[a.sym] = (counts[a.sym] || 0) + 1;
    });

    const atomsMatch = (recAtoms) => {
      const k1 = Object.keys(recAtoms);
      const k2 = Object.keys(counts);
      if (k1.length !== k2.length) return false;
      return k1.every((k) => recAtoms[k] === counts[k]);
    };

    const exactMatch = CORE_RECIPES.find((r) => atomsMatch(r.atoms) && r.process === processId);
    if (exactMatch) {
      const isNew = !state.discoveredMolecules.includes(exactMatch.id);
      const earnedRp = isNew ? exactMatch.rp : Math.max(5, Math.floor(exactMatch.rp * 0.25));
      state.rp += earnedRp;
      if (isNew) state.discoveredMolecules.push(exactMatch.id);
      saveState();

      // Remove synthesized cluster atoms & bonds
      atoms = atoms.filter((a) => !clusterIds.includes(a.id));
      bonds = bonds.filter((b) => !clusterIds.includes(b.a) && !clusterIds.includes(b.b));
      spawnParticles(cx, cy, '#22c55e', 36);

      banner = {
        type: 'ok',
        text: isNew
          ? `NEW DISCOVERY! ${toolObj.icon} Synthesized ${exactMatch.name} (${exactMatch.formula}) (+${earnedRp} RP)`
          : `Synthesized ${exactMatch.name} (${exactMatch.formula}) again (+${earnedRp} RP)`
      };
      renderGame(container);
      return;
    }

    const formulaStr = formatFormulaFromCounts(counts);
    const wrongCond = CORE_RECIPES.find((r) => atomsMatch(r.atoms));
    if (wrongCond) {
      const reqTool = TOOLS.find((t) => t.id === wrongCond.process);
      banner = {
        type: 'warn',
        text: `Cluster ${formulaStr} has the right atoms, but requires ${reqTool.icon} ${reqTool.label} instead of ${toolObj.label}!`
      };
    } else if (clusterAtoms.length === 1) {
      banner = {
        type: 'warn',
        text: `Single ${clusterAtoms[0].sym} atom heated/energized—drag another atom onto it first to form a bond!`
      };
    } else {
      banner = {
        type: 'err',
        text: `No stable compound formed from ${formulaStr} under ${toolObj.label}. Try adding/removing atoms or using another tool.`
      };
    }
    updateBannerUI(container);
  }

  function updateBannerUI(container) {
    const el = container.querySelector('#mf-live-banner');
    if (!el) return;
    el.className = 'mf-banner ' + (banner.type === 'ok' ? 'ok' : banner.type === 'warn' ? 'warn' : banner.type === 'err' ? 'err' : '');
    el.textContent = banner.text;
  }

  // ==========================================
  // 6. CANVAS RENDERING & POINTER INTERACTION
  // ==========================================
  function setupCanvas(container) {
    const canvas = container.querySelector('#mf-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    if (animFrameId) cancelAnimationFrame(animFrameId);

    function getCanvasPos(evt) {
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      const clientX = evt.touches ? evt.touches[0].clientX : evt.clientX;
      const clientY = evt.touches ? evt.touches[0].clientY : evt.clientY;
      return {
        x: (clientX - rect.left) * scaleX,
        y: (clientY - rect.top) * scaleY
      };
    }

    function findAtomAt(x, y) {
      for (let i = atoms.length - 1; i >= 0; i--) {
        const a = atoms[i];
        if (Math.hypot(a.x - x, a.y - y) <= 26) return a;
      }
      return null;
    }

    // HTML5 Drag-and-Drop from Periodic Bench or Tool Dock onto Canvas
    canvas.addEventListener('dragover', (e) => {
      e.preventDefault();
    });

    canvas.addEventListener('drop', (e) => {
      e.preventDefault();
      const pos = getCanvasPos(e);
      const droppedSym = e.dataTransfer.getData('text/element');
      const droppedTool = e.dataTransfer.getData('text/tool');

      if (droppedSym) {
        const newAtom = spawnAtom(droppedSym, pos.x, pos.y);
        if (newAtom) {
          // If dropped directly onto an existing atom, auto-bond!
          const target = atoms.find((a) => a.id !== newAtom.id && Math.hypot(a.x - pos.x, a.y - pos.y) <= 44);
          if (target) {
            bondAtoms(newAtom.id, target.id);
            banner = { type: 'info', text: `Bonded ${newAtom.sym} to ${target.sym}! Apply a reaction tool (Heat, Spark, etc.) to synthesize.` };
            updateBannerUI(container);
          }
        }
      } else if (droppedTool) {
        const hit = findAtomAt(pos.x, pos.y);
        if (hit) {
          applyProcessToCluster(hit.id, droppedTool, container);
        } else {
          const toolObj = TOOLS.find((t) => t.id === droppedTool);
          spawnParticles(pos.x, pos.y, toolObj ? toolObj.color : '#38bdf8', 16);
          banner = { type: 'warn', text: `Drop ${toolObj.label} directly onto a bonded atom cluster!` };
          updateBannerUI(container);
        }
      }
    });

    // Pointer / Mouse / Touch inside Canvas
    function onPointerDown(e) {
      const pos = getCanvasPos(e);
      const hitAtom = findAtomAt(pos.x, pos.y);

      if (activeTool !== 'hand') {
        if (hitAtom) {
          applyProcessToCluster(hitAtom.id, activeTool, container);
        } else {
          const toolObj = TOOLS.find((t) => t.id === activeTool);
          spawnParticles(pos.x, pos.y, toolObj ? toolObj.color : '#38bdf8', 14);
        }
        return;
      }

      if (hitAtom) {
        const clusterIds = getConnectedCluster(hitAtom.id);
        const startPositions = {};
        clusterIds.forEach((id) => {
          const a = atoms.find((item) => item.id === id);
          if (a) startPositions[id] = { x: a.x, y: a.y };
        });
        dragState = {
          atomId: hitAtom.id,
          clusterIds,
          startPositions,
          startX: pos.x,
          startY: pos.y,
          currX: pos.x,
          currY: pos.y
        };
      }
    }

    function onPointerMove(e) {
      if (!dragState) return;
      if (e.cancelable) e.preventDefault();
      const pos = getCanvasPos(e);
      dragState.currX = pos.x;
      dragState.currY = pos.y;
      const dx = pos.x - dragState.startX;
      const dy = pos.y - dragState.startY;

      dragState.clusterIds.forEach((id) => {
        const a = atoms.find((item) => item.id === id);
        const orig = dragState.startPositions[id];
        if (a && orig) {
          a.x = Math.max(28, Math.min(canvas.width - 28, orig.x + dx));
          a.y = Math.max(28, Math.min(canvas.height - 28, orig.y + dy));
        }
      });
    }

    function onPointerUp() {
      if (!dragState) return;
      const draggedAtom = atoms.find((a) => a.id === dragState.atomId);
      if (draggedAtom) {
        // Check if dragged atom overlaps another atom outside its cluster -> BOND!
        const nearbyTarget = atoms.find(
          (other) =>
            !dragState.clusterIds.includes(other.id) &&
            Math.hypot(other.x - draggedAtom.x, other.y - draggedAtom.y) <= 46
        );
        if (nearbyTarget) {
          bondAtoms(draggedAtom.id, nearbyTarget.id);
          const newCluster = getConnectedCluster(draggedAtom.id);
          const counts = {};
          atoms.filter((a) => newCluster.includes(a.id)).forEach((a) => {
            counts[a.sym] = (counts[a.sym] || 0) + 1;
          });
          banner = {
            type: 'info',
            text: `Bonded! Cluster formula is now ${formatFormulaFromCounts(counts)}. Select or drag a tool (Heat, Spark, Pressure, Catalyst) onto it!`
          };
          updateBannerUI(container);
        }
      }
      dragState = null;
    }

    canvas.addEventListener('mousedown', onPointerDown);
    window.addEventListener('mousemove', onPointerMove);
    window.addEventListener('mouseup', onPointerUp);
    canvas.addEventListener('touchstart', onPointerDown, { passive: false });
    window.addEventListener('touchmove', onPointerMove, { passive: false });
    window.addEventListener('touchend', onPointerUp);

    function drawLoop() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Subtle grid background
      ctx.strokeStyle = 'rgba(51, 65, 85, 0.35)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < canvas.width; gx += 32) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, canvas.height);
        ctx.stroke();
      }
      for (let gy = 0; gy < canvas.height; gy += 32) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(canvas.width, gy);
        ctx.stroke();
      }

      // Draw cluster formula labels above bonded groups
      const visitedClusters = new Set();
      atoms.forEach((a) => {
        if (visitedClusters.has(a.id)) return;
        const cIds = getConnectedCluster(a.id);
        cIds.forEach((id) => visitedClusters.add(id));
        if (cIds.length > 1) {
          const cAtoms = atoms.filter((item) => cIds.includes(item.id));
          const minY = Math.min(...cAtoms.map((item) => item.y));
          const avgX = cAtoms.reduce((s, item) => s + item.x, 0) / cAtoms.length;
          const counts = {};
          cAtoms.forEach((item) => (counts[item.sym] = (counts[item.sym] || 0) + 1));
          const label = formatFormulaFromCounts(counts);

          ctx.font = 'bold 13px system-ui, sans-serif';
          const w = ctx.measureText(label).width + 16;
          ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.roundRect(avgX - w / 2, Math.max(8, minY - 46), w, 22, 6);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#38bdf8';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(label, avgX, Math.max(19, minY - 35));
        }
      });

      // Draw proximity bond preview line while dragging
      if (dragState) {
        const draggedAtom = atoms.find((a) => a.id === dragState.atomId);
        if (draggedAtom) {
          const candidate = atoms.find(
            (other) =>
              !dragState.clusterIds.includes(other.id) &&
              Math.hypot(other.x - draggedAtom.x, other.y - draggedAtom.y) <= 68
          );
          if (candidate) {
            ctx.save();
            ctx.strokeStyle = '#4ade80';
            ctx.setLineDash([5, 5]);
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(draggedAtom.x, draggedAtom.y);
            ctx.lineTo(candidate.x, candidate.y);
            ctx.stroke();
            ctx.restore();
          }
        }
      }

      // Draw chemical bonds
      bonds.forEach((b) => {
        const a1 = atoms.find((a) => a.id === b.a);
        const a2 = atoms.find((a) => a.id === b.b);
        if (!a1 || !a2) return;

        const dx = a2.x - a1.x;
        const dy = a2.y - a1.y;
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len;
        const ny = dx / len;

        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 3.2;

        if (b.order === 1) {
          ctx.beginPath();
          ctx.moveTo(a1.x, a1.y);
          ctx.lineTo(a2.x, a2.y);
          ctx.stroke();
        } else if (b.order === 2) {
          [-4, 4].forEach((offset) => {
            ctx.beginPath();
            ctx.moveTo(a1.x + nx * offset, a1.y + ny * offset);
            ctx.lineTo(a2.x + nx * offset, a2.y + ny * offset);
            ctx.stroke();
          });
        } else {
          [-6, 0, 6].forEach((offset) => {
            ctx.beginPath();
            ctx.moveTo(a1.x + nx * offset, a1.y + ny * offset);
            ctx.lineTo(a2.x + nx * offset, a2.y + ny * offset);
            ctx.stroke();
          });
        }
      });

      // Draw atoms
      atoms.forEach((a) => {
        const meta = getElementMeta(a.sym);
        ctx.save();
        ctx.beginPath();
        ctx.arc(a.x, a.y, 22, 0, Math.PI * 2);
        ctx.fillStyle = '#0f172a';
        ctx.fill();
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = meta.color;
        ctx.stroke();

        ctx.fillStyle = meta.color;
        ctx.font = '800 15px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(a.sym, a.x, a.y + 1);
        ctx.restore();
      });

      // Draw reaction particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.035;
        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      animFrameId = requestAnimationFrame(drawLoop);
    }

    drawLoop();
  }

  // ==========================================
  // 7. UI STYLES & RENDERING
  // ==========================================
  function injectStyles() {
    if (document.getElementById('mf-styles')) return;
    const style = document.createElement('style');
    style.id = 'mf-styles';
    style.textContent = `
      .mf-wrap {
        font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        background: #0b1120;
        color: #f8fafc;
        border: 1px solid #1e293b;
        border-radius: 16px;
        overflow: hidden;
        box-shadow: 0 20px 45px rgba(0,0,0,0.45);
        max-width: 1200px;
        margin: 0 auto;
      }
      .mf-topbar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 16px 22px;
        background: linear-gradient(135deg, #0f172a 0%, #172554 100%);
        border-bottom: 1px solid #1e293b;
      }
      .mf-brand { display: flex; align-items: center; gap: 12px; }
      .mf-title { font-size: 1.25rem; font-weight: 800; margin: 0; }
      .mf-sub { font-size: 0.8rem; color: #94a3b8; margin: 2px 0 0; }
      .mf-stats { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }
      .mf-pill {
        background: rgba(15, 23, 42, 0.85);
        border: 1px solid #334155;
        padding: 6px 12px;
        border-radius: 999px;
        font-size: 0.82rem;
        font-weight: 600;
      }
      .mf-pill span { color: #38bdf8; }
      .mf-tabs {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        padding: 12px 22px;
        background: #0f172a;
        border-bottom: 1px solid #1e293b;
      }
      .mf-tab-btn {
        background: #1e293b;
        color: #cbd5e1;
        border: 1px solid #334155;
        padding: 8px 16px;
        border-radius: 8px;
        font-weight: 600;
        font-size: 0.88rem;
        cursor: pointer;
      }
      .mf-tab-btn:hover { background: #334155; color: #fff; }
      .mf-tab-btn.active { background: #2563eb; border-color: #3b82f6; color: #fff; }
      .mf-body { padding: 18px 22px; }
      .mf-banner {
        padding: 11px 15px;
        border-radius: 10px;
        margin-bottom: 16px;
        font-size: 0.88rem;
        font-weight: 500;
        border: 1px solid #334155;
        background: #1e293b;
      }
      .mf-banner.ok { background: rgba(22, 101, 52, 0.35); border-color: #22c55e; color: #bbf7d0; }
      .mf-banner.warn { background: rgba(146, 64, 14, 0.35); border-color: #f59e0b; color: #fde68a; }
      .mf-banner.err { background: rgba(153, 27, 27, 0.35); border-color: #ef4444; color: #fecaca; }

      .mf-workspace-grid {
        display: grid;
        grid-template-columns: 270px 1fr 270px;
        gap: 16px;
      }
      @media (max-width: 1020px) {
        .mf-workspace-grid { grid-template-columns: 1fr; }
      }
      .mf-card {
        background: #0f172a;
        border: 1px solid #1e293b;
        border-radius: 12px;
        padding: 14px;
      }
      .mf-card h3 {
        margin: 0 0 10px;
        font-size: 0.84rem;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        color: #94a3b8;
      }
      .mf-elements {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 6px;
        max-height: 410px;
        overflow-y: auto;
      }
      .mf-el-btn {
        background: #1e293b;
        border: 1px solid #334155;
        border-radius: 8px;
        padding: 6px 4px;
        color: #f8fafc;
        cursor: grab;
        text-align: center;
      }
      .mf-el-btn:hover { border-color: #60a5fa; }
      .mf-el-btn.locked { opacity: 0.68; background: #0b1120; border-style: dashed; cursor: pointer; }
      .mf-el-num { font-size: 0.64rem; color: #94a3b8; display: block; text-align: left; }
      .mf-el-sym { font-size: 1.1rem; font-weight: 800; display: block; }
      .mf-el-name { font-size: 0.64rem; color: #cbd5e1; display: block; overflow: hidden; text-overflow: ellipsis; }
      .mf-el-cost { font-size: 0.65rem; color: #fbbf24; font-weight: 700; display: block; }

      .mf-tool-dock {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-bottom: 10px;
      }
      .mf-tool-btn {
        background: #1e293b;
        border: 1px solid #334155;
        color: #e2e8f0;
        padding: 7px 10px;
        border-radius: 8px;
        font-size: 0.78rem;
        font-weight: 700;
        cursor: grab;
        display: flex;
        align-items: center;
        gap: 5px;
      }
      .mf-tool-btn.active {
        background: #1d4ed8;
        border-color: #60a5fa;
        color: #fff;
      }
      .mf-canvas-box {
        background: #070b14;
        border: 2px solid #1e293b;
        border-radius: 12px;
        overflow: hidden;
        position: relative;
      }
      #mf-canvas {
        display: block;
        width: 100%;
        height: 360px;
        touch-action: none;
      }
      .mf-disc-list {
        max-height: 410px;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .mf-disc-item {
        background: #1e293b;
        border: 1px solid #334155;
        border-radius: 8px;
        padding: 9px 11px;
      }
      .mf-disc-head { display: flex; justify-content: space-between; font-weight: 700; font-size: 0.86rem; }
      .mf-disc-meta { font-size: 0.72rem; color: #38bdf8; margin: 2px 0; }
      .mf-disc-blurb { font-size: 0.76rem; color: #cbd5e1; margin: 0; line-height: 1.35; }

      /* 1,500 Index Table */
      .mf-index-controls { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 16px; }
      .mf-input {
        flex: 1; min-width: 220px; background: #0f172a; border: 1px solid #334155;
        color: #f8fafc; padding: 10px 14px; border-radius: 8px; font-size: 0.9rem;
      }
      .mf-select {
        background: #0f172a; border: 1px solid #334155; color: #f8fafc;
        padding: 10px 14px; border-radius: 8px; font-size: 0.88rem;
      }
      .mf-index-layout { display: grid; grid-template-columns: 1.25fr 0.75fr; gap: 18px; }
      @media (max-width: 860px) { .mf-index-layout { grid-template-columns: 1fr; } }
      .mf-table-wrap { background: #0f172a; border: 1px solid #1e293b; border-radius: 12px; overflow: hidden; }
      .mf-table { width: 100%; border-collapse: collapse; font-size: 0.85rem; }
      .mf-table th { text-align: left; padding: 10px 12px; background: #1e293b; color: #94a3b8; font-size: 0.75rem; text-transform: uppercase; }
      .mf-table td { padding: 9px 12px; border-bottom: 1px solid #1e293b; cursor: pointer; }
      .mf-table tr:hover td { background: #1e293b; }
      .mf-table tr.selected td { background: rgba(37, 99, 235, 0.25); }
      .mf-pagination { display: flex; justify-content: space-between; align-items: center; padding: 10px 14px; font-size: 0.82rem; color: #94a3b8; }
    `;
    document.head.appendChild(style);
  }

  function renderGame(container) {
    injectStyles();
    initDefaultAtoms();

    container.innerHTML = `
      <div class="mf-wrap">
        <div class="mf-topbar">
          <div class="mf-brand">
            <svg width="38" height="38" viewBox="0 0 40 40" fill="none">
              <rect width="40" height="40" rx="10" fill="#1e293b"/>
              <circle cx="20" cy="11" r="4.5" fill="#38bdf8"/>
              <circle cx="11" cy="27" r="4.5" fill="#f87171"/>
              <circle cx="29" cy="27" r="4.5" fill="#4ade80"/>
              <line x1="20" y1="11" x2="11" y2="27" stroke="#94a3b8" stroke-width="2.2"/>
              <line x1="20" y1="11" x2="29" y2="27" stroke="#94a3b8" stroke-width="2.2"/>
              <line x1="11" y1="27" x2="29" y2="27" stroke="#94a3b8" stroke-width="2.2"/>
            </svg>
            <div>
              <h2 class="mf-title">Molecule Forge</h2>
              <p class="mf-sub">Drag atoms onto each other to bond, then apply Heat, Spark &amp; Pressure tools</p>
            </div>
          </div>
          <div class="mf-stats">
            <div class="mf-pill">Research: <span>${state.rp} RP</span></div>
            <div class="mf-pill">Elements: <span>${state.unlockedElements.length} / ${ELEMENTS.length}</span></div>
            <div class="mf-pill">Forged: <span>${state.discoveredMolecules.length} / ${CORE_RECIPES.length}</span></div>
          </div>
        </div>

        <div class="mf-tabs">
          <button class="mf-tab-btn ${activeTab === 'forge' ? 'active' : ''}" data-tab="forge">⚗️ Interactive Reaction Canvas</button>
          <button class="mf-tab-btn ${activeTab === 'index' ? 'active' : ''}" data-tab="index">📚 1,500 Molecule Index</button>
          <button class="mf-tab-btn" id="mf-reset-btn" style="margin-left:auto; font-size:0.78rem;">Reset Progress</button>
        </div>

        <div class="mf-body">
          ${activeTab === 'forge' ? renderForgeTab() : renderIndexTab()}
        </div>
      </div>
    `;

    bindEvents(container);
    if (activeTab === 'forge') {
      setupCanvas(container);
    }
  }

  function renderForgeTab() {
    const bannerClass = banner.type === 'ok' ? 'ok' : banner.type === 'warn' ? 'warn' : banner.type === 'err' ? 'err' : '';

    const elementCards = ELEMENTS.map((el) => {
      const unlocked = state.unlockedElements.includes(el.sym);
      if (unlocked) {
        return `
          <button class="mf-el-btn" draggable="true" data-spawn-el="${el.sym}" title="Click or drag ${el.name} onto canvas">
            <span class="mf-el-num">${el.num}</span>
            <span class="mf-el-sym" style="color:${el.color}">${el.sym}</span>
            <span class="mf-el-name">${el.name}</span>
          </button>
        `;
      }
      return `
        <button class="mf-el-btn locked" data-unlock-el="${el.sym}" title="Unlock ${el.name} for ${el.cost} RP">
          <span class="mf-el-num">🔒 ${el.num}</span>
          <span class="mf-el-sym">${el.sym}</span>
          <span class="mf-el-cost">${el.cost} RP</span>
        </button>
      `;
    }).join('');

    const toolButtons = TOOLS.map((t) => `
      <button class="mf-tool-btn ${activeTool === t.id ? 'active' : ''}" draggable="true" data-tool-btn="${t.id}" title="${t.desc}">
        <span>${t.icon}</span><span>${t.label}</span>
      </button>
    `).join('');

    const discoveredList = state.discoveredMolecules.length === 0
      ? `<p style="color:#64748b; font-size:0.82rem; line-height:1.45;">
          <strong>Quick Start:</strong><br/>
          1. In the canvas, drag the two <strong>H</strong> atoms onto the <strong>O</strong> atom to bond them into <strong>H₂O</strong>.<br/>
          2. Select or drag the <strong>⚡ Arc Spark</strong> tool onto the bonded cluster to synthesize Water!
        </p>`
      : [...state.discoveredMolecules].reverse().map((id) => {
          const m = CORE_RECIPES.find((r) => r.id === id);
          if (!m) return '';
          return `
            <div class="mf-disc-item">
              <div class="mf-disc-head">
                <span>${m.name} <span style="color:#38bdf8">(${m.formula})</span></span>
                <span style="color:#4ade80;">+${m.rp} RP</span>
              </div>
              <div class="mf-disc-meta">Discovered: ${m.year}</div>
              <p class="mf-disc-blurb">${m.blurb}</p>
            </div>
          `;
        }).join('');

    return `
      <div id="mf-live-banner" class="mf-banner ${bannerClass}">${banner.text}</div>
      <div class="mf-workspace-grid">
        <div class="mf-card">
          <h3>1. Elements (Click / Drag)</h3>
          <div class="mf-elements">${elementCards}</div>
        </div>

        <div class="mf-card">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
            <h3 style="margin:0;">2. Reaction Canvas &amp; Tools</h3>
            <button class="mf-tab-btn" id="mf-clear-canvas" style="padding:4px 10px; font-size:0.74rem;">Clear Canvas</button>
          </div>
          <div class="mf-tool-dock">${toolButtons}</div>
          <div class="mf-canvas-box">
            <canvas id="mf-canvas" width="580" height="360"></canvas>
          </div>
          <div style="font-size:0.75rem; color:#94a3b8; margin-top:8px;">
            Tip: Drag one atom onto another to bond. Drag again onto an existing bond for double/triple bonds, or drag a Tool directly onto a cluster!
          </div>
        </div>

        <div class="mf-card">
          <h3>3. Discovered (${state.discoveredMolecules.length}/${CORE_RECIPES.length})</h3>
          <div class="mf-disc-list">${discoveredList}</div>
        </div>
      </div>
    `;
  }

  function renderIndexTab() {
    const categories = ['ALL', ...Array.from(new Set(MOLECULE_INDEX.map((m) => m.category)))];
    const query = indexSearch.trim().toLowerCase();

    const filtered = MOLECULE_INDEX.filter((m) => {
      const catOk = indexFilter === 'ALL' || m.category === indexFilter;
      if (!catOk) return false;
      if (!query) return true;
      return (
        m.name.toLowerCase().includes(query) ||
        m.formula.toLowerCase().includes(query) ||
        m.year.toLowerCase().includes(query) ||
        m.blurb.toLowerCase().includes(query)
      );
    });

    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    if (indexPage > totalPages) indexPage = totalPages;
    const startIdx = (indexPage - 1) * PAGE_SIZE;
    const pageItems = filtered.slice(startIdx, startIdx + PAGE_SIZE);

    if (!selectedIndexMol && pageItems.length > 0) selectedIndexMol = pageItems[0];

    const rows = pageItems.map((m) => `
      <tr class="${selectedIndexMol && selectedIndexMol.id === m.id ? 'selected' : ''}" data-mol-id="${m.id}">
        <td style="color:#64748b; font-weight:600;">#${m.id}</td>
        <td style="font-weight:700; color:#38bdf8;">${m.formula}</td>
        <td style="font-weight:600;">${m.name}</td>
        <td style="color:#94a3b8; font-size:0.78rem;">${m.category}</td>
      </tr>
    `).join('');

    const detailCard = selectedIndexMol ? `
      <div class="mf-card" style="position:sticky; top:16px;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
          <span style="font-size:0.75rem; color:#94a3b8; font-weight:700;">ENTRY #${selectedIndexMol.id} OF 1,500</span>
          ${selectedIndexMol.synthesizable ? '<span style="background:#166534; color:#bbf7d0; font-size:0.7rem; padding:3px 8px; border-radius:999px; font-weight:700;">Forgeable</span>' : ''}
        </div>
        <div style="font-size:2rem; font-weight:800; color:#38bdf8; margin-bottom:4px;">${selectedIndexMol.formula}</div>
        <h2 style="margin:0 0 10px; font-size:1.25rem;">${selectedIndexMol.name}</h2>
        <div style="background:#1e293b; padding:10px 12px; border-radius:8px; margin-bottom:12px;">
          <div style="font-size:0.74rem; text-transform:uppercase; color:#94a3b8;">Category</div>
          <div style="font-weight:600; font-size:0.88rem; margin-bottom:8px;">${selectedIndexMol.category}</div>
          <div style="font-size:0.74rem; text-transform:uppercase; color:#94a3b8;">Discovered / First Synthesized</div>
          <div style="font-weight:600; font-size:0.88rem; color:#fbbf24;">${selectedIndexMol.year}</div>
        </div>
        <div style="font-size:0.74rem; text-transform:uppercase; color:#94a3b8; margin-bottom:4px;">Chemical Overview</div>
        <p style="margin:0; font-size:0.9rem; line-height:1.55; color:#e2e8f0;">${selectedIndexMol.blurb}</p>
      </div>
    ` : '';

    return `
      <div class="mf-index-controls">
        <input class="mf-input" id="mf-search-input" type="text" placeholder="Search 1,500 molecules by name, formula, year, or blurb..." value="${indexSearch.replace(/"/g, '&quot;')}" />
        <select class="mf-select" id="mf-cat-select">
          ${categories.map((c) => `<option value="${c}" ${indexFilter === c ? 'selected' : ''}>${c === 'ALL' ? 'All Categories (1,500)' : c}</option>`).join('')}
        </select>
      </div>
      <div class="mf-index-layout">
        <div class="mf-table-wrap">
          <table class="mf-table">
            <thead>
              <tr><th>#</th><th>Formula</th><th>Molecule Name</th><th>Class</th></tr>
            </thead>
            <tbody>${rows || '<tr><td colspan="4" style="text-align:center; padding:20px; color:#94a3b8;">No matches found.</td></tr>'}</tbody>
          </table>
          <div class="mf-pagination">
            <span>Showing ${filtered.length === 0 ? 0 : startIdx + 1}–${Math.min(startIdx + PAGE_SIZE, filtered.length)} of ${filtered.length}</span>
            <div style="display:flex; gap:6px;">
              <button class="mf-tab-btn" id="mf-prev-page" ${indexPage <= 1 ? 'disabled' : ''}>← Prev</button>
              <span style="padding:6px 8px;">Page ${indexPage} / ${totalPages}</span>
              <button class="mf-tab-btn" id="mf-next-page" ${indexPage >= totalPages ? 'disabled' : ''}>Next →</button>
            </div>
          </div>
        </div>
        <div>${detailCard}</div>
      </div>
    `;
  }

  function bindEvents(container) {
    container.querySelectorAll('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTab = btn.getAttribute('data-tab');
        renderGame(container);
      });
    });

    const resetBtn = container.querySelector('#mf-reset-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        if (confirm('Reset your Molecule Forge Research Points, unlocked elements, and discoveries?')) {
          state = JSON.parse(JSON.stringify(defaultState));
          atoms = [];
          bonds = [];
          saveState();
          renderGame(container);
        }
      });
    }

    // Spawn or drag elements
    container.querySelectorAll('[data-spawn-el]').forEach((btn) => {
      const sym = btn.getAttribute('data-spawn-el');
      btn.addEventListener('click', () => {
        spawnAtom(sym);
      });
      btn.addEventListener('dragstart', (e) => {
        e.dataTransfer.setData('text/element', sym);
      });
    });

    // Unlock locked elements
    container.querySelectorAll('[data-unlock-el]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sym = btn.getAttribute('data-unlock-el');
        const el = ELEMENTS.find((item) => item.sym === sym);
        if (!el) return;
        if (state.rp < el.cost) {
          banner = { type: 'err', text: `Need ${el.cost} RP to unlock ${el.name} (${el.sym}). You have ${state.rp} RP.` };
          updateBannerUI(container);
          return;
        }
        state.rp -= el.cost;
        state.unlockedElements.push(sym);
        saveState();
        banner = { type: 'ok', text: `Unlocked ${el.name} (${el.sym})! ${el.desc}` };
        renderGame(container);
      });
    });

    // Tools selection & drag
    container.querySelectorAll('[data-tool-btn]').forEach((btn) => {
      const tId = btn.getAttribute('data-tool-btn');
      btn.addEventListener('click', () => {
        activeTool = tId;
        container.querySelectorAll('[data-tool-btn]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const tObj = TOOLS.find((t) => t.id === tId);
        banner = { type: 'info', text: `${tObj.icon} ${tObj.label}: ${tObj.desc}` };
        updateBannerUI(container);
      });
      btn.addEventListener('dragstart', (e) => {
        e.dataTransfer.setData('text/tool', tId);
      });
    });

    const clearCanvasBtn = container.querySelector('#mf-clear-canvas');
    if (clearCanvasBtn) {
      clearCanvasBtn.addEventListener('click', () => {
        atoms = [];
        bonds = [];
        banner = { type: 'info', text: 'Canvas cleared. Click or drag elements to begin.' };
        updateBannerUI(container);
      });
    }

    // Index controls
    const searchInput = container.querySelector('#mf-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        indexSearch = e.target.value;
        indexPage = 1;
        renderGame(container);
        const ref = container.querySelector('#mf-search-input');
        if (ref) {
          ref.focus();
          ref.setSelectionRange(ref.value.length, ref.value.length);
        }
      });
    }

    const catSelect = container.querySelector('#mf-cat-select');
    if (catSelect) {
      catSelect.addEventListener('change', (e) => {
        indexFilter = e.target.value;
        indexPage = 1;
        renderGame(container);
      });
    }

    container.querySelectorAll('[data-mol-id]').forEach((row) => {
      row.addEventListener('click', () => {
        const id = Number(row.getAttribute('data-mol-id'));
        selectedIndexMol = MOLECULE_INDEX.find((m) => m.id === id);
        renderGame(container);
      });
    });

    const prevBtn = container.querySelector('#mf-prev-page');
    if (prevBtn) prevBtn.addEventListener('click', () => { if (indexPage > 1) { indexPage--; renderGame(container); } });
    const nextBtn = container.querySelector('#mf-next-page');
    if (nextBtn) nextBtn.addEventListener('click', () => { indexPage++; renderGame(container); });
  }

  window.MoleculeForge = {
    mount: function (targetOrId) {
      const container = typeof targetOrId === 'string' ? document.getElementById(targetOrId) : targetOrId;
      if (container) renderGame(container);
    }
  };
})();