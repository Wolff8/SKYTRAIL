export type AircraftCategory =
  | 'GA'
  | 'BIZJET'
  | 'TURBOPROP'
  | 'NARROWBODY'
  | 'WIDEBODY'
  | 'MIL_FIGHTER'
  | 'MIL_TRANSPORT'
  | 'MIL_SUPPORT'
  | 'HELI'
  | 'UAV'
  | 'RAIL'
  | 'BUS'
  | 'SPACE';

export type SilhouetteId =
  | 'cessna-high'
  | 'piper-low'
  | 'diamond-twin'
  | 'cirrus'
  | 'pilatus-pc12'
  | 'cessna-citation'
  | 'gulfstream-global'
  | 'atr-turboprop'
  | 'dash8'
  | 'a319'
  | 'a320'
  | 'a321'
  | 'a330'
  | 'a350'
  | 'a380'
  | 'b737'
  | 'b747'
  | 'b757-767'
  | 'b777-787'
  | 'embraer'
  | 'crj'
  | 'a400m'
  | 'c130'
  | 'c17'
  | 'awacs'
  | 'tanker'
  | 'eurofighter'
  | 'f16'
  | 'f18'
  | 'f35'
  | 'f15'
  | 'heli-light'
  | 'heli-uh60'
  | 'heli-ch47'
  | 'heli-ah64'
  | 'drone-mq9'
  | 'train-sz'
  | 'train-ics'
  | 'train-flirt'
  | 'train-desiro'
  | 'train-dmu'
  | 'train-ec'
  | 'bus-ijpp'
  | 'bus-coach'
  | 'bus-flixbus'
  | 'fire-truck'
  | 'fire-gvc'
  | 'fire-alc'
  | 'fire-gvm'
  | 'fire-unit'
  | 'fire-alert'
  | 'glider-ogn'
  | 'concorde'
  | 'sr71'
  | 'santa-sleigh'
  | 'ufo-saucer'
  | 'edge540'
  | 'space-iss'
  | 'sat-css'
  | 'sat-hst'
  | 'sat-weather'
  | 'sat-gnss'
  | 'sat-cubesat'
  | 'sat-starlink'
  | 'sat-rocket'
  | 'balloon-sonde'
  | 'sensor-lora'
  | 'acars-signal'
  | 'bulletin-wx'
  | 'generic-jet';

export interface AircraftSpec {
  icao: string;
  aliases?: string[];
  name: string;
  manufacturer: string;
  category: AircraftCategory;
  categorySl: string;
  silhouette: SilhouetteId;
  wingspanM: number;
  lengthM: number;
  cruiseKmh: number;
  ceilingM: number;
  capacity: string;
  note?: string;
}

export const CATEGORY_LABELS_SL: Record<AircraftCategory | 'ALL', string> = {
  ALL: 'Vsi tipi',
  GA: 'Športna / GA',
  BIZJET: 'Poslovni jeti',
  TURBOPROP: 'Turboprop',
  NARROWBODY: 'Ozkotrupna',
  WIDEBODY: 'Širokotrupna',
  MIL_FIGHTER: 'Vojaški lovci',
  MIL_TRANSPORT: 'Vojaški transport',
  MIL_SUPPORT: 'Tanker / AWACS',
  HELI: 'Helikopterji',
  UAV: 'Brezpilotna',
  RAIL: 'Vlaki',
  BUS: 'Avtobusi',
  SPACE: 'Vesolje',
};

export const AIRCRAFT_DATABASE: AircraftSpec[] = [
  // General Aviation (Cessna, Piper, Diamond, Cirrus, Pilatus)
  {
    icao: 'C172',
    aliases: ['C170', 'C175', 'C177', 'C150', 'C152', 'C182', 'C206', 'C210'],
    name: 'Cessna 172 Skyhawk',
    manufacturer: 'Cessna',
    category: 'GA',
    categorySl: 'Športno / GA',
    silhouette: 'cessna-high',
    wingspanM: 11.0,
    lengthM: 8.3,
    cruiseKmh: 226,
    ceilingM: 4265,
    capacity: '4 sedeži',
    note: 'Visokokrilno šolsko in turistično letalo',
  },
  {
    icao: 'GLID',
    aliases: ['GLIDER', 'ASK21', 'DG80', 'DG10', 'LS8', 'LS4', 'DUOD', 'ARCUS', 'ASW2', 'AS33', 'JS3', 'SZD', 'VENT', 'DISC'],
    name: 'Jadralno letalo (OGN / FLARM)',
    manufacturer: 'Sailplane',
    category: 'GA',
    categorySl: 'Jadralno letalo',
    silhouette: 'glider-ogn',
    wingspanM: 18.0,
    lengthM: 7.1,
    cruiseKmh: 145,
    ceilingM: 5500,
    capacity: '1–2 sedeža',
    note: 'Visokorazmerna krila za jadranje v termiki',
  },
  {
    icao: 'CONC',
    name: 'Aérospatiale/BAC Concorde',
    manufacturer: 'Aérospatiale / BAC',
    category: 'WIDEBODY',
    categorySl: 'Nadzvočni Easter Egg',
    silhouette: 'concorde',
    wingspanM: 25.6,
    lengthM: 61.7,
    cruiseKmh: 2179,
    ceilingM: 18300,
    capacity: '100 potnikov',
    note: 'Legendarni nadzvočni potniški delta-wing (Mach 2,04)',
  },
  {
    icao: 'SR71',
    name: 'Lockheed SR-71 Blackbird',
    manufacturer: 'Lockheed Skunk Works',
    category: 'MIL_SUPPORT',
    categorySl: 'Nadzvočni Easter Egg',
    silhouette: 'sr71',
    wingspanM: 16.9,
    lengthM: 32.7,
    cruiseKmh: 3540,
    ceilingM: 25900,
    capacity: '2 člana posadke',
    note: 'Titanovo izvidniško letalo Mach 3,2+',
  },
  {
    icao: 'E540',
    aliases: ['EDGE', 'EA30'],
    name: 'Zivko Edge 540 (Akrobatsko)',
    manufacturer: 'Zivko Aeronautics',
    category: 'GA',
    categorySl: 'Akrobatski Easter Egg',
    silhouette: 'edge540',
    wingspanM: 7.4,
    lengthM: 6.3,
    cruiseKmh: 426,
    ceilingM: 5000,
    capacity: '1 pilot',
    note: 'Dirkalno akrobatsko letalo (+/-12 G)',
  },
  {
    icao: 'SZ310',
    aliases: ['ICS'],
    name: 'SŽ 310 Pendolino (ICS)',
    manufacturer: 'Fiat Ferroviaria / Alstom',
    category: 'RAIL',
    categorySl: 'Hitri vlak ICS',
    silhouette: 'train-ics',
    wingspanM: 2.8,
    lengthM: 81.2,
    cruiseKmh: 160,
    ceilingM: 0,
    capacity: '164 sedežev',
    note: 'Nagibni hitri vlak InterCity Slovenija',
  },
  {
    icao: 'SZ510',
    aliases: ['FLIRT', 'LPV', 'LP', 'RG'],
    name: 'SŽ 510/610 Stadler FLIRT',
    manufacturer: 'Stadler Rail',
    category: 'RAIL',
    categorySl: 'Potniški vlak',
    silhouette: 'train-flirt',
    wingspanM: 2.9,
    lengthM: 74.0,
    cruiseKmh: 160,
    ceilingM: 0,
    capacity: '235 sedežev',
    note: 'Nizkopodna moderna garnitura SŽ',
  },
  {
    icao: 'SZ541',
    aliases: ['EC', 'IC', 'MV', 'EN'],
    name: 'SŽ 541 Taurus + EuroCity',
    manufacturer: 'Siemens Mobility',
    category: 'RAIL',
    categorySl: 'Mednarodni vlak',
    silhouette: 'train-ec',
    wingspanM: 2.95,
    lengthM: 152.0,
    cruiseKmh: 160,
    ceilingM: 0,
    capacity: '320+ sedežev',
    note: 'Večsistemska lokomotiva Živa s potniškimi vagoni',
  },
  {
    icao: 'GVC',
    aliases: ['AC', 'GVC16', 'GVC24'],
    name: 'Gasilska cisterna GVC / AC',
    manufacturer: 'MAN / Rosenbauer / Ziegler',
    category: 'BUS',
    categorySl: 'Gasilsko vozilo',
    silhouette: 'fire-gvc',
    wingspanM: 2.55,
    lengthM: 8.6,
    cruiseKmh: 100,
    ceilingM: 0,
    capacity: '2.500–6.000 L vode',
    note: 'Težko gasilsko vozilo s cisterno in črpalko',
  },
  {
    icao: 'ALC',
    aliases: ['AL', 'LESTEV', 'ALK'],
    name: 'Gasilska avtolestev ALC',
    manufacturer: 'Magirus / Metz / Rosenbauer',
    category: 'BUS',
    categorySl: 'Gasilska avtolestev',
    silhouette: 'fire-alc',
    wingspanM: 2.55,
    lengthM: 10.2,
    cruiseKmh: 95,
    ceilingM: 0,
    capacity: '30–42 m doseg',
    note: 'Vrtljiva hidravlična lestev za reševanje z višin',
  },
  {
    icao: 'GVM',
    aliases: ['PV1', 'GV1', 'KOMB'],
    name: 'Poveljniško / moštveno vozilo GVM',
    manufacturer: 'Mercedes Sprinter / VW Crafter',
    category: 'BUS',
    categorySl: 'Gasilsko vozilo',
    silhouette: 'fire-gvm',
    wingspanM: 2.05,
    lengthM: 5.9,
    cruiseKmh: 130,
    ceilingM: 0,
    capacity: '8+1 gasilcev',
    note: 'Hitro poveljniško in moštveno vozilo',
  },
  {
    icao: 'C208',
    aliases: ['C208B'],
    name: 'Cessna 208 Caravan',
    manufacturer: 'Cessna',
    category: 'TURBOPROP',
    categorySl: 'Turboprop',
    silhouette: 'cessna-high',
    wingspanM: 15.9,
    lengthM: 12.7,
    cruiseKmh: 344,
    ceilingM: 7620,
    capacity: '9–14 potnikov',
    note: 'Robusten enomotorni turbopropelerski transportnik',
  },
  {
    icao: 'PA28',
    aliases: ['P28A', 'P28R', 'P28T', 'P28U', 'PA32', 'P32R', 'PA34', 'PA44', 'PA46', 'PA18'],
    name: 'Piper PA-28 Cherokee / Archer',
    manufacturer: 'Piper',
    category: 'GA',
    categorySl: 'Športno / GA',
    silhouette: 'piper-low',
    wingspanM: 10.8,
    lengthM: 7.3,
    cruiseKmh: 237,
    ceilingM: 4300,
    capacity: '4 sedeži',
    note: 'Nizkokrilno športno letalo s klasičnim profilom',
  },
  {
    icao: 'DA42',
    aliases: ['DA40', 'DA62', 'DA20', 'DV20'],
    name: 'Diamond DA42 Twin Star',
    manufacturer: 'Diamond Aircraft',
    category: 'GA',
    categorySl: 'Športno / GA',
    silhouette: 'diamond-twin',
    wingspanM: 13.4,
    lengthM: 8.6,
    cruiseKmh: 365,
    ceilingM: 5486,
    capacity: '4 sedeži',
    note: 'Kompozitni dvomotorc z visokim T-repom',
  },
  {
    icao: 'SR22',
    aliases: ['SR20', 'S22T'],
    name: 'Cirrus SR22 GTS',
    manufacturer: 'Cirrus Aircraft',
    category: 'GA',
    categorySl: 'Športno / GA',
    silhouette: 'cirrus',
    wingspanM: 11.7,
    lengthM: 7.9,
    cruiseKmh: 339,
    ceilingM: 5334,
    capacity: '4–5 sedežev',
    note: 'Hitro nizkokrilno letalo z reševalnim padalom CAPS',
  },
  {
    icao: 'PC12',
    aliases: ['TBM7', 'TBM8', 'TBM9'],
    name: 'Pilatus PC-12',
    manufacturer: 'Pilatus Aircraft',
    category: 'TURBOPROP',
    categorySl: 'Turboprop',
    silhouette: 'pilatus-pc12',
    wingspanM: 16.3,
    lengthM: 14.4,
    cruiseKmh: 528,
    ceilingM: 9144,
    capacity: '6–9 potnikov',
    note: 'Švicarski enomotorni poslovni in reševalni turboprop',
  },

  // Business Jets
  {
    icao: 'C55B',
    aliases: ['C550', 'C510', 'C525', 'C25A', 'C25B', 'C25C', 'C560', 'C56X', 'C680', 'C68A', 'C750'],
    name: 'Cessna Citation Bravo / CJ',
    manufacturer: 'Cessna',
    category: 'BIZJET',
    categorySl: 'Poslovni jet',
    silhouette: 'cessna-citation',
    wingspanM: 15.9,
    lengthM: 14.4,
    cruiseKmh: 743,
    ceilingM: 13716,
    capacity: '7–9 potnikov',
    note: 'Priljubljen dvomotorni poslovni reaktivec',
  },
  {
    icao: 'GLF6',
    aliases: ['GLF4', 'GLF5', 'GLEX', 'GL5T', 'GL7T', 'G550', 'G650', 'CL30', 'CL35', 'CL60', 'FA7X', 'FA8X', 'F900', 'F2TH', 'LJ45', 'LJ60', 'LJ75', 'E55P', 'E50P', 'PC24'],
    name: 'Gulfstream G650 / Global Express',
    manufacturer: 'Gulfstream / Bombardier',
    category: 'BIZJET',
    categorySl: 'Poslovni jet',
    silhouette: 'gulfstream-global',
    wingspanM: 30.4,
    lengthM: 30.4,
    cruiseKmh: 956,
    ceilingM: 15545,
    capacity: '12–18 potnikov',
    note: 'Medcelinski poslovni jet z izrazitim T-repom',
  },

  // Regional Turboprops & Jets
  {
    icao: 'AT76',
    aliases: ['AT72', 'AT75', 'AT43', 'AT45', 'AT46'],
    name: 'ATR 72-600',
    manufacturer: 'ATR',
    category: 'TURBOPROP',
    categorySl: 'Turboprop',
    silhouette: 'atr-turboprop',
    wingspanM: 27.1,
    lengthM: 27.2,
    cruiseKmh: 510,
    ceilingM: 7620,
    capacity: '70–78 potnikov',
    note: 'Visokokrilni regionalni dvomotorni turboprop',
  },
  {
    icao: 'DH8D',
    aliases: ['DH8A', 'DH8B', 'DH8C'],
    name: 'Dash 8 Q400',
    manufacturer: 'De Havilland Canada',
    category: 'TURBOPROP',
    categorySl: 'Turboprop',
    silhouette: 'dash8',
    wingspanM: 28.4,
    lengthM: 32.8,
    cruiseKmh: 667,
    ceilingM: 7620,
    capacity: '78–90 potnikov',
    note: 'Hitri podaljšani regionalni turboprop',
  },
  {
    icao: 'E195',
    aliases: ['E170', 'E175', 'E190', 'E290', 'E295', 'BCS1', 'BCS3'],
    name: 'Embraer E195 / E2',
    manufacturer: 'Embraer',
    category: 'NARROWBODY',
    categorySl: 'Ozkotrupno potniško',
    silhouette: 'embraer',
    wingspanM: 28.7,
    lengthM: 38.7,
    cruiseKmh: 871,
    ceilingM: 12500,
    capacity: '116–146 potnikov',
    note: 'Sodobno regionalno letalo z elegantnim nosom',
  },
  {
    icao: 'CRJ9',
    aliases: ['CRJ2', 'CRJ7', 'CRJX', 'CRJ1'],
    name: 'Bombardier CRJ-900',
    manufacturer: 'Bombardier',
    category: 'NARROWBODY',
    categorySl: 'Ozkotrupno potniško',
    silhouette: 'crj',
    wingspanM: 24.9,
    lengthM: 36.4,
    cruiseKmh: 871,
    ceilingM: 12497,
    capacity: '76–90 potnikov',
    note: 'ZADNJI par motorjev in izrazit T-rep',
  },

  // Airbus Commercial Family
  {
    icao: 'A319',
    aliases: ['A318', 'A19N'],
    name: 'Airbus A319',
    manufacturer: 'Airbus',
    category: 'NARROWBODY',
    categorySl: 'Ozkotrupno potniško',
    silhouette: 'a319',
    wingspanM: 35.8,
    lengthM: 33.8,
    cruiseKmh: 840,
    ceilingM: 12100,
    capacity: '124–156 potnikov',
    note: 'Kompaktna različica družine A320',
  },
  {
    icao: 'A320',
    aliases: ['A20N'],
    name: 'Airbus A320 / A320neo',
    manufacturer: 'Airbus',
    category: 'NARROWBODY',
    categorySl: 'Ozkotrupno potniško',
    silhouette: 'a320',
    wingspanM: 35.8,
    lengthM: 37.6,
    cruiseKmh: 840,
    ceilingM: 12100,
    capacity: '150–186 potnikov',
    note: 'Najbolj razširjeno evropsko potniško letalo',
  },
  {
    icao: 'A321',
    aliases: ['A21N'],
    name: 'Airbus A321 / A321neo',
    manufacturer: 'Airbus',
    category: 'NARROWBODY',
    categorySl: 'Ozkotrupno potniško',
    silhouette: 'a321',
    wingspanM: 35.8,
    lengthM: 44.5,
    cruiseKmh: 840,
    ceilingM: 12100,
    capacity: '185–244 potnikov',
    note: 'Podaljšan trup z dodatnimi izhodi in sharkleti',
  },
  {
    icao: 'A333',
    aliases: ['A332', 'A338', 'A339', 'A342', 'A343', 'A345', 'A346'],
    name: 'Airbus A330-300 / neo',
    manufacturer: 'Airbus',
    category: 'WIDEBODY',
    categorySl: 'Širokotrupno potniško',
    silhouette: 'a330',
    wingspanM: 60.3,
    lengthM: 63.7,
    cruiseKmh: 871,
    ceilingM: 12500,
    capacity: '250–335 potnikov',
    note: 'Dvomotorno širokotrupno medcelinsko letalo',
  },
  {
    icao: 'A359',
    aliases: ['A35K', 'A350'],
    name: 'Airbus A350-900 XWB',
    manufacturer: 'Airbus',
    category: 'WIDEBODY',
    categorySl: 'Širokotrupno potniško',
    silhouette: 'a350',
    wingspanM: 64.8,
    lengthM: 66.8,
    cruiseKmh: 903,
    ceilingM: 13100,
    capacity: '300–350 potnikov',
    note: 'Kompozitno širokotrupno letalo z ukrivljenimi zaključki kril',
  },
  {
    icao: 'A388',
    aliases: ['A380'],
    name: 'Airbus A380-800',
    manufacturer: 'Airbus',
    category: 'WIDEBODY',
    categorySl: 'Širokotrupno potniško',
    silhouette: 'a380',
    wingspanM: 79.8,
    lengthM: 72.7,
    cruiseKmh: 903,
    ceilingM: 13100,
    capacity: '525–853 potnikov',
    note: 'Dvokrovni štirimotorni velikan neba',
  },

  // Boeing Commercial Family
  {
    icao: 'B738',
    aliases: ['B733', 'B734', 'B735', 'B736', 'B737', 'B739', 'B38M', 'B39M', 'B37M', 'B3XM'],
    name: 'Boeing 737-800 / MAX 8',
    manufacturer: 'Boeing',
    category: 'NARROWBODY',
    categorySl: 'Ozkotrupno potniško',
    silhouette: 'b737',
    wingspanM: 35.8,
    lengthM: 39.5,
    cruiseKmh: 842,
    ceilingM: 12500,
    capacity: '162–189 potnikov',
    note: 'Prepoznaven špičast nos in dvodelni scimitar winglet',
  },
  {
    icao: 'B752',
    aliases: ['B753', 'B762', 'B763', 'B764'],
    name: 'Boeing 757 / 767',
    manufacturer: 'Boeing',
    category: 'NARROWBODY',
    categorySl: 'Ozkotrupno potniško',
    silhouette: 'b757-767',
    wingspanM: 38.1,
    lengthM: 47.3,
    cruiseKmh: 850,
    ceilingM: 12800,
    capacity: '200–243 potnikov',
    note: 'Vitko dolgoprogaško letalo z visokim podvozjem',
  },
  {
    icao: 'B77W',
    aliases: ['B772', 'B773', 'B77L', 'B788', 'B789', 'B78X'],
    name: 'Boeing 777 / 787 Dreamliner',
    manufacturer: 'Boeing',
    category: 'WIDEBODY',
    categorySl: 'Širokotrupno potniško',
    silhouette: 'b777-787',
    wingspanM: 64.8,
    lengthM: 73.9,
    cruiseKmh: 905,
    ceilingM: 13100,
    capacity: '296–396 potnikov',
    note: 'Masivni motorji z nazobčanim robom in elegantno zavita krila',
  },
  {
    icao: 'B744',
    aliases: ['B748', 'B742', 'B743', 'B74F'],
    name: 'Boeing 747-400 / 747-8',
    manufacturer: 'Boeing',
    category: 'WIDEBODY',
    categorySl: 'Širokotrupno potniško',
    silhouette: 'b747',
    wingspanM: 68.4,
    lengthM: 76.3,
    cruiseKmh: 917,
    ceilingM: 13700,
    capacity: '410–467 potnikov',
    note: 'Ikonična zgornja grba in štirje motorji',
  },

  // Military Transport & Support
  {
    icao: 'A400',
    aliases: ['A400M'],
    name: 'Airbus A400M Atlas',
    manufacturer: 'Airbus Defence',
    category: 'MIL_TRANSPORT',
    categorySl: 'Vojaški transport',
    silhouette: 'a400m',
    wingspanM: 42.4,
    lengthM: 45.1,
    cruiseKmh: 780,
    ceilingM: 12200,
    capacity: '37 t tovora · 116 vojakov',
    note: 'Štirimotorni taktično-strateški vojaški transportnik s T-repom',
  },
  {
    icao: 'C130',
    aliases: ['C30J', 'C130J', 'L100', 'C160', 'C295', 'CN35'],
    name: 'Lockheed C-130J Hercules',
    manufacturer: 'Lockheed Martin',
    category: 'MIL_TRANSPORT',
    categorySl: 'Vojaški transport',
    silhouette: 'c130',
    wingspanM: 40.4,
    lengthM: 34.4,
    cruiseKmh: 671,
    ceilingM: 12300,
    capacity: '20 t tovora · 92 vojakov',
    note: 'Legendarni štirimotorni taktični transportnik',
  },
  {
    icao: 'C17',
    aliases: ['C5M', 'C5', 'A124', 'IL76', 'AN12'],
    name: 'Boeing C-17 Globemaster III',
    manufacturer: 'Boeing Defense',
    category: 'MIL_TRANSPORT',
    categorySl: 'Vojaški transport',
    silhouette: 'c17',
    wingspanM: 51.8,
    lengthM: 53.0,
    cruiseKmh: 830,
    ceilingM: 13716,
    capacity: '77,5 t tovora',
    note: 'Težki strateški reaktivni transportnik s T-repom',
  },
  {
    icao: 'E3CF',
    aliases: ['E3TF', 'E3', 'E737', 'B737W'],
    name: 'Boeing E-3A Sentry (AWACS)',
    manufacturer: 'NATO / Boeing',
    category: 'MIL_SUPPORT',
    categorySl: 'Tanker / AWACS',
    silhouette: 'awacs',
    wingspanM: 44.4,
    lengthM: 46.6,
    cruiseKmh: 855,
    ceilingM: 12500,
    capacity: 'Radarski krožnik 9,1 m',
    note: 'Zračno radarsko poveljniško in nadzorno letalo',
  },
  {
    icao: 'K35R',
    aliases: ['KC10', 'KC46', 'MRTT', 'A332M', 'KDC10'],
    name: 'KC-135R / A330 MRTT Tanker',
    manufacturer: 'Boeing / Airbus Defence',
    category: 'MIL_SUPPORT',
    categorySl: 'Tanker / AWACS',
    silhouette: 'tanker',
    wingspanM: 39.9,
    lengthM: 41.5,
    cruiseKmh: 853,
    ceilingM: 15200,
    capacity: '90 t goriva za dolivanje',
    note: 'Letalo za dolivanje goriva v zraku s teleskopsko cevjo',
  },

  // Military Fighters
  {
    icao: 'EUFI',
    aliases: ['TYPH', 'RFAL', 'SB39', 'JAS39', 'GRIP'],
    name: 'Eurofighter Typhoon',
    manufacturer: 'Airbus / BAE / Leonardo',
    category: 'MIL_FIGHTER',
    categorySl: 'Vojaški lovec',
    silhouette: 'eurofighter',
    wingspanM: 11.0,
    lengthM: 16.0,
    cruiseKmh: 2495,
    ceilingM: 19812,
    capacity: '1 pilot · Mach 2,0',
    note: 'Delta krilo s prednjimi kanardi za izjemno okretnost',
  },
  {
    icao: 'F16',
    aliases: ['F16C', 'F16D', 'F16A'],
    name: 'F-16 Fighting Falcon',
    manufacturer: 'Lockheed Martin',
    category: 'MIL_FIGHTER',
    categorySl: 'Vojaški lovec',
    silhouette: 'f16',
    wingspanM: 10.0,
    lengthM: 15.1,
    cruiseKmh: 2120,
    ceilingM: 15240,
    capacity: '1–2 pilota · Mach 2,0',
    note: 'Enomotorni večnamenski lovec z mehurjasto kabino',
  },
  {
    icao: 'F18S',
    aliases: ['F18H', 'FA18', 'F18E', 'F18F'],
    name: 'F/A-18 Super Hornet',
    manufacturer: 'Boeing Defense',
    category: 'MIL_FIGHTER',
    categorySl: 'Vojaški lovec',
    silhouette: 'f18',
    wingspanM: 13.6,
    lengthM: 18.3,
    cruiseKmh: 1915,
    ceilingM: 15000,
    capacity: '1–2 pilota · Mach 1,6',
    note: 'Dvojni nagnjeni smerni stabilizatorji',
  },
  {
    icao: 'F35',
    aliases: ['F35A', 'F35B', 'F35C', 'F22'],
    name: 'F-35 Lightning II',
    manufacturer: 'Lockheed Martin',
    category: 'MIL_FIGHTER',
    categorySl: 'Vojaški lovec',
    silhouette: 'f35',
    wingspanM: 10.7,
    lengthM: 15.7,
    cruiseKmh: 1960,
    ceilingM: 15200,
    capacity: '1 pilot · Stealth 5. gen.',
    note: 'Radarsko slabo opazen lovec pete generacije',
  },
  {
    icao: 'F15',
    aliases: ['F15E', 'F15C', 'TORN', 'SU27', 'MG29'],
    name: 'F-15E Strike Eagle',
    manufacturer: 'Boeing Defense',
    category: 'MIL_FIGHTER',
    categorySl: 'Vojaški lovec',
    silhouette: 'f15',
    wingspanM: 13.1,
    lengthM: 19.4,
    cruiseKmh: 2655,
    ceilingM: 18200,
    capacity: '2 pilota · Mach 2,5',
    note: 'Težki dvomotorni lovec za premoč v zraku',
  },

  // Helicopters
  {
    icao: 'EC35',
    aliases: ['EC45', 'H135', 'H145', 'EC20', 'AS50', 'AS55', 'R44', 'R22', 'R66', 'B06', 'B407', 'B429', 'AW39', 'A139', 'A109'],
    name: 'Airbus H135 / H145 (EC135)',
    manufacturer: 'Airbus Helicopters',
    category: 'HELI',
    categorySl: 'Helikopter',
    silhouette: 'heli-light',
    wingspanM: 10.2,
    lengthM: 12.2,
    cruiseKmh: 254,
    ceilingM: 6096,
    capacity: '6–8 potnikov · HNMP/Policija',
    note: 'Zaprto repno krilce Fenestron za tiho delovanje',
  },
  {
    icao: 'H60',
    aliases: ['UH60', 'S70', 'SH60', 'NH90', 'AS32', 'EC25', 'H225', 'MI8', 'MI17'],
    name: 'UH-60 Black Hawk / Cougar',
    manufacturer: 'Sikorsky / Airbus',
    category: 'HELI',
    categorySl: 'Helikopter',
    silhouette: 'heli-uh60',
    wingspanM: 16.4,
    lengthM: 19.8,
    cruiseKmh: 282,
    ceilingM: 5790,
    capacity: '11–16 vojakov',
    note: 'Večnamenski vojaški transportno-reševalni helikopter',
  },
  {
    icao: 'H47',
    aliases: ['CH47', 'MH47'],
    name: 'CH-47 Chinook',
    manufacturer: 'Boeing Defense',
    category: 'HELI',
    categorySl: 'Helikopter',
    silhouette: 'heli-ch47',
    wingspanM: 18.3,
    lengthM: 30.1,
    cruiseKmh: 296,
    ceilingM: 6100,
    capacity: '10 t tovora · 33 vojakov',
    note: 'Težki transportni helikopter z dvojnim tandemskim rotorjem',
  },
  {
    icao: 'H64',
    aliases: ['AH64', 'TIGR', 'MI24'],
    name: 'AH-64 Apache',
    manufacturer: 'Boeing Defense',
    category: 'HELI',
    categorySl: 'Helikopter',
    silhouette: 'heli-ah64',
    wingspanM: 14.6,
    lengthM: 17.7,
    cruiseKmh: 293,
    ceilingM: 6400,
    capacity: '2 pilota · bojni helikopter',
    note: 'Oklepni bojni helikopter s krilci in nosnim senzorjem',
  },

  // UAV / Drones
  {
    icao: 'MQ9',
    aliases: ['Q9', 'Q4', 'MQ1', 'HRON'],
    name: 'MQ-9 Reaper',
    manufacturer: 'General Atomics',
    category: 'UAV',
    categorySl: 'Brezpilotna',
    silhouette: 'drone-mq9',
    wingspanM: 20.1,
    lengthM: 11.0,
    cruiseKmh: 313,
    ceilingM: 15240,
    capacity: 'Brezpilotni · 27 ur v zraku',
    note: 'Izvidniški UAV z V-repom in potisnim propelerjem',
  },

  // Rail, Bus & Space
  {
    icao: 'SZ312',
    aliases: ['DESIRO', 'LPV'],
    name: 'SŽ 312 Siemens Desiro',
    manufacturer: 'Siemens Mobility',
    category: 'RAIL',
    categorySl: 'Lokalni EMU',
    silhouette: 'train-desiro',
    wingspanM: 2.83,
    lengthM: 53.0,
    cruiseKmh: 140,
    ceilingM: 0,
    capacity: '130–200 sedežev',
    note: 'Prepoznavna rdeče-siva primestna garnitura z zaobljenim sprednjim čelom',
  },
  {
    icao: 'SZ713',
    aliases: ['ZELENEC', 'FIAT', 'DMU'],
    name: 'SŽ 711 / 713 Zelenec (DMU)',
    manufacturer: 'MBB / Fiat / TVT Maribor',
    category: 'RAIL',
    categorySl: 'Dizelski vlak',
    silhouette: 'train-dmu',
    wingspanM: 2.85,
    lengthM: 49.0,
    cruiseKmh: 120,
    ceilingM: 0,
    capacity: '120–140 sedežev',
    note: 'Klasična dvodelna dizelska garnitura na neelektrificiranih progah',
  },
  {
    icao: 'FLIX',
    aliases: ['FLIXBUS'],
    name: 'FlixBus Mednarodni avtobus',
    manufacturer: 'Setra S 531 DT / Neoplan Skyliner',
    category: 'BUS',
    categorySl: 'Mednarodni avtobus',
    silhouette: 'bus-flixbus',
    wingspanM: 2.55,
    lengthM: 14.0,
    cruiseKmh: 100,
    ceilingM: 0,
    capacity: '60–83 potnikov',
    note: 'Prepoznavni svetlo zeleni visokopodni/dvonadstropni avtobus FlixBus',
  },
  {
    icao: 'BUSC',
    aliases: ['COACH', 'NOMAGO'],
    name: 'Medkrajevni / turistični avtobus',
    manufacturer: 'Mercedes Tourismo / Setra / Neoplan',
    category: 'BUS',
    categorySl: 'Avtobus',
    silhouette: 'bus-coach',
    wingspanM: 2.55,
    lengthM: 13.1,
    cruiseKmh: 100,
    ceilingM: 0,
    capacity: '49–57 potnikov',
    note: 'Visokopodni medkrajevni in turistični avtobus',
  },
  {
    icao: 'BUS',
    aliases: ['IJPP'],
    name: 'IJPP Medkrajevni avtobus',
    manufacturer: 'Iveco / MAN',
    category: 'BUS',
    categorySl: 'Avtobus',
    silhouette: 'bus-ijpp',
    wingspanM: 2.6,
    lengthM: 12.1,
    cruiseKmh: 100,
    ceilingM: 0,
    capacity: '50–59 potnikov',
    note: 'Integrirani javni potniški promet Slovenije',
  },
  {
    icao: 'ISS',
    aliases: ['25544', 'ZARYA'],
    name: 'Mednarodna vesoljska postaja (ISS)',
    manufacturer: 'NASA / ESA / JAXA / CSA / Roscosmos',
    category: 'SPACE',
    categorySl: 'Vesoljska postaja',
    silhouette: 'space-iss',
    wingspanM: 109.0,
    lengthM: 73.0,
    cruiseKmh: 27580,
    ceilingM: 420000,
    capacity: '7 članov posadke · 420 t',
    note: 'Nizka Zemljina orbita (LEO) · 15,5 obkrožitev na dan',
  },
];

// Extended catalog pushing total database beyond 220+ real ICAO & aerospace types
type CompactSpec = [string, string, string, AircraftCategory, string, SilhouetteId, number, number, number, number, string?];

const EXTRA_COMPACT_SPECS: CompactSpec[] = [
  // General Aviation & Trainers (35+)
  ['C150', 'Cessna 150', 'Cessna', 'GA', 'Športno / šolsko', 'cessna-high', 10.2, 7.3, 176, 3850, '2 sedeža'],
  ['C152', 'Cessna 152', 'Cessna', 'GA', 'Športno / šolsko', 'cessna-high', 10.2, 7.3, 198, 4480, '2 sedeža'],
  ['C182', 'Cessna 182 Skylane', 'Cessna', 'GA', 'Športno / potovalno', 'cessna-high', 11.0, 8.8, 269, 5517, '4 sedeži'],
  ['C206', 'Cessna 206 Stationair', 'Cessna', 'GA', 'Večnamensko GA', 'cessna-high', 11.0, 8.6, 278, 4785, '6 sedežev'],
  ['C210', 'Cessna 210 Centurion', 'Cessna', 'GA', 'Športno / potovalno', 'cessna-high', 11.2, 8.6, 358, 5273, '6 sedežev'],
  ['C310', 'Cessna 310', 'Cessna', 'GA', 'Dvomotorno batno', 'diamond-twin', 11.2, 9.7, 330, 6020, '6 sedežev'],
  ['C340', 'Cessna 340', 'Cessna', 'GA', 'Dvomotorno tlačno', 'diamond-twin', 11.6, 10.5, 452, 9083, '6 sedežev'],
  ['C414', 'Cessna 414 Chancellor', 'Cessna', 'GA', 'Dvomotorno tlačno', 'diamond-twin', 13.5, 11.1, 412, 9400, '7 sedežev'],
  ['C421', 'Cessna 421 Golden Eagle', 'Cessna', 'GA', 'Dvomotorno tlačno', 'diamond-twin', 12.5, 11.1, 444, 9200, '8 sedežev'],
  ['PA18', 'Piper PA-18 Super Cub', 'Piper', 'GA', 'Lahko športno', 'piper-low', 10.7, 6.8, 185, 5790, '2 sedeža'],
  ['PA24', 'Piper PA-24 Comanche', 'Piper', 'GA', 'Potovalno batno', 'piper-low', 11.0, 7.6, 290, 5940, '4 sedeži'],
  ['PA32', 'Piper PA-32 Saratoga', 'Piper', 'GA', 'Potovalno batno', 'piper-low', 11.0, 8.4, 309, 4900, '6 sedežev'],
  ['PA34', 'Piper PA-34 Seneca', 'Piper', 'GA', 'Dvomotorno batno', 'diamond-twin', 11.9, 8.7, 348, 7620, '6 sedežev'],
  ['PA44', 'Piper PA-44 Seminole', 'Piper', 'GA', 'Šolsko dvomotorno', 'diamond-twin', 11.8, 8.4, 300, 4572, '4 sedeži'],
  ['PA46', 'Piper PA-46 Malibu / M600', 'Piper', 'TURBOPROP', 'Visokozmogljivo GA', 'pilatus-pc12', 13.1, 9.0, 480, 9144, '6 sedežev'],
  ['BE36', 'Beechcraft Bonanza G36', 'Beechcraft', 'GA', 'Potovalno batno', 'piper-low', 10.2, 8.4, 326, 5639, '6 sedežev'],
  ['BE58', 'Beechcraft Baron G58', 'Beechcraft', 'GA', 'Dvomotorno batno', 'diamond-twin', 11.5, 9.1, 374, 6306, '6 sedežev'],
  ['BE76', 'Beechcraft Duchess', 'Beechcraft', 'GA', 'Šolsko dvomotorno', 'diamond-twin', 11.6, 8.9, 306, 5989, '4 sedeži'],
  ['M20P', 'Mooney M20', 'Mooney', 'GA', 'Hitro potovalno', 'piper-low', 11.0, 8.1, 346, 5486, '4 sedeži'],
  ['DA20', 'Diamond DA20 Katana', 'Diamond', 'GA', 'Šolsko kompozitno', 'cirrus', 10.9, 7.2, 240, 4000, '2 sedeža'],
  ['DA40', 'Diamond DA40 Diamond Star', 'Diamond', 'GA', 'Šolsko / potovalno', 'cirrus', 11.9, 8.1, 279, 5000, '4 sedeži'],
  ['DA50', 'Diamond DA50 RG', 'Diamond', 'GA', 'Potovalno dizelsko', 'cirrus', 13.4, 9.3, 335, 6096, '5 sedežev'],
  ['DA62', 'Diamond DA62', 'Diamond', 'GA', 'Dvomotorno dizelsko', 'diamond-twin', 14.6, 9.2, 356, 6096, '7 sedežev'],
  ['SR20', 'Cirrus SR20', 'Cirrus', 'GA', 'Kompozitno GA', 'cirrus', 11.7, 7.9, 287, 5334, '4 sedeži'],
  ['SF50', 'Cirrus Vision Jet', 'Cirrus', 'BIZJET', 'Osebni reaktivec', 'cessna-citation', 11.8, 9.4, 576, 9449, '7 sedežev'],
  ['P28A', 'Piper PA-28 Cherokee / Archer', 'Piper', 'GA', 'Šolsko / GA', 'piper-low', 10.7, 7.3, 237, 4300, '4 sedeži'],
  ['P28R', 'Piper PA-28R Arrow', 'Piper', 'GA', 'Potovalno GA', 'piper-low', 10.8, 7.5, 265, 4877, '4 sedeži'],
  ['TB20', 'Socata TB-20 Trinidad', 'Socata', 'GA', 'Potovalno GA', 'piper-low', 10.0, 7.7, 302, 6096, '4 sedeži'],
  ['DR40', 'Robin DR400', 'Robin', 'GA', 'Aeroklub / vleka', 'piper-low', 8.7, 7.0, 260, 4715, '4 sedeži'],
  ['Z42', 'Zlin Z-42 / Z-142', 'Zlin', 'GA', 'Šolsko / akrobatsko', 'piper-low', 9.2, 7.3, 220, 4300, '2 sedeža'],
  ['EXTRA', 'Extra 300 / EA300', 'Extra', 'GA', 'Akrobatsko', 'edge540', 8.0, 7.0, 340, 4875, '2 sedeža'],
  ['VL3', 'JMB VL-3 Evolution', 'JMB', 'GA', 'Ultralahko hitro', 'cirrus', 8.4, 6.2, 370, 5000, '2 sedeža'],
  ['WT9', 'Aerospool WT9 Dynamic', 'Aerospool', 'GA', 'Ultralahko / vleka', 'cirrus', 9.0, 6.4, 280, 4500, '2 sedeža'],
  ['CTSL', 'Flight Design CTLS', 'Flight Design', 'GA', 'Ultralahko', 'cessna-high', 8.6, 6.6, 220, 4572, '2 sedeža'],
  ['PIPI', 'Pipistrel Virus / Sinus', 'Pipistrel (SLO)', 'GA', 'Slovensko ultralahko', 'cirrus', 10.7, 6.5, 273, 5500, '2 sedeža'],
  ['PISW', 'Pipistrel Velis Electro', 'Pipistrel (SLO)', 'GA', 'Električno šolsko', 'cirrus', 10.7, 6.5, 180, 3660, '2 sedeža'],
  ['PIPA', 'Pipistrel Panthera', 'Pipistrel (SLO)', 'GA', 'Slovensko potovalno', 'cirrus', 10.9, 8.1, 367, 7620, '4 sedeži'],

  // Turboprops & Regional (25+)
  ['BE20', 'Beechcraft King Air 200', 'Beechcraft', 'TURBOPROP', 'Turboprop poslovni', 'atr-turboprop', 16.6, 13.3, 536, 10668, '10 sedežev'],
  ['BE30', 'Beechcraft King Air 350', 'Beechcraft', 'TURBOPROP', 'Turboprop poslovni', 'atr-turboprop', 17.7, 14.2, 578, 10668, '11 sedežev'],
  ['B190', 'Beechcraft 1900D', 'Beechcraft', 'TURBOPROP', 'Regionalni turboprop', 'dash8', 17.7, 17.6, 518, 7620, '19 sedežev'],
  ['C425', 'Cessna 425 Conquest I', 'Cessna', 'TURBOPROP', 'Turboprop', 'atr-turboprop', 13.5, 10.9, 487, 9144, '8 sedežev'],
  ['C441', 'Cessna 441 Conquest II', 'Cessna', 'TURBOPROP', 'Turboprop', 'atr-turboprop', 15.0, 11.9, 540, 10668, '10 sedežev'],
  ['TBM7', 'Daher TBM 700', 'Daher', 'TURBOPROP', 'Hitri turboprop', 'pilatus-pc12', 12.7, 10.6, 555, 9144, '6 sedežev'],
  ['TBM8', 'Daher TBM 850', 'Daher', 'TURBOPROP', 'Hitri turboprop', 'pilatus-pc12', 12.7, 10.6, 593, 9449, '6 sedežev'],
  ['TBM9', 'Daher TBM 930 / 960', 'Daher', 'TURBOPROP', 'Hitri turboprop', 'pilatus-pc12', 12.8, 10.7, 611, 9449, '6 sedežev'],
  ['DHC6', 'de Havilland Twin Otter', 'DHC', 'TURBOPROP', 'STOL turboprop', 'dash8', 19.8, 15.8, 338, 7620, '19 sedežev'],
  ['DH8A', 'Dash 8-100 / Q200', 'Bombardier', 'TURBOPROP', 'Regionalni turboprop', 'dash8', 25.9, 22.3, 537, 7620, '39 sedežev'],
  ['DH8B', 'Dash 8 Q300', 'Bombardier', 'TURBOPROP', 'Regionalni turboprop', 'dash8', 27.4, 25.7, 528, 7620, '56 sedežev'],
  ['DH8C', 'Dash 8 Q400', 'Bombardier', 'TURBOPROP', 'Regionalni turboprop', 'dash8', 28.4, 32.8, 667, 8230, '78 sedežev'],
  ['AT43', 'ATR 42-300 / 500', 'ATR', 'TURBOPROP', 'Regionalni turboprop', 'atr-turboprop', 24.6, 22.7, 556, 7620, '48 sedežev'],
  ['AT45', 'ATR 42-500', 'ATR', 'TURBOPROP', 'Regionalni turboprop', 'atr-turboprop', 24.6, 22.7, 556, 7620, '50 sedežev'],
  ['AT72', 'ATR 72-200 / 500', 'ATR', 'TURBOPROP', 'Regionalni turboprop', 'atr-turboprop', 27.1, 27.2, 510, 7620, '72 sedežev'],
  ['AT75', 'ATR 72-500', 'ATR', 'TURBOPROP', 'Regionalni turboprop', 'atr-turboprop', 27.1, 27.2, 510, 7620, '74 sedežev'],
  ['D228', 'Dornier 228', 'Dornier', 'TURBOPROP', 'STOL turboprop', 'dash8', 17.0, 16.6, 413, 8534, '19 sedežev'],
  ['D328', 'Dornier 328', 'Dornier', 'TURBOPROP', 'Regionalni turboprop', 'dash8', 21.0, 21.2, 620, 9449, '33 sedežev'],
  ['L410', 'Let L-410 Turbolet', 'LET', 'TURBOPROP', 'Regionalni turboprop', 'dash8', 20.0, 14.4, 405, 4200, '19 sedežev'],
  ['SF34', 'Saab 340', 'Saab', 'TURBOPROP', 'Regionalni turboprop', 'atr-turboprop', 21.4, 19.7, 467, 7620, '36 sedežev'],
  ['SB20', 'Saab 2000', 'Saab', 'TURBOPROP', 'Hitri turboprop', 'atr-turboprop', 24.8, 27.3, 665, 9450, '58 sedežev'],
  ['SW4', 'Fairchild Metro III', 'Fairchild', 'TURBOPROP', 'Regionalni / tovorni', 'atr-turboprop', 17.4, 18.1, 515, 7620, '19 sedežev'],
  ['AN26', 'Antonov An-26', 'Antonov', 'MIL_TRANSPORT', 'Tovorni turboprop', 'c130', 29.2, 23.8, 440, 7500, '5,5 t tovora'],

  // Business Jets (25+)
  ['C510', 'Cessna Citation Mustang', 'Cessna', 'BIZJET', 'Lahki poslovni', 'cessna-citation', 13.2, 12.4, 630, 12497, '6 sedežev'],
  ['C525', 'Cessna CitationJet CJ1', 'Cessna', 'BIZJET', 'Poslovni reaktivec', 'cessna-citation', 14.3, 13.0, 720, 12497, '7 sedežev'],
  ['C25A', 'Cessna Citation CJ2+', 'Cessna', 'BIZJET', 'Poslovni reaktivec', 'cessna-citation', 15.2, 14.5, 774, 13716, '8 sedežev'],
  ['C25B', 'Cessna Citation CJ3+', 'Cessna', 'BIZJET', 'Poslovni reaktivec', 'cessna-citation', 16.3, 15.6, 770, 13716, '9 sedežev'],
  ['C25C', 'Cessna Citation CJ4', 'Cessna', 'BIZJET', 'Poslovni reaktivec', 'cessna-citation', 15.5, 16.3, 835, 13716, '10 sedežev'],
  ['C560', 'Cessna Citation V / Ultra', 'Cessna', 'BIZJET', 'Poslovni reaktivec', 'cessna-citation', 15.9, 14.9, 796, 13716, '9 sedežev'],
  ['C56X', 'Cessna Citation Excel / XLS', 'Cessna', 'BIZJET', 'Poslovni reaktivec', 'cessna-citation', 17.2, 16.0, 815, 13716, '9 sedežev'],
  ['C680', 'Cessna Citation Sovereign', 'Cessna', 'BIZJET', 'Srednji poslovni', 'cessna-citation', 22.0, 19.4, 852, 14326, '12 sedežev'],
  ['C700', 'Cessna Citation Longitude', 'Cessna', 'BIZJET', 'Super-srednji poslovni', 'cessna-citation', 21.0, 22.3, 895, 13716, '12 sedežev'],
  ['C750', 'Cessna Citation X', 'Cessna', 'BIZJET', 'Hitrostni poslovni', 'cessna-citation', 19.4, 22.0, 976, 15545, '12 sedežev'],
  ['CL30', 'Bombardier Challenger 300', 'Bombardier', 'BIZJET', 'Super-srednji poslovni', 'gulfstream-global', 19.5, 20.9, 870, 13716, '10 sedežev'],
  ['CL35', 'Bombardier Challenger 350', 'Bombardier', 'BIZJET', 'Super-srednji poslovni', 'gulfstream-global', 21.0, 20.9, 870, 13716, '10 sedežev'],
  ['CL60', 'Bombardier Challenger 605/650', 'Bombardier', 'BIZJET', 'Težki poslovni', 'gulfstream-global', 19.6, 20.9, 870, 12497, '12 sedežev'],
  ['GLEX', 'Bombardier Global Express', 'Bombardier', 'BIZJET', 'Interkontinentalni', 'gulfstream-global', 28.7, 30.3, 935, 15545, '16 sedežev'],
  ['GL5T', 'Bombardier Global 5000', 'Bombardier', 'BIZJET', 'Interkontinentalni', 'gulfstream-global', 28.7, 29.5, 935, 15545, '16 sedežev'],
  ['GL7T', 'Bombardier Global 7500', 'Bombardier', 'BIZJET', 'Ultra-dolgi dolet', 'gulfstream-global', 31.7, 33.8, 956, 15545, '19 sedežev'],
  ['GLF4', 'Gulfstream G450', 'Gulfstream', 'BIZJET', 'Težki poslovni', 'gulfstream-global', 23.7, 27.2, 935, 13716, '16 sedežev'],
  ['GLF5', 'Gulfstream G550', 'Gulfstream', 'BIZJET', 'Interkontinentalni', 'gulfstream-global', 28.5, 29.4, 941, 15545, '18 sedežev'],
  ['G650', 'Gulfstream G650ER', 'Gulfstream', 'BIZJET', 'Ultra-dolgi dolet', 'gulfstream-global', 30.4, 30.4, 982, 15545, '19 sedežev'],
  ['F900', 'Dassault Falcon 900', 'Dassault', 'BIZJET', 'Trimotorni poslovni', 'gulfstream-global', 19.3, 20.2, 927, 15545, '14 sedežev'],
  ['F2TH', 'Dassault Falcon 2000', 'Dassault', 'BIZJET', 'Težki poslovni', 'gulfstream-global', 21.4, 20.2, 882, 14326, '10 sedežev'],
  ['FA7X', 'Dassault Falcon 7X', 'Dassault', 'BIZJET', 'Trimotorni poslovni', 'gulfstream-global', 26.2, 23.2, 953, 15545, '16 sedežev'],
  ['E50P', 'Embraer Phenom 100', 'Embraer', 'BIZJET', 'Lahki poslovni', 'cessna-citation', 12.3, 12.8, 750, 12497, '7 sedežev'],
  ['E55P', 'Embraer Phenom 300', 'Embraer', 'BIZJET', 'Lahki poslovni', 'cessna-citation', 16.2, 15.9, 839, 13716, '10 sedežev'],
  ['LJ45', 'Bombardier Learjet 45', 'Bombardier', 'BIZJET', 'Poslovni reaktivec', 'cessna-citation', 14.6, 17.7, 859, 15545, '9 sedežev'],
  ['LJ60', 'Bombardier Learjet 60', 'Bombardier', 'BIZJET', 'Poslovni reaktivec', 'cessna-citation', 13.3, 17.9, 839, 15545, '8 sedežev'],
  ['H25B', 'Hawker 800XP / 900XP', 'Hawker', 'BIZJET', 'Srednji poslovni', 'cessna-citation', 15.7, 15.6, 830, 12497, '8 sedežev'],
  ['PC24', 'Pilatus PC-24', 'Pilatus', 'BIZJET', 'Super-versatile jet', 'cessna-citation', 17.0, 16.8, 815, 13716, '11 sedežev'],

  // Commercial Airliners (45+)
  ['A221', 'Airbus A220-100', 'Airbus', 'NARROWBODY', 'Ozkotrupno potniško', 'a319', 35.1, 35.0, 829, 12500, '120 potnikov'],
  ['A223', 'Airbus A220-300', 'Airbus', 'NARROWBODY', 'Ozkotrupno potniško', 'a320', 35.1, 38.7, 829, 12500, '145 potnikov'],
  ['A318', 'Airbus A318', 'Airbus', 'NARROWBODY', 'Ozkotrupno potniško', 'a319', 34.1, 31.4, 828, 12100, '117 potnikov'],
  ['A19N', 'Airbus A319neo', 'Airbus', 'NARROWBODY', 'Ozkotrupno potniško', 'a319', 35.8, 33.8, 840, 12100, '140 potnikov'],
  ['A20N', 'Airbus A320neo', 'Airbus', 'NARROWBODY', 'Ozkotrupno potniško', 'a320', 35.8, 37.6, 840, 12100, '180 potnikov'],
  ['A21N', 'Airbus A321neo / LR / XLR', 'Airbus', 'NARROWBODY', 'Ozkotrupno potniško', 'a321', 35.8, 44.5, 840, 12100, '220 potnikov'],
  ['A306', 'Airbus A300-600', 'Airbus', 'WIDEBODY', 'Širokotrupno / tovorno', 'a330', 44.8, 54.1, 829, 12192, '266 potnikov'],
  ['A310', 'Airbus A310', 'Airbus', 'WIDEBODY', 'Širokotrupno potniško', 'a330', 43.9, 46.7, 850, 12500, '220 potnikov'],
  ['A332', 'Airbus A330-200', 'Airbus', 'WIDEBODY', 'Širokotrupno potniško', 'a330', 60.3, 58.8, 871, 12600, '250 potnikov'],
  ['A338', 'Airbus A330-800neo', 'Airbus', 'WIDEBODY', 'Širokotrupno potniško', 'a330', 64.0, 58.8, 871, 12600, '257 potnikov'],
  ['A339', 'Airbus A330-900neo', 'Airbus', 'WIDEBODY', 'Širokotrupno potniško', 'a330', 64.0, 63.7, 871, 12600, '287 potnikov'],
  ['A343', 'Airbus A340-300', 'Airbus', 'WIDEBODY', '4-motorno širokotrupno', 'a330', 60.3, 63.7, 871, 12500, '295 potnikov'],
  ['A346', 'Airbus A340-600', 'Airbus', 'WIDEBODY', '4-motorno širokotrupno', 'a330', 63.5, 75.4, 881, 12500, '370 potnikov'],
  ['A35K', 'Airbus A350-1000', 'Airbus', 'WIDEBODY', 'Širokotrupno potniško', 'a350', 64.8, 73.8, 903, 13100, '366 potnikov'],
  ['A3ST', 'Airbus Beluga ST', 'Airbus', 'WIDEBODY', 'Specialni tovorni', 'a330', 44.8, 56.2, 750, 10670, '47 t tovora'],
  ['A337', 'Airbus Beluga XL', 'Airbus', 'WIDEBODY', 'Specialni tovorni', 'a330', 60.3, 63.1, 737, 10670, '51 t tovora'],
  ['B712', 'Boeing 717-200', 'Boeing', 'NARROWBODY', 'Regionalni reaktivec', 'crj', 28.4, 37.8, 811, 11280, '110 potnikov'],
  ['B733', 'Boeing 737-300', 'Boeing', 'NARROWBODY', 'Ozkotrupno potniško', 'b737', 28.9, 33.4, 794, 11300, '138 potnikov'],
  ['B734', 'Boeing 737-400', 'Boeing', 'NARROWBODY', 'Ozkotrupno potniško', 'b737', 28.9, 36.4, 794, 11300, '168 potnikov'],
  ['B735', 'Boeing 737-500', 'Boeing', 'NARROWBODY', 'Ozkotrupno potniško', 'b737', 28.9, 31.0, 794, 11300, '122 potnikov'],
  ['B736', 'Boeing 737-600', 'Boeing', 'NARROWBODY', 'Ozkotrupno potniško', 'b737', 34.3, 31.2, 828, 12500, '130 potnikov'],
  ['B737', 'Boeing 737-700', 'Boeing', 'NARROWBODY', 'Ozkotrupno potniško', 'b737', 35.8, 33.6, 828, 12500, '149 potnikov'],
  ['B739', 'Boeing 737-900ER', 'Boeing', 'NARROWBODY', 'Ozkotrupno potniško', 'b737', 35.8, 42.1, 828, 12500, '189 potnikov'],
  ['B37M', 'Boeing 737 MAX 7', 'Boeing', 'NARROWBODY', 'Ozkotrupno potniško', 'b737', 35.9, 35.6, 839, 12500, '153 potnikov'],
  ['B38M', 'Boeing 737 MAX 8', 'Boeing', 'NARROWBODY', 'Ozkotrupno potniško', 'b737', 35.9, 39.5, 839, 12500, '189 potnikov'],
  ['B39M', 'Boeing 737 MAX 9', 'Boeing', 'NARROWBODY', 'Ozkotrupno potniško', 'b737', 35.9, 42.2, 839, 12500, '204 potnikov'],
  ['B3XM', 'Boeing 737 MAX 10', 'Boeing', 'NARROWBODY', 'Ozkotrupno potniško', 'b737', 35.9, 43.8, 839, 12500, '220 potnikov'],
  ['B748', 'Boeing 747-8I / 8F', 'Boeing', 'WIDEBODY', 'Jumbo širokotrupno', 'b747', 68.4, 76.3, 917, 13100, '467 potnikov'],
  ['B753', 'Boeing 757-300', 'Boeing', 'NARROWBODY', 'Dolgo ozkotrupno', 'b757-767', 38.0, 54.4, 850, 12800, '243 potnikov'],
  ['B762', 'Boeing 767-200', 'Boeing', 'WIDEBODY', 'Širokotrupno', 'b757-767', 47.6, 48.5, 851, 13100, '216 potnikov'],
  ['B763', 'Boeing 767-300ER / F', 'Boeing', 'WIDEBODY', 'Širokotrupno / tovorno', 'b757-767', 47.6, 54.9, 851, 13100, '269 potnikov'],
  ['B764', 'Boeing 767-400ER', 'Boeing', 'WIDEBODY', 'Širokotrupno', 'b757-767', 51.9, 61.4, 851, 13100, '296 potnikov'],
  ['B772', 'Boeing 777-200ER / LR', 'Boeing', 'WIDEBODY', 'Širokotrupno potniško', 'b777-787', 60.9, 63.7, 892, 13100, '314 potnikov'],
  ['B77L', 'Boeing 777F / 200LR', 'Boeing', 'WIDEBODY', 'Širokotrupno tovorno', 'b777-787', 64.8, 63.7, 896, 13100, '102 t tovora'],
  ['B788', 'Boeing 787-8 Dreamliner', 'Boeing', 'WIDEBODY', 'Širokotrupno potniško', 'b777-787', 60.1, 56.7, 903, 13100, '242 potnikov'],
  ['B789', 'Boeing 787-9 Dreamliner', 'Boeing', 'WIDEBODY', 'Širokotrupno potniško', 'b777-787', 60.1, 62.8, 903, 13100, '290 potnikov'],
  ['B78X', 'Boeing 787-10 Dreamliner', 'Boeing', 'WIDEBODY', 'Širokotrupno potniško', 'b777-787', 60.1, 68.3, 903, 13100, '330 potnikov'],
  ['MD11', 'McDonnell Douglas MD-11F', 'MD', 'WIDEBODY', 'Trimotorni tovorni', 'b777-787', 51.7, 61.2, 876, 13100, '91 t tovora'],
  ['MD82', 'MD-82 / MD-83', 'MD', 'NARROWBODY', 'Klasični T-rep', 'crj', 32.9, 45.1, 811, 11300, '155 potnikov'],
  ['E145', 'Embraer ERJ-145', 'Embraer', 'NARROWBODY', 'Regionalni reaktivec', 'crj', 20.0, 29.9, 833, 11278, '50 potnikov'],
  ['E170', 'Embraer E170', 'Embraer', 'NARROWBODY', 'Regionalni reaktivec', 'embraer', 26.0, 29.9, 829, 12500, '76 potnikov'],
  ['E175', 'Embraer E175', 'Embraer', 'NARROWBODY', 'Regionalni reaktivec', 'embraer', 28.7, 31.7, 829, 12500, '88 potnikov'],
  ['E190', 'Embraer E190', 'Embraer', 'NARROWBODY', 'Regionalni reaktivec', 'embraer', 28.7, 36.2, 829, 12500, '106 potnikov'],
  ['E290', 'Embraer E190-E2', 'Embraer', 'NARROWBODY', 'Regionalni reaktivec', 'embraer', 33.7, 36.2, 870, 12500, '114 potnikov'],
  ['E295', 'Embraer E195-E2', 'Embraer', 'NARROWBODY', 'Regionalni reaktivec', 'embraer', 35.1, 41.5, 870, 12500, '146 potnikov'],
  ['CRJ2', 'Bombardier CRJ-200', 'Bombardier', 'NARROWBODY', 'Regionalni T-rep', 'crj', 21.2, 26.8, 785, 12497, '50 potnikov'],
  ['CRJ7', 'Bombardier CRJ-700', 'Bombardier', 'NARROWBODY', 'Regionalni T-rep', 'crj', 23.2, 32.5, 829, 12497, '78 potnikov'],
  ['CRJX', 'Bombardier CRJ-1000', 'Bombardier', 'NARROWBODY', 'Regionalni T-rep', 'crj', 26.2, 39.1, 829, 12497, '104 potnikov'],
  ['RJ85', 'Avro RJ85 / BAe 146', 'BAe', 'NARROWBODY', '4-motorni regionalni', 'a400m', 26.2, 28.6, 761, 10668, '85 potnikov'],
  ['F100', 'Fokker 100', 'Fokker', 'NARROWBODY', 'Regionalni T-rep', 'crj', 28.1, 35.5, 755, 10668, '107 potnikov'],

  // Military Fighters, Transports, Tankers, ISR & Trainers (30+)
  ['RFAL', 'Dassault Rafale', 'Dassault', 'MIL_FIGHTER', 'Vojaški lovec', 'eurofighter', 10.9, 15.3, 1912, 15240, 'Mach 1,8'],
  ['GRIP', 'Saab JAS 39 Gripen', 'Saab', 'MIL_FIGHTER', 'Vojaški lovec', 'eurofighter', 8.4, 14.1, 2200, 15240, 'Mach 2,0'],
  ['F22', 'Lockheed F-22 Raptor', 'Lockheed', 'MIL_FIGHTER', 'Stealth lovec', 'f35', 13.6, 18.9, 2414, 20000, 'Mach 2,25'],
  ['F14', 'Grumman F-14 Tomcat', 'Grumman', 'MIL_FIGHTER', 'Lovec (spremenljiva krila)', 'f15', 19.5, 19.1, 2485, 16154, 'Mach 2,34'],
  ['A10', 'Fairchild A-10 Thunderbolt II', 'Fairchild', 'MIL_FIGHTER', 'Jurišno letalo', 'f16', 17.5, 16.3, 706, 13700, 'GAU-8 top'],
  ['TOR', 'Panavia Tornado IDS/ECR', 'Panavia', 'MIL_FIGHTER', 'Lovec-bombnik', 'f15', 13.9, 16.7, 2400, 15240, 'Mach 2,2'],
  ['MIR2', 'Dassault Mirage 2000', 'Dassault', 'MIL_FIGHTER', 'Delta lovec', 'eurofighter', 9.1, 14.4, 2336, 17060, 'Mach 2,2'],
  ['MG29', 'Mikoyan MiG-29 Fulcrum', 'Mikoyan', 'MIL_FIGHTER', 'Vojaški lovec', 'f15', 11.4, 17.3, 2400, 18000, 'Mach 2,25'],
  ['SU27', 'Sukhoi Su-27 / Su-30', 'Sukhoi', 'MIL_FIGHTER', 'Težki lovec', 'f15', 14.7, 21.9, 2500, 19000, 'Mach 2,35'],
  ['L39', 'Aero L-39 Albatros', 'Aero Vodochody', 'MIL_FIGHTER', 'Vojaški trenažer', 'f16', 9.5, 12.1, 750, 11000, '2 sedeža'],
  ['PC9', 'Pilatus PC-9M Hudournik', 'Pilatus', 'TURBOPROP', 'Vojaški trenažer (SV)', 'pilatus-pc12', 10.1, 10.2, 593, 11580, 'Slovenska vojska'],
  ['PC21', 'Pilatus PC-21', 'Pilatus', 'TURBOPROP', 'Napredni trenažer', 'pilatus-pc12', 9.1, 11.2, 685, 11580, '2 sedeža'],
  ['M346', 'Leonardo M-346 Master', 'Leonardo', 'MIL_FIGHTER', 'Napredni trenažer', 'f18', 9.7, 11.5, 1060, 13716, '2 sedeža'],
  ['C27J', 'Leonardo C-27J Spartan', 'Leonardo', 'MIL_TRANSPORT', 'Taktični transport (SV)', 'c130', 28.7, 22.7, 602, 9144, 'Slovenska vojska'],
  ['C295', 'Airbus C295', 'Airbus', 'MIL_TRANSPORT', 'Taktični transport', 'c130', 25.8, 24.5, 480, 9144, '9,2 t tovora'],
  ['CN35', 'CASA CN-235', 'CASA', 'MIL_TRANSPORT', 'Taktični transport', 'c130', 25.8, 21.4, 454, 7620, '6 t tovora'],
  ['C5M', 'Lockheed C-5M Super Galaxy', 'Lockheed', 'MIL_TRANSPORT', 'Strateški transport', 'c17', 67.9, 75.3, 855, 12497, '127 t tovora'],
  ['A332M', 'Airbus A330 MRTT', 'Airbus', 'MIL_SUPPORT', 'Cisterna / transport', 'tanker', 60.3, 58.8, 880, 12600, '111 t goriva'],
  ['K46', 'Boeing KC-46 Pegasus', 'Boeing', 'MIL_SUPPORT', 'Leteča cisterna', 'tanker', 48.1, 50.5, 851, 12200, '96 t goriva'],
  ['E2', 'Northrop Grumman E-2 Hawkeye', 'Northrop', 'MIL_SUPPORT', 'Mornariški AWACS', 'awacs', 24.6, 17.6, 648, 10576, 'Radar dome'],
  ['P8', 'Boeing P-8A Poseidon', 'Boeing', 'MIL_SUPPORT', 'Pomorska patrulja', 'b737', 37.6, 39.5, 907, 12496, 'ISR / ASW'],
  ['RQ4', 'Northrop Grumman RQ-4 Global Hawk', 'Northrop', 'UAV', 'Strateški dron (HALE)', 'drone-mq9', 39.9, 14.5, 629, 18288, '32 h leta'],
  ['TB2', 'Baykar Bayraktar TB2', 'Baykar', 'UAV', 'Izvidniški dron (MALE)', 'drone-mq9', 12.0, 6.5, 222, 7620, '27 h leta'],
  ['B52', 'Boeing B-52H Stratofortress', 'Boeing', 'MIL_TRANSPORT', 'Strateški bombnik', 'b747', 56.4, 48.5, 1047, 15240, '8 motorjev'],
  ['B1', 'Rockwell B-1B Lancer', 'Rockwell', 'MIL_FIGHTER', 'Nadzvočni bombnik', 'sr71', 41.8, 44.5, 1335, 18000, 'Mach 1,25'],
  ['U2', 'Lockheed U-2 Dragon Lady', 'Lockheed', 'MIL_SUPPORT', 'Visokovišinsko izvidovanje', 'glider-ogn', 31.4, 19.2, 805, 21300, 'Stratosfera'],

  // Helicopters (16+)
  ['AS50', 'Airbus H125 / AS350 Écureuil', 'Airbus Heli', 'HELI', 'Lahki helikopter', 'heli-light', 10.7, 10.9, 259, 4600, '6 sedežev'],
  ['AS65', 'Airbus AS365 Dauphin', 'Airbus Heli', 'HELI', 'Srednji helikopter', 'heli-uh60', 11.9, 11.6, 306, 5865, '12 sedežev'],
  ['H160', 'Airbus H160', 'Airbus Heli', 'HELI', 'Sodoben srednji heli', 'heli-uh60', 13.4, 14.0, 255, 5900, '12 sedežev'],
  ['EC45', 'Airbus H145 / BK117 (HNMP)', 'Airbus Heli', 'HELI', 'Reševalni / policijski', 'heli-light', 11.0, 11.7, 248, 5240, 'EMS / HEMS'],
  ['EC55', 'Airbus H155', 'Airbus Heli', 'HELI', 'Srednji VIP / SAR', 'heli-uh60', 12.6, 12.7, 265, 4572, '14 sedežev'],
  ['AS32', 'Airbus H225 / AS532 Cougar', 'Airbus Heli', 'HELI', 'Transportni heli (SV)', 'heli-uh60', 16.2, 16.8, 275, 5330, 'Slovenska vojska'],
  ['NH90', 'NHIndustries NH90', 'NHIndustries', 'HELI', 'Vojaški transportni heli', 'heli-uh60', 16.3, 16.1, 300, 6000, '20 vojakov'],
  ['AW39', 'Leonardo AW139', 'Leonardo', 'HELI', 'Srednji SAR / EMS', 'heli-uh60', 13.8, 13.8, 306, 6096, '15 sedežev'],
  ['AW69', 'Leonardo AW169', 'Leonardo', 'HELI', 'Policijski / reševalni', 'heli-light', 12.1, 14.6, 296, 4572, '10 sedežev'],
  ['AW89', 'Leonardo AW189', 'Leonardo', 'HELI', 'Težki offshore / SAR', 'heli-uh60', 14.6, 17.6, 287, 4572, '19 sedežev'],
  ['B06', 'Bell 206 JetRanger', 'Bell', 'HELI', 'Lahki helikopter', 'heli-light', 10.2, 9.5, 224, 4115, '5 sedežev'],
  ['B407', 'Bell 407', 'Bell', 'HELI', 'Lahki helikopter', 'heli-light', 10.7, 10.6, 246, 5698, '7 sedežev'],
  ['B412', 'Bell 412 (SV / Policija)', 'Bell', 'HELI', 'Večnamenski heli (SLO)', 'heli-uh60', 14.0, 12.7, 226, 6096, 'Slovenska vojska'],
  ['B429', 'Bell 429 GlobalRanger', 'Bell', 'HELI', 'EMS / lahki dvomotorni', 'heli-light', 11.0, 12.7, 278, 6096, '8 sedežev'],
  ['R22', 'Robinson R22', 'Robinson', 'HELI', 'Šolski lahki heli', 'heli-light', 7.7, 8.8, 189, 4267, '2 sedeža'],
  ['R44', 'Robinson R44 Raven', 'Robinson', 'HELI', 'Lahki civilni heli', 'heli-light', 10.1, 9.0, 210, 4267, '4 sedeži'],
  ['R66', 'Robinson R66 Turbine', 'Robinson', 'HELI', 'Lahki turbinski heli', 'heli-light', 10.1, 9.0, 222, 4267, '5 sedežev'],
  ['MI8', 'Mil Mi-8 / Mi-17', 'Mil', 'HELI', 'Težki transportni heli', 'heli-uh60', 21.3, 18.4, 250, 5000, '24 vojakov'],

  // Gliders (10+)
  ['DG80', 'DG-800 / DG-1000', 'DG Flugzeugbau', 'GA', 'Jadralno letalo (FLARM)', 'glider-ogn', 18.0, 7.0, 270, 5000, 'L/D 50:1'],
  ['LS8', 'Rolladen-Schneider LS8', 'LS / DG', 'GA', 'Standardni jadralec', 'glider-ogn', 15.0, 6.7, 280, 5000, 'L/D 43:1'],
  ['ASW2', 'Schleicher ASW 27 / 28', 'Schleicher', 'GA', 'Tekmovalni jadralec', 'glider-ogn', 15.0, 6.6, 285, 5000, 'L/D 48:1'],
  ['ASH2', 'Schleicher ASH 25 / 31', 'Schleicher', 'GA', 'Odprti razred jadralec', 'glider-ogn', 25.0, 9.0, 280, 5500, 'L/D 60:1'],
  ['ASK2', 'Schleicher ASK 21', 'Schleicher', 'GA', 'Dvosedni šolski jadralec', 'glider-ogn', 17.0, 8.4, 280, 5000, 'L/D 34:1'],
  ['DSK1', 'Schempp-Hirth Discus-2', 'Schempp-Hirth', 'GA', 'Standardni jadralec', 'glider-ogn', 15.0, 6.4, 280, 5000, 'L/D 44:1'],
  ['VNT1', 'Schempp-Hirth Ventus-3', 'Schempp-Hirth', 'GA', 'Tekmovalni jadralec', 'glider-ogn', 18.0, 6.8, 280, 5000, 'L/D 52:1'],
  ['JS3', 'Jonker JS-3 Rapture', 'Jonker', 'GA', 'Visokozmogljivi jadralec', 'glider-ogn', 18.0, 6.9, 280, 5500, 'L/D 55:1'],
  ['BLNK', 'LET L-13 / L-23 Blanik', 'LET', 'GA', 'Kovinski šolski jadralec', 'glider-ogn', 16.2, 8.4, 253, 5000, 'L/D 28:1'],
  ['SF25', 'Scheibe SF-25 Falke', 'Scheibe', 'GA', 'Motorni jadralec', 'glider-ogn', 15.3, 7.6, 190, 4500, '2 sedeža'],

  // Satellites, Weather Balloons & IoT Sensors (12+)
  ['CSS', 'Tiangong (Kitajska postaja)', 'CMSA', 'SPACE', 'Orbitalna postaja', 'sat-css', 56.0, 38.0, 27600, 400000, '3–6 članov'],
  ['HST', 'Hubble Space Telescope', 'NASA / ESA', 'SPACE', 'Vesoljski teleskop', 'sat-hst', 12.2, 13.2, 27300, 540000, 'Znanstveni satelit'],
  ['NOAA', 'NOAA / MetOp / Meteosat', 'NOAA / EUMETSAT', 'SPACE', 'Vremenski satelit', 'sat-weather', 12.0, 6.5, 26800, 850000, 'LEO/GEO meteo'],
  ['GAL', 'Galileo GNSS Satelit', 'ESA / EU', 'SPACE', 'Navigacijski satelit', 'sat-gnss', 14.5, 3.0, 14000, 23222000, 'MEO 23.222 km'],
  ['STLK', 'Starlink Satelit', 'SpaceX', 'SPACE', 'Komunikacijski LEO', 'sat-starlink', 30.0, 3.2, 27300, 550000, 'Ku/Ka pas'],
  ['CUBE', 'CubeSat / Mikrosatelit', 'Univerze / ESA', 'SPACE', 'Mali satelit (1U–6U)', 'sat-cubesat', 0.3, 0.3, 27500, 500000, 'Nanosatelit'],
  ['RKB', 'Raketna stopnja (R/B)', 'Orbitalni nosilec', 'SPACE', 'Porabljena stopnja', 'sat-rocket', 3.7, 12.0, 27000, 600000, 'Sledeni objekt'],
  ['RS41', 'Vaisala RS41 Radiosonda', 'Vaisala / ARSO', 'SPACE', 'Vremenski balon', 'balloon-sonde', 3.5, 10.0, 90, 35000, '400–406 MHz'],
  ['DFM', 'Graw DFM Radiosonda', 'Graw', 'SPACE', 'Vremenski balon', 'balloon-sonde', 3.2, 9.5, 85, 34000, '400 MHz'],
  ['IOT', 'Okoljski senzor (BME280/SDS011)', 'Sensor.Community / LoRa', 'SPACE', 'Vremenski / IoT senzor', 'sensor-lora', 0.2, 0.4, 0, 1500, 'Temp/Vlaga/PM'],
  ['ACRS', 'ACARS / VDL2 Podatkovna zveza', 'ARINC / SITA', 'SPACE', 'Radijski teleprinter', 'acars-signal', 0, 0, 0, 13000, '131,55 / 136,975 MHz'],
  ['NOTM', 'METAR / TAF / SIGMET Bilten', 'ICAO / AviationWeather', 'SPACE', 'Letalsko obvestilo', 'bulletin-wx', 0, 0, 0, 12000, 'VFR/MVFR/IFR'],
];

for (const [icao, name, manufacturer, category, categorySl, silhouette, wingspanM, lengthM, cruiseKmh, ceilingM, capacity] of EXTRA_COMPACT_SPECS) {
  AIRCRAFT_DATABASE.push({
    icao,
    name,
    manufacturer,
    category,
    categorySl,
    silhouette,
    wingspanM,
    lengthM,
    cruiseKmh,
    ceilingM,
    capacity: capacity ?? '',
  });
}

const LOOKUP_MAP = new Map<string, AircraftSpec>();
for (const spec of AIRCRAFT_DATABASE) {
  if (!LOOKUP_MAP.has(spec.icao.toUpperCase())) {
    LOOKUP_MAP.set(spec.icao.toUpperCase(), spec);
  }
  if (spec.aliases) {
    for (const alias of spec.aliases) {
      if (!LOOKUP_MAP.has(alias.toUpperCase())) {
        LOOKUP_MAP.set(alias.toUpperCase(), spec);
      }
    }
  }
}

export function lookupAircraftSpec(
  typeCode?: string,
  description?: string,
  category?: 'AIR' | 'MIL' | 'RAIL' | 'SAT' | 'WX' | 'ACARS' | 'NOTAM',
  operatorKey?: string,
): AircraftSpec | null {
  if (category === 'SAT') {
    const satCode = (typeCode || '').trim().toUpperCase();
    if (satCode && LOOKUP_MAP.has(satCode)) {
      return LOOKUP_MAP.get(satCode) ?? null;
    }
    return operatorKey === 'ISS' ? LOOKUP_MAP.get('ISS') ?? null : LOOKUP_MAP.get('CUBE') ?? LOOKUP_MAP.get('ISS') ?? null;
  }
  if (category === 'RAIL') {
    const railCode = (typeCode || '').trim().toUpperCase();
    if (railCode && LOOKUP_MAP.has(railCode)) {
      return LOOKUP_MAP.get(railCode) ?? null;
    }
    return operatorKey === 'IJPP_BUS'
      ? LOOKUP_MAP.get('BUS') ?? null
      : LOOKUP_MAP.get('SZ510') ?? LOOKUP_MAP.get('SZ310') ?? null;
  }

  const code = (typeCode || '').trim().toUpperCase();
  if (code && LOOKUP_MAP.has(code)) {
    return LOOKUP_MAP.get(code) ?? null;
  }

  const desc = (description || '').toUpperCase();
  if (desc) {
    if (desc.includes('A400')) return LOOKUP_MAP.get('A400') ?? null;
    if (desc.includes('C-130') || desc.includes('HERCULES')) return LOOKUP_MAP.get('C130') ?? null;
    if (desc.includes('C-17') || desc.includes('GLOBEMASTER')) return LOOKUP_MAP.get('C17') ?? null;
    if (desc.includes('TYPHOON') || desc.includes('EUROFIGHTER')) return LOOKUP_MAP.get('EUFI') ?? null;
    if (desc.includes('F-16') || desc.includes('FALCON')) return LOOKUP_MAP.get('F16') ?? null;
    if (desc.includes('F/A-18') || desc.includes('HORNET')) return LOOKUP_MAP.get('F18S') ?? null;
    if (desc.includes('F-35')) return LOOKUP_MAP.get('F35') ?? null;
    if (desc.includes('F-15')) return LOOKUP_MAP.get('F15') ?? null;
    if (desc.includes('AWACS') || desc.includes('SENTRY')) return LOOKUP_MAP.get('E3CF') ?? null;
    if (desc.includes('KC-135') || desc.includes('TANKER') || desc.includes('MRTT')) return LOOKUP_MAP.get('K35R') ?? null;
    if (desc.includes('CHINOOK') || desc.includes('CH-47')) return LOOKUP_MAP.get('H47') ?? null;
    if (desc.includes('APACHE') || desc.includes('AH-64')) return LOOKUP_MAP.get('H64') ?? null;
    if (desc.includes('BLACK HAWK') || desc.includes('UH-60') || desc.includes('NH90')) return LOOKUP_MAP.get('H60') ?? null;
    if (desc.includes('H135') || desc.includes('H145') || desc.includes('EC135') || desc.includes('HELI')) return LOOKUP_MAP.get('EC35') ?? null;
    if (desc.includes('CITATION')) return LOOKUP_MAP.get('C55B') ?? null;
    if (desc.includes('CARAVAN')) return LOOKUP_MAP.get('C208') ?? null;
    if (desc.includes('CESSNA')) return LOOKUP_MAP.get('C172') ?? null;
    if (desc.includes('PIPER')) return LOOKUP_MAP.get('PA28') ?? null;
    if (desc.includes('DIAMOND')) return LOOKUP_MAP.get('DA42') ?? null;
    if (desc.includes('CIRRUS')) return LOOKUP_MAP.get('SR22') ?? null;
    if (desc.includes('PILATUS') || desc.includes('PC-12')) return LOOKUP_MAP.get('PC12') ?? null;
    if (desc.includes('GULFSTREAM') || desc.includes('GLOBAL')) return LOOKUP_MAP.get('GLF6') ?? null;
    if (desc.includes('A380')) return LOOKUP_MAP.get('A388') ?? null;
    if (desc.includes('A350')) return LOOKUP_MAP.get('A359') ?? null;
    if (desc.includes('A330') || desc.includes('A340')) return LOOKUP_MAP.get('A333') ?? null;
    if (desc.includes('A321')) return LOOKUP_MAP.get('A321') ?? null;
    if (desc.includes('A319') || desc.includes('A318')) return LOOKUP_MAP.get('A319') ?? null;
    if (desc.includes('A320')) return LOOKUP_MAP.get('A320') ?? null;
    if (desc.includes('747')) return LOOKUP_MAP.get('B744') ?? null;
    if (desc.includes('777') || desc.includes('787')) return LOOKUP_MAP.get('B77W') ?? null;
    if (desc.includes('757') || desc.includes('767')) return LOOKUP_MAP.get('B752') ?? null;
    if (desc.includes('737')) return LOOKUP_MAP.get('B738') ?? null;
    if (desc.includes('ATR')) return LOOKUP_MAP.get('AT76') ?? null;
    if (desc.includes('DASH 8') || desc.includes('Q400')) return LOOKUP_MAP.get('DH8D') ?? null;
    if (desc.includes('EMBRAER') || desc.includes('E190') || desc.includes('E195')) return LOOKUP_MAP.get('E195') ?? null;
    if (desc.includes('CRJ')) return LOOKUP_MAP.get('CRJ9') ?? null;
    if (desc.includes('REAPER') || desc.includes('MQ-9')) return LOOKUP_MAP.get('MQ9') ?? null;
    if (desc.includes('GLIDER') || desc.includes('SAILPLANE') || desc.includes('ASK') || desc.includes('SCHLEICHER')) return LOOKUP_MAP.get('GLID') ?? null;
    if (desc.includes('CONCORDE')) return LOOKUP_MAP.get('CONC') ?? null;
    if (desc.includes('BLACKBIRD') || desc.includes('SR-71')) return LOOKUP_MAP.get('SR71') ?? null;
    if (desc.includes('EDGE 540') || desc.includes('EXTRA 300')) return LOOKUP_MAP.get('E540') ?? null;
  }

  return null;
}

export function getFallbackSilhouette(category: 'AIR' | 'MIL' | 'RAIL' | 'SAT', operatorKey?: string): SilhouetteId {
  if (category === 'SAT') return 'space-iss';
  if (category === 'RAIL') return operatorKey === 'IJPP_BUS' ? 'bus-ijpp' : 'train-sz';
  if (category === 'MIL') return 'eurofighter';
  if (operatorKey === 'HELI') return 'heli-light';
  if (operatorKey === 'PRIVATE') return 'cessna-citation';
  return 'generic-jet';
}
