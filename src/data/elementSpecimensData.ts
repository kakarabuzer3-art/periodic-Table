import type { ElementSpecimen } from '../domain/elementSpecimens.ts'

export const ELEMENT_SPECIMENS: readonly ElementSpecimen[] = [
  {
    "number": 1,
    "symbol": "H",
    "name": "Hydrogen",
    "occurrenceCategory": "atmospheric-cryogenic",
    "occurrenceCategoryLabel": "Atmospheric & Hydrocarbon Synthesis",
    "visualDescription": "Colorless, odorless diatomic gas (H2). Deep violet/pink luminescence in high-voltage plasma discharge tube.",
    "specimenType": "gas-discharge",
    "specimenLabel": "Pressurized Gas Cylinder (200 bar) & Plasma Ampoule",
    "colors": {
      "primary": "#3b82f6",
      "secondary": "#93c5fd",
      "shadow": "#1d4ed8",
      "specular": "#ffffff",
      "glow": "rgba(59, 130, 246, 0.5)",
      "textOnPrimary": "#ffffff"
    },
    "lusterType": "gas-emission",
    "hallmarkText": "HIGH PURITY H2 · 99.999%",
    "ores": [
      {
        "name": "Water / Hydrosphere",
        "formula": "H2O",
        "role": "Vast planetary reservoir"
      },
      {
        "name": "Natural Gas / Hydrocarbons",
        "formula": "CH4, CnH2n+2",
        "role": "Primary industrial feedstock"
      }
    ],
    "primaryExtraction": "Steam methane reforming (CH4 + H2O → CO + 3H2) & water electrolysis",
    "majorProducers": [
      "China",
      "United States",
      "European Union",
      "India"
    ],
    "crustalAbundanceCategory": "major (> 1000 ppm)",
    "commercialStatus": "industrial-chemical",
    "commercialStatusLabel": "Bulk Industrial Gas & Clean Fuel",
    "priceBenchmark": {
      "usdPerKg": 2.5,
      "formattedPrice": "~$2.50 / kg ($0.22 / m³)",
      "standardTradeUnit": "High-pressure tube trailers / Cryogenic tankers",
      "marketNote": "Industrial grey/green hydrogen benchmark"
    }
  },
  {
    "number": 2,
    "symbol": "He",
    "name": "Helium",
    "occurrenceCategory": "atmospheric-cryogenic",
    "occurrenceCategoryLabel": "Natural Gas Cryogenic Fractionation",
    "visualDescription": "Colorless, inert monatomic gas. Intense peach-pink to golden-orange glow in electrical discharge.",
    "specimenType": "gas-discharge",
    "specimenLabel": "Cryogenic Liquid Dewar (4.2 K) & Discharge Tube",
    "colors": {
      "primary": "#f59e0b",
      "secondary": "#fde68a",
      "shadow": "#b45309",
      "specular": "#ffffff",
      "glow": "rgba(245, 158, 11, 0.5)",
      "textOnPrimary": "#000000"
    },
    "lusterType": "gas-emission",
    "hallmarkText": "HELIUM GRADE 5.0 · 99.999%",
    "ores": [
      {
        "name": "Helium-bearing Natural Gas",
        "formula": "CH4 + He (up to 7%)",
        "role": "Alpha decay trapped in deep gas fields"
      },
      {
        "name": "Radioactive Minerals (U/Th)",
        "formula": "UO2 / ThO2",
        "role": "Origin of primordial terrestrial helium"
      }
    ],
    "primaryExtraction": "Cryogenic fractional distillation of natural gas at liquid nitrogen temperatures",
    "majorProducers": [
      "United States (Cliffside Field)",
      "Qatar",
      "Algeria",
      "Russia"
    ],
    "crustalAbundanceCategory": "ultra-trace (< 0.01 ppm)",
    "commercialStatus": "critical-tech-metal",
    "commercialStatusLabel": "Strategic Cryogenic Fluid",
    "priceBenchmark": {
      "usdPerKg": 75,
      "formattedPrice": "~$35 - $45 / m³ (gas) · ~$16 / L (liquid)",
      "standardTradeUnit": "1000-liter cryogenic ISO dewars",
      "marketNote": "US Bureau of Land Management & private auction index"
    }
  },
  {
    "number": 3,
    "symbol": "Li",
    "name": "Lithium",
    "occurrenceCategory": "silicate-ore",
    "occurrenceCategoryLabel": "Pegmatite Silicates & Salar Brines",
    "visualDescription": "Silvery-white alkali metal, soft enough to cut with a dull knife. Floats on water and petroleum oil.",
    "specimenType": "metallic-ingot",
    "specimenLabel": "1 kg Cast Metal Ingot (under paraffin oil)",
    "colors": {
      "primary": "#cbd5e1",
      "secondary": "#f1f5f9",
      "shadow": "#64748b",
      "specular": "#ffffff",
      "textOnPrimary": "#0f172a"
    },
    "lusterType": "metallic",
    "hallmarkText": "BATTERY GRADE LI · 99.9%",
    "ores": [
      {
        "name": "Spodumene",
        "formula": "LiAl(SiO3)2",
        "role": "Hard-rock lithium pegmatite"
      },
      {
        "name": "Lepidolite",
        "formula": "K(Li,Al)3(Al,Si,Rb)4O10(F,OH)2",
        "role": "Lithium mica mineral"
      },
      {
        "name": "Continental Salar Brines",
        "formula": "LiCl(aq) in salar lakes",
        "role": "Salar de Atacama & Uyuni evaporites"
      }
    ],
    "primaryExtraction": "Acid roasting of spodumene or solar evaporation of high-altitude salt lake brines",
    "majorProducers": [
      "Australia",
      "Chile",
      "China",
      "Argentina"
    ],
    "crustalAbundanceCategory": "trace (0.01 - 10 ppm)",
    "commercialStatus": "critical-tech-metal",
    "commercialStatusLabel": "Battery Strategic Commodity",
    "priceBenchmark": {
      "usdPerKg": 18,
      "formattedPrice": "~$18.00 / kg (Battery-grade Li2CO3) · ~$85 / kg (Pure metal)",
      "standardTradeUnit": "Metric tonnes (LCE)",
      "marketNote": "Fastmarkets / LME Battery Materials Index"
    }
  },
  {
    "number": 4,
    "symbol": "Be",
    "name": "Beryllium",
    "occurrenceCategory": "silicate-ore",
    "occurrenceCategoryLabel": "Granitic Pegmatite Gem Silicates",
    "visualDescription": "Steel-gray, extremely rigid yet brittle metal. High acoustic velocity and transparency to X-rays.",
    "specimenType": "metallic-ingot",
    "specimenLabel": "1 kg Vacuum-Cast Aerospace Billet",
    "colors": {
      "primary": "#94a3b8",
      "secondary": "#cbd5e1",
      "shadow": "#475569",
      "specular": "#f8fafc",
      "textOnPrimary": "#0f172a"
    },
    "lusterType": "metallic",
    "hallmarkText": "BERYLLIUM BE-9 · 99.5%",
    "ores": [
      {
        "name": "Bertrandite",
        "formula": "Be4Si2O7(OH)2",
        "role": "Primary US industrial ore (Spor Mountain, UT)"
      },
      {
        "name": "Beryl",
        "formula": "Be3Al2Si6O18",
        "role": "Emerald and aquamarine host crystal"
      },
      {
        "name": "Chrysoberyl",
        "formula": "BeAl2O4",
        "role": "Alexandrite variety mineral"
      }
    ],
    "primaryExtraction": "Sulfuric acid leaching of bertrandite followed by magnesium reduction of BeF2",
    "majorProducers": [
      "United States (Utah)",
      "China",
      "Mozambique",
      "Brazil"
    ],
    "crustalAbundanceCategory": "trace (0.01 - 10 ppm)",
    "commercialStatus": "critical-tech-metal",
    "commercialStatusLabel": "Strategic Aerospace & Defense Metal",
    "priceBenchmark": {
      "usdPerKg": 850,
      "formattedPrice": "~$850 / kg",
      "standardTradeUnit": "Vacuum cast billets / master alloy ingots",
      "marketNote": "Materion Corporation producer price benchmark"
    }
  },
  {
    "number": 5,
    "symbol": "B",
    "name": "Boron",
    "occurrenceCategory": "halide-evaporite",
    "occurrenceCategoryLabel": "Ancient Evaporite Borate Deposits",
    "visualDescription": "Dark lustrous black-brown crystalline semiconductor metalloid, nearly as hard as diamond.",
    "specimenType": "crystal-cluster",
    "specimenLabel": "Crystalline Boron Micro-Clusters & Ingot",
    "colors": {
      "primary": "#475569",
      "secondary": "#64748b",
      "shadow": "#1e293b",
      "specular": "#94a3b8",
      "textOnPrimary": "#ffffff"
    },
    "lusterType": "sub-metallic",
    "hallmarkText": "CRYSTALLINE B · 99.9%",
    "ores": [
      {
        "name": "Borax (Tincal)",
        "formula": "Na2B4O7·10H2O",
        "role": "Primary commercial borate"
      },
      {
        "name": "Kernite",
        "formula": "Na2B4O7·4H2O",
        "role": "Dehydrated borate deposit"
      },
      {
        "name": "Ulexite",
        "formula": "NaCaB5O6(OH)6·5H2O",
        "role": "Natural TV-rock optical fiber ore"
      }
    ],
    "primaryExtraction": "Dissolution of borate ores into boric acid followed by magnesiothermic reduction",
    "majorProducers": [
      "Turkey (Eti Maden)",
      "United States (Boron, CA)",
      "Chile",
      "China"
    ],
    "crustalAbundanceCategory": "minor (10 - 1000 ppm)",
    "commercialStatus": "industrial-chemical",
    "commercialStatusLabel": "Industrial Mineral & Tech Dopant",
    "priceBenchmark": {
      "usdPerKg": 5.5,
      "formattedPrice": "~$4.50 - $6.50 / kg (Boric acid/metal)",
      "standardTradeUnit": "Metric tonnes / 25 kg bags",
      "marketNote": "USGS Boron Minerals trade series"
    }
  },
  {
    "number": 6,
    "symbol": "C",
    "name": "Carbon",
    "occurrenceCategory": "native-element",
    "occurrenceCategoryLabel": "Organic Sedimentary & Kimberlitic Mantle Rocks",
    "visualDescription": "Dual nature: brilliant transparent faceted octahedral diamond (adamantine) or dark grey slippery hexagonal graphite.",
    "specimenType": "raw-chunk",
    "specimenLabel": "Natural Anthracite & Graphite Mineral Rock",
    "colors": {
      "primary": "#334155",
      "secondary": "#64748b",
      "shadow": "#0f172a",
      "specular": "#ffffff",
      "glow": "rgba(255, 255, 255, 0.4)",
      "textOnPrimary": "#ffffff"
    },
    "lusterType": "sub-metallic",
    "hallmarkText": "NATURAL GRAPHITE / ANTHRACITE",
    "ores": [
      {
        "name": "Graphite",
        "formula": "C (Hexagonal)",
        "role": "Metamorphic natural flake deposits"
      },
      {
        "name": "Diamond",
        "formula": "C (Cubic)",
        "role": "Mantle xenoliths in kimberlite / lamproite pipes"
      },
      {
        "name": "Coal / Anthracite",
        "formula": "C_x H_y O_z",
        "role": "Fossil sedimentary carbon"
      }
    ],
    "primaryExtraction": "Underground/open-pit mining of natural flake graphite; dense media separation of kimberlites for diamond",
    "majorProducers": [
      "China (Graphite)",
      "Russia (Diamond)",
      "Botswana (Diamond)",
      "Australia"
    ],
    "crustalAbundanceCategory": "minor (10 - 1000 ppm)",
    "commercialStatus": "major-commodity",
    "commercialStatusLabel": "Global Industrial & Gem Commodity",
    "priceBenchmark": {
      "usdPerKg": 1.2,
      "formattedPrice": "~$1.20 / kg (Graphite) · ~$15k / kg (Diamond)",
      "standardTradeUnit": "Tonnes (Graphite) / Carats (Diamond)",
      "marketNote": "LME Graphite / Rapaport Diamond Index"
    }
  },
  {
    "number": 7,
    "symbol": "N",
    "name": "Nitrogen",
    "occurrenceCategory": "atmospheric-cryogenic",
    "occurrenceCategoryLabel": "Planetary Atmosphere (78.08% of Earth Air)",
    "visualDescription": "Colorless, odorless inert diatomic gas (N2). Cryogenic liquid boils vigorously at 77.36 K with dense condensation fog.",
    "specimenType": "liquid-ampoule",
    "specimenLabel": "Liquid Nitrogen Cryogenic Tank (77 K)",
    "colors": {
      "primary": "#60a5fa",
      "secondary": "#bae6fd",
      "shadow": "#2563eb",
      "specular": "#ffffff",
      "glow": "rgba(96, 165, 250, 0.4)",
      "textOnPrimary": "#ffffff"
    },
    "lusterType": "gas-emission",
    "hallmarkText": "LIQUID N2 · 99.999%",
    "ores": [
      {
        "name": "Atmosphere of Earth",
        "formula": "N2 (78.08% by volume)",
        "role": "Near-infinite gaseous reservoir"
      },
      {
        "name": "Nitre / Saltpeter",
        "formula": "KNO3 / NaNO3",
        "role": "Historic caliche desert deposits"
      }
    ],
    "primaryExtraction": "Cryogenic fractional air distillation with multi-stage compression and turbo-expanders",
    "majorProducers": [
      "Global Air Separation Units (Linde, Air Liquide, Air Products)"
    ],
    "crustalAbundanceCategory": "minor (10 - 1000 ppm)",
    "commercialStatus": "industrial-chemical",
    "commercialStatusLabel": "Universal Atmospheric Cryogen & Fertilizer Base",
    "priceBenchmark": {
      "usdPerKg": 0.15,
      "formattedPrice": "~$0.15 / kg ($0.12 / L liquid)",
      "standardTradeUnit": "Bulk cryogenic tanker trucks",
      "marketNote": "Merchant cryogenic gas distribution contracts"
    }
  },
  {
    "number": 8,
    "symbol": "O",
    "name": "Oxygen",
    "occurrenceCategory": "atmospheric-cryogenic",
    "occurrenceCategoryLabel": "Planetary Atmosphere (20.95% Air) & Hydrosphere (88.8% H2O)",
    "visualDescription": "Colorless diatomic gas. Cryogenic liquid displays a pale celestial sky-blue hue and strong paramagnetism.",
    "specimenType": "liquid-ampoule",
    "specimenLabel": "Liquid Oxygen Pale-Blue Cryogenic Cell (90 K)",
    "colors": {
      "primary": "#38bdf8",
      "secondary": "#e0f2fe",
      "shadow": "#0284c7",
      "specular": "#ffffff",
      "glow": "rgba(56, 189, 248, 0.5)",
      "textOnPrimary": "#0f172a"
    },
    "lusterType": "gas-emission",
    "hallmarkText": "MEDICAL GRADE O2 · 99.5%",
    "ores": [
      {
        "name": "Atmosphere of Earth",
        "formula": "O2 (20.95% volume)",
        "role": "Photosynthetic steady-state reservoir"
      },
      {
        "name": "Water / Oceans",
        "formula": "H2O (88.8% mass)",
        "role": "Hydrospheric chemical reservoir"
      },
      {
        "name": "Silicate Crustal Rocks",
        "formula": "SiO4 tetrahedra",
        "role": "46.1% of entire Earth crust by mass"
      }
    ],
    "primaryExtraction": "Cryogenic distillation of ambient air at 90.19 K",
    "majorProducers": [
      "Global Industrial Gas Facilities"
    ],
    "crustalAbundanceCategory": "major (> 1000 ppm)",
    "commercialStatus": "industrial-chemical",
    "commercialStatusLabel": "Essential Combustion & Metallurgical Gas",
    "priceBenchmark": {
      "usdPerKg": 0.2,
      "formattedPrice": "~$0.20 / kg ($0.25 / m³)",
      "standardTradeUnit": "Liquid oxygen tankers / on-site tonnage plants",
      "marketNote": "Steelmaking and medical oxygen industrial tariff"
    }
  },
  {
    "number": 9,
    "symbol": "F",
    "name": "Fluorine",
    "occurrenceCategory": "halide-evaporite",
    "occurrenceCategoryLabel": "Hydrothermal Fluorite & Carbonatite Veins",
    "visualDescription": "Extremely reactive pale yellow-green diatomic gas. Violently oxidizes almost all organic and inorganic matter.",
    "specimenType": "gas-discharge",
    "specimenLabel": "Passivated Monel Cylinder (Special Hazard)",
    "colors": {
      "primary": "#bef264",
      "secondary": "#ecfccb",
      "shadow": "#65a30d",
      "specular": "#ffffff",
      "textOnPrimary": "#0f172a"
    },
    "lusterType": "gas-emission",
    "hallmarkText": "HIGH PURITY F2 · DANGER CORROSIVE",
    "ores": [
      {
        "name": "Fluorite (Fluorspar)",
        "formula": "CaF2",
        "role": "Vibrant cubic mineral crystals"
      },
      {
        "name": "Fluorapatite",
        "formula": "Ca5(PO4)3F",
        "role": "Phosphate rock component"
      },
      {
        "name": "Cryolite",
        "formula": "Na3AlF6",
        "role": "Historic Greenland aluminum flux"
      }
    ],
    "primaryExtraction": "Electrolysis of molten anhydrous potassium hydrogen difluoride (KHF2 / 2HF)",
    "majorProducers": [
      "China",
      "Mexico",
      "South Africa",
      "Mongolia"
    ],
    "crustalAbundanceCategory": "minor (10 - 1000 ppm)",
    "commercialStatus": "industrial-chemical",
    "commercialStatusLabel": "Hazardous Semiconductor Etch & Fluorochemical Gas",
    "priceBenchmark": {
      "usdPerKg": 45,
      "formattedPrice": "~$45 - $60 / kg",
      "standardTradeUnit": "High-pressure nickel alloy cylinders (N2 mixture)",
      "marketNote": "Specialty electronic gas manufacturer index"
    }
  },
  {
    "number": 10,
    "symbol": "Ne",
    "name": "Neon",
    "occurrenceCategory": "atmospheric-cryogenic",
    "occurrenceCategoryLabel": "Atmospheric Rare Gas Fractionation (18.18 ppm)",
    "visualDescription": "Inert gas. Produces an iconic intense scarlet-orange luminescence when stimulated in low-pressure Geissler discharge.",
    "specimenType": "gas-discharge",
    "specimenLabel": "Sealed Quartz Discharge Ampoule (Glow Active)",
    "colors": {
      "primary": "#f97316",
      "secondary": "#fdba74",
      "shadow": "#c2410c",
      "specular": "#ffffff",
      "glow": "rgba(249, 115, 22, 0.7)",
      "textOnPrimary": "#ffffff"
    },
    "lusterType": "gas-emission",
    "hallmarkText": "NEON RESEARCH GRADE · 99.999%",
    "ores": [
      {
        "name": "Atmosphere of Earth",
        "formula": "Ne (0.001818% volume)",
        "role": "Sole terrestrial commercial source"
      }
    ],
    "primaryExtraction": "Fractional condensation and charcoal cryogenic adsorption of non-condensable air fractions",
    "majorProducers": [
      "Ukraine (historically Azovstal)",
      "China",
      "United States",
      "Russia"
    ],
    "crustalAbundanceCategory": "ultra-trace (< 0.01 ppm)",
    "commercialStatus": "critical-tech-metal",
    "commercialStatusLabel": "Excimer Laser & High-Tech Display Gas",
    "priceBenchmark": {
      "usdPerKg": 250,
      "formattedPrice": "~$250 - $400 / m³",
      "standardTradeUnit": "High-pressure 50 L gas cylinders",
      "marketNote": "Semiconductor DUV lithography laser feed market"
    }
  },
  {
    "number": 11,
    "symbol": "Na",
    "name": "Sodium",
    "occurrenceCategory": "halide-evaporite",
    "occurrenceCategoryLabel": "Ancient Marine Evaporite Halite Salt Beds",
    "visualDescription": "Extremely soft, silvery metallic alkali metal. Oxidizes in seconds to white peroxide; violently pyrophoric with water.",
    "specimenType": "metallic-ingot",
    "specimenLabel": "1 kg Molded Ingot (sealed under mineral oil)",
    "colors": {
      "primary": "#e2e8f0",
      "secondary": "#f8fafc",
      "shadow": "#94a3b8",
      "specular": "#ffffff",
      "textOnPrimary": "#0f172a"
    },
    "lusterType": "metallic",
    "hallmarkText": "METALLIC SODIUM NA · 99.8%",
    "ores": [
      {
        "name": "Halite (Rock Salt)",
        "formula": "NaCl",
        "role": "Vast bedded salt formations & oceans"
      },
      {
        "name": "Soda Ash (Trona)",
        "formula": "Na3(CO3)(HCO3)·2H2O",
        "role": "Green River evaporite basin, WY"
      },
      {
        "name": "Mirabilite",
        "formula": "Na2SO4·10H2O",
        "role": "Glauber salt evaporite"
      }
    ],
    "primaryExtraction": "Downs Cell electrolysis of molten NaCl and CaCl2 electrolyte at 600 °C",
    "majorProducers": [
      "United States",
      "France",
      "China",
      "India"
    ],
    "crustalAbundanceCategory": "major (> 1000 ppm)",
    "commercialStatus": "major-commodity",
    "commercialStatusLabel": "Bulk Chemical Reductant & Fast Reactor Coolant",
    "priceBenchmark": {
      "usdPerKg": 3.2,
      "formattedPrice": "~$3.20 / kg ($3,200 / tonne)",
      "standardTradeUnit": "Steel drums filled with paraffin oil / ISO tank cars",
      "marketNote": "Chemical intermediates commercial contract price"
    }
  },
  {
    "number": 12,
    "symbol": "Mg",
    "name": "Magnesium",
    "occurrenceCategory": "carbonate-phosphate",
    "occurrenceCategoryLabel": "Marine Carbonate Beds (Dolomite) & Seawater Brines",
    "visualDescription": "Light silvery-white alkaline earth metal. Only two-thirds the density of aluminum; burns with blinding white light.",
    "specimenType": "metallic-ingot",
    "specimenLabel": "1 kg Aerospace Ultralight Ingot",
    "colors": {
      "primary": "#cbd5e1",
      "secondary": "#f1f5f9",
      "shadow": "#475569",
      "specular": "#ffffff",
      "textOnPrimary": "#0f172a"
    },
    "lusterType": "metallic",
    "hallmarkText": "MAGNESIUM 99.9% · 1000g",
    "ores": [
      {
        "name": "Dolomite",
        "formula": "CaMg(CO3)2",
        "role": "Extensive carbonate mountain ranges"
      },
      {
        "name": "Magnesite",
        "formula": "MgCO3",
        "role": "High-grade refractory mineral"
      },
      {
        "name": "Carnallite",
        "formula": "KMgCl3·6H2O",
        "role": "Marine potash salt deposit"
      },
      {
        "name": "Seawater",
        "formula": "Mg2+ (1,290 mg/L)",
        "role": "Precipitated as Mg(OH)2"
      }
    ],
    "primaryExtraction": "Pidgeon thermal reduction with ferrosilicon in vacuum retorts or electrolysis of molten MgCl2",
    "majorProducers": [
      "China (dominant >85%)",
      "Israel",
      "United States",
      "Russia"
    ],
    "crustalAbundanceCategory": "major (> 1000 ppm)",
    "commercialStatus": "major-commodity",
    "commercialStatusLabel": "Lightweight Structural & Die-Casting Commodity",
    "priceBenchmark": {
      "usdPerKg": 3.4,
      "formattedPrice": "~$3.40 / kg ($3,400 / tonne)",
      "standardTradeUnit": "Standard 7.5 kg ingots on wooden pallets",
      "marketNote": "Argus / Fastmarkets Magnesium FOB China index"
    }
  },
  {
    "number": 13,
    "symbol": "Al",
    "name": "Aluminium",
    "occurrenceCategory": "oxide-ore",
    "occurrenceCategoryLabel": "Lateritic Weathering Crusts (Bauxite Formations)",
    "visualDescription": "Brilliant silvery-white metal with exceptional ductility, electrical conductivity, and lightweight strength.",
    "specimenType": "metallic-ingot",
    "specimenLabel": "1 kg Cast Aluminum Ingot (99.7% Pure)",
    "colors": {
      "primary": "#cbd5e1",
      "secondary": "#f8fafc",
      "shadow": "#64748b",
      "specular": "#ffffff",
      "textOnPrimary": "#0f172a"
    },
    "lusterType": "metallic",
    "hallmarkText": "ALUMINIUM 99.7 · NET WT 1000g",
    "ores": [
      {
        "name": "Bauxite",
        "formula": "AlOx(OH)3-2x",
        "role": "Tropical lateritic weathering ore"
      },
      {
        "name": "Gibbsite",
        "formula": "Al(OH)3",
        "role": "Trihydrate bauxite component"
      },
      {
        "name": "Boehmite / Diaspore",
        "formula": "AlO(OH)",
        "role": "Monohydrate bauxite minerals"
      },
      {
        "name": "Corundum",
        "formula": "Al2O3",
        "role": "Ruby and sapphire hard abrasive oxide"
      }
    ],
    "primaryExtraction": "Bayer process refining to pure Al2O3 followed by Hall-Héroult molten cryolite electrolysis",
    "majorProducers": [
      "China",
      "India",
      "Russia",
      "Canada",
      "United Arab Emirates",
      "Australia"
    ],
    "crustalAbundanceCategory": "major (> 1000 ppm)",
    "commercialStatus": "major-commodity",
    "commercialStatusLabel": "Global Tier-1 Industrial Metal",
    "priceBenchmark": {
      "usdPerKg": 2.65,
      "formattedPrice": "~$2.65 / kg ($2,650 / metric tonne)",
      "standardTradeUnit": "25 kg ingots / 1000 kg T-bars",
      "marketNote": "London Metal Exchange (LME) Primary Aluminium cash benchmark"
    }
  },
  {
    "number": 14,
    "symbol": "Si",
    "name": "Silicon",
    "occurrenceCategory": "silicate-ore",
    "occurrenceCategoryLabel": "Quartzite Veins & High-Purity Silica Sands (28.2% Crust)",
    "visualDescription": "Dark blue-gray crystalline semiconductor chunk with metallic luster and iridescent iridescent facets.",
    "specimenType": "crystal-cluster",
    "specimenLabel": "Electronic Polysilicon Chunk & Czochralski Wafer",
    "colors": {
      "primary": "#475569",
      "secondary": "#94a3b8",
      "shadow": "#1e293b",
      "specular": "#cbd5e1",
      "textOnPrimary": "#ffffff"
    },
    "lusterType": "sub-metallic",
    "hallmarkText": "SOLAR GRADE SI · 9N PURITY",
    "ores": [
      {
        "name": "Quartz / Silica Sand",
        "formula": "SiO2",
        "role": "Second most abundant crustal mineral"
      },
      {
        "name": "Quartzite",
        "formula": "SiO2 (Metamorphic)",
        "role": "High-purity submerged arc furnace feed"
      },
      {
        "name": "Feldspars",
        "formula": "KAlSi3O8 - NaAlSi3O8",
        "role": "Ubiquitous aluminosilicate framework"
      }
    ],
    "primaryExtraction": "Carbothermic reduction of silica with carbon in submerged electric arc furnaces followed by Siemens trichlorosilane distillation",
    "majorProducers": [
      "China (dominant >75%)",
      "Norway",
      "Brazil",
      "United States"
    ],
    "crustalAbundanceCategory": "major (> 1000 ppm)",
    "commercialStatus": "major-commodity",
    "commercialStatusLabel": "Silicon Metal & Solar Polysilicon Benchmark",
    "priceBenchmark": {
      "usdPerKg": 2.4,
      "formattedPrice": "~$2.40 / kg (Metallurgical) · ~$12.00 / kg (Solar Polysilicon)",
      "standardTradeUnit": "Tonnes (Metal) / Metric tonnes (Polysilicon)",
      "marketNote": "OPIS Solar Grade Polysilicon & CRU Silicon Index"
    }
  },
  {
    "number": 15,
    "symbol": "P",
    "name": "Phosphorus",
    "occurrenceCategory": "carbonate-phosphate",
    "occurrenceCategoryLabel": "Marine Sedimentary Phosphorite Formations",
    "visualDescription": "Allotropes: White phosphorus (waxy translucent yellow, ignites spontaneously in air) and Red phosphorus (stable amorphous powder).",
    "specimenType": "crystal-cluster",
    "specimenLabel": "Amorphous Red Phosphorus Block / Glass Ampoule",
    "colors": {
      "primary": "#dc2626",
      "secondary": "#f87171",
      "shadow": "#991b1b",
      "specular": "#fca5a5",
      "textOnPrimary": "#ffffff"
    },
    "lusterType": "resinous",
    "hallmarkText": "PHOSPHORUS P4 · FLAMMABLE",
    "ores": [
      {
        "name": "Fluorapatite",
        "formula": "Ca5(PO4)3F",
        "role": "Primary phosphorite rock mineral"
      },
      {
        "name": "Hydroxylapatite",
        "formula": "Ca5(PO4)3(OH)",
        "role": "Vertebrate bone and enamel mineral"
      },
      {
        "name": "Monazite",
        "formula": "(Ce,La,Nd,Th)PO4",
        "role": "Rare earth phosphate sand"
      }
    ],
    "primaryExtraction": "Submerged arc furnace reduction of phosphorite rock with silica flux and coke carbon",
    "majorProducers": [
      "China",
      "Morocco (OCP Group)",
      "United States (Florida)",
      "Russia"
    ],
    "crustalAbundanceCategory": "major (> 1000 ppm)",
    "commercialStatus": "major-commodity",
    "commercialStatusLabel": "Essential Agriculture Fertilizer & Chemical Commodity",
    "priceBenchmark": {
      "usdPerKg": 3.5,
      "formattedPrice": "~$3.50 / kg ($3,500 / tonne yellow P)",
      "standardTradeUnit": "Heated tank cars / sealed drums",
      "marketNote": "World Bank Phosphate Rock / Elemental Phosphorus Index"
    }
  },
  {
    "number": 16,
    "symbol": "S",
    "name": "Sulfur",
    "occurrenceCategory": "native-element",
    "occurrenceCategoryLabel": "Volcanic Fumaroles & Petroleum Claus Recovery",
    "visualDescription": "Vibrant lemon-yellow orthorhombic crystal clusters. Resinous luster, brittle fracture, burns with a blue flame producing SO2.",
    "specimenType": "crystal-cluster",
    "specimenLabel": "Natural Volcanic Sulfur Crystal Cluster",
    "colors": {
      "primary": "#eab308",
      "secondary": "#fef08a",
      "shadow": "#a16207",
      "specular": "#ffffff",
      "glow": "rgba(234, 179, 8, 0.4)",
      "textOnPrimary": "#0f172a"
    },
    "lusterType": "resinous",
    "hallmarkText": "SULFUR S8 · 99.9% PURE",
    "ores": [
      {
        "name": "Native Sulfur",
        "formula": "S8 (Orthorhombic)",
        "role": "Salt dome caprocks and volcanic calderas"
      },
      {
        "name": "Pyrite (Fool's Gold)",
        "formula": "FeS2",
        "role": "Most common metallic sulfide"
      },
      {
        "name": "Sour Natural Gas (H2S)",
        "formula": "H2S in fossil reservoirs",
        "role": "Primary modern source via Claus process"
      },
      {
        "name": "Gypsum",
        "formula": "CaSO4·2H2O",
        "role": "Bedded sulfate evaporite"
      }
    ],
    "primaryExtraction": "Claus catalytic oxidation of H2S recovered from natural gas and refinery hydrodesulfurization",
    "majorProducers": [
      "China",
      "United States",
      "Russia",
      "Saudi Arabia",
      "Canada"
    ],
    "crustalAbundanceCategory": "minor (10 - 1000 ppm)",
    "commercialStatus": "major-commodity",
    "commercialStatusLabel": "Global Sulfuric Acid Precursor & Agrochemical Feed",
    "priceBenchmark": {
      "usdPerKg": 0.12,
      "formattedPrice": "~$0.12 / kg ($120 / metric tonne)",
      "standardTradeUnit": "Bulk molten prills / dry solid shiploads",
      "marketNote": "Argus Sulphur Daily Spot Index (FOB Vancouver / Middle East)"
    }
  },
  {
    "number": 17,
    "symbol": "Cl",
    "name": "Chlorine",
    "occurrenceCategory": "halide-evaporite",
    "occurrenceCategoryLabel": "Marine Seawater & Ancient Evaporite Rock Salt Beds",
    "visualDescription": "Pungent, suffocating greenish-yellow diatomic gas. 2.5 times denser than air; liquefied under moderate pressure.",
    "specimenType": "liquid-ampoule",
    "specimenLabel": "Liquefied Amber Glass Ampoule & Steel Cylinder",
    "colors": {
      "primary": "#84cc16",
      "secondary": "#d9f99d",
      "shadow": "#4d7c0f",
      "specular": "#ffffff",
      "textOnPrimary": "#0f172a"
    },
    "lusterType": "gas-emission",
    "hallmarkText": "LIQUID CL2 · 99.5% ANHYDROUS",
    "ores": [
      {
        "name": "Halite (Salt)",
        "formula": "NaCl",
        "role": "55.3% of ocean dissolved salts by mass"
      },
      {
        "name": "Sylvite",
        "formula": "KCl",
        "role": "Potash salt bed evaporite"
      },
      {
        "name": "Carnallite",
        "formula": "KMgCl3·6H2O",
        "role": "Magnesium-potassium chloride ore"
      }
    ],
    "primaryExtraction": "Chlor-alkali electrolysis of saturated aqueous NaCl brine using membrane cells",
    "majorProducers": [
      "United States",
      "China",
      "European Union",
      "India"
    ],
    "crustalAbundanceCategory": "minor (10 - 1000 ppm)",
    "commercialStatus": "major-commodity",
    "commercialStatusLabel": "Bulk Chemical & Water Disinfection Baseline",
    "priceBenchmark": {
      "usdPerKg": 0.35,
      "formattedPrice": "~$0.35 / kg ($350 / tonne)",
      "standardTradeUnit": "Rail tank cars (90-ton capacity) / 1-ton cylinders",
      "marketNote": "Chlor-Alkali Electrochemical Unit (ECU) Market Report"
    }
  },
  {
    "number": 18,
    "symbol": "Ar",
    "name": "Argon",
    "occurrenceCategory": "atmospheric-cryogenic",
    "occurrenceCategoryLabel": "Atmospheric Rare Gas Fractionation (0.934% by Volume)",
    "visualDescription": "Completely inert, colorless monatomic gas. Intense lavender/lilac-violet luminescence in electric plasma discharge.",
    "specimenType": "gas-discharge",
    "specimenLabel": "Plasma Discharge Ampoule (Violet Glow)",
    "colors": {
      "primary": "#a855f7",
      "secondary": "#e9d5ff",
      "shadow": "#7e22ce",
      "specular": "#ffffff",
      "glow": "rgba(168, 85, 247, 0.6)",
      "textOnPrimary": "#ffffff"
    },
    "lusterType": "gas-emission",
    "hallmarkText": "ARGON UHP GRADE 5.0 · 99.999%",
    "ores": [
      {
        "name": "Atmosphere of Earth",
        "formula": "Ar-40 (0.934% volume)",
        "role": "Accumulated from potassium-40 radioactive decay"
      }
    ],
    "primaryExtraction": "Side-stream fractional distillation in cryogenic air separation plants",
    "majorProducers": [
      "Global Industrial Gas Companies (Linde, Air Liquide, Messer)"
    ],
    "crustalAbundanceCategory": "trace (0.01 - 10 ppm)",
    "commercialStatus": "industrial-chemical",
    "commercialStatusLabel": "Shielding Gas for TIG Welding & Silicon Crystal Growth",
    "priceBenchmark": {
      "usdPerKg": 1.5,
      "formattedPrice": "~$1.50 - $2.50 / m³",
      "standardTradeUnit": "High-pressure 200 bar steel cylinders / liquid dewars",
      "marketNote": "Industrial welding and metallurgical shielding gas tariff"
    }
  },
  {
    "number": 19,
    "symbol": "K",
    "name": "Potassium",
    "occurrenceCategory": "halide-evaporite",
    "occurrenceCategoryLabel": "Subterranean Potash Evaporite Basins",
    "visualDescription": "Silvery-white, wax-soft alkali metal. Melts at 63.5 °C; tarnishes instantly in air with a lavender flame when ignited.",
    "specimenType": "metallic-ingot",
    "specimenLabel": "1 kg Molded Ingot (immersed in mineral oil)",
    "colors": {
      "primary": "#cbd5e1",
      "secondary": "#f8fafc",
      "shadow": "#64748b",
      "specular": "#ffffff",
      "textOnPrimary": "#0f172a"
    },
    "lusterType": "metallic",
    "hallmarkText": "POTASSIUM METAL K · 99.5%",
    "ores": [
      {
        "name": "Sylvite",
        "formula": "KCl",
        "role": "Permian marine evaporite potash basins (Saskatchewan)"
      },
      {
        "name": "Carnallite",
        "formula": "KMgCl3·6H2O",
        "role": "Potash-magnesium double salt"
      },
      {
        "name": "Polyhalite",
        "formula": "K2Ca2Mg(SO4)4·2H2O",
        "role": "Multi-nutrient sulfate ore"
      }
    ],
    "primaryExtraction": "Reduction of molten KCl with sodium metal vapor at 870 °C in a distillation column",
    "majorProducers": [
      "Canada (Nutrien)",
      "Russia (Uralkali)",
      "Belarus",
      "China"
    ],
    "crustalAbundanceCategory": "major (> 1000 ppm)",
    "commercialStatus": "major-commodity",
    "commercialStatusLabel": "Global Agricultural Potash & Reducing Metal",
    "priceBenchmark": {
      "usdPerKg": 12,
      "formattedPrice": "~$12.00 / kg (Pure metal) · ~$0.35 / kg (MOP Fertilizer)",
      "standardTradeUnit": "Steel hermetic containers / Bulk railcars (KCl)",
      "marketNote": "Fertecon / Argus Potash benchmark index"
    }
  },
  {
    "number": 20,
    "symbol": "Ca",
    "name": "Calcium",
    "occurrenceCategory": "carbonate-phosphate",
    "occurrenceCategoryLabel": "Marine Limestone Reefs, Chalk & Marble (3.4% Crust)",
    "visualDescription": "Dull silvery-gray alkaline earth metal. Moderately hard, reacts steadily with water releasing hydrogen gas bubbles.",
    "specimenType": "metallic-ingot",
    "specimenLabel": "1 kg Vacuum-Distilled Metal Crown Ingot",
    "colors": {
      "primary": "#94a3b8",
      "secondary": "#cbd5e1",
      "shadow": "#475569",
      "specular": "#f1f5f9",
      "textOnPrimary": "#0f172a"
    },
    "lusterType": "metallic",
    "hallmarkText": "CALCIUM METAL CA · 99.0%",
    "ores": [
      {
        "name": "Calcite / Limestone",
        "formula": "CaCO3",
        "role": "Sedimentary biological limestone & marble"
      },
      {
        "name": "Gypsum / Anhydrite",
        "formula": "CaSO4·2H2O",
        "role": "Massive evaporite beds"
      },
      {
        "name": "Fluorite",
        "formula": "CaF2",
        "role": "Hydrothermal vein mineral"
      },
      {
        "name": "Dolomite",
        "formula": "CaMg(CO3)2",
        "role": "Sedimentary rock mountain ranges"
      }
    ],
    "primaryExtraction": "Aluminothermic reduction of quicklime (CaO) in vacuum retorts at 1,200 °C",
    "majorProducers": [
      "China",
      "Russia",
      "United States",
      "France"
    ],
    "crustalAbundanceCategory": "major (> 1000 ppm)",
    "commercialStatus": "industrial-chemical",
    "commercialStatusLabel": "Steel Deoxidizer & Lead Battery Alloying Metal",
    "priceBenchmark": {
      "usdPerKg": 3.8,
      "formattedPrice": "~$3.80 / kg ($3,800 / tonne)",
      "standardTradeUnit": "Steel drums under argon atmosphere (nodules/pieces)",
      "marketNote": "USGS Calcium Commodity Reports"
    }
  },
  {
    "number": 21,
    "symbol": "Sc",
    "name": "Scandium",
    "occurrenceCategory": "oxide-ore",
    "occurrenceCategoryLabel": "Uranium & Titanium Processing Byproducts",
    "visualDescription": "Silvery-white soft transition metal. Develops a yellowish-golden tarnish cast when exposed to ambient atmosphere.",
    "specimenType": "metallic-ingot",
    "specimenLabel": "1 kg Refined Metal Ingot & Master Alloy",
    "colors": {
      "primary": "#e2e8f0",
      "secondary": "#fef08a",
      "shadow": "#94a3b8",
      "specular": "#ffffff",
      "textOnPrimary": "#0f172a"
    },
    "lusterType": "metallic",
    "hallmarkText": "SCANDIUM SC · 99.9%",
    "ores": [
      {
        "name": "Thortveitite",
        "formula": "Sc2Si2O7",
        "role": "Extremely rare scandium silicate mineral"
      },
      {
        "name": "Bauxite Residues (Red Mud)",
        "formula": "Trace Sc (50-100 ppm)",
        "role": "Primary industrial byproduct source"
      },
      {
        "name": "Uraninite / Wolframite Tailings",
        "formula": "Trace Sc2O3",
        "role": "Ion-exchange recovery feed"
      }
    ],
    "primaryExtraction": "Solvent extraction from uranium processing or titanium dioxide waste followed by molten fluoride electrolysis",
    "majorProducers": [
      "China",
      "Russia",
      "Philippines",
      "Australia"
    ],
    "crustalAbundanceCategory": "minor (10 - 1000 ppm)",
    "commercialStatus": "critical-tech-metal",
    "commercialStatusLabel": "Aerospace Lightweighting & SOFC Electrolyte Metal",
    "priceBenchmark": {
      "usdPerKg": 3500,
      "formattedPrice": "~$3,500 / kg ($3.50 / g)",
      "standardTradeUnit": "1 kg distilled ingots / Al-Sc 2% master alloy",
      "marketNote": "Fastmarkets / Asian Metal Scandium Oxide index"
    }
  },
  {
    "number": 22,
    "symbol": "Ti",
    "name": "Titanium",
    "occurrenceCategory": "oxide-ore",
    "occurrenceCategoryLabel": "Heavy Mineral Beach Placer Sands",
    "visualDescription": "Lustrous, gunmetal-silver transition metal. Superior strength-to-weight ratio, impervious to seawater and chlorine corrosion.",
    "specimenType": "metallic-ingot",
    "specimenLabel": "1 kg Aerospace Grade-5 Titanium Billet (Ti-6Al-4V)",
    "colors": {
      "primary": "#94a3b8",
      "secondary": "#e2e8f0",
      "shadow": "#334155",
      "specular": "#ffffff",
      "textOnPrimary": "#0f172a"
    },
    "lusterType": "metallic",
    "hallmarkText": "TITANIUM TI-6AL-4V · NET WT 1000g",
    "ores": [
      {
        "name": "Rutile",
        "formula": "TiO2",
        "role": "High-purity reddish-black prismatic oxide"
      },
      {
        "name": "Ilmenite",
        "formula": "FeTiO3",
        "role": "Primary global titanium and pigment feed"
      },
      {
        "name": "Leucoxene",
        "formula": "Fe2O3·nTiO2",
        "role": "Weathered ilmenite alteration mineral"
      }
    ],
    "primaryExtraction": "Kroll process: Chlorination to TiCl4 liquid followed by reduction with molten magnesium in argon",
    "majorProducers": [
      "China",
      "Japan",
      "Russia (VSMPO-Avisma)",
      "Saudi Arabia",
      "United States"
    ],
    "crustalAbundanceCategory": "major (> 1000 ppm)",
    "commercialStatus": "major-commodity",
    "commercialStatusLabel": "Aerospace Structural & Medical Implant Benchmark",
    "priceBenchmark": {
      "usdPerKg": 12,
      "formattedPrice": "~$12.00 / kg (Sponge) · ~$35.00 / kg (Aerospace Billet)",
      "standardTradeUnit": "Vacuum arc remelted (VAR) cylindrical ingots",
      "marketNote": "Argus Titanium Sponge / Fastmarkets Index"
    }
  },
  {
    "number": 23,
    "symbol": "V",
    "name": "Vanadium",
    "occurrenceCategory": "oxide-ore",
    "occurrenceCategoryLabel": "Titaniferous Magnetite Deposits & Carnotite Sandstones",
    "visualDescription": "Hard, silvery-steel transition metal. Ductile, highly resistant to hydrochloric and sulfuric acid attack.",
    "specimenType": "metallic-ingot",
    "specimenLabel": "1 kg Ferrovanadium Master Ingot (FeV80)",
    "colors": {
      "primary": "#64748b",
      "secondary": "#94a3b8",
      "shadow": "#334155",
      "specular": "#cbd5e1",
      "textOnPrimary": "#ffffff"
    },
    "lusterType": "metallic",
    "hallmarkText": "FERROVANADIUM V-80 · 1000g",
    "ores": [
      {
        "name": "Vanadiferous Titanomagnetite",
        "formula": "Fe3O4 with V2O5 in solid solution",
        "role": "Primary Russian/Chinese magmatic ore"
      },
      {
        "name": "Vanadinite",
        "formula": "Pb5(VO4)3Cl",
        "role": "Brilliant hexagonal red-orange crystals"
      },
      {
        "name": "Carnotite",
        "formula": "K2(UO2)2(VO4)2·3H2O",
        "role": "Uranium-vanadium Colorado Plateau ore"
      }
    ],
    "primaryExtraction": "Salt roasting of vanadium slag to soluble sodium vanadates followed by precipitation of ammonium metavanadate",
    "majorProducers": [
      "China",
      "Russia",
      "South Africa (Bushveld Complex)",
      "Brazil"
    ],
    "crustalAbundanceCategory": "minor (10 - 1000 ppm)",
    "commercialStatus": "major-commodity",
    "commercialStatusLabel": "High-Strength Microalloyed Steel & VRFB Grid Batteries",
    "priceBenchmark": {
      "usdPerKg": 28,
      "formattedPrice": "~$28.00 / kg (Ferrovanadium)",
      "standardTradeUnit": "Tonnes of FeV80 / Vanadium Pentoxide V2O5 flakes",
      "marketNote": "Fastmarkets / Metal Bulletin Ferro-Vanadium index"
    }
  },
  {
    "number": 24,
    "symbol": "Cr",
    "name": "Chromium",
    "occurrenceCategory": "oxide-ore",
    "occurrenceCategoryLabel": "Stratiform Ultramafic Igneous Intrusions (Bushveld Complex)",
    "visualDescription": "Steely-gray, mirror-lustrous, exceptionally hard metal. Takes a mirror polish and forms passive Cr2O3 rustproofing film.",
    "specimenType": "metallic-ingot",
    "specimenLabel": "1 kg Electrolytic Flakes & High-Carbon Ferrochrome Ingot",
    "colors": {
      "primary": "#e2e8f0",
      "secondary": "#ffffff",
      "shadow": "#64748b",
      "specular": "#ffffff",
      "glow": "rgba(255, 255, 255, 0.4)",
      "textOnPrimary": "#0f172a"
    },
    "lusterType": "metallic",
    "hallmarkText": "CHROME METAL CR · 99.2%",
    "ores": [
      {
        "name": "Chromite",
        "formula": "FeCr2O4",
        "role": "Dense black spinel mineral; sole commercial ore"
      }
    ],
    "primaryExtraction": "Submerged electric arc carbothermic smelting directly into ferrochrome for stainless steel",
    "majorProducers": [
      "South Africa (Bushveld, >70% reserves)",
      "Turkey",
      "Kazakhstan",
      "India"
    ],
    "crustalAbundanceCategory": "minor (10 - 1000 ppm)",
    "commercialStatus": "major-commodity",
    "commercialStatusLabel": "Stainless Steel Indispensable Alloying Element",
    "priceBenchmark": {
      "usdPerKg": 3.5,
      "formattedPrice": "~$3.50 / kg ($3,500 / tonne Ferrochrome)",
      "standardTradeUnit": "Lump ferrochrome in bulk / 1-tonne big bags",
      "marketNote": "Fastmarkets European Ferrochrome benchmark"
    }
  },
  {
    "number": 25,
    "symbol": "Mn",
    "name": "Manganese",
    "occurrenceCategory": "oxide-ore",
    "occurrenceCategoryLabel": "Sedimentary Marine Manganese Oxide Beds",
    "visualDescription": "Hard, very brittle, silvery-pinkish metal. Tends to oxidize rapidly; essential component in aluminum and steelmaking.",
    "specimenType": "metallic-ingot",
    "specimenLabel": "1 kg Electrolytic Manganese Metal Flake (EMM)",
    "colors": {
      "primary": "#94a3b8",
      "secondary": "#cbd5e1",
      "shadow": "#475569",
      "specular": "#ffffff",
      "textOnPrimary": "#0f172a"
    },
    "lusterType": "metallic",
    "hallmarkText": "MANGANESE EMM · 99.7%",
    "ores": [
      {
        "name": "Pyrolusite",
        "formula": "MnO2",
        "role": "Black sooty or crystalline manganese oxide"
      },
      {
        "name": "Rhodochrosite",
        "formula": "MnCO3",
        "role": "Rose-pink rhombohedral gemstone mineral"
      },
      {
        "name": "Psilomelane",
        "formula": "(Ba,H2O)2Mn5O10",
        "role": "Botryoidal black manganese wad"
      }
    ],
    "primaryExtraction": "Smelting in electric submerged arc furnaces into ferromanganese or sulfuric acid leaching to electrolytic flake",
    "majorProducers": [
      "South Africa (Kalahari Manganese Field)",
      "Gabon",
      "Australia",
      "China"
    ],
    "crustalAbundanceCategory": "major (> 1000 ppm)",
    "commercialStatus": "major-commodity",
    "commercialStatusLabel": "Fourth Most Used Metal on Earth (Steelmaking Deoxidizer)",
    "priceBenchmark": {
      "usdPerKg": 2.2,
      "formattedPrice": "~$2.20 / kg ($2,200 / tonne EMM)",
      "standardTradeUnit": "Electrolytic flakes in 1-tonne woven bulk bags",
      "marketNote": "Fastmarkets / Asian Metal Manganese Flake index"
    }
  },
  {
    "number": 26,
    "symbol": "Fe",
    "name": "Iron",
    "occurrenceCategory": "oxide-ore",
    "occurrenceCategoryLabel": "Precambrian Banded Iron Formations (BIFs) & Core",
    "visualDescription": "Lustrous, dense silvery-gray magnetic transition metal. Forms rust (hydrated oxides) in moist air; backbone of modern civilization.",
    "specimenType": "metallic-ingot",
    "specimenLabel": "1 kg Sintered Cast Steel Billet & Pig Iron Ingot",
    "colors": {
      "primary": "#64748b",
      "secondary": "#94a3b8",
      "shadow": "#334155",
      "specular": "#e2e8f0",
      "textOnPrimary": "#ffffff"
    },
    "lusterType": "metallic",
    "hallmarkText": "HIGH PURITY FE · NET WT 1000g",
    "ores": [
      {
        "name": "Hematite",
        "formula": "Fe2O3",
        "role": "Massive reddish-brown specular ore (Pilbara, Australia)"
      },
      {
        "name": "Magnetite",
        "formula": "Fe3O4",
        "role": "Naturally magnetic black lodestone ore"
      },
      {
        "name": "Goethite / Limonite",
        "formula": "FeO(OH)·nH2O",
        "role": "Brown secondary bog iron"
      },
      {
        "name": "Siderite",
        "formula": "FeCO3",
        "role": "Iron carbonate rhombohedral mineral"
      }
    ],
    "primaryExtraction": "Blast furnace carbothermic reduction of iron ore with coke and limestone flux into liquid pig iron",
    "majorProducers": [
      "Australia (Pilbara)",
      "Brazil (Carajás)",
      "China",
      "India"
    ],
    "crustalAbundanceCategory": "major (> 1000 ppm)",
    "commercialStatus": "major-commodity",
    "commercialStatusLabel": "Most Heavily Produced Metal on Earth (95% of Global Tonnage)",
    "priceBenchmark": {
      "usdPerKg": 0.15,
      "formattedPrice": "~$0.12 - $0.15 / kg ($120 - $150 / tonne Fe 62% fines)",
      "standardTradeUnit": "Capesize bulk ore bulk carriers (180,000 tonnes)",
      "marketNote": "S&P Global Platts IODEX 62% Fe CFR China benchmark"
    }
  },
  {
    "number": 27,
    "symbol": "Co",
    "name": "Cobalt",
    "occurrenceCategory": "sulfide-ore",
    "occurrenceCategoryLabel": "Stratiform Copper-Cobalt Sedimentary Rocks (Katanga Belt)",
    "visualDescription": "Lustrous, magnetic, hard silver-gray metal with a faint bluish tint. Essential cathode ingredient for high-nickel lithium batteries.",
    "specimenType": "metallic-ingot",
    "specimenLabel": "1 kg Electrolytic Cobalt Cathode Ingot / Briquette",
    "colors": {
      "primary": "#64748b",
      "secondary": "#cbd5e1",
      "shadow": "#1e293b",
      "specular": "#ffffff",
      "glow": "rgba(99, 102, 241, 0.3)",
      "textOnPrimary": "#ffffff"
    },
    "lusterType": "metallic",
    "hallmarkText": "COBALT CATHODE 99.8% · 1000g",
    "ores": [
      {
        "name": "Cobaltite",
        "formula": "CoAsS",
        "role": "Silver-white isometric cobalt mineral"
      },
      {
        "name": "Linnaeite",
        "formula": "Co3S4",
        "role": "Katanga Copperbelt sulfide double-ore"
      },
      {
        "name": "Erythrite (Cobalt Bloom)",
        "formula": "Co3(AsO4)2·8H2O",
        "role": "Vibrant crimson secondary mineral"
      },
      {
        "name": "Nickel-Cobalt Laterites",
        "formula": "(Ni,Co)O·OH",
        "role": "Tropical weathering ore profile"
      }
    ],
    "primaryExtraction": "Byproduct hydrometallurgical leaching from copper solvent extraction or high-pressure acid leach (HPAL) of laterites",
    "majorProducers": [
      "Democratic Republic of the Congo (>70%)",
      "Indonesia",
      "Australia",
      "Canada"
    ],
    "crustalAbundanceCategory": "minor (10 - 1000 ppm)",
    "commercialStatus": "critical-tech-metal",
    "commercialStatusLabel": "Strategic EV Battery Cathode Material",
    "priceBenchmark": {
      "usdPerKg": 28,
      "formattedPrice": "~$28.00 / kg ($28,000 / metric tonne)",
      "standardTradeUnit": "Steel drums holding 250 kg of cathode rounds/briquettes",
      "marketNote": "London Metal Exchange (LME) Cobalt cash contract"
    }
  },
  {
    "number": 28,
    "symbol": "Ni",
    "name": "Nickel",
    "occurrenceCategory": "sulfide-ore",
    "occurrenceCategoryLabel": "Magmatic Sulfide Intrusions (Norilsk, Sudbury) & Laterites",
    "visualDescription": "Silvery-white lustrous transition metal with a subtle warm golden undertone. Highly ductile, corrosion-resistant, and ferromagnetic.",
    "specimenType": "metallic-ingot",
    "specimenLabel": "1 kg Electrolytic Nickel Cathode Square (4x4 in)",
    "colors": {
      "primary": "#cbd5e1",
      "secondary": "#fef08a",
      "shadow": "#64748b",
      "specular": "#ffffff",
      "textOnPrimary": "#0f172a"
    },
    "lusterType": "metallic",
    "hallmarkText": "NICKEL 99.98% · 1000g",
    "ores": [
      {
        "name": "Pentlandite",
        "formula": "(Fe,Ni)9S8",
        "role": "Principal magmatic nickel sulfide ore"
      },
      {
        "name": "Garnierite",
        "formula": "(Ni,Mg)3Si2O5(OH)4",
        "role": "Green nickeliferous serpentinite laterite"
      },
      {
        "name": "Millerite",
        "formula": "NiS",
        "role": "Needle-like golden sulfide crystal"
      }
    ],
    "primaryExtraction": "Flash smelting of sulfide concentrates to nickel matte followed by Sherritt Gordon ammonia leach or Mond nickel carbonyl refining",
    "majorProducers": [
      "Indonesia (dominant)",
      "Philippines",
      "Russia (Nornickel)",
      "Canada",
      "Australia"
    ],
    "crustalAbundanceCategory": "minor (10 - 1000 ppm)",
    "commercialStatus": "major-commodity",
    "commercialStatusLabel": "Core Stainless Steel & EV Battery Precursor",
    "priceBenchmark": {
      "usdPerKg": 16.5,
      "formattedPrice": "~$16.50 / kg ($16,500 / metric tonne)",
      "standardTradeUnit": "Full plate electrolytic cathodes / briquettes in bags",
      "marketNote": "London Metal Exchange (LME) Primary Nickel contract"
    }
  },
  {
    "number": 29,
    "symbol": "Cu",
    "name": "Copper",
    "occurrenceCategory": "sulfide-ore",
    "occurrenceCategoryLabel": "Hydrothermal Porphyry Veins & Supergene Enrichment",
    "visualDescription": "Characteristic warm salmon-pink to reddish-orange metallic luster. Exceptional electrical and thermal conductivity; patinates to green malachite.",
    "specimenType": "metallic-ingot",
    "specimenLabel": "1 kg Electrolytic Grade-A Copper Cathode Billet",
    "colors": {
      "primary": "#b45309",
      "secondary": "#f97316",
      "shadow": "#78350f",
      "specular": "#ffedd5",
      "glow": "rgba(180, 83, 9, 0.4)",
      "textOnPrimary": "#ffffff"
    },
    "lusterType": "metallic",
    "hallmarkText": "FINE COPPER 99.99% · NET WT 1000g",
    "ores": [
      {
        "name": "Chalcopyrite",
        "formula": "CuFeS2",
        "role": "Most widespread copper ore (porphyry deposits)"
      },
      {
        "name": "Bornite (Peacock Ore)",
        "formula": "Cu5FeS4",
        "role": "Spectacular iridescent tarnish sulfide"
      },
      {
        "name": "Chalcocite",
        "formula": "Cu2S",
        "role": "High-grade supergene sulfide ore"
      },
      {
        "name": "Malachite",
        "formula": "Cu2CO3(OH)2",
        "role": "Vibrant banded green carbonate gemstone ore"
      },
      {
        "name": "Native Copper",
        "formula": "Cu",
        "role": "Pure elemental copper sheets (Keweenaw, MI)"
      }
    ],
    "primaryExtraction": "Froth flotation concentration, flash furnace smelting to matte, converter blowing to blister copper, and electrorefining",
    "majorProducers": [
      "Chile (Escondida, Codelco)",
      "Peru",
      "Democratic Republic of the Congo",
      "China",
      "United States"
    ],
    "crustalAbundanceCategory": "minor (10 - 1000 ppm)",
    "commercialStatus": "major-commodity",
    "commercialStatusLabel": "Doctor Copper: Barometer of the Global Economy",
    "priceBenchmark": {
      "usdPerKg": 9.2,
      "formattedPrice": "~$9.20 / kg ($9,200 / metric tonne)",
      "standardTradeUnit": "Grade A Cathodes bundled with steel straps",
      "marketNote": "London Metal Exchange (LME) / COMEX Copper futures"
    }
  },
  {
    "number": 30,
    "symbol": "Zn",
    "name": "Zinc",
    "occurrenceCategory": "sulfide-ore",
    "occurrenceCategoryLabel": "Sediment-Hosted (SEDEX) & Volcanogenic Massive Sulfide (VMS)",
    "visualDescription": "Bluish-white, moderately lustrous diamagnetic metal. Readily develops a dull gray carbonate patina in air.",
    "specimenType": "metallic-ingot",
    "specimenLabel": "1 kg Special High Grade (SHG) Zinc Slab",
    "colors": {
      "primary": "#94a3b8",
      "secondary": "#cbd5e1",
      "shadow": "#475569",
      "specular": "#ffffff",
      "textOnPrimary": "#0f172a"
    },
    "lusterType": "metallic",
    "hallmarkText": "ZINC SHG 99.995% · 1000g",
    "ores": [
      {
        "name": "Sphalerite (Zinc Blende)",
        "formula": "(Zn,Fe)S",
        "role": "Chief ore of zinc; host of gallium, indium, and cadmium"
      },
      {
        "name": "Smithsonite",
        "formula": "ZnCO3",
        "role": "Historic calamine zinc spar"
      },
      {
        "name": "Hemimorphite",
        "formula": "Zn4Si2O7(OH)2·H2O",
        "role": "Secondary silicate ore"
      }
    ],
    "primaryExtraction": "Roasting of sphalerite concentrate to ZnO calcine followed by sulfuric acid leaching and electrowinning (RLE process)",
    "majorProducers": [
      "China",
      "Peru",
      "Australia",
      "India",
      "United States"
    ],
    "crustalAbundanceCategory": "minor (10 - 1000 ppm)",
    "commercialStatus": "major-commodity",
    "commercialStatusLabel": "Primary Galvanizing Anti-Corrosion Defense Metal",
    "priceBenchmark": {
      "usdPerKg": 2.85,
      "formattedPrice": "~$2.85 / kg ($2,850 / metric tonne)",
      "standardTradeUnit": "25 kg continuous galvanized slabs / strapped bundles",
      "marketNote": "London Metal Exchange (LME) Special High Grade Zinc"
    }
  },
  {
    "number": 31,
    "symbol": "Ga",
    "name": "Gallium",
    "occurrenceCategory": "byproduct-refining",
    "occurrenceCategoryLabel": "Byproduct of Bauxite (Al) and Sphalerite (Zn) Processing",
    "visualDescription": "Silvery mirror-liquid metal at room temperature; melts in the palm of your hand at 29.76 °C. Solidifies into soft blue-gray crystals.",
    "specimenType": "liquid-ampoule",
    "specimenLabel": "Sealed Glass Vial & Solid High-Purity Ingot",
    "colors": {
      "primary": "#cbd5e1",
      "secondary": "#f8fafc",
      "shadow": "#64748b",
      "specular": "#ffffff",
      "glow": "rgba(203, 213, 225, 0.5)",
      "textOnPrimary": "#0f172a"
    },
    "lusterType": "silvery-liquid",
    "hallmarkText": "GALLIUM 6N PURITY (99.9999%)",
    "ores": [
      {
        "name": "Bauxite Residues",
        "formula": "AlOx(OH)3-2x with 0.005% Ga",
        "role": "Main commercial source from Bayer liquor"
      },
      {
        "name": "Sphalerite",
        "formula": "(Zn,Fe)S with trace Ga",
        "role": "Zinc smelting residue extraction"
      }
    ],
    "primaryExtraction": "Liquid-liquid extraction or ion-exchange resin recovery from Bayer aluminate liquor followed by electrowinning",
    "majorProducers": [
      "China (dominant >85%)",
      "Russia",
      "Japan",
      "Germany"
    ],
    "crustalAbundanceCategory": "minor (10 - 1000 ppm)",
    "commercialStatus": "critical-tech-metal",
    "commercialStatusLabel": "Critical Compound Semiconductor (GaAs, GaN) Metal",
    "priceBenchmark": {
      "usdPerKg": 450,
      "formattedPrice": "~$450 - $550 / kg",
      "standardTradeUnit": "1 kg sealed polyethylene bottles under inert gas",
      "marketNote": "Argus / Fastmarkets Gallium 4N/6N Index"
    }
  },
  {
    "number": 32,
    "symbol": "Ge",
    "name": "Germanium",
    "occurrenceCategory": "byproduct-refining",
    "occurrenceCategoryLabel": "Sphalerite Zinc Flotation Tailings & Fly Ash",
    "visualDescription": "Lustrous, hard, grayish-white metalloid. Completely transparent to infrared radiation with high refractive index (4.0).",
    "specimenType": "crystal-cluster",
    "specimenLabel": "Czochralski Single-Crystal Ingot & Lens Blank",
    "colors": {
      "primary": "#64748b",
      "secondary": "#94a3b8",
      "shadow": "#1e293b",
      "specular": "#cbd5e1",
      "textOnPrimary": "#ffffff"
    },
    "lusterType": "sub-metallic",
    "hallmarkText": "GERMANIUM OPTICAL GRADE · 99.999%",
    "ores": [
      {
        "name": "Germanite",
        "formula": "Cu26Fe4Ge4S32",
        "role": "Rare complex copper-germanium sulfide"
      },
      {
        "name": "Zinc Sphalerite Residues",
        "formula": "ZnS with trace Ge",
        "role": "Primary western industrial source"
      },
      {
        "name": "Lignite Coal Fly Ash",
        "formula": "Coal combustion fly ash",
        "role": "Dominant Chinese extraction route"
      }
    ],
    "primaryExtraction": "Distillation of germanium tetrachloride (GeCl4) with HCl, hydrolysis to GeO2, and reduction with hydrogen",
    "majorProducers": [
      "China (dominant >60%)",
      "Russia",
      "United States",
      "Belgium"
    ],
    "crustalAbundanceCategory": "trace (0.01 - 10 ppm)",
    "commercialStatus": "critical-tech-metal",
    "commercialStatusLabel": "Infrared Thermal Optics & Fiber Optic Strategic Metalloid",
    "priceBenchmark": {
      "usdPerKg": 2400,
      "formattedPrice": "~$2,400 - $2,800 / kg ($2.40 / g)",
      "standardTradeUnit": "Zone-refined trapezoidal ingots (50 ohm-cm)",
      "marketNote": "Fastmarkets / Asian Metal Germanium Ingot series"
    }
  },
  {
    "number": 33,
    "symbol": "As",
    "name": "Arsenic",
    "occurrenceCategory": "sulfide-ore",
    "occurrenceCategoryLabel": "Hydrothermal Sulfide Veins & Copper Smelter Flue Dusts",
    "visualDescription": "Brittle, metallic-gray crystalline semimetal. Sublimes directly at 615 °C forming garlic-scented As4 vapor.",
    "specimenType": "crystal-cluster",
    "specimenLabel": "Natural Botryoidal Native Arsenic Lump",
    "colors": {
      "primary": "#475569",
      "secondary": "#64748b",
      "shadow": "#0f172a",
      "specular": "#94a3b8",
      "textOnPrimary": "#ffffff"
    },
    "lusterType": "sub-metallic",
    "hallmarkText": "ARSENIC AS · TOXIC HAZARD",
    "ores": [
      {
        "name": "Arsenopyrite",
        "formula": "FeAsS",
        "role": "Most common arsenic mineral (mispickel)"
      },
      {
        "name": "Orpiment",
        "formula": "As2S3",
        "role": "Brilliant golden-yellow historical pigment"
      },
      {
        "name": "Realgar",
        "formula": "As4S4",
        "role": "Ruby-red monoclinic sulfide mineral"
      }
    ],
    "primaryExtraction": "Condensation of volatile As2O3 from copper and lead smelting flue gases followed by carbon reduction",
    "majorProducers": [
      "China",
      "Morocco",
      "Russia",
      "Belgium"
    ],
    "crustalAbundanceCategory": "trace (0.01 - 10 ppm)",
    "commercialStatus": "industrial-chemical",
    "commercialStatusLabel": "Lead-Acid Battery Hardener & GaAs Semiconductor Dopant",
    "priceBenchmark": {
      "usdPerKg": 2.1,
      "formattedPrice": "~$2.10 / kg ($2,100 / tonne As2O3)",
      "standardTradeUnit": "Drums of arsenic trioxide powder / vacuum-sealed ampoules",
      "marketNote": "USGS Mineral Commodity Summaries"
    }
  },
  {
    "number": 34,
    "symbol": "Se",
    "name": "Selenium",
    "occurrenceCategory": "byproduct-refining",
    "occurrenceCategoryLabel": "Copper Anode Slimes from Electrolytic Refining",
    "visualDescription": "Vitreous, black-red amorphous lustrous beads or gray hexagonal crystals. Exhibits high photoconductivity.",
    "specimenType": "crystal-cluster",
    "specimenLabel": "Vitreous Black Selenium Pellets & Ingot",
    "colors": {
      "primary": "#1e293b",
      "secondary": "#475569",
      "shadow": "#020617",
      "specular": "#94a3b8",
      "textOnPrimary": "#ffffff"
    },
    "lusterType": "vitreous",
    "hallmarkText": "SELENIUM SE · 99.9%",
    "ores": [
      {
        "name": "Anode Slimes (Copper Refining)",
        "formula": "Cu2Se, Ag2Se in slimes",
        "role": "Sole economic global source"
      },
      {
        "name": "Clausthalite",
        "formula": "PbSe",
        "role": "Rare lead selenide mineral"
      }
    ],
    "primaryExtraction": "Soda ash roasting of copper anode slimes followed by water leaching and acidification with SO2",
    "majorProducers": [
      "China",
      "Japan",
      "Germany",
      "Belgium",
      "Russia"
    ],
    "crustalAbundanceCategory": "ultra-trace (< 0.01 ppm)",
    "commercialStatus": "critical-tech-metal",
    "commercialStatusLabel": "Glass Decolorizer & Photovoltaic (CIGS) Chalcogen",
    "priceBenchmark": {
      "usdPerKg": 26,
      "formattedPrice": "~$26.00 / kg ($26,000 / tonne)",
      "standardTradeUnit": "25 kg steel drums of shot/pellets",
      "marketNote": "Fastmarkets / Metal Bulletin Selenium Free Market"
    }
  },
  {
    "number": 35,
    "symbol": "Br",
    "name": "Bromine",
    "occurrenceCategory": "halide-evaporite",
    "occurrenceCategoryLabel": "Subterranean Bromide Brines (Arkansas, Dead Sea)",
    "visualDescription": "Dense, fuming reddish-brown liquid. Evaporates rapidly into a choking, suffocating, caustic orange vapor at room temperature.",
    "specimenType": "liquid-ampoule",
    "specimenLabel": "Sealed Amber Glass Ampoule (Liquid + Vapor)",
    "colors": {
      "primary": "#991b1b",
      "secondary": "#ea580c",
      "shadow": "#450a0a",
      "specular": "#ffffff",
      "glow": "rgba(234, 88, 12, 0.4)",
      "textOnPrimary": "#ffffff"
    },
    "lusterType": "fuming-liquid",
    "hallmarkText": "BROMINE LIQUID BR2 · DANGER CORROSIVE",
    "ores": [
      {
        "name": "Deep Subterranean Brines",
        "formula": "NaBr / CaBr2 in oilfield waters",
        "role": "Smackover Formation (Arkansas) rich in Br"
      },
      {
        "name": "Dead Sea Brines",
        "formula": "MgBr2 / KBr in hyper-saline water",
        "role": "Highest concentration natural bromide water"
      }
    ],
    "primaryExtraction": "Chlorine displacement: Cl2 + 2Br⁻ → 2Cl⁻ + Br2 followed by steam stripping and condensation",
    "majorProducers": [
      "Israel (ICL Group)",
      "United States (Albemarle, Lanxess)",
      "Jordan",
      "China"
    ],
    "crustalAbundanceCategory": "trace (0.01 - 10 ppm)",
    "commercialStatus": "industrial-chemical",
    "commercialStatusLabel": "Clear Brine Completion Fluids & Brominated Flame Retardants",
    "priceBenchmark": {
      "usdPerKg": 5.5,
      "formattedPrice": "~$5.50 / kg ($5,500 / metric tonne)",
      "standardTradeUnit": "Lead-lined ISO tanks / glass-lined steel drums",
      "marketNote": "Argus Bromine Global Contract Report"
    }
  },
  {
    "number": 36,
    "symbol": "Kr",
    "name": "Krypton",
    "occurrenceCategory": "atmospheric-cryogenic",
    "occurrenceCategoryLabel": "Atmospheric Cryogenic Distillation (1.14 ppm)",
    "visualDescription": "Inert, odorless noble gas. Characterized by a brilliant whitish-cyan to greenish spectral emission line in discharge.",
    "specimenType": "gas-discharge",
    "specimenLabel": "High-Vacuum Spectral Discharge Ampoule",
    "colors": {
      "primary": "#06b6d4",
      "secondary": "#67e8f9",
      "shadow": "#0e7490",
      "specular": "#ffffff",
      "glow": "rgba(6, 182, 212, 0.6)",
      "textOnPrimary": "#0f172a"
    },
    "lusterType": "gas-emission",
    "hallmarkText": "KRYPTON UHP GRADE · 99.999%",
    "ores": [
      {
        "name": "Atmosphere of Earth",
        "formula": "Kr (1.14 parts per million by volume)",
        "role": "Sole terrestrial supply"
      }
    ],
    "primaryExtraction": "Separated from liquid oxygen streams in primary cryogenic air distillation units",
    "majorProducers": [
      "Ukraine",
      "Russia",
      "China",
      "United States"
    ],
    "crustalAbundanceCategory": "ultra-trace (< 0.01 ppm)",
    "commercialStatus": "critical-tech-metal",
    "commercialStatusLabel": "Insulated Glass Thermal Barrier & Satellite Ion Thrusters",
    "priceBenchmark": {
      "usdPerKg": 850,
      "formattedPrice": "~$800 - $1,100 / m³",
      "standardTradeUnit": "Pressurized gas cylinders (40 L, 150 bar)",
      "marketNote": "Specialty Gases Market Report / Starlink Ion Engine Index"
    }
  },
  {
    "number": 37,
    "symbol": "Rb",
    "name": "Rubidium",
    "occurrenceCategory": "silicate-ore",
    "occurrenceCategoryLabel": "Fractionated Granitic Pegmatites (Pollucite Associated)",
    "visualDescription": "Silvery-white, exceptionally soft alkali metal. Spontaneously ignites in air with a purplish-red flame; reacts explosively with water.",
    "specimenType": "liquid-ampoule",
    "specimenLabel": "Pyrex Glass Ampoule under Argon (Melts at 39.3 °C)",
    "colors": {
      "primary": "#cbd5e1",
      "secondary": "#f8fafc",
      "shadow": "#64748b",
      "specular": "#ffffff",
      "textOnPrimary": "#0f172a"
    },
    "lusterType": "metallic",
    "hallmarkText": "RUBIDIUM METAL RB · 99.8%",
    "ores": [
      {
        "name": "Pollucite",
        "formula": "(Cs,Na)2Al2Si4O12·H2O with trace Rb",
        "role": "Bernic Lake pegmatite, Manitoba"
      },
      {
        "name": "Lepidolite",
        "formula": "K(Li,Al)3(Al,Si,Rb)4O10(F,OH)2 with up to 3.5% Rb2O",
        "role": "Lithium-rubidium mica ore"
      }
    ],
    "primaryExtraction": "Byproduct of lithium and cesium extraction via fractional crystallization of alums",
    "majorProducers": [
      "Canada (Tanco Mine)",
      "China",
      "Namibia",
      "Zimbabwe"
    ],
    "crustalAbundanceCategory": "minor (10 - 1000 ppm)",
    "commercialStatus": "critical-tech-metal",
    "commercialStatusLabel": "Atomic Clocks & Photocathode Vacuum Tubes",
    "priceBenchmark": {
      "usdPerKg": 14000,
      "formattedPrice": "~$14,000 / kg ($14.00 / g)",
      "standardTradeUnit": "10g - 100g ampoules hermetically sealed in glass",
      "marketNote": "Specialty Research Chemical Index"
    }
  },
  {
    "number": 38,
    "symbol": "Sr",
    "name": "Strontium",
    "occurrenceCategory": "carbonate-phosphate",
    "occurrenceCategoryLabel": "Sedimentary Marine Carbonate & Evaporite Beds",
    "visualDescription": "Soft, yellowish-silvery alkaline earth metal. Rapidly oxidizes in air to dark oxide/nitride; imparts brilliant crimson red to fireworks.",
    "specimenType": "metallic-ingot",
    "specimenLabel": "1 kg Refined Metal Ingot & Carbonate Powder",
    "colors": {
      "primary": "#e2e8f0",
      "secondary": "#fef08a",
      "shadow": "#94a3b8",
      "specular": "#ffffff",
      "textOnPrimary": "#0f172a"
    },
    "lusterType": "metallic",
    "hallmarkText": "STRONTIUM METAL SR · 99.0%",
    "ores": [
      {
        "name": "Celestite",
        "formula": "SrSO4",
        "role": "Sky-blue tabular strontium sulfate crystals"
      },
      {
        "name": "Strontianite",
        "formula": "SrCO3",
        "role": "Named after Strontian, Scotland"
      }
    ],
    "primaryExtraction": "Direct black ash reduction of celestite with coal followed by acid leaching or aluminothermic metal reduction",
    "majorProducers": [
      "Spain (dominant EU)",
      "China",
      "Mexico",
      "Iran"
    ],
    "crustalAbundanceCategory": "minor (10 - 1000 ppm)",
    "commercialStatus": "industrial-chemical",
    "commercialStatusLabel": "Pyrotechnic Crimson Flame & Ceramic Ferrite Magnets",
    "priceBenchmark": {
      "usdPerKg": 6.5,
      "formattedPrice": "~$6.50 / kg ($6,500 / tonne SrCO3)",
      "standardTradeUnit": "Bags of strontium carbonate / metal under oil",
      "marketNote": "USGS Strontium Minerals Summary"
    }
  },
  {
    "number": 39,
    "symbol": "Y",
    "name": "Yttrium",
    "occurrenceCategory": "oxide-ore",
    "occurrenceCategoryLabel": "Ion-Adsorption Clays & Heavy Rare Earth Phosphates",
    "visualDescription": "Silvery-metallic, relatively stable transition metal. Used to create YBCO high-temperature superconductors and YAG laser crystals.",
    "specimenType": "metallic-ingot",
    "specimenLabel": "1 kg Vacuum Arc Remelted Yttrium Ingot",
    "colors": {
      "primary": "#cbd5e1",
      "secondary": "#f1f5f9",
      "shadow": "#475569",
      "specular": "#ffffff",
      "textOnPrimary": "#0f172a"
    },
    "lusterType": "metallic",
    "hallmarkText": "YTTRIUM Y · 99.9%",
    "ores": [
      {
        "name": "Xenotime",
        "formula": "YPO4",
        "role": "Tetragonal heavy rare earth phosphate"
      },
      {
        "name": "Ion-Adsorption Clays",
        "formula": "Lateritic clays (South China)",
        "role": "Easily leachable rare earth deposit"
      },
      {
        "name": "Bastnäsite",
        "formula": "(Ce,La,Y)(CO3)F",
        "role": "Fluocarbonate rare earth ore"
      }
    ],
    "primaryExtraction": "Multi-stage solvent extraction using organophosphorus reagents followed by reduction of YF3 with calcium",
    "majorProducers": [
      "China (dominant)",
      "Myanmar",
      "Australia",
      "United States"
    ],
    "crustalAbundanceCategory": "minor (10 - 1000 ppm)",
    "commercialStatus": "critical-tech-metal",
    "commercialStatusLabel": "Thermal Barrier Jet Engine Coatings & Laser Optics",
    "priceBenchmark": {
      "usdPerKg": 35,
      "formattedPrice": "~$35.00 / kg (Y2O3 oxide) · ~$75 / kg (Pure metal)",
      "standardTradeUnit": "1 kg ingots / 25 kg drums of oxide",
      "marketNote": "Asian Metal / Fastmarkets Rare Earths Index"
    }
  },
  {
    "number": 40,
    "symbol": "Zr",
    "name": "Zirconium",
    "occurrenceCategory": "silicate-ore",
    "occurrenceCategoryLabel": "Ancient Heavy Mineral Shoreline Placers (Zircon Sand)",
    "visualDescription": "Hard, lustrous, grayish-white metal. Has an exceptionally low neutron capture cross-section, making it the premier nuclear reactor cladding.",
    "specimenType": "metallic-ingot",
    "specimenLabel": "1 kg Nuclear-Grade Hafnium-Free Zircaloy Ingot",
    "colors": {
      "primary": "#94a3b8",
      "secondary": "#e2e8f0",
      "shadow": "#334155",
      "specular": "#ffffff",
      "textOnPrimary": "#0f172a"
    },
    "lusterType": "metallic",
    "hallmarkText": "NUCLEAR GRADE ZR · 99.8%",
    "ores": [
      {
        "name": "Zircon",
        "formula": "ZrSiO4",
        "role": "Extremely durable gemstone and refractory sand"
      },
      {
        "name": "Baddeleyite",
        "formula": "ZrO2",
        "role": "Monoclinic natural zirconia ore (Phalaborwa)"
      }
    ],
    "primaryExtraction": "Kroll process: Chlorination to ZrCl4, separation from hafnium by MIBK solvent extraction, reduction with magnesium",
    "majorProducers": [
      "Australia (Iluka Resources)",
      "South Africa (Richards Bay)",
      "China",
      "Mozambique"
    ],
    "crustalAbundanceCategory": "minor (10 - 1000 ppm)",
    "commercialStatus": "critical-tech-metal",
    "commercialStatusLabel": "Nuclear Fuel Rod Cladding & Ceramic Refractories",
    "priceBenchmark": {
      "usdPerKg": 40,
      "formattedPrice": "~$40.00 / kg (Nuclear sponge) · ~$2.50 / kg (Zircon sand)",
      "standardTradeUnit": "Vacuum arc melted ingots / bulk containers of sand",
      "marketNote": "TZMI Zircon Mineral Sands / Nuclear Fuel Cladding Report"
    }
  },
  {
    "number": 41,
    "symbol": "Nb",
    "name": "Niobium",
    "occurrenceCategory": "oxide-ore",
    "occurrenceCategoryLabel": "Alkaline Carbonatite Igneous Complexes (Araxá, Brazil)",
    "visualDescription": "Soft, ductile, grayish-platinum metal. Develops a stunning iridescent anodized oxide rainbow layer when voltage is applied.",
    "specimenType": "metallic-ingot",
    "specimenLabel": "1 kg Standard Ferroniobium Ingot (FeNb65)",
    "colors": {
      "primary": "#64748b",
      "secondary": "#cbd5e1",
      "shadow": "#334155",
      "specular": "#ffffff",
      "textOnPrimary": "#ffffff"
    },
    "lusterType": "metallic",
    "hallmarkText": "FERRONIOBIUM NB-65 · 1000g",
    "ores": [
      {
        "name": "Pyrochlore",
        "formula": "(Na,Ca)2Nb2O6(OH,F)",
        "role": "Araxá carbonatite complex (>85% global production)"
      },
      {
        "name": "Columbite",
        "formula": "(Fe,Mn)(Nb,Ta)2O6",
        "role": "Coltan ore mineral"
      }
    ],
    "primaryExtraction": "Aluminothermic reduction of pyrochlore concentrate directly into standard ferroniobium alloy",
    "majorProducers": [
      "Brazil (CBMM, >85%)",
      "Canada (Niobec)",
      "Democratic Republic of the Congo"
    ],
    "crustalAbundanceCategory": "minor (10 - 1000 ppm)",
    "commercialStatus": "critical-tech-metal",
    "commercialStatusLabel": "High-Strength Low-Alloy (HSLA) Steels & MRI Superconductors",
    "priceBenchmark": {
      "usdPerKg": 45,
      "formattedPrice": "~$45.00 / kg ($45,000 / metric tonne FeNb)",
      "standardTradeUnit": "Standard wooden boxes / drums of FeNb lumps",
      "marketNote": "Fastmarkets / Metal Bulletin Ferroniobium index"
    }
  },
  {
    "number": 42,
    "symbol": "Mo",
    "name": "Molybdenum",
    "occurrenceCategory": "sulfide-ore",
    "occurrenceCategoryLabel": "Porphyry Copper-Molybdenum Deposits",
    "visualDescription": "Silvery-gray, high-melting refractory metal (2,623 °C). Imparts extreme hardness, high-temperature creep strength, and weldability.",
    "specimenType": "metallic-ingot",
    "specimenLabel": "1 kg Sintered Molybdenum Metal Bar & MoO3 Briquette",
    "colors": {
      "primary": "#475569",
      "secondary": "#94a3b8",
      "shadow": "#1e293b",
      "specular": "#e2e8f0",
      "textOnPrimary": "#ffffff"
    },
    "lusterType": "metallic",
    "hallmarkText": "MOLYBDENUM MO · 99.95%",
    "ores": [
      {
        "name": "Molybdenite",
        "formula": "MoS2",
        "role": "Soft, greasy graphite-like lead-gray sulfide sheets"
      },
      {
        "name": "Wulfenite",
        "formula": "PbMoO4",
        "role": "Vibrant orange-yellow tabular mineral"
      }
    ],
    "primaryExtraction": "Froth flotation from copper-moly porphyry deposits, roasting to MoO3, and hydrogen reduction in electric furnaces",
    "majorProducers": [
      "China",
      "United States (Climax, Henderson)",
      "Chile",
      "Peru"
    ],
    "crustalAbundanceCategory": "trace (0.01 - 10 ppm)",
    "commercialStatus": "major-commodity",
    "commercialStatusLabel": "Critical Alloy for Heat-Resistant Steels & Catalysts",
    "priceBenchmark": {
      "usdPerKg": 45,
      "formattedPrice": "~$45.00 / kg ($20.50 / lb MoO3)",
      "standardTradeUnit": "Steel cans containing 20 kg of roasted concentrate",
      "marketNote": "London Metal Exchange (LME) Molybdenum futures"
    }
  },
  {
    "number": 43,
    "symbol": "Tc",
    "name": "Technetium",
    "occurrenceCategory": "nuclear-reactor",
    "occurrenceCategoryLabel": "Nuclear Reactor Fission of Uranium-235",
    "visualDescription": "Silvery-gray radioactive transition metal. All isotopes radioactive; key medical radioisotope Tc-99m emits pure 140 keV gamma rays.",
    "specimenType": "pellet-cask",
    "specimenLabel": "Lead-Shielded Technetium-99m Radiopharmacy Generator",
    "colors": {
      "primary": "#64748b",
      "secondary": "#a855f7",
      "shadow": "#1e293b",
      "specular": "#ffffff",
      "glow": "rgba(168, 85, 247, 0.5)",
      "textOnPrimary": "#ffffff"
    },
    "lusterType": "radioactive-glow",
    "hallmarkText": "RADIOACTIVE TC-99M · 140 KEV GAMMA",
    "ores": [
      {
        "name": "Uranium-235 Fission Products",
        "formula": "U-235 (n, f) -> Mo-99 -> Tc-99m",
        "role": "Nuclear research reactors (Chalk River, Petten, OPAL)"
      }
    ],
    "primaryExtraction": "Eluted with saline solution from alumina chromatographic columns holding parent molybdenum-99 (Mo-99/Tc-99m cow)",
    "majorProducers": [
      "Nuclear Medicine Reactors: Belgium (BR2), Netherlands (HFR), Australia (OPAL), South Africa (SAFARI-1)"
    ],
    "crustalAbundanceCategory": "synthetic (zero natural crustal abundance)",
    "commercialStatus": "specialty-isotope",
    "commercialStatusLabel": "World's #1 Diagnostic Nuclear Medicine Tracer (80% of all scans)",
    "priceBenchmark": {
      "formattedPrice": "~$60 - $100 per patient dose (Curie benchmark)",
      "standardTradeUnit": "Technetium generators (Moly-cows) in heavy lead casks",
      "marketNote": "Medical radioisotope clinical reimbursement index"
    }
  },
  {
    "number": 44,
    "symbol": "Ru",
    "name": "Ruthenium",
    "occurrenceCategory": "byproduct-refining",
    "occurrenceCategoryLabel": "Platinum Group Metal (PGM) Magmatic Ores",
    "visualDescription": "Extremely hard, silvery-white transition metal. Excellent wear resistance, corrosion immunity, and catalytic activity for ammonia synthesis.",
    "specimenType": "metallic-ingot",
    "specimenLabel": "1 kg Sintered Ruthenium Pellet & Melting Button",
    "colors": {
      "primary": "#94a3b8",
      "secondary": "#cbd5e1",
      "shadow": "#334155",
      "specular": "#ffffff",
      "textOnPrimary": "#0f172a"
    },
    "lusterType": "metallic",
    "hallmarkText": "RUTHENIUM 99.9% · 1000g",
    "ores": [
      {
        "name": "Laurite",
        "formula": "RuS2",
        "role": "Black isometric ruthenium sulfide"
      },
      {
        "name": "PGM Ores (Merensky Reef)",
        "formula": "Trace in pentlandite/pyrrhotite",
        "role": "Bushveld Complex, South Africa"
      }
    ],
    "primaryExtraction": "Distillation of volatile ruthenium tetroxide (RuO4) from PGM refining residues followed by hydrogen reduction",
    "majorProducers": [
      "South Africa (>80%)",
      "Russia (Nornickel)",
      "Zimbabwe",
      "Canada"
    ],
    "crustalAbundanceCategory": "ultra-trace (< 0.01 ppm)",
    "commercialStatus": "precious-bullion",
    "commercialStatusLabel": "Hard Disk Drive Perpendicular Magnetic Recording (PMR) Layer",
    "priceBenchmark": {
      "usdPerKg": 14000,
      "formattedPrice": "~$14,000 / kg ($450 / troy oz)",
      "standardTradeUnit": "Troy ounces / 1 kg high-purity powder and pellets",
      "marketNote": "Johnson Matthey PGM Market Report"
    }
  },
  {
    "number": 45,
    "symbol": "Rh",
    "name": "Rhodium",
    "occurrenceCategory": "byproduct-refining",
    "occurrenceCategoryLabel": "Bushveld Complex PGM Deposits (UG2 Reef)",
    "visualDescription": "Brilliant silvery-white metal with exceptional optical reflectivity and catalytic power. Premier catalyst for automotive NOx abatement.",
    "specimenType": "bullion-bar",
    "specimenLabel": "1 kg Investment Bullion Bar & Sponge (99.95%)",
    "colors": {
      "primary": "#e2e8f0",
      "secondary": "#ffffff",
      "shadow": "#94a3b8",
      "specular": "#ffffff",
      "glow": "rgba(255, 255, 255, 0.7)",
      "textOnPrimary": "#0f172a"
    },
    "lusterType": "metallic",
    "hallmarkText": "RHODIUM .999 FINE · 1000g",
    "ores": [
      {
        "name": "UG2 Chromitite Reef",
        "formula": "Bushveld Complex chromite reef",
        "role": "Highest natural rhodium grade on Earth"
      },
      {
        "name": "Bowieite",
        "formula": "Rh2S3",
        "role": "Extremely rare rhodium sulfide mineral"
      }
    ],
    "primaryExtraction": "Chemical precipitation of sodium hexanitrorhodate from PGM solutions followed by reduction with hydrogen",
    "majorProducers": [
      "South Africa (>85%)",
      "Russia",
      "Zimbabwe",
      "Canada"
    ],
    "crustalAbundanceCategory": "ultra-trace (< 0.01 ppm)",
    "commercialStatus": "precious-bullion",
    "commercialStatusLabel": "Rarest & Most Expensive Common Precious Metal on Earth",
    "priceBenchmark": {
      "usdPerKg": 150000,
      "formattedPrice": "~$150,000 / kg ($4,650 / troy oz)",
      "standardTradeUnit": "Troy ounces in sealed tamper-evident mint cases",
      "marketNote": "London Platinum and Palladium Market (LPPM) Rhodium fix"
    }
  },
  {
    "number": 46,
    "symbol": "Pd",
    "name": "Palladium",
    "occurrenceCategory": "byproduct-refining",
    "occurrenceCategoryLabel": "Nickel-Copper Magmatic Sulfide Ores (Norilsk & Bushveld)",
    "visualDescription": "Lustrous silvery-white precious metal with the lowest melting point of the PGMs. Absorbs up to 900 times its volume of hydrogen gas.",
    "specimenType": "bullion-bar",
    "specimenLabel": "1 kg Investment Bullion Bar (999.5 Fine)",
    "colors": {
      "primary": "#e2e8f0",
      "secondary": "#f8fafc",
      "shadow": "#64748b",
      "specular": "#ffffff",
      "textOnPrimary": "#0f172a"
    },
    "lusterType": "metallic",
    "hallmarkText": "PALLADIUM 999.5 · 1000g",
    "ores": [
      {
        "name": "Cooperite",
        "formula": "(Pt,Pd,Ni)S",
        "role": "Bushveld platinum-palladium sulfide"
      },
      {
        "name": "Braggite",
        "formula": "(Pt,Pd,Ni)S",
        "role": "Tetragonal PGM ore mineral"
      },
      {
        "name": "Potarite",
        "formula": "PdHg",
        "role": "Natural palladium amalgam"
      }
    ],
    "primaryExtraction": "Ammonia precipitation of palladium diamminedichloride [Pd(NH3)2Cl2] followed by thermal reduction",
    "majorProducers": [
      "Russia (Nornickel, >40%)",
      "South Africa",
      "Canada",
      "United States (Stillwater, MT)"
    ],
    "crustalAbundanceCategory": "ultra-trace (< 0.01 ppm)",
    "commercialStatus": "precious-bullion",
    "commercialStatusLabel": "Gasoline Catalytic Converter & Multi-Layer Ceramic Capacitors",
    "priceBenchmark": {
      "usdPerKg": 31000,
      "formattedPrice": "~$31,000 / kg ($970 / troy oz)",
      "standardTradeUnit": "1 kg and 100 oz London Good Delivery bars",
      "marketNote": "London Platinum and Palladium Market (LPPM) / NYMEX"
    }
  },
  {
    "number": 47,
    "symbol": "Ag",
    "name": "Silver",
    "occurrenceCategory": "sulfide-ore",
    "occurrenceCategoryLabel": "Epithermal Veins & Lead-Zinc-Copper Smelting Byproduct",
    "visualDescription": "Brilliant mirror-white lustrous precious metal. Highest electrical conductivity, thermal conductivity, and optical reflectivity of all metals.",
    "specimenType": "bullion-bar",
    "specimenLabel": "1 kg Cast Bullion Ingot (999 Fine Silver)",
    "colors": {
      "primary": "#f1f5f9",
      "secondary": "#ffffff",
      "shadow": "#94a3b8",
      "specular": "#ffffff",
      "glow": "rgba(241, 245, 249, 0.8)",
      "textOnPrimary": "#0f172a"
    },
    "lusterType": "metallic",
    "hallmarkText": "1000g · .999 FINE SILVER",
    "ores": [
      {
        "name": "Acanthite (Argentite)",
        "formula": "Ag2S",
        "role": "Chief silver sulfide ore"
      },
      {
        "name": "Pyrargyrite (Dark Ruby Silver)",
        "formula": "Ag3SbS3",
        "role": "Deep red sulfosalt mineral"
      },
      {
        "name": "Chlorargyrite (Horn Silver)",
        "formula": "AgCl",
        "role": "Oxidized cerargyrite surface ore"
      },
      {
        "name": "Native Silver",
        "formula": "Ag",
        "role": "Arborescent dendritic crystal wires"
      }
    ],
    "primaryExtraction": "Cyanide tank leaching with zinc dust Merrill-Crowe precipitation, or anode slime recovery from lead/copper electrorefining",
    "majorProducers": [
      "Mexico (Fresnillo)",
      "China",
      "Peru",
      "Poland (KGHM)",
      "Chile",
      "Australia"
    ],
    "crustalAbundanceCategory": "trace (0.01 - 10 ppm)",
    "commercialStatus": "precious-bullion",
    "commercialStatusLabel": "Monetary Bullion & Solar Photovoltaic Conductive Paste",
    "priceBenchmark": {
      "usdPerKg": 1050,
      "formattedPrice": "~$1,050 / kg ($32.50 / troy oz)",
      "standardTradeUnit": "1,000-troy ounce London Good Delivery bars / 1 kg ingots",
      "marketNote": "London Bullion Market Association (LBMA) Silver price"
    }
  },
  {
    "number": 48,
    "symbol": "Cd",
    "name": "Cadmium",
    "occurrenceCategory": "byproduct-refining",
    "occurrenceCategoryLabel": "Sphalerite Zinc Smelting & Refining Byproduct",
    "visualDescription": "Soft, ductile, bluish-white metal that cuts easily with a knife. Exceptional neutron absorber used in reactor safety control rods.",
    "specimenType": "metallic-ingot",
    "specimenLabel": "1 kg Cast Electrolytic Cadmium Ingot",
    "colors": {
      "primary": "#94a3b8",
      "secondary": "#cbd5e1",
      "shadow": "#475569",
      "specular": "#ffffff",
      "textOnPrimary": "#0f172a"
    },
    "lusterType": "metallic",
    "hallmarkText": "CADMIUM CD 99.99% · 1000g",
    "ores": [
      {
        "name": "Greenockite",
        "formula": "CdS",
        "role": "Rare yellow-orange cadmium mineral"
      },
      {
        "name": "Sphalerite Residues",
        "formula": "ZnS with up to 0.5% Cd",
        "role": "Primary global industrial supply"
      }
    ],
    "primaryExtraction": "Precipitation with zinc dust from roasted zinc calcine leach liquor followed by vacuum distillation",
    "majorProducers": [
      "China",
      "South Korea",
      "Japan",
      "Canada"
    ],
    "crustalAbundanceCategory": "ultra-trace (< 0.01 ppm)",
    "commercialStatus": "industrial-chemical",
    "commercialStatusLabel": "Ni-Cd Industrial Storage Batteries & Thin-Film Solar (CdTe)",
    "priceBenchmark": {
      "usdPerKg": 3.2,
      "formattedPrice": "~$3.20 / kg ($3,200 / metric tonne)",
      "standardTradeUnit": "1 kg balls / cast sticks in steel drums",
      "marketNote": "Fastmarkets / S&P Global Cadmium Min 99.99%"
    }
  },
  {
    "number": 49,
    "symbol": "In",
    "name": "Indium",
    "occurrenceCategory": "byproduct-refining",
    "occurrenceCategoryLabel": "Zinc Sphalerite Flotation Concentrate Byproduct",
    "visualDescription": "Extremely soft, silvery metal with a brilliant sheen. So malleable it can be chewed like wax; emits a characteristic crying sound when bent.",
    "specimenType": "metallic-ingot",
    "specimenLabel": "1 kg Refined Indium Ingot (Indium-Tin-Oxide ITO Grade)",
    "colors": {
      "primary": "#e2e8f0",
      "secondary": "#f8fafc",
      "shadow": "#94a3b8",
      "specular": "#ffffff",
      "textOnPrimary": "#0f172a"
    },
    "lusterType": "metallic",
    "hallmarkText": "INDIUM 99.99% · NET WT 1000g",
    "ores": [
      {
        "name": "Zinc Sphalerite Residues",
        "formula": "Trace In in (Zn,Fe)S",
        "role": "Over 95% of world supply"
      },
      {
        "name": "Dzhalindite",
        "formula": "In(OH)3",
        "role": "Extremely rare indium hydroxide mineral"
      }
    ],
    "primaryExtraction": "Multi-stage solvent extraction from zinc electrolytic refining residues followed by cementation and electrorefining",
    "majorProducers": [
      "China (dominant >50%)",
      "South Korea",
      "Japan",
      "Canada"
    ],
    "crustalAbundanceCategory": "ultra-trace (< 0.01 ppm)",
    "commercialStatus": "critical-tech-metal",
    "commercialStatusLabel": "Indispensable Transparent Conductive Touchscreens (ITO)",
    "priceBenchmark": {
      "usdPerKg": 350,
      "formattedPrice": "~$350.00 / kg ($350,000 / tonne)",
      "standardTradeUnit": "1 kg ingots in vacuum heat-sealed barrier bags",
      "marketNote": "Argus / Fastmarkets Indium 99.99% CIF Rotterdam"
    }
  },
  {
    "number": 50,
    "symbol": "Sn",
    "name": "Tin",
    "occurrenceCategory": "oxide-ore",
    "occurrenceCategoryLabel": "Alluvial Placer Sands & Granitic Greisens (Tin Belt)",
    "visualDescription": "Silvery-white, highly crystalline, malleable post-transition metal. Forms no toxic oxides; essential for soldering every circuit board on Earth.",
    "specimenType": "metallic-ingot",
    "specimenLabel": "1 kg Cast Solder Ingot (99.9% Pure)",
    "colors": {
      "primary": "#cbd5e1",
      "secondary": "#f1f5f9",
      "shadow": "#475569",
      "specular": "#ffffff",
      "textOnPrimary": "#0f172a"
    },
    "lusterType": "metallic",
    "hallmarkText": "PURE TIN SN 99.9% · 1000g",
    "ores": [
      {
        "name": "Cassiterite (Tinstone)",
        "formula": "SnO2",
        "role": "Dense heavy black-brown tetragonal oxide"
      },
      {
        "name": "Stannite",
        "formula": "Cu2FeSnS4",
        "role": "Bell metal ore sulfide"
      }
    ],
    "primaryExtraction": "Gravity shaking table separation of river gravel placer sands followed by carbothermic reverberatory furnace smelting",
    "majorProducers": [
      "China",
      "Indonesia (Bangka Island)",
      "Myanmar",
      "Peru",
      "Bolivia"
    ],
    "crustalAbundanceCategory": "trace (0.01 - 10 ppm)",
    "commercialStatus": "major-commodity",
    "commercialStatusLabel": "Electronic Circuit Assembly Solder & Tinplate Food Cans",
    "priceBenchmark": {
      "usdPerKg": 32,
      "formattedPrice": "~$32.00 / kg ($32,000 / metric tonne)",
      "standardTradeUnit": "25 kg ingots bundled with steel bands",
      "marketNote": "London Metal Exchange (LME) Tin cash contract"
    }
  },
  {
    "number": 51,
    "symbol": "Sb",
    "name": "Antimony",
    "occurrenceCategory": "sulfide-ore",
    "occurrenceCategoryLabel": "Polymetallic Sulfide Deposits",
    "visualDescription": "silvery lustrous gray",
    "specimenType": "metallic-ingot",
    "specimenLabel": "1 kg Cast Metal Ingot (Antimony)",
    "colors": {
      "primary": "#94a3b8",
      "secondary": "#cbd5e1",
      "shadow": "#475569",
      "specular": "#ffffff",
      "textOnPrimary": "#0f172a"
    },
    "lusterType": "metallic",
    "hallmarkText": "SB · 99.9% PURE",
    "ores": [
      {
        "name": "Polymetallic Sulfide Ore",
        "formula": "Complex sulfosalt minerals",
        "role": "Flotation concentrate"
      }
    ],
    "primaryExtraction": "Found in stibnite (Sb2S3) and in valentinite (Sb2O3).",
    "majorProducers": [
      "Global Mining & Refining Centers"
    ],
    "crustalAbundanceCategory": "trace (0.01 - 10 ppm)",
    "commercialStatus": "major-commodity",
    "commercialStatusLabel": "Refined Commercial Metal",
    "priceBenchmark": {
      "formattedPrice": "No verified market price",
      "standardTradeUnit": "1 kg vacuum cast ingots",
      "marketNote": "No sourced benchmark with date and form — price not stated"
    }
  },
  {
    "number": 52,
    "symbol": "Te",
    "name": "Tellurium",
    "occurrenceCategory": "sulfide-ore",
    "occurrenceCategoryLabel": "Polymetallic Sulfide Deposits",
    "visualDescription": "Silvery-gray metallic solid with reflective luster.",
    "specimenType": "metallic-ingot",
    "specimenLabel": "1 kg Cast Metal Ingot (Tellurium)",
    "colors": {
      "primary": "#94a3b8",
      "secondary": "#cbd5e1",
      "shadow": "#475569",
      "specular": "#ffffff",
      "textOnPrimary": "#0f172a"
    },
    "lusterType": "metallic",
    "hallmarkText": "TE · 99.9% PURE",
    "ores": [
      {
        "name": "Polymetallic Sulfide Ore",
        "formula": "Complex sulfosalt minerals",
        "role": "Flotation concentrate"
      }
    ],
    "primaryExtraction": "Obtained as a by-product of copper and lead refining.",
    "majorProducers": [
      "Global Mining & Refining Centers"
    ],
    "crustalAbundanceCategory": "ultra-trace (< 0.01 ppm)",
    "commercialStatus": "major-commodity",
    "commercialStatusLabel": "Refined Commercial Metal",
    "priceBenchmark": {
      "formattedPrice": "No verified market price",
      "standardTradeUnit": "1 kg vacuum cast ingots",
      "marketNote": "No sourced benchmark with date and form — price not stated"
    }
  },
  {
    "number": 53,
    "symbol": "I",
    "name": "Iodine",
    "occurrenceCategory": "sulfide-ore",
    "occurrenceCategoryLabel": "Polymetallic Sulfide Deposits",
    "visualDescription": "lustrous metallic gray, violet as a gas",
    "specimenType": "metallic-ingot",
    "specimenLabel": "1 kg Cast Metal Ingot (Iodine)",
    "colors": {
      "primary": "#94a3b8",
      "secondary": "#cbd5e1",
      "shadow": "#475569",
      "specular": "#ffffff",
      "textOnPrimary": "#0f172a"
    },
    "lusterType": "metallic",
    "hallmarkText": "I · 99.9% PURE",
    "ores": [
      {
        "name": "Polymetallic Sulfide Ore",
        "formula": "Complex sulfosalt minerals",
        "role": "Flotation concentrate"
      }
    ],
    "primaryExtraction": "Occurs on land and in the sea in sodium and potassium compounds.",
    "majorProducers": [
      "Global Mining & Refining Centers"
    ],
    "crustalAbundanceCategory": "trace (0.01 - 10 ppm)",
    "commercialStatus": "major-commodity",
    "commercialStatusLabel": "Refined Commercial Metal",
    "priceBenchmark": {
      "formattedPrice": "No verified market price",
      "standardTradeUnit": "1 kg vacuum cast ingots",
      "marketNote": "No sourced benchmark with date and form — price not stated"
    }
  },
  {
    "number": 54,
    "symbol": "Xe",
    "name": "Xenon",
    "occurrenceCategory": "atmospheric-cryogenic",
    "occurrenceCategoryLabel": "Atmospheric Cryogenic Fractionation",
    "visualDescription": "colorless gas, exhibiting a blue glow when placed in a high voltage electric field",
    "specimenType": "gas-discharge",
    "specimenLabel": "Sealed Plasma Discharge Tube (Xenon)",
    "colors": {
      "primary": "#38bdf8",
      "secondary": "#bae6fd",
      "shadow": "#0284c7",
      "specular": "#ffffff",
      "glow": "rgba(56, 189, 248, 0.5)",
      "textOnPrimary": "#0f172a"
    },
    "lusterType": "gas-emission",
    "hallmarkText": "XE GAS · 99.999%",
    "ores": [
      {
        "name": "Atmosphere of Earth",
        "formula": "Xe trace fraction",
        "role": "Cryogenic extraction source"
      }
    ],
    "primaryExtraction": "Obtain from the small quantities in liquid air.",
    "majorProducers": [
      "Global Mining & Refining Centers"
    ],
    "crustalAbundanceCategory": "ultra-trace (< 0.01 ppm)",
    "commercialStatus": "industrial-chemical",
    "commercialStatusLabel": "Specialty Atmospheric Rare Gas",
    "priceBenchmark": {
      "formattedPrice": "~$1,200 / m³",
      "standardTradeUnit": "High-pressure gas cylinders",
      "marketNote": "Indicative global commercial benchmark"
    }
  },
  {
    "number": 55,
    "symbol": "Cs",
    "name": "Caesium",
    "occurrenceCategory": "halide-evaporite",
    "occurrenceCategoryLabel": "Evaporite Salt Deposits & Brines",
    "visualDescription": "silvery gold",
    "specimenType": "metallic-ingot",
    "specimenLabel": "1 kg Metal Block (under mineral oil)",
    "colors": {
      "primary": "#cbd5e1",
      "secondary": "#f8fafc",
      "shadow": "#64748b",
      "specular": "#ffffff",
      "textOnPrimary": "#0f172a"
    },
    "lusterType": "metallic",
    "hallmarkText": "CS METAL · PYROPHORIC",
    "ores": [
      {
        "name": "Chloride/Sulfate Brines",
        "formula": "CsCl",
        "role": "Evaporite mineral deposits"
      }
    ],
    "primaryExtraction": "Found in pollucite [(Cs4Al4Si9O26).H2O] and as trace in lepidolite.",
    "majorProducers": [
      "Global Mining & Refining Centers"
    ],
    "crustalAbundanceCategory": "trace (0.01 - 10 ppm)",
    "commercialStatus": "critical-tech-metal",
    "commercialStatusLabel": "Highly Reactive Alkali Metal",
    "priceBenchmark": {
      "formattedPrice": "No verified market price",
      "standardTradeUnit": "Sealed steel drums under paraffin oil",
      "marketNote": "No sourced benchmark with date and form — price not stated"
    }
  },
  {
    "number": 56,
    "symbol": "Ba",
    "name": "Barium",
    "occurrenceCategory": "carbonate-phosphate",
    "occurrenceCategoryLabel": "Sedimentary Carbonate & Sulfate Minerals",
    "visualDescription": "Silvery-gray metallic solid with reflective luster.",
    "specimenType": "metallic-ingot",
    "specimenLabel": "1 kg Refined Ingot (Barium)",
    "colors": {
      "primary": "#94a3b8",
      "secondary": "#e2e8f0",
      "shadow": "#475569",
      "specular": "#ffffff",
      "textOnPrimary": "#0f172a"
    },
    "lusterType": "metallic",
    "hallmarkText": "BA · 99.5%",
    "ores": [
      {
        "name": "Carbonate / Sulfate Minerals",
        "formula": "BaCO3 / BaSO4",
        "role": "Marine sedimentary beds"
      }
    ],
    "primaryExtraction": "Found in barytine (BaSO4) and witherite (BaCO3), never found in pure form due to its reactivity. Must be stored under kerosene to remain pure.",
    "majorProducers": [
      "Global Mining & Refining Centers"
    ],
    "crustalAbundanceCategory": "minor (10 - 1000 ppm)",
    "commercialStatus": "industrial-chemical",
    "commercialStatusLabel": "Industrial Alloying Metal",
    "priceBenchmark": {
      "formattedPrice": "No verified market price",
      "standardTradeUnit": "1 kg vacuum cast ingots",
      "marketNote": "No sourced benchmark with date and form — price not stated"
    }
  },
  {
    "number": 57,
    "symbol": "La",
    "name": "Lanthanum",
    "occurrenceCategory": "carbonate-phosphate",
    "occurrenceCategoryLabel": "Bastnäsite & Monazite Rare Earth Deposits",
    "visualDescription": "silvery white",
    "specimenType": "metallic-ingot",
    "specimenLabel": "1 kg Rare Earth Metal Ingot (Lanthanum)",
    "colors": {
      "primary": "#cbd5e1",
      "secondary": "#f1f5f9",
      "shadow": "#475569",
      "specular": "#ffffff",
      "textOnPrimary": "#0f172a"
    },
    "lusterType": "metallic",
    "hallmarkText": "RARE EARTH LA · 99.9%",
    "ores": [
      {
        "name": "Bastnäsite",
        "formula": "(Ce,La,La)(CO3)F",
        "role": "Fluocarbonate rare earth ore"
      },
      {
        "name": "Monazite",
        "formula": "(Ce,La,Nd,La,Th)PO4",
        "role": "Placer phosphate sand"
      }
    ],
    "primaryExtraction": "Found with rare earths in monazite and bastnasite. Monazite sand typicall contains 25% lanthanum.",
    "majorProducers": [
      "China (Bayan Obo, Ganzhou)",
      "United States (Mountain Pass)",
      "Australia (Lynas)",
      "Myanmar"
    ],
    "crustalAbundanceCategory": "minor (10 - 1000 ppm)",
    "commercialStatus": "critical-tech-metal",
    "commercialStatusLabel": "Strategic Rare Earth Tech Element",
    "priceBenchmark": {
      "formattedPrice": "No verified market price",
      "standardTradeUnit": "Vacuum sealed 1 kg ingots / 25 kg oxide drums",
      "marketNote": "No sourced benchmark with date and form — price not stated"
    }
  },
  {
    "number": 58,
    "symbol": "Ce",
    "name": "Cerium",
    "occurrenceCategory": "carbonate-phosphate",
    "occurrenceCategoryLabel": "Bastnäsite & Monazite Rare Earth Deposits",
    "visualDescription": "silvery white",
    "specimenType": "metallic-ingot",
    "specimenLabel": "1 kg Rare Earth Metal Ingot (Cerium)",
    "colors": {
      "primary": "#cbd5e1",
      "secondary": "#f1f5f9",
      "shadow": "#475569",
      "specular": "#ffffff",
      "textOnPrimary": "#0f172a"
    },
    "lusterType": "metallic",
    "hallmarkText": "RARE EARTH CE · 99.9%",
    "ores": [
      {
        "name": "Bastnäsite",
        "formula": "(Ce,La,Ce)(CO3)F",
        "role": "Fluocarbonate rare earth ore"
      },
      {
        "name": "Monazite",
        "formula": "(Ce,La,Nd,Ce,Th)PO4",
        "role": "Placer phosphate sand"
      }
    ],
    "primaryExtraction": "Most abundant rare earth metal. Found in many minerals like monazite sand [Ce(PO4)].",
    "majorProducers": [
      "China (Bayan Obo, Ganzhou)",
      "United States (Mountain Pass)",
      "Australia (Lynas)",
      "Myanmar"
    ],
    "crustalAbundanceCategory": "minor (10 - 1000 ppm)",
    "commercialStatus": "critical-tech-metal",
    "commercialStatusLabel": "Strategic Rare Earth Tech Element",
    "priceBenchmark": {
      "formattedPrice": "No verified market price",
      "standardTradeUnit": "Vacuum sealed 1 kg ingots / 25 kg oxide drums",
      "marketNote": "No sourced benchmark with date and form — price not stated"
    }
  },
  {
    "number": 59,
    "symbol": "Pr",
    "name": "Praseodymium",
    "occurrenceCategory": "carbonate-phosphate",
    "occurrenceCategoryLabel": "Bastnäsite & Monazite Rare Earth Deposits",
    "visualDescription": "grayish white",
    "specimenType": "metallic-ingot",
    "specimenLabel": "1 kg Rare Earth Metal Ingot (Praseodymium)",
    "colors": {
      "primary": "#cbd5e1",
      "secondary": "#f1f5f9",
      "shadow": "#475569",
      "specular": "#ffffff",
      "textOnPrimary": "#0f172a"
    },
    "lusterType": "metallic",
    "hallmarkText": "RARE EARTH PR · 99.9%",
    "ores": [
      {
        "name": "Bastnäsite",
        "formula": "(Ce,La,Pr)(CO3)F",
        "role": "Fluocarbonate rare earth ore"
      },
      {
        "name": "Monazite",
        "formula": "(Ce,La,Nd,Pr,Th)PO4",
        "role": "Placer phosphate sand"
      }
    ],
    "primaryExtraction": "Obtained from same salts as neodymium.",
    "majorProducers": [
      "China (Bayan Obo, Ganzhou)",
      "United States (Mountain Pass)",
      "Australia (Lynas)",
      "Myanmar"
    ],
    "crustalAbundanceCategory": "trace (0.01 - 10 ppm)",
    "commercialStatus": "critical-tech-metal",
    "commercialStatusLabel": "Strategic Rare Earth Tech Element",
    "priceBenchmark": {
      "formattedPrice": "No verified market price",
      "standardTradeUnit": "Vacuum sealed 1 kg ingots / 25 kg oxide drums",
      "marketNote": "No sourced benchmark with date and form — price not stated"
    }
  },
  {
    "number": 60,
    "symbol": "Nd",
    "name": "Neodymium",
    "occurrenceCategory": "carbonate-phosphate",
    "occurrenceCategoryLabel": "Bastnäsite & Monazite Rare Earth Deposits",
    "visualDescription": "silvery white",
    "specimenType": "metallic-ingot",
    "specimenLabel": "1 kg Rare Earth Metal Ingot (Neodymium)",
    "colors": {
      "primary": "#cbd5e1",
      "secondary": "#f1f5f9",
      "shadow": "#475569",
      "specular": "#ffffff",
      "textOnPrimary": "#0f172a"
    },
    "lusterType": "metallic",
    "hallmarkText": "RARE EARTH ND · 99.9%",
    "ores": [
      {
        "name": "Bastnäsite",
        "formula": "(Ce,La,Nd)(CO3)F",
        "role": "Fluocarbonate rare earth ore"
      },
      {
        "name": "Monazite",
        "formula": "(Ce,La,Nd,Nd,Th)PO4",
        "role": "Placer phosphate sand"
      }
    ],
    "primaryExtraction": "Made from electrolysis of its halide salts, which are made from monazite sand.",
    "majorProducers": [
      "China (Bayan Obo, Ganzhou)",
      "United States (Mountain Pass)",
      "Australia (Lynas)",
      "Myanmar"
    ],
    "crustalAbundanceCategory": "minor (10 - 1000 ppm)",
    "commercialStatus": "critical-tech-metal",
    "commercialStatusLabel": "Strategic Rare Earth Tech Element",
    "priceBenchmark": {
      "formattedPrice": "~$75.00 / kg",
      "standardTradeUnit": "Vacuum sealed 1 kg ingots / 25 kg oxide drums",
      "marketNote": "Indicative global commercial benchmark"
    }
  },
  {
    "number": 61,
    "symbol": "Pm",
    "name": "Promethium",
    "occurrenceCategory": "carbonate-phosphate",
    "occurrenceCategoryLabel": "Bastnäsite & Monazite Rare Earth Deposits",
    "visualDescription": "metallic",
    "specimenType": "metallic-ingot",
    "specimenLabel": "1 kg Rare Earth Metal Ingot (Promethium)",
    "colors": {
      "primary": "#cbd5e1",
      "secondary": "#f1f5f9",
      "shadow": "#475569",
      "specular": "#ffffff",
      "textOnPrimary": "#0f172a"
    },
    "lusterType": "metallic",
    "hallmarkText": "RARE EARTH PM · 99.9%",
    "ores": [
      {
        "name": "Bastnäsite",
        "formula": "(Ce,La,Pm)(CO3)F",
        "role": "Fluocarbonate rare earth ore"
      },
      {
        "name": "Monazite",
        "formula": "(Ce,La,Nd,Pm,Th)PO4",
        "role": "Placer phosphate sand"
      }
    ],
    "primaryExtraction": "Does not occur naturally. Found among fission products of uranium, thorium, and plutonium.",
    "majorProducers": [
      "China (Bayan Obo, Ganzhou)",
      "United States (Mountain Pass)",
      "Australia (Lynas)",
      "Myanmar"
    ],
    "crustalAbundanceCategory": "ultra-trace (< 0.01 ppm)",
    "commercialStatus": "critical-tech-metal",
    "commercialStatusLabel": "Strategic Rare Earth Tech Element",
    "priceBenchmark": {
      "formattedPrice": "No verified market price",
      "standardTradeUnit": "Vacuum sealed 1 kg ingots / 25 kg oxide drums",
      "marketNote": "No sourced benchmark with date and form — price not stated"
    }
  },
  {
    "number": 62,
    "symbol": "Sm",
    "name": "Samarium",
    "occurrenceCategory": "carbonate-phosphate",
    "occurrenceCategoryLabel": "Bastnäsite & Monazite Rare Earth Deposits",
    "visualDescription": "silvery white",
    "specimenType": "metallic-ingot",
    "specimenLabel": "1 kg Rare Earth Metal Ingot (Samarium)",
    "colors": {
      "primary": "#cbd5e1",
      "secondary": "#f1f5f9",
      "shadow": "#475569",
      "specular": "#ffffff",
      "textOnPrimary": "#0f172a"
    },
    "lusterType": "metallic",
    "hallmarkText": "RARE EARTH SM · 99.9%",
    "ores": [
      {
        "name": "Bastnäsite",
        "formula": "(Ce,La,Sm)(CO3)F",
        "role": "Fluocarbonate rare earth ore"
      },
      {
        "name": "Monazite",
        "formula": "(Ce,La,Nd,Sm,Th)PO4",
        "role": "Placer phosphate sand"
      }
    ],
    "primaryExtraction": "Found with other rare earths in monazite sand. The sand is often 50% rare earths by weight and 2.8% samarium.",
    "majorProducers": [
      "China (Bayan Obo, Ganzhou)",
      "United States (Mountain Pass)",
      "Australia (Lynas)",
      "Myanmar"
    ],
    "crustalAbundanceCategory": "trace (0.01 - 10 ppm)",
    "commercialStatus": "critical-tech-metal",
    "commercialStatusLabel": "Strategic Rare Earth Tech Element",
    "priceBenchmark": {
      "formattedPrice": "No verified market price",
      "standardTradeUnit": "Vacuum sealed 1 kg ingots / 25 kg oxide drums",
      "marketNote": "No sourced benchmark with date and form — price not stated"
    }
  },
  {
    "number": 63,
    "symbol": "Eu",
    "name": "Europium",
    "occurrenceCategory": "carbonate-phosphate",
    "occurrenceCategoryLabel": "Bastnäsite & Monazite Rare Earth Deposits",
    "visualDescription": "Silvery-gray metallic solid with reflective luster.",
    "specimenType": "metallic-ingot",
    "specimenLabel": "1 kg Rare Earth Metal Ingot (Europium)",
    "colors": {
      "primary": "#cbd5e1",
      "secondary": "#f1f5f9",
      "shadow": "#475569",
      "specular": "#ffffff",
      "textOnPrimary": "#0f172a"
    },
    "lusterType": "metallic",
    "hallmarkText": "RARE EARTH EU · 99.9%",
    "ores": [
      {
        "name": "Bastnäsite",
        "formula": "(Ce,La,Eu)(CO3)F",
        "role": "Fluocarbonate rare earth ore"
      },
      {
        "name": "Monazite",
        "formula": "(Ce,La,Nd,Eu,Th)PO4",
        "role": "Placer phosphate sand"
      }
    ],
    "primaryExtraction": "Obtained from monazite sand, which is a mixture of phosphates of calcium, thorium, cerium, and most other rare earths.",
    "majorProducers": [
      "China (Bayan Obo, Ganzhou)",
      "United States (Mountain Pass)",
      "Australia (Lynas)",
      "Myanmar"
    ],
    "crustalAbundanceCategory": "trace (0.01 - 10 ppm)",
    "commercialStatus": "critical-tech-metal",
    "commercialStatusLabel": "Strategic Rare Earth Tech Element",
    "priceBenchmark": {
      "formattedPrice": "No verified market price",
      "standardTradeUnit": "Vacuum sealed 1 kg ingots / 25 kg oxide drums",
      "marketNote": "No sourced benchmark with date and form — price not stated"
    }
  },
  {
    "number": 64,
    "symbol": "Gd",
    "name": "Gadolinium",
    "occurrenceCategory": "carbonate-phosphate",
    "occurrenceCategoryLabel": "Bastnäsite & Monazite Rare Earth Deposits",
    "visualDescription": "silvery white",
    "specimenType": "metallic-ingot",
    "specimenLabel": "1 kg Rare Earth Metal Ingot (Gadolinium)",
    "colors": {
      "primary": "#cbd5e1",
      "secondary": "#f1f5f9",
      "shadow": "#475569",
      "specular": "#ffffff",
      "textOnPrimary": "#0f172a"
    },
    "lusterType": "metallic",
    "hallmarkText": "RARE EARTH GD · 99.9%",
    "ores": [
      {
        "name": "Bastnäsite",
        "formula": "(Ce,La,Gd)(CO3)F",
        "role": "Fluocarbonate rare earth ore"
      },
      {
        "name": "Monazite",
        "formula": "(Ce,La,Nd,Gd,Th)PO4",
        "role": "Placer phosphate sand"
      }
    ],
    "primaryExtraction": "Found with other rare earths in gadolinite and monazite sand.",
    "majorProducers": [
      "China (Bayan Obo, Ganzhou)",
      "United States (Mountain Pass)",
      "Australia (Lynas)",
      "Myanmar"
    ],
    "crustalAbundanceCategory": "trace (0.01 - 10 ppm)",
    "commercialStatus": "critical-tech-metal",
    "commercialStatusLabel": "Strategic Rare Earth Tech Element",
    "priceBenchmark": {
      "formattedPrice": "No verified market price",
      "standardTradeUnit": "Vacuum sealed 1 kg ingots / 25 kg oxide drums",
      "marketNote": "No sourced benchmark with date and form — price not stated"
    }
  },
  {
    "number": 65,
    "symbol": "Tb",
    "name": "Terbium",
    "occurrenceCategory": "carbonate-phosphate",
    "occurrenceCategoryLabel": "Bastnäsite & Monazite Rare Earth Deposits",
    "visualDescription": "silvery white",
    "specimenType": "metallic-ingot",
    "specimenLabel": "1 kg Rare Earth Metal Ingot (Terbium)",
    "colors": {
      "primary": "#cbd5e1",
      "secondary": "#f1f5f9",
      "shadow": "#475569",
      "specular": "#ffffff",
      "textOnPrimary": "#0f172a"
    },
    "lusterType": "metallic",
    "hallmarkText": "RARE EARTH TB · 99.9%",
    "ores": [
      {
        "name": "Bastnäsite",
        "formula": "(Ce,La,Tb)(CO3)F",
        "role": "Fluocarbonate rare earth ore"
      },
      {
        "name": "Monazite",
        "formula": "(Ce,La,Nd,Tb,Th)PO4",
        "role": "Placer phosphate sand"
      }
    ],
    "primaryExtraction": "Found with other rare earths in monazite sand, which typically contain 0.03% terbium. Other sources are xenotime and euxenite, both of which are oxide mixtures that can contain up to 1% terbium.",
    "majorProducers": [
      "China (Bayan Obo, Ganzhou)",
      "United States (Mountain Pass)",
      "Australia (Lynas)",
      "Myanmar"
    ],
    "crustalAbundanceCategory": "trace (0.01 - 10 ppm)",
    "commercialStatus": "critical-tech-metal",
    "commercialStatusLabel": "Strategic Rare Earth Tech Element",
    "priceBenchmark": {
      "formattedPrice": "~$1,100 / kg",
      "standardTradeUnit": "Vacuum sealed 1 kg ingots / 25 kg oxide drums",
      "marketNote": "Indicative global commercial benchmark"
    }
  },
  {
    "number": 66,
    "symbol": "Dy",
    "name": "Dysprosium",
    "occurrenceCategory": "carbonate-phosphate",
    "occurrenceCategoryLabel": "Bastnäsite & Monazite Rare Earth Deposits",
    "visualDescription": "silvery white",
    "specimenType": "metallic-ingot",
    "specimenLabel": "1 kg Rare Earth Metal Ingot (Dysprosium)",
    "colors": {
      "primary": "#cbd5e1",
      "secondary": "#f1f5f9",
      "shadow": "#475569",
      "specular": "#ffffff",
      "textOnPrimary": "#0f172a"
    },
    "lusterType": "metallic",
    "hallmarkText": "RARE EARTH DY · 99.9%",
    "ores": [
      {
        "name": "Bastnäsite",
        "formula": "(Ce,La,Dy)(CO3)F",
        "role": "Fluocarbonate rare earth ore"
      },
      {
        "name": "Monazite",
        "formula": "(Ce,La,Nd,Dy,Th)PO4",
        "role": "Placer phosphate sand"
      }
    ],
    "primaryExtraction": "Usually found with erbium, holmium and other rare earths in some minerals such as monazite sand, which is often 50% rare earth by weight.",
    "majorProducers": [
      "China (Bayan Obo, Ganzhou)",
      "United States (Mountain Pass)",
      "Australia (Lynas)",
      "Myanmar"
    ],
    "crustalAbundanceCategory": "trace (0.01 - 10 ppm)",
    "commercialStatus": "critical-tech-metal",
    "commercialStatusLabel": "Strategic Rare Earth Tech Element",
    "priceBenchmark": {
      "formattedPrice": "~$320 / kg",
      "standardTradeUnit": "Vacuum sealed 1 kg ingots / 25 kg oxide drums",
      "marketNote": "Indicative global commercial benchmark"
    }
  },
  {
    "number": 67,
    "symbol": "Ho",
    "name": "Holmium",
    "occurrenceCategory": "carbonate-phosphate",
    "occurrenceCategoryLabel": "Bastnäsite & Monazite Rare Earth Deposits",
    "visualDescription": "silvery white",
    "specimenType": "metallic-ingot",
    "specimenLabel": "1 kg Rare Earth Metal Ingot (Holmium)",
    "colors": {
      "primary": "#cbd5e1",
      "secondary": "#f1f5f9",
      "shadow": "#475569",
      "specular": "#ffffff",
      "textOnPrimary": "#0f172a"
    },
    "lusterType": "metallic",
    "hallmarkText": "RARE EARTH HO · 99.9%",
    "ores": [
      {
        "name": "Bastnäsite",
        "formula": "(Ce,La,Ho)(CO3)F",
        "role": "Fluocarbonate rare earth ore"
      },
      {
        "name": "Monazite",
        "formula": "(Ce,La,Nd,Ho,Th)PO4",
        "role": "Placer phosphate sand"
      }
    ],
    "primaryExtraction": "Occurs in gadolinite. Most often from monazite which is often 50% rare earth and typically 0.05% holmium.",
    "majorProducers": [
      "China (Bayan Obo, Ganzhou)",
      "United States (Mountain Pass)",
      "Australia (Lynas)",
      "Myanmar"
    ],
    "crustalAbundanceCategory": "trace (0.01 - 10 ppm)",
    "commercialStatus": "critical-tech-metal",
    "commercialStatusLabel": "Strategic Rare Earth Tech Element",
    "priceBenchmark": {
      "formattedPrice": "No verified market price",
      "standardTradeUnit": "Vacuum sealed 1 kg ingots / 25 kg oxide drums",
      "marketNote": "No sourced benchmark with date and form — price not stated"
    }
  },
  {
    "number": 68,
    "symbol": "Er",
    "name": "Erbium",
    "occurrenceCategory": "carbonate-phosphate",
    "occurrenceCategoryLabel": "Bastnäsite & Monazite Rare Earth Deposits",
    "visualDescription": "silvery white",
    "specimenType": "metallic-ingot",
    "specimenLabel": "1 kg Rare Earth Metal Ingot (Erbium)",
    "colors": {
      "primary": "#cbd5e1",
      "secondary": "#f1f5f9",
      "shadow": "#475569",
      "specular": "#ffffff",
      "textOnPrimary": "#0f172a"
    },
    "lusterType": "metallic",
    "hallmarkText": "RARE EARTH ER · 99.9%",
    "ores": [
      {
        "name": "Bastnäsite",
        "formula": "(Ce,La,Er)(CO3)F",
        "role": "Fluocarbonate rare earth ore"
      },
      {
        "name": "Monazite",
        "formula": "(Ce,La,Nd,Er,Th)PO4",
        "role": "Placer phosphate sand"
      }
    ],
    "primaryExtraction": "Found with other heavier rare earths in xenotime and euxerite.",
    "majorProducers": [
      "China (Bayan Obo, Ganzhou)",
      "United States (Mountain Pass)",
      "Australia (Lynas)",
      "Myanmar"
    ],
    "crustalAbundanceCategory": "trace (0.01 - 10 ppm)",
    "commercialStatus": "critical-tech-metal",
    "commercialStatusLabel": "Strategic Rare Earth Tech Element",
    "priceBenchmark": {
      "formattedPrice": "No verified market price",
      "standardTradeUnit": "Vacuum sealed 1 kg ingots / 25 kg oxide drums",
      "marketNote": "No sourced benchmark with date and form — price not stated"
    }
  },
  {
    "number": 69,
    "symbol": "Tm",
    "name": "Thulium",
    "occurrenceCategory": "carbonate-phosphate",
    "occurrenceCategoryLabel": "Bastnäsite & Monazite Rare Earth Deposits",
    "visualDescription": "silvery gray",
    "specimenType": "metallic-ingot",
    "specimenLabel": "1 kg Rare Earth Metal Ingot (Thulium)",
    "colors": {
      "primary": "#cbd5e1",
      "secondary": "#f1f5f9",
      "shadow": "#475569",
      "specular": "#ffffff",
      "textOnPrimary": "#0f172a"
    },
    "lusterType": "metallic",
    "hallmarkText": "RARE EARTH TM · 99.9%",
    "ores": [
      {
        "name": "Bastnäsite",
        "formula": "(Ce,La,Tm)(CO3)F",
        "role": "Fluocarbonate rare earth ore"
      },
      {
        "name": "Monazite",
        "formula": "(Ce,La,Nd,Tm,Th)PO4",
        "role": "Placer phosphate sand"
      }
    ],
    "primaryExtraction": "Found with other rare earths in the minerals gadolinite, euxenite, xenotime, and monazite. Monazite is often 50% rare earth by weight and 0.007% thulium.",
    "majorProducers": [
      "China (Bayan Obo, Ganzhou)",
      "United States (Mountain Pass)",
      "Australia (Lynas)",
      "Myanmar"
    ],
    "crustalAbundanceCategory": "trace (0.01 - 10 ppm)",
    "commercialStatus": "critical-tech-metal",
    "commercialStatusLabel": "Strategic Rare Earth Tech Element",
    "priceBenchmark": {
      "formattedPrice": "No verified market price",
      "standardTradeUnit": "Vacuum sealed 1 kg ingots / 25 kg oxide drums",
      "marketNote": "No sourced benchmark with date and form — price not stated"
    }
  },
  {
    "number": 70,
    "symbol": "Yb",
    "name": "Ytterbium",
    "occurrenceCategory": "carbonate-phosphate",
    "occurrenceCategoryLabel": "Bastnäsite & Monazite Rare Earth Deposits",
    "visualDescription": "Silvery-gray metallic solid with reflective luster.",
    "specimenType": "metallic-ingot",
    "specimenLabel": "1 kg Rare Earth Metal Ingot (Ytterbium)",
    "colors": {
      "primary": "#cbd5e1",
      "secondary": "#f1f5f9",
      "shadow": "#475569",
      "specular": "#ffffff",
      "textOnPrimary": "#0f172a"
    },
    "lusterType": "metallic",
    "hallmarkText": "RARE EARTH YB · 99.9%",
    "ores": [
      {
        "name": "Bastnäsite",
        "formula": "(Ce,La,Yb)(CO3)F",
        "role": "Fluocarbonate rare earth ore"
      },
      {
        "name": "Monazite",
        "formula": "(Ce,La,Nd,Yb,Th)PO4",
        "role": "Placer phosphate sand"
      }
    ],
    "primaryExtraction": "Found in minerals such as yttria, monazite, gadolinite, and xenotime. Monazite is often 50% rare earth by weight and typically 0.03% ytterbium.",
    "majorProducers": [
      "China (Bayan Obo, Ganzhou)",
      "United States (Mountain Pass)",
      "Australia (Lynas)",
      "Myanmar"
    ],
    "crustalAbundanceCategory": "trace (0.01 - 10 ppm)",
    "commercialStatus": "critical-tech-metal",
    "commercialStatusLabel": "Strategic Rare Earth Tech Element",
    "priceBenchmark": {
      "formattedPrice": "No verified market price",
      "standardTradeUnit": "Vacuum sealed 1 kg ingots / 25 kg oxide drums",
      "marketNote": "No sourced benchmark with date and form — price not stated"
    }
  },
  {
    "number": 71,
    "symbol": "Lu",
    "name": "Lutetium",
    "occurrenceCategory": "carbonate-phosphate",
    "occurrenceCategoryLabel": "Bastnäsite & Monazite Rare Earth Deposits",
    "visualDescription": "silvery white",
    "specimenType": "metallic-ingot",
    "specimenLabel": "1 kg Rare Earth Metal Ingot (Lutetium)",
    "colors": {
      "primary": "#cbd5e1",
      "secondary": "#f1f5f9",
      "shadow": "#475569",
      "specular": "#ffffff",
      "textOnPrimary": "#0f172a"
    },
    "lusterType": "metallic",
    "hallmarkText": "RARE EARTH LU · 99.9%",
    "ores": [
      {
        "name": "Bastnäsite",
        "formula": "(Ce,La,Lu)(CO3)F",
        "role": "Fluocarbonate rare earth ore"
      },
      {
        "name": "Monazite",
        "formula": "(Ce,La,Nd,Lu,Th)PO4",
        "role": "Placer phosphate sand"
      }
    ],
    "primaryExtraction": "Found with ytterbium in gadolinite and xenotime. Usually obtained from monazite sand which is ofter 50% rare earth by weight and 0.003% lutetium.",
    "majorProducers": [
      "China (Bayan Obo, Ganzhou)",
      "United States (Mountain Pass)",
      "Australia (Lynas)",
      "Myanmar"
    ],
    "crustalAbundanceCategory": "trace (0.01 - 10 ppm)",
    "commercialStatus": "critical-tech-metal",
    "commercialStatusLabel": "Strategic Rare Earth Tech Element",
    "priceBenchmark": {
      "formattedPrice": "No verified market price",
      "standardTradeUnit": "Vacuum sealed 1 kg ingots / 25 kg oxide drums",
      "marketNote": "No sourced benchmark with date and form — price not stated"
    }
  },
  {
    "number": 72,
    "symbol": "Hf",
    "name": "Hafnium",
    "occurrenceCategory": "sulfide-ore",
    "occurrenceCategoryLabel": "Polymetallic Sulfide Deposits",
    "visualDescription": "steel gray",
    "specimenType": "metallic-ingot",
    "specimenLabel": "1 kg Cast Metal Ingot (Hafnium)",
    "colors": {
      "primary": "#94a3b8",
      "secondary": "#cbd5e1",
      "shadow": "#475569",
      "specular": "#ffffff",
      "textOnPrimary": "#0f172a"
    },
    "lusterType": "metallic",
    "hallmarkText": "HF · 99.9% PURE",
    "ores": [
      {
        "name": "Polymetallic Sulfide Ore",
        "formula": "Complex sulfosalt minerals",
        "role": "Flotation concentrate"
      }
    ],
    "primaryExtraction": "Obtained from mineral zircon or baddeleyite.",
    "majorProducers": [
      "Global Mining & Refining Centers"
    ],
    "crustalAbundanceCategory": "trace (0.01 - 10 ppm)",
    "commercialStatus": "major-commodity",
    "commercialStatusLabel": "Refined Commercial Metal",
    "priceBenchmark": {
      "formattedPrice": "No verified market price",
      "standardTradeUnit": "1 kg vacuum cast ingots",
      "marketNote": "No sourced benchmark with date and form — price not stated"
    }
  },
  {
    "number": 73,
    "symbol": "Ta",
    "name": "Tantalum",
    "occurrenceCategory": "sulfide-ore",
    "occurrenceCategoryLabel": "Polymetallic Sulfide Deposits",
    "visualDescription": "gray blue",
    "specimenType": "metallic-ingot",
    "specimenLabel": "1 kg Cast Metal Ingot (Tantalum)",
    "colors": {
      "primary": "#94a3b8",
      "secondary": "#cbd5e1",
      "shadow": "#475569",
      "specular": "#ffffff",
      "textOnPrimary": "#0f172a"
    },
    "lusterType": "metallic",
    "hallmarkText": "TA · 99.9% PURE",
    "ores": [
      {
        "name": "Polymetallic Sulfide Ore",
        "formula": "Complex sulfosalt minerals",
        "role": "Flotation concentrate"
      }
    ],
    "primaryExtraction": "Chiefly occurs in the mineral tantalite. Always found with niobium.",
    "majorProducers": [
      "Global Mining & Refining Centers"
    ],
    "crustalAbundanceCategory": "trace (0.01 - 10 ppm)",
    "commercialStatus": "major-commodity",
    "commercialStatusLabel": "Refined Commercial Metal",
    "priceBenchmark": {
      "formattedPrice": "No verified market price",
      "standardTradeUnit": "1 kg vacuum cast ingots",
      "marketNote": "No sourced benchmark with date and form — price not stated"
    }
  },
  {
    "number": 74,
    "symbol": "W",
    "name": "Tungsten",
    "occurrenceCategory": "sulfide-ore",
    "occurrenceCategoryLabel": "Polymetallic Sulfide Deposits",
    "visualDescription": "grayish white, lustrous",
    "specimenType": "metallic-ingot",
    "specimenLabel": "1 kg Cast Metal Ingot (Tungsten)",
    "colors": {
      "primary": "#94a3b8",
      "secondary": "#cbd5e1",
      "shadow": "#475569",
      "specular": "#ffffff",
      "textOnPrimary": "#0f172a"
    },
    "lusterType": "metallic",
    "hallmarkText": "W · 99.9% PURE",
    "ores": [
      {
        "name": "Polymetallic Sulfide Ore",
        "formula": "Complex sulfosalt minerals",
        "role": "Flotation concentrate"
      }
    ],
    "primaryExtraction": "Occurs in the minerals scheelite (CaWO4) and wolframite [(Fe,Mn)WO4].",
    "majorProducers": [
      "Global Mining & Refining Centers"
    ],
    "crustalAbundanceCategory": "trace (0.01 - 10 ppm)",
    "commercialStatus": "major-commodity",
    "commercialStatusLabel": "Refined Commercial Metal",
    "priceBenchmark": {
      "formattedPrice": "No verified market price",
      "standardTradeUnit": "1 kg vacuum cast ingots",
      "marketNote": "No sourced benchmark with date and form — price not stated"
    }
  },
  {
    "number": 75,
    "symbol": "Re",
    "name": "Rhenium",
    "occurrenceCategory": "sulfide-ore",
    "occurrenceCategoryLabel": "Polymetallic Sulfide Deposits",
    "visualDescription": "silvery-grayish",
    "specimenType": "metallic-ingot",
    "specimenLabel": "1 kg Cast Metal Ingot (Rhenium)",
    "colors": {
      "primary": "#94a3b8",
      "secondary": "#cbd5e1",
      "shadow": "#475569",
      "specular": "#ffffff",
      "textOnPrimary": "#0f172a"
    },
    "lusterType": "metallic",
    "hallmarkText": "RE · 99.9% PURE",
    "ores": [
      {
        "name": "Polymetallic Sulfide Ore",
        "formula": "Complex sulfosalt minerals",
        "role": "Flotation concentrate"
      }
    ],
    "primaryExtraction": "Found in small amounts in gadolinite and molybdenite. Has a very high melting point.",
    "majorProducers": [
      "Global Mining & Refining Centers"
    ],
    "crustalAbundanceCategory": "ultra-trace (< 0.01 ppm)",
    "commercialStatus": "major-commodity",
    "commercialStatusLabel": "Refined Commercial Metal",
    "priceBenchmark": {
      "formattedPrice": "No verified market price",
      "standardTradeUnit": "1 kg vacuum cast ingots",
      "marketNote": "No sourced benchmark with date and form — price not stated"
    }
  },
  {
    "number": 76,
    "symbol": "Os",
    "name": "Osmium",
    "occurrenceCategory": "sulfide-ore",
    "occurrenceCategoryLabel": "Polymetallic Sulfide Deposits",
    "visualDescription": "silvery, blue cast",
    "specimenType": "metallic-ingot",
    "specimenLabel": "1 kg Cast Metal Ingot (Osmium)",
    "colors": {
      "primary": "#94a3b8",
      "secondary": "#cbd5e1",
      "shadow": "#475569",
      "specular": "#ffffff",
      "textOnPrimary": "#0f172a"
    },
    "lusterType": "metallic",
    "hallmarkText": "OS · 99.9% PURE",
    "ores": [
      {
        "name": "Polymetallic Sulfide Ore",
        "formula": "Complex sulfosalt minerals",
        "role": "Flotation concentrate"
      }
    ],
    "primaryExtraction": "Obtained from the same ores as platinum.",
    "majorProducers": [
      "Global Mining & Refining Centers"
    ],
    "crustalAbundanceCategory": "ultra-trace (< 0.01 ppm)",
    "commercialStatus": "major-commodity",
    "commercialStatusLabel": "Refined Commercial Metal",
    "priceBenchmark": {
      "formattedPrice": "No verified market price",
      "standardTradeUnit": "1 kg vacuum cast ingots",
      "marketNote": "No sourced benchmark with date and form — price not stated"
    }
  },
  {
    "number": 77,
    "symbol": "Ir",
    "name": "Iridium",
    "occurrenceCategory": "sulfide-ore",
    "occurrenceCategoryLabel": "Polymetallic Sulfide Deposits",
    "visualDescription": "silvery white",
    "specimenType": "metallic-ingot",
    "specimenLabel": "1 kg Cast Metal Ingot (Iridium)",
    "colors": {
      "primary": "#94a3b8",
      "secondary": "#cbd5e1",
      "shadow": "#475569",
      "specular": "#ffffff",
      "textOnPrimary": "#0f172a"
    },
    "lusterType": "metallic",
    "hallmarkText": "IR · 99.9% PURE",
    "ores": [
      {
        "name": "Polymetallic Sulfide Ore",
        "formula": "Complex sulfosalt minerals",
        "role": "Flotation concentrate"
      }
    ],
    "primaryExtraction": "Found in gravel deposits with platinum.",
    "majorProducers": [
      "Global Mining & Refining Centers"
    ],
    "crustalAbundanceCategory": "ultra-trace (< 0.01 ppm)",
    "commercialStatus": "major-commodity",
    "commercialStatusLabel": "Refined Commercial Metal",
    "priceBenchmark": {
      "formattedPrice": "No verified market price",
      "standardTradeUnit": "1 kg vacuum cast ingots",
      "marketNote": "No sourced benchmark with date and form — price not stated"
    }
  },
  {
    "number": 78,
    "symbol": "Pt",
    "name": "Platinum",
    "occurrenceCategory": "sulfide-ore",
    "occurrenceCategoryLabel": "Polymetallic Sulfide Deposits",
    "visualDescription": "silvery white",
    "specimenType": "metallic-ingot",
    "specimenLabel": "1 kg Cast Metal Ingot (Platinum)",
    "colors": {
      "primary": "#94a3b8",
      "secondary": "#cbd5e1",
      "shadow": "#475569",
      "specular": "#ffffff",
      "textOnPrimary": "#0f172a"
    },
    "lusterType": "metallic",
    "hallmarkText": "PT · 99.9% PURE",
    "ores": [
      {
        "name": "Polymetallic Sulfide Ore",
        "formula": "Complex sulfosalt minerals",
        "role": "Flotation concentrate"
      }
    ],
    "primaryExtraction": "Produced from deposits of native, or elemental, platinum.",
    "majorProducers": [
      "Global Mining & Refining Centers"
    ],
    "crustalAbundanceCategory": "ultra-trace (< 0.01 ppm)",
    "commercialStatus": "major-commodity",
    "commercialStatusLabel": "Refined Commercial Metal",
    "priceBenchmark": {
      "formattedPrice": "No verified market price",
      "standardTradeUnit": "1 kg vacuum cast ingots",
      "marketNote": "No sourced benchmark with date and form — price not stated"
    }
  },
  {
    "number": 79,
    "symbol": "Au",
    "name": "Gold",
    "occurrenceCategory": "native-element",
    "occurrenceCategoryLabel": "Hydrothermal Quartz Veins & Alluvial Placer Gravels",
    "visualDescription": "Unmatched radiant golden-yellow metallic luster. Completely unreactive, infinitely recyclable, noble, dense (19.3 g/cm³), and universally desired.",
    "specimenType": "native-nugget",
    "specimenLabel": "Natural Native Gold Nugget (Placer Gold)",
    "colors": {
      "primary": "#eab308",
      "secondary": "#fef08a",
      "shadow": "#854d0e",
      "specular": "#ffffff",
      "glow": "rgba(234, 179, 8, 0.8)",
      "textOnPrimary": "#000000"
    },
    "lusterType": "metallic",
    "hallmarkText": "NATIVE GOLD · 24K CRYSTALLINE",
    "ores": [
      {
        "name": "Native Gold",
        "formula": "Au",
        "role": "Natural river nuggets, flakes, and lode wire"
      },
      {
        "name": "Calaverite",
        "formula": "AuTe2",
        "role": "Telluride mineral (Cripple Creek, CO)"
      },
      {
        "name": "Sylvanite",
        "formula": "(Ag,Au)Te2",
        "role": "Graphic gold telluride ore"
      },
      {
        "name": "Electrum",
        "formula": "Au-Ag alloy",
        "role": "Natural silver-rich gold alloy"
      }
    ],
    "primaryExtraction": "Cyanidation tank leaching followed by Merrill-Crowe zinc precipitation or carbon-in-pulp (CIP) and Miller/Wohlwill chlorination refining",
    "majorProducers": [
      "China",
      "Australia",
      "Russia",
      "United States (Nevada)",
      "Canada"
    ],
    "crustalAbundanceCategory": "ultra-trace (< 0.01 ppm)",
    "commercialStatus": "precious-bullion",
    "commercialStatusLabel": "Supreme Global Monetary Reserve Asset & High-Reliability Electronic Wire",
    "priceBenchmark": {
      "usdPerKg": 85000,
      "formattedPrice": "~$85,000 / kg ($2,640 / troy oz)",
      "standardTradeUnit": "400 troy oz (12.4 kg) London Good Delivery bars / 1 kg minted bars",
      "marketNote": "London Bullion Market Association (LBMA) Gold PM Fix"
    }
  },
  {
    "number": 80,
    "symbol": "Hg",
    "name": "Mercury",
    "occurrenceCategory": "sulfide-ore",
    "occurrenceCategoryLabel": "Low-Temperature Hydrothermal Vein Deposits",
    "visualDescription": "Mirror-like, liquid silvery metal at room temperature (-38.8 °C m.p.). Extremely dense (13.53 g/cm³) with immense surface tension; forms perfect convex beads.",
    "specimenType": "liquid-droplet",
    "specimenLabel": "Native Liquid Quicksilver Beads",
    "colors": {
      "primary": "#cbd5e1",
      "secondary": "#ffffff",
      "shadow": "#475569",
      "specular": "#ffffff",
      "glow": "rgba(255, 255, 255, 0.7)",
      "textOnPrimary": "#0f172a"
    },
    "lusterType": "silvery-liquid",
    "hallmarkText": "NATIVE MERCURY · ELEMENTAL Hg",
    "ores": [
      {
        "name": "Cinnabar",
        "formula": "HgS",
        "role": "Brilliant vermilion red sulfide mineral (Almadén, Spain)"
      },
      {
        "name": "Metacinnabar",
        "formula": "HgS (Cubic)",
        "role": "Black high-temperature sulfide"
      },
      {
        "name": "Native Mercury",
        "formula": "Hg",
        "role": "Free liquid droplets sweating on cinnabar rock"
      }
    ],
    "primaryExtraction": "Thermal roasting of crushed cinnabar in rotary kilns at 580 °C with vapor condensation in water-cooled condensers",
    "majorProducers": [
      "China (dominant)",
      "Mexico",
      "Tajikistan",
      "Peru"
    ],
    "crustalAbundanceCategory": "ultra-trace (< 0.01 ppm)",
    "commercialStatus": "industrial-chemical",
    "commercialStatusLabel": "Historically Regulated Liquid Metal (Minamata Convention Restriced)",
    "priceBenchmark": {
      "usdPerKg": 45,
      "formattedPrice": "~$45.00 / kg (~$1,550 per 76-lb flask)",
      "standardTradeUnit": "Standard cast-iron flasks (34.5 kg / 76 lbs)",
      "marketNote": "Industrial specialty chemical quota index"
    }
  },
  {
    "number": 81,
    "symbol": "Tl",
    "name": "Thallium",
    "occurrenceCategory": "sulfide-ore",
    "occurrenceCategoryLabel": "Polymetallic Sulfide Deposits",
    "visualDescription": "silvery white",
    "specimenType": "metallic-ingot",
    "specimenLabel": "1 kg Cast Metal Ingot (Thallium)",
    "colors": {
      "primary": "#94a3b8",
      "secondary": "#cbd5e1",
      "shadow": "#475569",
      "specular": "#ffffff",
      "textOnPrimary": "#0f172a"
    },
    "lusterType": "metallic",
    "hallmarkText": "TL · 99.9% PURE",
    "ores": [
      {
        "name": "Polymetallic Sulfide Ore",
        "formula": "Complex sulfosalt minerals",
        "role": "Flotation concentrate"
      }
    ],
    "primaryExtraction": "Found in iron pyrites. Also in crookesite, hutchinsonite and lorandite. Most is recovered from the byproducts of lead and zinc refining.",
    "majorProducers": [
      "Global Mining & Refining Centers"
    ],
    "crustalAbundanceCategory": "trace (0.01 - 10 ppm)",
    "commercialStatus": "major-commodity",
    "commercialStatusLabel": "Refined Commercial Metal",
    "priceBenchmark": {
      "formattedPrice": "No verified market price",
      "standardTradeUnit": "1 kg vacuum cast ingots",
      "marketNote": "No sourced benchmark with date and form — price not stated"
    }
  },
  {
    "number": 82,
    "symbol": "Pb",
    "name": "Lead",
    "occurrenceCategory": "sulfide-ore",
    "occurrenceCategoryLabel": "Polymetallic Sulfide Deposits",
    "visualDescription": "metallic gray",
    "specimenType": "metallic-ingot",
    "specimenLabel": "1 kg Cast Metal Ingot (Lead)",
    "colors": {
      "primary": "#94a3b8",
      "secondary": "#cbd5e1",
      "shadow": "#475569",
      "specular": "#ffffff",
      "textOnPrimary": "#0f172a"
    },
    "lusterType": "metallic",
    "hallmarkText": "PB · 99.9% PURE",
    "ores": [
      {
        "name": "Polymetallic Sulfide Ore",
        "formula": "Complex sulfosalt minerals",
        "role": "Flotation concentrate"
      }
    ],
    "primaryExtraction": "Found most often in ores called galena or lead sulfide (PbS). Some is found in its native state.",
    "majorProducers": [
      "Global Mining & Refining Centers"
    ],
    "crustalAbundanceCategory": "minor (10 - 1000 ppm)",
    "commercialStatus": "major-commodity",
    "commercialStatusLabel": "Refined Commercial Metal",
    "priceBenchmark": {
      "formattedPrice": "No verified market price",
      "standardTradeUnit": "1 kg vacuum cast ingots",
      "marketNote": "No sourced benchmark with date and form — price not stated"
    }
  },
  {
    "number": 83,
    "symbol": "Bi",
    "name": "Bismuth",
    "occurrenceCategory": "sulfide-ore",
    "occurrenceCategoryLabel": "Polymetallic Sulfide Deposits",
    "visualDescription": "lustrous silver",
    "specimenType": "metallic-ingot",
    "specimenLabel": "1 kg Cast Metal Ingot (Bismuth)",
    "colors": {
      "primary": "#94a3b8",
      "secondary": "#cbd5e1",
      "shadow": "#475569",
      "specular": "#ffffff",
      "textOnPrimary": "#0f172a"
    },
    "lusterType": "metallic",
    "hallmarkText": "BI · 99.9% PURE",
    "ores": [
      {
        "name": "Polymetallic Sulfide Ore",
        "formula": "Complex sulfosalt minerals",
        "role": "Flotation concentrate"
      }
    ],
    "primaryExtraction": "It can be found free in nature and in minerals like bismuthine (Bi2O3) and in bismuth ochre (Bi2O3)",
    "majorProducers": [
      "Global Mining & Refining Centers"
    ],
    "crustalAbundanceCategory": "ultra-trace (< 0.01 ppm)",
    "commercialStatus": "major-commodity",
    "commercialStatusLabel": "Refined Commercial Metal",
    "priceBenchmark": {
      "formattedPrice": "No verified market price",
      "standardTradeUnit": "1 kg vacuum cast ingots",
      "marketNote": "No sourced benchmark with date and form — price not stated"
    }
  },
  {
    "number": 84,
    "symbol": "Po",
    "name": "Polonium",
    "occurrenceCategory": "sulfide-ore",
    "occurrenceCategoryLabel": "Polymetallic Sulfide Deposits",
    "visualDescription": "silvery",
    "specimenType": "metallic-ingot",
    "specimenLabel": "1 kg Cast Metal Ingot (Polonium)",
    "colors": {
      "primary": "#94a3b8",
      "secondary": "#cbd5e1",
      "shadow": "#475569",
      "specular": "#ffffff",
      "textOnPrimary": "#0f172a"
    },
    "lusterType": "metallic",
    "hallmarkText": "PO · 99.9% PURE",
    "ores": [
      {
        "name": "Polymetallic Sulfide Ore",
        "formula": "Complex sulfosalt minerals",
        "role": "Flotation concentrate"
      }
    ],
    "primaryExtraction": "Occurs in pitchblende from decay of bismuth.",
    "majorProducers": [
      "Global Mining & Refining Centers"
    ],
    "crustalAbundanceCategory": "ultra-trace (< 0.01 ppm)",
    "commercialStatus": "major-commodity",
    "commercialStatusLabel": "Refined Commercial Metal",
    "priceBenchmark": {
      "formattedPrice": "No verified market price",
      "standardTradeUnit": "1 kg vacuum cast ingots",
      "marketNote": "No sourced benchmark with date and form — price not stated"
    }
  },
  {
    "number": 85,
    "symbol": "At",
    "name": "Astatine",
    "occurrenceCategory": "sulfide-ore",
    "occurrenceCategoryLabel": "Polymetallic Sulfide Deposits",
    "visualDescription": "unknown, probably metallic",
    "specimenType": "metallic-ingot",
    "specimenLabel": "1 kg Cast Metal Ingot (Astatine)",
    "colors": {
      "primary": "#94a3b8",
      "secondary": "#cbd5e1",
      "shadow": "#475569",
      "specular": "#ffffff",
      "textOnPrimary": "#0f172a"
    },
    "lusterType": "metallic",
    "hallmarkText": "AT · 99.9% PURE",
    "ores": [
      {
        "name": "Polymetallic Sulfide Ore",
        "formula": "Complex sulfosalt minerals",
        "role": "Flotation concentrate"
      }
    ],
    "primaryExtraction": "Does not occur in nature. Similar to iodine. Produced by bombarding bismuth with alpha particles.",
    "majorProducers": [
      "Global Mining & Refining Centers"
    ],
    "crustalAbundanceCategory": "ultra-trace (< 0.01 ppm)",
    "commercialStatus": "major-commodity",
    "commercialStatusLabel": "Refined Commercial Metal",
    "priceBenchmark": {
      "formattedPrice": "No verified market price",
      "standardTradeUnit": "1 kg vacuum cast ingots",
      "marketNote": "No sourced benchmark with date and form — price not stated"
    }
  },
  {
    "number": 86,
    "symbol": "Rn",
    "name": "Radon",
    "occurrenceCategory": "atmospheric-cryogenic",
    "occurrenceCategoryLabel": "Atmospheric Cryogenic Fractionation",
    "visualDescription": "colorless gas, occasionally glows green or red in discharge tubes",
    "specimenType": "gas-discharge",
    "specimenLabel": "Sealed Plasma Discharge Tube (Radon)",
    "colors": {
      "primary": "#38bdf8",
      "secondary": "#bae6fd",
      "shadow": "#0284c7",
      "specular": "#ffffff",
      "glow": "rgba(56, 189, 248, 0.5)",
      "textOnPrimary": "#0f172a"
    },
    "lusterType": "gas-emission",
    "hallmarkText": "RN GAS · 99.999%",
    "ores": [
      {
        "name": "Atmosphere of Earth",
        "formula": "Rn trace fraction",
        "role": "Cryogenic extraction source"
      }
    ],
    "primaryExtraction": "Formed from the decay of radium in the earths crust.",
    "majorProducers": [
      "Global Mining & Refining Centers"
    ],
    "crustalAbundanceCategory": "ultra-trace (< 0.01 ppm)",
    "commercialStatus": "industrial-chemical",
    "commercialStatusLabel": "Specialty Atmospheric Rare Gas",
    "priceBenchmark": {
      "formattedPrice": "~$1,200 / m³",
      "standardTradeUnit": "High-pressure gas cylinders",
      "marketNote": "Indicative global commercial benchmark"
    }
  },
  {
    "number": 87,
    "symbol": "Fr",
    "name": "Francium",
    "occurrenceCategory": "halide-evaporite",
    "occurrenceCategoryLabel": "Evaporite Salt Deposits & Brines",
    "visualDescription": "Silvery-gray metallic solid with reflective luster.",
    "specimenType": "metallic-ingot",
    "specimenLabel": "1 kg Metal Block (under mineral oil)",
    "colors": {
      "primary": "#cbd5e1",
      "secondary": "#f8fafc",
      "shadow": "#64748b",
      "specular": "#ffffff",
      "textOnPrimary": "#0f172a"
    },
    "lusterType": "metallic",
    "hallmarkText": "FR METAL · PYROPHORIC",
    "ores": [
      {
        "name": "Chloride/Sulfate Brines",
        "formula": "FrCl",
        "role": "Evaporite mineral deposits"
      }
    ],
    "primaryExtraction": "Formed by decay of actinium. Chemical properties similar to cesium. Decays to radium or astatine.",
    "majorProducers": [
      "Global Mining & Refining Centers"
    ],
    "crustalAbundanceCategory": "ultra-trace (< 0.01 ppm)",
    "commercialStatus": "critical-tech-metal",
    "commercialStatusLabel": "Highly Reactive Alkali Metal",
    "priceBenchmark": {
      "formattedPrice": "No verified market price",
      "standardTradeUnit": "Sealed steel drums under paraffin oil",
      "marketNote": "No sourced benchmark with date and form — price not stated"
    }
  },
  {
    "number": 88,
    "symbol": "Ra",
    "name": "Radium",
    "occurrenceCategory": "carbonate-phosphate",
    "occurrenceCategoryLabel": "Sedimentary Carbonate & Sulfate Minerals",
    "visualDescription": "silvery white metallic",
    "specimenType": "metallic-ingot",
    "specimenLabel": "1 kg Refined Ingot (Radium)",
    "colors": {
      "primary": "#94a3b8",
      "secondary": "#e2e8f0",
      "shadow": "#475569",
      "specular": "#ffffff",
      "textOnPrimary": "#0f172a"
    },
    "lusterType": "metallic",
    "hallmarkText": "RA · 99.5%",
    "ores": [
      {
        "name": "Carbonate / Sulfate Minerals",
        "formula": "RaCO3 / RaSO4",
        "role": "Marine sedimentary beds"
      }
    ],
    "primaryExtraction": "Found in uranium ores at 1 part per 3 million parts uranium.",
    "majorProducers": [
      "Global Mining & Refining Centers"
    ],
    "crustalAbundanceCategory": "ultra-trace (< 0.01 ppm)",
    "commercialStatus": "industrial-chemical",
    "commercialStatusLabel": "Industrial Alloying Metal",
    "priceBenchmark": {
      "formattedPrice": "No verified market price",
      "standardTradeUnit": "1 kg vacuum cast ingots",
      "marketNote": "No sourced benchmark with date and form — price not stated"
    }
  },
  {
    "number": 89,
    "symbol": "Ac",
    "name": "Actinium",
    "occurrenceCategory": "oxide-ore",
    "occurrenceCategoryLabel": "Uraniferous Magmatic & Vein Ores",
    "visualDescription": "Silvery-gray metallic solid with reflective luster.",
    "specimenType": "pellet-cask",
    "specimenLabel": "Shielded Isotope Capsule (Actinium)",
    "colors": {
      "primary": "#64748b",
      "secondary": "#a855f7",
      "shadow": "#1e293b",
      "specular": "#ffffff",
      "glow": "rgba(168, 85, 247, 0.4)",
      "textOnPrimary": "#ffffff"
    },
    "lusterType": "radioactive-glow",
    "hallmarkText": "RADIOACTIVE AC · SPECIAL NUCLEAR MATERIAL",
    "ores": [
      {
        "name": "Uraninite / Actinoid Targets",
        "formula": "UO2 / Transuranic target foil",
        "role": "Nuclear fuel cycle host"
      }
    ],
    "primaryExtraction": "Extremely rare, found in all uranium ores. Usually obtained by treating radium with neutrons in a reactor.",
    "majorProducers": [
      "Specialty Nuclear Laboratories & Regulated Reactors"
    ],
    "crustalAbundanceCategory": "trace (0.01 - 10 ppm)",
    "commercialStatus": "nuclear-fuel",
    "commercialStatusLabel": "Strategic Radioactive Actinoid",
    "priceBenchmark": {
      "formattedPrice": "No verified market price",
      "standardTradeUnit": "Regulated lead transport flasks / sealed hot-cell capsules",
      "marketNote": "No sourced benchmark with date and form — price not stated"
    }
  },
  {
    "number": 90,
    "symbol": "Th",
    "name": "Thorium",
    "occurrenceCategory": "oxide-ore",
    "occurrenceCategoryLabel": "Uraniferous Magmatic & Vein Ores",
    "visualDescription": "silvery, often with black tarnish",
    "specimenType": "pellet-cask",
    "specimenLabel": "Shielded Isotope Capsule (Thorium)",
    "colors": {
      "primary": "#64748b",
      "secondary": "#a855f7",
      "shadow": "#1e293b",
      "specular": "#ffffff",
      "glow": "rgba(168, 85, 247, 0.4)",
      "textOnPrimary": "#ffffff"
    },
    "lusterType": "radioactive-glow",
    "hallmarkText": "RADIOACTIVE TH · SPECIAL NUCLEAR MATERIAL",
    "ores": [
      {
        "name": "Uraninite / Actinoid Targets",
        "formula": "UO2 / Transuranic target foil",
        "role": "Nuclear fuel cycle host"
      }
    ],
    "primaryExtraction": "Found in various minerals like monazite and thorite.",
    "majorProducers": [
      "Specialty Nuclear Laboratories & Regulated Reactors"
    ],
    "crustalAbundanceCategory": "trace (0.01 - 10 ppm)",
    "commercialStatus": "nuclear-fuel",
    "commercialStatusLabel": "Strategic Radioactive Actinoid",
    "priceBenchmark": {
      "formattedPrice": "No verified market price",
      "standardTradeUnit": "Regulated lead transport flasks / sealed hot-cell capsules",
      "marketNote": "No sourced benchmark with date and form — price not stated"
    }
  },
  {
    "number": 91,
    "symbol": "Pa",
    "name": "Protactinium",
    "occurrenceCategory": "oxide-ore",
    "occurrenceCategoryLabel": "Uraniferous Magmatic & Vein Ores",
    "visualDescription": "bright, silvery metallic luster",
    "specimenType": "pellet-cask",
    "specimenLabel": "Shielded Isotope Capsule (Protactinium)",
    "colors": {
      "primary": "#64748b",
      "secondary": "#a855f7",
      "shadow": "#1e293b",
      "specular": "#ffffff",
      "glow": "rgba(168, 85, 247, 0.4)",
      "textOnPrimary": "#ffffff"
    },
    "lusterType": "radioactive-glow",
    "hallmarkText": "RADIOACTIVE PA · SPECIAL NUCLEAR MATERIAL",
    "ores": [
      {
        "name": "Uraninite / Actinoid Targets",
        "formula": "UO2 / Transuranic target foil",
        "role": "Nuclear fuel cycle host"
      }
    ],
    "primaryExtraction": "Does not occur in nature. Found among fission products of uranium, thorium, and plutonium.",
    "majorProducers": [
      "Specialty Nuclear Laboratories & Regulated Reactors"
    ],
    "crustalAbundanceCategory": "trace (0.01 - 10 ppm)",
    "commercialStatus": "nuclear-fuel",
    "commercialStatusLabel": "Strategic Radioactive Actinoid",
    "priceBenchmark": {
      "formattedPrice": "No verified market price",
      "standardTradeUnit": "Regulated lead transport flasks / sealed hot-cell capsules",
      "marketNote": "No sourced benchmark with date and form — price not stated"
    }
  },
  {
    "number": 92,
    "symbol": "U",
    "name": "Uranium",
    "occurrenceCategory": "oxide-ore",
    "occurrenceCategoryLabel": "Hydrothermal Veins & Sandstone Roll-Front Deposits",
    "visualDescription": "Very dense, heavy, silvery-white pyrophoric actinoid metal (19.1 g/cm³). Naturally radioactive alpha emitter; energy foundation of commercial nuclear power.",
    "specimenType": "pellet-cask",
    "specimenLabel": "Sintered Uranium Dioxide (UO2) Ceramic Pellet & Yellowcake",
    "colors": {
      "primary": "#eab308",
      "secondary": "#84cc16",
      "shadow": "#713f12",
      "specular": "#ffffff",
      "glow": "rgba(132, 204, 22, 0.4)",
      "textOnPrimary": "#000000"
    },
    "lusterType": "radioactive-glow",
    "hallmarkText": "ENRICHED U-235 · NUCLEAR FUEL PELLET",
    "ores": [
      {
        "name": "Uraninite (Pitchblende)",
        "formula": "UO2 to U3O8",
        "role": "Dense pitch-black radioactive primary mineral"
      },
      {
        "name": "Carnotite",
        "formula": "K2(UO2)2(VO4)2·3H2O",
        "role": "Canary-yellow sandstone ore mineral"
      },
      {
        "name": "Autunite",
        "formula": "Ca(UO2)2(PO4)2·10-12H2O",
        "role": "Fluorescent lime-green secondary crystal"
      }
    ],
    "primaryExtraction": "In-situ recovery (ISR) leaching with sulfuric acid or carbonate solutions followed by precipitation of U3O8 (Yellowcake)",
    "majorProducers": [
      "Kazakhstan (Kazatomprom, >43%)",
      "Namibia",
      "Canada (Cigar Lake, Athabasca)",
      "Australia"
    ],
    "crustalAbundanceCategory": "trace (0.01 - 10 ppm)",
    "commercialStatus": "nuclear-fuel",
    "commercialStatusLabel": "Global Nuclear Reactor Energy Fuel Baseline",
    "priceBenchmark": {
      "usdPerKg": 180,
      "formattedPrice": "~$180.00 / kg ($82.00 / lb U3O8 Yellowcake)",
      "standardTradeUnit": "55-gallon drums of U3O8 Yellowcake / UF6 cylinders",
      "marketNote": "UxC / TradeTech Nuclear Fuel Spot Uranium Price"
    }
  },
  {
    "number": 93,
    "symbol": "Np",
    "name": "Neptunium",
    "occurrenceCategory": "nuclear-reactor",
    "occurrenceCategoryLabel": "Nuclear Reactor Actinoid Transmutation",
    "visualDescription": "silvery metallic",
    "specimenType": "pellet-cask",
    "specimenLabel": "Shielded Isotope Capsule (Neptunium)",
    "colors": {
      "primary": "#64748b",
      "secondary": "#a855f7",
      "shadow": "#1e293b",
      "specular": "#ffffff",
      "glow": "rgba(168, 85, 247, 0.4)",
      "textOnPrimary": "#ffffff"
    },
    "lusterType": "radioactive-glow",
    "hallmarkText": "RADIOACTIVE NP · SPECIAL NUCLEAR MATERIAL",
    "ores": [
      {
        "name": "Uraninite / Actinoid Targets",
        "formula": "UO2 / Transuranic target foil",
        "role": "Nuclear fuel cycle host"
      }
    ],
    "primaryExtraction": "Produced by bombarding uranium with slow neutrons.",
    "majorProducers": [
      "Specialty Nuclear Laboratories & Regulated Reactors"
    ],
    "crustalAbundanceCategory": "synthetic (zero natural crustal abundance)",
    "commercialStatus": "specialty-isotope",
    "commercialStatusLabel": "Strategic Radioactive Actinoid",
    "priceBenchmark": {
      "formattedPrice": "Research Allocation / Regulated Isotope",
      "standardTradeUnit": "Regulated lead transport flasks / sealed hot-cell capsules",
      "marketNote": "Indicative global commercial benchmark"
    }
  },
  {
    "number": 94,
    "symbol": "Pu",
    "name": "Plutonium",
    "occurrenceCategory": "nuclear-reactor",
    "occurrenceCategoryLabel": "Nuclear Reactor Actinoid Transmutation",
    "visualDescription": "silvery white, tarnishing to dark gray in air",
    "specimenType": "pellet-cask",
    "specimenLabel": "Shielded Isotope Capsule (Plutonium)",
    "colors": {
      "primary": "#64748b",
      "secondary": "#a855f7",
      "shadow": "#1e293b",
      "specular": "#ffffff",
      "glow": "rgba(168, 85, 247, 0.4)",
      "textOnPrimary": "#ffffff"
    },
    "lusterType": "radioactive-glow",
    "hallmarkText": "RADIOACTIVE PU · SPECIAL NUCLEAR MATERIAL",
    "ores": [
      {
        "name": "Uraninite / Actinoid Targets",
        "formula": "UO2 / Transuranic target foil",
        "role": "Nuclear fuel cycle host"
      }
    ],
    "primaryExtraction": "Found rarely in some uranium ores. Made by bombarding uranium with neutrons.",
    "majorProducers": [
      "Specialty Nuclear Laboratories & Regulated Reactors"
    ],
    "crustalAbundanceCategory": "synthetic (zero natural crustal abundance)",
    "commercialStatus": "specialty-isotope",
    "commercialStatusLabel": "Strategic Radioactive Actinoid",
    "priceBenchmark": {
      "formattedPrice": "Research Allocation / Regulated Isotope",
      "standardTradeUnit": "Regulated lead transport flasks / sealed hot-cell capsules",
      "marketNote": "Indicative global commercial benchmark"
    }
  },
  {
    "number": 95,
    "symbol": "Am",
    "name": "Americium",
    "occurrenceCategory": "nuclear-reactor",
    "occurrenceCategoryLabel": "Nuclear Reactor Actinoid Transmutation",
    "visualDescription": "silvery white",
    "specimenType": "pellet-cask",
    "specimenLabel": "Shielded Isotope Capsule (Americium)",
    "colors": {
      "primary": "#64748b",
      "secondary": "#a855f7",
      "shadow": "#1e293b",
      "specular": "#ffffff",
      "glow": "rgba(168, 85, 247, 0.4)",
      "textOnPrimary": "#ffffff"
    },
    "lusterType": "radioactive-glow",
    "hallmarkText": "RADIOACTIVE AM · SPECIAL NUCLEAR MATERIAL",
    "ores": [
      {
        "name": "Uraninite / Actinoid Targets",
        "formula": "UO2 / Transuranic target foil",
        "role": "Nuclear fuel cycle host"
      }
    ],
    "primaryExtraction": "Produced by bombarding plutonium with neutrons.",
    "majorProducers": [
      "Specialty Nuclear Laboratories & Regulated Reactors"
    ],
    "crustalAbundanceCategory": "synthetic (zero natural crustal abundance)",
    "commercialStatus": "specialty-isotope",
    "commercialStatusLabel": "Strategic Radioactive Actinoid",
    "priceBenchmark": {
      "formattedPrice": "Research Allocation / Regulated Isotope",
      "standardTradeUnit": "Regulated lead transport flasks / sealed hot-cell capsules",
      "marketNote": "Indicative global commercial benchmark"
    }
  },
  {
    "number": 96,
    "symbol": "Cm",
    "name": "Curium",
    "occurrenceCategory": "nuclear-reactor",
    "occurrenceCategoryLabel": "Nuclear Reactor Actinoid Transmutation",
    "visualDescription": "silvery metallic, glows purple in the dark",
    "specimenType": "pellet-cask",
    "specimenLabel": "Shielded Isotope Capsule (Curium)",
    "colors": {
      "primary": "#64748b",
      "secondary": "#a855f7",
      "shadow": "#1e293b",
      "specular": "#ffffff",
      "glow": "rgba(168, 85, 247, 0.4)",
      "textOnPrimary": "#ffffff"
    },
    "lusterType": "radioactive-glow",
    "hallmarkText": "RADIOACTIVE CM · SPECIAL NUCLEAR MATERIAL",
    "ores": [
      {
        "name": "Uraninite / Actinoid Targets",
        "formula": "UO2 / Transuranic target foil",
        "role": "Nuclear fuel cycle host"
      }
    ],
    "primaryExtraction": "Made by bombarding plutonium with helium ions. So radioactive it glows in the dark.",
    "majorProducers": [
      "Specialty Nuclear Laboratories & Regulated Reactors"
    ],
    "crustalAbundanceCategory": "synthetic (zero natural crustal abundance)",
    "commercialStatus": "specialty-isotope",
    "commercialStatusLabel": "Strategic Radioactive Actinoid",
    "priceBenchmark": {
      "formattedPrice": "Research Allocation / Regulated Isotope",
      "standardTradeUnit": "Regulated lead transport flasks / sealed hot-cell capsules",
      "marketNote": "Indicative global commercial benchmark"
    }
  },
  {
    "number": 97,
    "symbol": "Bk",
    "name": "Berkelium",
    "occurrenceCategory": "nuclear-reactor",
    "occurrenceCategoryLabel": "Nuclear Reactor Actinoid Transmutation",
    "visualDescription": "silvery",
    "specimenType": "pellet-cask",
    "specimenLabel": "Shielded Isotope Capsule (Berkelium)",
    "colors": {
      "primary": "#64748b",
      "secondary": "#a855f7",
      "shadow": "#1e293b",
      "specular": "#ffffff",
      "glow": "rgba(168, 85, 247, 0.4)",
      "textOnPrimary": "#ffffff"
    },
    "lusterType": "radioactive-glow",
    "hallmarkText": "RADIOACTIVE BK · SPECIAL NUCLEAR MATERIAL",
    "ores": [
      {
        "name": "Uraninite / Actinoid Targets",
        "formula": "UO2 / Transuranic target foil",
        "role": "Nuclear fuel cycle host"
      }
    ],
    "primaryExtraction": "Some compounds have been made and studied. Made by bombarding americium with alpha particles.",
    "majorProducers": [
      "Specialty Nuclear Laboratories & Regulated Reactors"
    ],
    "crustalAbundanceCategory": "synthetic (zero natural crustal abundance)",
    "commercialStatus": "specialty-isotope",
    "commercialStatusLabel": "Strategic Radioactive Actinoid",
    "priceBenchmark": {
      "formattedPrice": "Research Allocation / Regulated Isotope",
      "standardTradeUnit": "Regulated lead transport flasks / sealed hot-cell capsules",
      "marketNote": "Indicative global commercial benchmark"
    }
  },
  {
    "number": 98,
    "symbol": "Cf",
    "name": "Californium",
    "occurrenceCategory": "nuclear-reactor",
    "occurrenceCategoryLabel": "High-Flux Reactor Neutron Capture Synthesis",
    "visualDescription": "Silvery actinoid metal synthesized through years of intense neutron irradiation of plutonium/curium in high-flux reactors. Intense neutron emitter.",
    "specimenType": "pellet-cask",
    "specimenLabel": "Californium-252 Miniature Sealed Capsule in Lead Pig",
    "colors": {
      "primary": "#64748b",
      "secondary": "#ec4899",
      "shadow": "#1e293b",
      "specular": "#ffffff",
      "glow": "rgba(236, 72, 153, 0.6)",
      "textOnPrimary": "#ffffff"
    },
    "lusterType": "radioactive-glow",
    "hallmarkText": "CALIFORNIUM CF-252 · INTENSE NEUTRON EMITTER",
    "ores": [
      {
        "name": "High Flux Isotope Reactor (HFIR)",
        "formula": "Cm-244 + 8n -> Cf-252",
        "role": "Oak Ridge National Laboratory & RIAR Dimitrovgrad"
      }
    ],
    "primaryExtraction": "Chemical actinoid separation from irradiated curium targets in shielded hot cells followed by alpha-hydroxyisobutyrate chromatography",
    "majorProducers": [
      "United States (Oak Ridge National Laboratory)",
      "Russia (RIAR)"
    ],
    "crustalAbundanceCategory": "synthetic (zero natural crustal abundance)",
    "commercialStatus": "specialty-isotope",
    "commercialStatusLabel": "Most Expensive Traded Substance on Earth ($27 Million / g)",
    "priceBenchmark": {
      "usdPerKg": 27000000000,
      "formattedPrice": "~$27,000,000 / gram ($27 Billion / kg)",
      "standardTradeUnit": "Microgram quantities in platinum-iridium double-walled capsules",
      "marketNote": "US Department of Energy Isotope Program Official Catalog"
    }
  },
  {
    "number": 99,
    "symbol": "Es",
    "name": "Einsteinium",
    "occurrenceCategory": "nuclear-reactor",
    "occurrenceCategoryLabel": "Nuclear Reactor Actinoid Transmutation",
    "visualDescription": "silver-colored",
    "specimenType": "pellet-cask",
    "specimenLabel": "Shielded Isotope Capsule (Einsteinium)",
    "colors": {
      "primary": "#64748b",
      "secondary": "#a855f7",
      "shadow": "#1e293b",
      "specular": "#ffffff",
      "glow": "rgba(168, 85, 247, 0.4)",
      "textOnPrimary": "#ffffff"
    },
    "lusterType": "radioactive-glow",
    "hallmarkText": "RADIOACTIVE ES · SPECIAL NUCLEAR MATERIAL",
    "ores": [
      {
        "name": "Uraninite / Actinoid Targets",
        "formula": "UO2 / Transuranic target foil",
        "role": "Nuclear fuel cycle host"
      }
    ],
    "primaryExtraction": "Made by bombarding uranium with neutrons.",
    "majorProducers": [
      "Specialty Nuclear Laboratories & Regulated Reactors"
    ],
    "crustalAbundanceCategory": "synthetic (zero natural crustal abundance)",
    "commercialStatus": "specialty-isotope",
    "commercialStatusLabel": "Strategic Radioactive Actinoid",
    "priceBenchmark": {
      "formattedPrice": "Research Allocation / Regulated Isotope",
      "standardTradeUnit": "Regulated lead transport flasks / sealed hot-cell capsules",
      "marketNote": "Indicative global commercial benchmark"
    }
  },
  {
    "number": 100,
    "symbol": "Fm",
    "name": "Fermium",
    "occurrenceCategory": "nuclear-reactor",
    "occurrenceCategoryLabel": "Nuclear Reactor Actinoid Transmutation",
    "visualDescription": "Silvery-gray metallic solid with reflective luster.",
    "specimenType": "pellet-cask",
    "specimenLabel": "Shielded Isotope Capsule (Fermium)",
    "colors": {
      "primary": "#64748b",
      "secondary": "#a855f7",
      "shadow": "#1e293b",
      "specular": "#ffffff",
      "glow": "rgba(168, 85, 247, 0.4)",
      "textOnPrimary": "#ffffff"
    },
    "lusterType": "radioactive-glow",
    "hallmarkText": "RADIOACTIVE FM · SPECIAL NUCLEAR MATERIAL",
    "ores": [
      {
        "name": "Uraninite / Actinoid Targets",
        "formula": "UO2 / Transuranic target foil",
        "role": "Nuclear fuel cycle host"
      }
    ],
    "primaryExtraction": "Produced by bombarding lighter transuranium elements with still lighter particles or by neutron capture.",
    "majorProducers": [
      "Specialty Nuclear Laboratories & Regulated Reactors"
    ],
    "crustalAbundanceCategory": "synthetic (zero natural crustal abundance)",
    "commercialStatus": "specialty-isotope",
    "commercialStatusLabel": "Strategic Radioactive Actinoid",
    "priceBenchmark": {
      "formattedPrice": "Research Allocation / Regulated Isotope",
      "standardTradeUnit": "Regulated lead transport flasks / sealed hot-cell capsules",
      "marketNote": "Indicative global commercial benchmark"
    }
  },
  {
    "number": 101,
    "symbol": "Md",
    "name": "Mendelevium",
    "occurrenceCategory": "nuclear-reactor",
    "occurrenceCategoryLabel": "Nuclear Reactor Actinoid Transmutation",
    "visualDescription": "Silvery-gray metallic solid with reflective luster.",
    "specimenType": "pellet-cask",
    "specimenLabel": "Shielded Isotope Capsule (Mendelevium)",
    "colors": {
      "primary": "#64748b",
      "secondary": "#a855f7",
      "shadow": "#1e293b",
      "specular": "#ffffff",
      "glow": "rgba(168, 85, 247, 0.4)",
      "textOnPrimary": "#ffffff"
    },
    "lusterType": "radioactive-glow",
    "hallmarkText": "RADIOACTIVE MD · SPECIAL NUCLEAR MATERIAL",
    "ores": [
      {
        "name": "Uraninite / Actinoid Targets",
        "formula": "UO2 / Transuranic target foil",
        "role": "Nuclear fuel cycle host"
      }
    ],
    "primaryExtraction": "Made by bombarding einsteinium with helium ions.",
    "majorProducers": [
      "Specialty Nuclear Laboratories & Regulated Reactors"
    ],
    "crustalAbundanceCategory": "synthetic (zero natural crustal abundance)",
    "commercialStatus": "specialty-isotope",
    "commercialStatusLabel": "Strategic Radioactive Actinoid",
    "priceBenchmark": {
      "formattedPrice": "Research Allocation / Regulated Isotope",
      "standardTradeUnit": "Regulated lead transport flasks / sealed hot-cell capsules",
      "marketNote": "Indicative global commercial benchmark"
    }
  },
  {
    "number": 102,
    "symbol": "No",
    "name": "Nobelium",
    "occurrenceCategory": "nuclear-reactor",
    "occurrenceCategoryLabel": "Nuclear Reactor Actinoid Transmutation",
    "visualDescription": "Silvery-gray metallic solid with reflective luster.",
    "specimenType": "pellet-cask",
    "specimenLabel": "Shielded Isotope Capsule (Nobelium)",
    "colors": {
      "primary": "#64748b",
      "secondary": "#a855f7",
      "shadow": "#1e293b",
      "specular": "#ffffff",
      "glow": "rgba(168, 85, 247, 0.4)",
      "textOnPrimary": "#ffffff"
    },
    "lusterType": "radioactive-glow",
    "hallmarkText": "RADIOACTIVE NO · SPECIAL NUCLEAR MATERIAL",
    "ores": [
      {
        "name": "Uraninite / Actinoid Targets",
        "formula": "UO2 / Transuranic target foil",
        "role": "Nuclear fuel cycle host"
      }
    ],
    "primaryExtraction": "Made by bombarding curium with carbon-13",
    "majorProducers": [
      "Specialty Nuclear Laboratories & Regulated Reactors"
    ],
    "crustalAbundanceCategory": "synthetic (zero natural crustal abundance)",
    "commercialStatus": "specialty-isotope",
    "commercialStatusLabel": "Strategic Radioactive Actinoid",
    "priceBenchmark": {
      "formattedPrice": "Research Allocation / Regulated Isotope",
      "standardTradeUnit": "Regulated lead transport flasks / sealed hot-cell capsules",
      "marketNote": "Indicative global commercial benchmark"
    }
  },
  {
    "number": 103,
    "symbol": "Lr",
    "name": "Lawrencium",
    "occurrenceCategory": "nuclear-reactor",
    "occurrenceCategoryLabel": "Nuclear Reactor Actinoid Transmutation",
    "visualDescription": "Silvery-gray metallic solid with reflective luster.",
    "specimenType": "pellet-cask",
    "specimenLabel": "Shielded Isotope Capsule (Lawrencium)",
    "colors": {
      "primary": "#64748b",
      "secondary": "#a855f7",
      "shadow": "#1e293b",
      "specular": "#ffffff",
      "glow": "rgba(168, 85, 247, 0.4)",
      "textOnPrimary": "#ffffff"
    },
    "lusterType": "radioactive-glow",
    "hallmarkText": "RADIOACTIVE LR · SPECIAL NUCLEAR MATERIAL",
    "ores": [
      {
        "name": "Uraninite / Actinoid Targets",
        "formula": "UO2 / Transuranic target foil",
        "role": "Nuclear fuel cycle host"
      }
    ],
    "primaryExtraction": "Produced by bombarding californium with boron ions.",
    "majorProducers": [
      "Specialty Nuclear Laboratories & Regulated Reactors"
    ],
    "crustalAbundanceCategory": "synthetic (zero natural crustal abundance)",
    "commercialStatus": "specialty-isotope",
    "commercialStatusLabel": "Strategic Radioactive Actinoid",
    "priceBenchmark": {
      "formattedPrice": "Research Allocation / Regulated Isotope",
      "standardTradeUnit": "Regulated lead transport flasks / sealed hot-cell capsules",
      "marketNote": "Indicative global commercial benchmark"
    }
  },
  {
    "number": 104,
    "symbol": "Rf",
    "name": "Rutherfordium",
    "occurrenceCategory": "particle-accelerator",
    "occurrenceCategoryLabel": "Heavy-Ion Accelerator Target Fusion",
    "visualDescription": "Synthesized in particle accelerators. Decays within fractions of a second to hours; single atoms identified through alpha-decay chains.",
    "specimenType": "target-chamber",
    "specimenLabel": "Accelerator Reaction Chamber (Rutherfordium)",
    "colors": {
      "primary": "#6366f1",
      "secondary": "#818cf8",
      "shadow": "#312e81",
      "specular": "#ffffff",
      "glow": "rgba(99, 102, 241, 0.6)",
      "textOnPrimary": "#ffffff"
    },
    "lusterType": "target-foil",
    "hallmarkText": "RF-267 · RECOIL SEPARATOR EVENT",
    "ores": [
      {
        "name": "Heavy-Ion Collision Reaction",
        "formula": "Actinoid target + Heavy ion projectile",
        "role": "Atom-by-atom synthesis"
      }
    ],
    "primaryExtraction": "Made by bombarding californium-249 with beams of carbon-12 and 13, which produced an isotope with half lives of 4+ and 3 sec.",
    "majorProducers": [
      "JINR (Dubna)",
      "GSI (Darmstadt)",
      "RIKEN (Japan)",
      "LBNL (Berkeley)"
    ],
    "crustalAbundanceCategory": "synthetic (zero natural crustal abundance)",
    "commercialStatus": "synthetic-accelerator",
    "commercialStatusLabel": "Superheavy Accelerator Research (Non-Commercial)",
    "priceBenchmark": {
      "formattedPrice": "Non-commercial (Synthetic decay events)",
      "standardTradeUnit": "Target chamber recoil separator detection",
      "marketNote": "Indicative global commercial benchmark"
    }
  },
  {
    "number": 105,
    "symbol": "Db",
    "name": "Dubnium",
    "occurrenceCategory": "particle-accelerator",
    "occurrenceCategoryLabel": "Heavy-Ion Accelerator Target Fusion",
    "visualDescription": "Synthesized in particle accelerators. Decays within fractions of a second to hours; single atoms identified through alpha-decay chains.",
    "specimenType": "target-chamber",
    "specimenLabel": "Accelerator Reaction Chamber (Dubnium)",
    "colors": {
      "primary": "#6366f1",
      "secondary": "#818cf8",
      "shadow": "#312e81",
      "specular": "#ffffff",
      "glow": "rgba(99, 102, 241, 0.6)",
      "textOnPrimary": "#ffffff"
    },
    "lusterType": "target-foil",
    "hallmarkText": "DB-268 · RECOIL SEPARATOR EVENT",
    "ores": [
      {
        "name": "Heavy-Ion Collision Reaction",
        "formula": "Actinoid target + Heavy ion projectile",
        "role": "Atom-by-atom synthesis"
      }
    ],
    "primaryExtraction": "Made by bombarding californium-249 with a beam of nitrogen-15",
    "majorProducers": [
      "JINR (Dubna)",
      "GSI (Darmstadt)",
      "RIKEN (Japan)",
      "LBNL (Berkeley)"
    ],
    "crustalAbundanceCategory": "synthetic (zero natural crustal abundance)",
    "commercialStatus": "synthetic-accelerator",
    "commercialStatusLabel": "Superheavy Accelerator Research (Non-Commercial)",
    "priceBenchmark": {
      "formattedPrice": "Non-commercial (Synthetic decay events)",
      "standardTradeUnit": "Target chamber recoil separator detection",
      "marketNote": "Indicative global commercial benchmark"
    }
  },
  {
    "number": 106,
    "symbol": "Sg",
    "name": "Seaborgium",
    "occurrenceCategory": "particle-accelerator",
    "occurrenceCategoryLabel": "Heavy-Ion Accelerator Target Fusion",
    "visualDescription": "Synthesized in particle accelerators. Decays within fractions of a second to hours; single atoms identified through alpha-decay chains.",
    "specimenType": "target-chamber",
    "specimenLabel": "Accelerator Reaction Chamber (Seaborgium)",
    "colors": {
      "primary": "#6366f1",
      "secondary": "#818cf8",
      "shadow": "#312e81",
      "specular": "#ffffff",
      "glow": "rgba(99, 102, 241, 0.6)",
      "textOnPrimary": "#ffffff"
    },
    "lusterType": "target-foil",
    "hallmarkText": "SG-271 · RECOIL SEPARATOR EVENT",
    "ores": [
      {
        "name": "Heavy-Ion Collision Reaction",
        "formula": "Actinoid target + Heavy ion projectile",
        "role": "Atom-by-atom synthesis"
      }
    ],
    "primaryExtraction": "Made by bombarding californium-249 with oxygen-18.",
    "majorProducers": [
      "JINR (Dubna)",
      "GSI (Darmstadt)",
      "RIKEN (Japan)",
      "LBNL (Berkeley)"
    ],
    "crustalAbundanceCategory": "synthetic (zero natural crustal abundance)",
    "commercialStatus": "synthetic-accelerator",
    "commercialStatusLabel": "Superheavy Accelerator Research (Non-Commercial)",
    "priceBenchmark": {
      "formattedPrice": "Non-commercial (Synthetic decay events)",
      "standardTradeUnit": "Target chamber recoil separator detection",
      "marketNote": "Indicative global commercial benchmark"
    }
  },
  {
    "number": 107,
    "symbol": "Bh",
    "name": "Bohrium",
    "occurrenceCategory": "particle-accelerator",
    "occurrenceCategoryLabel": "Heavy-Ion Accelerator Target Fusion",
    "visualDescription": "Synthesized in particle accelerators. Decays within fractions of a second to hours; single atoms identified through alpha-decay chains.",
    "specimenType": "target-chamber",
    "specimenLabel": "Accelerator Reaction Chamber (Bohrium)",
    "colors": {
      "primary": "#6366f1",
      "secondary": "#818cf8",
      "shadow": "#312e81",
      "specular": "#ffffff",
      "glow": "rgba(99, 102, 241, 0.6)",
      "textOnPrimary": "#ffffff"
    },
    "lusterType": "target-foil",
    "hallmarkText": "BH-274 · RECOIL SEPARATOR EVENT",
    "ores": [
      {
        "name": "Heavy-Ion Collision Reaction",
        "formula": "Actinoid target + Heavy ion projectile",
        "role": "Atom-by-atom synthesis"
      }
    ],
    "primaryExtraction": "Obtained by bombarding bismuth-204 with chromium-54.",
    "majorProducers": [
      "JINR (Dubna)",
      "GSI (Darmstadt)",
      "RIKEN (Japan)",
      "LBNL (Berkeley)"
    ],
    "crustalAbundanceCategory": "synthetic (zero natural crustal abundance)",
    "commercialStatus": "synthetic-accelerator",
    "commercialStatusLabel": "Superheavy Accelerator Research (Non-Commercial)",
    "priceBenchmark": {
      "formattedPrice": "Non-commercial (Synthetic decay events)",
      "standardTradeUnit": "Target chamber recoil separator detection",
      "marketNote": "Indicative global commercial benchmark"
    }
  },
  {
    "number": 108,
    "symbol": "Hs",
    "name": "Hassium",
    "occurrenceCategory": "particle-accelerator",
    "occurrenceCategoryLabel": "Heavy-Ion Accelerator Target Fusion",
    "visualDescription": "Synthesized in particle accelerators. Decays within fractions of a second to hours; single atoms identified through alpha-decay chains.",
    "specimenType": "target-chamber",
    "specimenLabel": "Accelerator Reaction Chamber (Hassium)",
    "colors": {
      "primary": "#6366f1",
      "secondary": "#818cf8",
      "shadow": "#312e81",
      "specular": "#ffffff",
      "glow": "rgba(99, 102, 241, 0.6)",
      "textOnPrimary": "#ffffff"
    },
    "lusterType": "target-foil",
    "hallmarkText": "HS-269 · RECOIL SEPARATOR EVENT",
    "ores": [
      {
        "name": "Heavy-Ion Collision Reaction",
        "formula": "Actinoid target + Heavy ion projectile",
        "role": "Atom-by-atom synthesis"
      }
    ],
    "primaryExtraction": "Formed by the bombardment of lead-208 with iron-58.",
    "majorProducers": [
      "JINR (Dubna)",
      "GSI (Darmstadt)",
      "RIKEN (Japan)",
      "LBNL (Berkeley)"
    ],
    "crustalAbundanceCategory": "synthetic (zero natural crustal abundance)",
    "commercialStatus": "synthetic-accelerator",
    "commercialStatusLabel": "Superheavy Accelerator Research (Non-Commercial)",
    "priceBenchmark": {
      "formattedPrice": "Non-commercial (Synthetic decay events)",
      "standardTradeUnit": "Target chamber recoil separator detection",
      "marketNote": "Indicative global commercial benchmark"
    }
  },
  {
    "number": 109,
    "symbol": "Mt",
    "name": "Meitnerium",
    "occurrenceCategory": "particle-accelerator",
    "occurrenceCategoryLabel": "Heavy-Ion Accelerator Target Fusion",
    "visualDescription": "Synthesized in particle accelerators. Decays within fractions of a second to hours; single atoms identified through alpha-decay chains.",
    "specimenType": "target-chamber",
    "specimenLabel": "Accelerator Reaction Chamber (Meitnerium)",
    "colors": {
      "primary": "#6366f1",
      "secondary": "#818cf8",
      "shadow": "#312e81",
      "specular": "#ffffff",
      "glow": "rgba(99, 102, 241, 0.6)",
      "textOnPrimary": "#ffffff"
    },
    "lusterType": "target-foil",
    "hallmarkText": "MT-278 · RECOIL SEPARATOR EVENT",
    "ores": [
      {
        "name": "Heavy-Ion Collision Reaction",
        "formula": "Actinoid target + Heavy ion projectile",
        "role": "Atom-by-atom synthesis"
      }
    ],
    "primaryExtraction": "Obtained by bombarding bismuth-209 with iron-58.",
    "majorProducers": [
      "JINR (Dubna)",
      "GSI (Darmstadt)",
      "RIKEN (Japan)",
      "LBNL (Berkeley)"
    ],
    "crustalAbundanceCategory": "synthetic (zero natural crustal abundance)",
    "commercialStatus": "synthetic-accelerator",
    "commercialStatusLabel": "Superheavy Accelerator Research (Non-Commercial)",
    "priceBenchmark": {
      "formattedPrice": "Non-commercial (Synthetic decay events)",
      "standardTradeUnit": "Target chamber recoil separator detection",
      "marketNote": "Indicative global commercial benchmark"
    }
  },
  {
    "number": 110,
    "symbol": "Ds",
    "name": "Darmstadtium",
    "occurrenceCategory": "particle-accelerator",
    "occurrenceCategoryLabel": "Heavy-Ion Accelerator Target Fusion",
    "visualDescription": "Synthesized in particle accelerators. Decays within fractions of a second to hours; single atoms identified through alpha-decay chains.",
    "specimenType": "target-chamber",
    "specimenLabel": "Accelerator Reaction Chamber (Darmstadtium)",
    "colors": {
      "primary": "#6366f1",
      "secondary": "#818cf8",
      "shadow": "#312e81",
      "specular": "#ffffff",
      "glow": "rgba(99, 102, 241, 0.6)",
      "textOnPrimary": "#ffffff"
    },
    "lusterType": "target-foil",
    "hallmarkText": "DS-281 · RECOIL SEPARATOR EVENT",
    "ores": [
      {
        "name": "Heavy-Ion Collision Reaction",
        "formula": "Actinoid target + Heavy ion projectile",
        "role": "Atom-by-atom synthesis"
      }
    ],
    "primaryExtraction": "Made by bombarding bismuth-209 with cobolt-59.",
    "majorProducers": [
      "JINR (Dubna)",
      "GSI (Darmstadt)",
      "RIKEN (Japan)",
      "LBNL (Berkeley)"
    ],
    "crustalAbundanceCategory": "synthetic (zero natural crustal abundance)",
    "commercialStatus": "synthetic-accelerator",
    "commercialStatusLabel": "Superheavy Accelerator Research (Non-Commercial)",
    "priceBenchmark": {
      "formattedPrice": "Non-commercial (Synthetic decay events)",
      "standardTradeUnit": "Target chamber recoil separator detection",
      "marketNote": "Indicative global commercial benchmark"
    }
  },
  {
    "number": 111,
    "symbol": "Rg",
    "name": "Roentgenium",
    "occurrenceCategory": "particle-accelerator",
    "occurrenceCategoryLabel": "Heavy-Ion Accelerator Target Fusion",
    "visualDescription": "Synthesized in particle accelerators. Decays within fractions of a second to hours; single atoms identified through alpha-decay chains.",
    "specimenType": "target-chamber",
    "specimenLabel": "Accelerator Reaction Chamber (Roentgenium)",
    "colors": {
      "primary": "#6366f1",
      "secondary": "#818cf8",
      "shadow": "#312e81",
      "specular": "#ffffff",
      "glow": "rgba(99, 102, 241, 0.6)",
      "textOnPrimary": "#ffffff"
    },
    "lusterType": "target-foil",
    "hallmarkText": "RG-282 · RECOIL SEPARATOR EVENT",
    "ores": [
      {
        "name": "Heavy-Ion Collision Reaction",
        "formula": "Actinoid target + Heavy ion projectile",
        "role": "Atom-by-atom synthesis"
      }
    ],
    "primaryExtraction": "Made by bombarding bismuth-209 with nickel-60.",
    "majorProducers": [
      "JINR (Dubna)",
      "GSI (Darmstadt)",
      "RIKEN (Japan)",
      "LBNL (Berkeley)"
    ],
    "crustalAbundanceCategory": "synthetic (zero natural crustal abundance)",
    "commercialStatus": "synthetic-accelerator",
    "commercialStatusLabel": "Superheavy Accelerator Research (Non-Commercial)",
    "priceBenchmark": {
      "formattedPrice": "Non-commercial (Synthetic decay events)",
      "standardTradeUnit": "Target chamber recoil separator detection",
      "marketNote": "Indicative global commercial benchmark"
    }
  },
  {
    "number": 112,
    "symbol": "Cn",
    "name": "Copernicium",
    "occurrenceCategory": "particle-accelerator",
    "occurrenceCategoryLabel": "Heavy-Ion Accelerator Target Fusion",
    "visualDescription": "Synthesized in particle accelerators. Decays within fractions of a second to hours; single atoms identified through alpha-decay chains.",
    "specimenType": "target-chamber",
    "specimenLabel": "Accelerator Reaction Chamber (Copernicium)",
    "colors": {
      "primary": "#6366f1",
      "secondary": "#818cf8",
      "shadow": "#312e81",
      "specular": "#ffffff",
      "glow": "rgba(99, 102, 241, 0.6)",
      "textOnPrimary": "#ffffff"
    },
    "lusterType": "target-foil",
    "hallmarkText": "CN-285 · RECOIL SEPARATOR EVENT",
    "ores": [
      {
        "name": "Heavy-Ion Collision Reaction",
        "formula": "Actinoid target + Heavy ion projectile",
        "role": "Atom-by-atom synthesis"
      }
    ],
    "primaryExtraction": "Made by bombarding lead-208 with zinc-70.",
    "majorProducers": [
      "JINR (Dubna)",
      "GSI (Darmstadt)",
      "RIKEN (Japan)",
      "LBNL (Berkeley)"
    ],
    "crustalAbundanceCategory": "synthetic (zero natural crustal abundance)",
    "commercialStatus": "synthetic-accelerator",
    "commercialStatusLabel": "Superheavy Accelerator Research (Non-Commercial)",
    "priceBenchmark": {
      "formattedPrice": "Non-commercial (Synthetic decay events)",
      "standardTradeUnit": "Target chamber recoil separator detection",
      "marketNote": "Indicative global commercial benchmark"
    }
  },
  {
    "number": 113,
    "symbol": "Nh",
    "name": "Nihonium",
    "occurrenceCategory": "particle-accelerator",
    "occurrenceCategoryLabel": "Heavy-Ion Accelerator Target Fusion",
    "visualDescription": "Synthesized in particle accelerators. Decays within fractions of a second to hours; single atoms identified through alpha-decay chains.",
    "specimenType": "target-chamber",
    "specimenLabel": "Accelerator Reaction Chamber (Nihonium)",
    "colors": {
      "primary": "#6366f1",
      "secondary": "#818cf8",
      "shadow": "#312e81",
      "specular": "#ffffff",
      "glow": "rgba(99, 102, 241, 0.6)",
      "textOnPrimary": "#ffffff"
    },
    "lusterType": "target-foil",
    "hallmarkText": "NH-286 · RECOIL SEPARATOR EVENT",
    "ores": [
      {
        "name": "Heavy-Ion Collision Reaction",
        "formula": "Actinoid target + Heavy ion projectile",
        "role": "Atom-by-atom synthesis"
      }
    ],
    "primaryExtraction": "Made by bombardng bismuth-209 with zinc-70.",
    "majorProducers": [
      "JINR (Dubna)",
      "GSI (Darmstadt)",
      "RIKEN (Japan)",
      "LBNL (Berkeley)"
    ],
    "crustalAbundanceCategory": "synthetic (zero natural crustal abundance)",
    "commercialStatus": "synthetic-accelerator",
    "commercialStatusLabel": "Superheavy Accelerator Research (Non-Commercial)",
    "priceBenchmark": {
      "formattedPrice": "Non-commercial (Synthetic decay events)",
      "standardTradeUnit": "Target chamber recoil separator detection",
      "marketNote": "Indicative global commercial benchmark"
    }
  },
  {
    "number": 114,
    "symbol": "Fl",
    "name": "Flerovium",
    "occurrenceCategory": "particle-accelerator",
    "occurrenceCategoryLabel": "Heavy-Ion Accelerator Target Fusion",
    "visualDescription": "Synthesized in particle accelerators. Decays within fractions of a second to hours; single atoms identified through alpha-decay chains.",
    "specimenType": "target-chamber",
    "specimenLabel": "Accelerator Reaction Chamber (Flerovium)",
    "colors": {
      "primary": "#6366f1",
      "secondary": "#818cf8",
      "shadow": "#312e81",
      "specular": "#ffffff",
      "glow": "rgba(99, 102, 241, 0.6)",
      "textOnPrimary": "#ffffff"
    },
    "lusterType": "target-foil",
    "hallmarkText": "FL-289 · RECOIL SEPARATOR EVENT",
    "ores": [
      {
        "name": "Heavy-Ion Collision Reaction",
        "formula": "Actinoid target + Heavy ion projectile",
        "role": "Atom-by-atom synthesis"
      }
    ],
    "primaryExtraction": "Made by bombarding plutonium-244 with calcium-48.",
    "majorProducers": [
      "JINR (Dubna)",
      "GSI (Darmstadt)",
      "RIKEN (Japan)",
      "LBNL (Berkeley)"
    ],
    "crustalAbundanceCategory": "synthetic (zero natural crustal abundance)",
    "commercialStatus": "synthetic-accelerator",
    "commercialStatusLabel": "Superheavy Accelerator Research (Non-Commercial)",
    "priceBenchmark": {
      "formattedPrice": "Non-commercial (Synthetic decay events)",
      "standardTradeUnit": "Target chamber recoil separator detection",
      "marketNote": "Indicative global commercial benchmark"
    }
  },
  {
    "number": 115,
    "symbol": "Mc",
    "name": "Moscovium",
    "occurrenceCategory": "particle-accelerator",
    "occurrenceCategoryLabel": "Heavy-Ion Accelerator Target Fusion",
    "visualDescription": "Synthesized in particle accelerators. Decays within fractions of a second to hours; single atoms identified through alpha-decay chains.",
    "specimenType": "target-chamber",
    "specimenLabel": "Accelerator Reaction Chamber (Moscovium)",
    "colors": {
      "primary": "#6366f1",
      "secondary": "#818cf8",
      "shadow": "#312e81",
      "specular": "#ffffff",
      "glow": "rgba(99, 102, 241, 0.6)",
      "textOnPrimary": "#ffffff"
    },
    "lusterType": "target-foil",
    "hallmarkText": "MC-288 · RECOIL SEPARATOR EVENT",
    "ores": [
      {
        "name": "Heavy-Ion Collision Reaction",
        "formula": "Actinoid target + Heavy ion projectile",
        "role": "Atom-by-atom synthesis"
      }
    ],
    "primaryExtraction": "Made by bombarding americium-243 with calcium-48.",
    "majorProducers": [
      "JINR (Dubna)",
      "GSI (Darmstadt)",
      "RIKEN (Japan)",
      "LBNL (Berkeley)"
    ],
    "crustalAbundanceCategory": "synthetic (zero natural crustal abundance)",
    "commercialStatus": "synthetic-accelerator",
    "commercialStatusLabel": "Superheavy Accelerator Research (Non-Commercial)",
    "priceBenchmark": {
      "formattedPrice": "Non-commercial (Synthetic decay events)",
      "standardTradeUnit": "Target chamber recoil separator detection",
      "marketNote": "Indicative global commercial benchmark"
    }
  },
  {
    "number": 116,
    "symbol": "Lv",
    "name": "Livermorium",
    "occurrenceCategory": "particle-accelerator",
    "occurrenceCategoryLabel": "Heavy-Ion Accelerator Target Fusion",
    "visualDescription": "Synthesized in particle accelerators. Decays within fractions of a second to hours; single atoms identified through alpha-decay chains.",
    "specimenType": "target-chamber",
    "specimenLabel": "Accelerator Reaction Chamber (Livermorium)",
    "colors": {
      "primary": "#6366f1",
      "secondary": "#818cf8",
      "shadow": "#312e81",
      "specular": "#ffffff",
      "glow": "rgba(99, 102, 241, 0.6)",
      "textOnPrimary": "#ffffff"
    },
    "lusterType": "target-foil",
    "hallmarkText": "LV-293 · RECOIL SEPARATOR EVENT",
    "ores": [
      {
        "name": "Heavy-Ion Collision Reaction",
        "formula": "Actinoid target + Heavy ion projectile",
        "role": "Atom-by-atom synthesis"
      }
    ],
    "primaryExtraction": "Made by bombardng curium-248 with calcium-48.",
    "majorProducers": [
      "JINR (Dubna)",
      "GSI (Darmstadt)",
      "RIKEN (Japan)",
      "LBNL (Berkeley)"
    ],
    "crustalAbundanceCategory": "synthetic (zero natural crustal abundance)",
    "commercialStatus": "synthetic-accelerator",
    "commercialStatusLabel": "Superheavy Accelerator Research (Non-Commercial)",
    "priceBenchmark": {
      "formattedPrice": "Non-commercial (Synthetic decay events)",
      "standardTradeUnit": "Target chamber recoil separator detection",
      "marketNote": "Indicative global commercial benchmark"
    }
  },
  {
    "number": 117,
    "symbol": "Ts",
    "name": "Tennessine",
    "occurrenceCategory": "particle-accelerator",
    "occurrenceCategoryLabel": "Heavy-Ion Accelerator Target Fusion",
    "visualDescription": "Synthesized in particle accelerators. Decays within fractions of a second to hours; single atoms identified through alpha-decay chains.",
    "specimenType": "target-chamber",
    "specimenLabel": "Accelerator Reaction Chamber (Tennessine)",
    "colors": {
      "primary": "#6366f1",
      "secondary": "#818cf8",
      "shadow": "#312e81",
      "specular": "#ffffff",
      "glow": "rgba(99, 102, 241, 0.6)",
      "textOnPrimary": "#ffffff"
    },
    "lusterType": "target-foil",
    "hallmarkText": "TS-294 · RECOIL SEPARATOR EVENT",
    "ores": [
      {
        "name": "Heavy-Ion Collision Reaction",
        "formula": "Actinoid target + Heavy ion projectile",
        "role": "Atom-by-atom synthesis"
      }
    ],
    "primaryExtraction": "Made by bombarding berkelium-249 with calcium-48.",
    "majorProducers": [
      "JINR (Dubna)",
      "GSI (Darmstadt)",
      "RIKEN (Japan)",
      "LBNL (Berkeley)"
    ],
    "crustalAbundanceCategory": "synthetic (zero natural crustal abundance)",
    "commercialStatus": "synthetic-accelerator",
    "commercialStatusLabel": "Superheavy Accelerator Research (Non-Commercial)",
    "priceBenchmark": {
      "formattedPrice": "Non-commercial (Synthetic decay events)",
      "standardTradeUnit": "Target chamber recoil separator detection",
      "marketNote": "Indicative global commercial benchmark"
    }
  },
  {
    "number": 118,
    "symbol": "Og",
    "name": "Oganesson",
    "occurrenceCategory": "particle-accelerator",
    "occurrenceCategoryLabel": "Heavy-Ion Cyclotron Fusion Reaction (Single Atoms)",
    "visualDescription": "Superheavy element 118. Predicted to possess a relativistic smeared electron cloud behaving as a semiconducting or metallic solid at room temperature.",
    "specimenType": "target-chamber",
    "specimenLabel": "Heavy-Ion Particle Accelerator Target Chamber",
    "colors": {
      "primary": "#6366f1",
      "secondary": "#a855f7",
      "shadow": "#312e81",
      "specular": "#ffffff",
      "glow": "rgba(99, 102, 241, 0.8)",
      "textOnPrimary": "#ffffff"
    },
    "lusterType": "target-foil",
    "hallmarkText": "OG-294 · COLLISION EVENT IDENTIFIED",
    "ores": [
      {
        "name": "Accelerator Fusion Target",
        "formula": "Cf-249(Ca-48, 3n)Og-294",
        "role": "Synthesized atom-by-atom in heavy-ion cyclotrons"
      }
    ],
    "primaryExtraction": "Bombarding californium-249 targets with a 245 MeV beam of calcium-48 ions inside the Dubna gas-filled recoil separator",
    "majorProducers": [
      "Joint Institute for Nuclear Research (JINR, Dubna) & LLNL"
    ],
    "crustalAbundanceCategory": "synthetic (zero natural crustal abundance)",
    "commercialStatus": "synthetic-accelerator",
    "commercialStatusLabel": "Non-Commercial Particle Accelerator Research (Priceless)",
    "priceBenchmark": {
      "formattedPrice": "Non-commercial (Only 5-6 atoms ever detected)",
      "standardTradeUnit": "Individual decay chain detection events",
      "marketNote": "IUPAC / Joint Working Party discovery verification record"
    }
  }
] as const

const byNumber = new Map(ELEMENT_SPECIMENS.map((s) => [s.number, s]))
const bySymbol = new Map(ELEMENT_SPECIMENS.map((s) => [s.symbol.toLowerCase(), s]))

export function getElementSpecimen(numberOrSymbol: number | string): ElementSpecimen | undefined {
  if (typeof numberOrSymbol === 'number') {
    return byNumber.get(numberOrSymbol)
  }
  return bySymbol.get(numberOrSymbol.toLowerCase())
}
