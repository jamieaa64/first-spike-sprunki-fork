// Where each kind of industry belongs on the five oldest maps: the IDs of the
// towns it stands around. The kinds left out can go anywhere that the land suits
// them. A simple picture of where each trade was found over the years of a game.
// The newer maps have their lists in scenarios.ts.
type Homes = Record<string, string[]>

export const westernHomes: Homes = {
  // Not on the Great Salt Lake.
  seaport: [
    'chicago', 'milwaukee', 'green-bay', 'duluth', 'new-orleans', 'galveston',
    'houston', 'corpus-christi', 'san-diego', 'los-angeles', 'santa-barbara',
    'san-francisco', 'san-jose', 'seattle', 'tacoma',
  ],
  mine: [
    'chicago', 'peoria', 'springfield', 'st-louis', 'quincy', 'des-moines',
    'davenport', 'jefferson-city', 'kansas-city', 'st-joseph', 'topeka',
    'fort-smith', 'joplin', 'tulsa', 'pueblo', 'colorado-springs', 'denver',
    'cheyenne', 'laramie', 'provo', 'salt-lake-city', 'albuquerque', 'santa-fe',
    'durango', 'grand-junction', 'billings', 'miles-city', 'bozeman', 'great-falls',
    'helena', 'seattle', 'tacoma', 'yakima', 'bismarck',
  ],
  camp: [
    'green-bay', 'la-crosse', 'milwaukee', 'duluth', 'minneapolis', 'eugene',
    'salem', 'portland', 'medford', 'seattle', 'tacoma', 'spokane', 'missoula',
    'helena', 'boise', 'sacramento', 'reno', 'redding', 'san-francisco',
    'flagstaff', 'durango', 'denver', 'rapid-city', 'fort-smith', 'little-rock',
    'shreveport', 'memphis', 'vicksburg', 'houston', 'baton-rouge', 'new-orleans',
  ],
  farm: [
    'chicago', 'milwaukee', 'peoria', 'springfield', 'quincy', 'st-louis',
    'jefferson-city', 'kansas-city', 'st-joseph', 'topeka', 'omaha', 'lincoln',
    'des-moines', 'cedar-rapids', 'davenport', 'dubuque', 'sioux-city',
    'sioux-falls', 'mankato', 'minneapolis', 'la-crosse', 'green-bay', 'fargo',
    'aberdeen', 'minot', 'bismarck', 'grand-island', 'salina', 'wichita',
    'dodge-city', 'oklahoma-city', 'denver', 'sacramento', 'stockton', 'fresno',
    'redding', 'san-jose', 'portland', 'salem', 'eugene', 'walla-walla', 'spokane',
    'salt-lake-city', 'ogden', 'provo', 'boise', 'twin-falls', 'pocatello',
    'great-falls', 'little-rock', 'memphis', 'dallas', 'fort-worth', 'waco',
    'austin', 'lubbock', 'amarillo',
  ],
  ranch: [
    'fort-worth', 'waco', 'austin', 'san-antonio', 'laredo', 'corpus-christi',
    'abilene', 'midland', 'lubbock', 'amarillo', 'el-paso', 'roswell', 'tucson',
    'santa-fe', 'albuquerque', 'dodge-city', 'wichita', 'salina', 'topeka',
    'kansas-city', 'oklahoma-city', 'tulsa', 'omaha', 'grand-island',
    'north-platte', 'cheyenne', 'laramie', 'casper', 'denver', 'pueblo',
    'rapid-city', 'pierre', 'miles-city', 'billings', 'bozeman', 'helena',
    'great-falls', 'boise', 'elko', 'santa-barbara',
  ],
  packer: [
    'chicago', 'milwaukee', 'st-louis', 'kansas-city', 'st-joseph', 'omaha',
    'lincoln', 'topeka', 'wichita', 'sioux-city', 'des-moines', 'cedar-rapids',
    'dubuque', 'davenport', 'peoria', 'minneapolis', 'oklahoma-city', 'fort-worth',
    'dallas', 'waco', 'austin', 'san-antonio', 'denver', 'salt-lake-city',
    'portland', 'san-francisco', 'los-angeles',
  ],
  oremine: [
    'denver', 'colorado-springs', 'pueblo', 'durango', 'grand-junction', 'helena',
    'butte', 'missoula', 'boise', 'spokane', 'salt-lake-city', 'ogden', 'provo',
    'reno', 'elko', 'las-vegas', 'sacramento', 'tucson', 'phoenix', 'flagstaff',
    'el-paso', 'santa-fe', 'albuquerque', 'rapid-city',
  ],
  smelter: [
    'denver', 'pueblo', 'durango', 'helena', 'butte', 'great-falls',
    'salt-lake-city', 'ogden', 'provo', 'reno', 'sacramento', 'san-francisco',
    'tacoma', 'el-paso', 'tucson', 'rapid-city', 'omaha', 'kansas-city', 'joplin',
    'st-louis',
  ],
  plantation: [
    'memphis', 'little-rock', 'fort-smith', 'vicksburg', 'shreveport',
    'baton-rouge', 'new-orleans', 'dallas', 'fort-worth', 'waco', 'austin',
    'houston', 'san-antonio', 'corpus-christi', 'abilene', 'lubbock',
    'oklahoma-city', 'tulsa', 'phoenix', 'fresno', 'bakersfield',
  ],
  textiles: [
    'memphis', 'little-rock', 'vicksburg', 'shreveport', 'new-orleans', 'dallas',
    'fort-worth', 'waco', 'austin', 'houston', 'galveston', 'san-antonio',
    'st-louis', 'chicago', 'milwaukee',
  ],
  steelworks: [
    'chicago', 'milwaukee', 'peoria', 'st-louis', 'kansas-city', 'duluth', 'pueblo',
    'provo', 'houston', 'san-francisco', 'los-angeles', 'san-bernardino',
    'portland', 'seattle',
  ],
  orchard: [
    'los-angeles', 'san-bernardino', 'san-diego', 'santa-barbara', 'san-jose',
    'sacramento', 'stockton', 'fresno', 'bakersfield', 'medford', 'eugene', 'salem',
    'portland', 'yakima', 'walla-walla', 'spokane', 'boise', 'grand-junction',
    'corpus-christi',
  ],
  papermill: [
    'green-bay', 'milwaukee', 'la-crosse', 'duluth', 'minneapolis', 'chicago',
    'st-louis', 'portland', 'salem', 'seattle', 'tacoma', 'spokane', 'memphis',
    'little-rock', 'shreveport', 'baton-rouge', 'houston',
  ],
  well: [
    'tulsa', 'oklahoma-city', 'wichita', 'fort-worth', 'abilene', 'midland',
    'amarillo', 'roswell', 'houston', 'corpus-christi', 'laredo', 'shreveport',
    'baton-rouge', 'los-angeles', 'bakersfield', 'santa-barbara', 'casper',
  ],
  refinery: [
    'tulsa', 'oklahoma-city', 'wichita', 'fort-worth', 'dallas', 'houston',
    'galveston', 'corpus-christi', 'shreveport', 'baton-rouge', 'new-orleans',
    'los-angeles', 'bakersfield', 'san-francisco', 'casper', 'denver',
    'salt-lake-city', 'kansas-city', 'st-louis', 'chicago',
  ],
  autos: [
    'chicago', 'milwaukee', 'st-louis', 'kansas-city', 'minneapolis', 'omaha',
    'des-moines', 'memphis', 'dallas', 'denver', 'seattle', 'san-francisco',
    'los-angeles',
  ],
}

export const easternHomes: Homes = {
  mine: [
    'pittsburgh', 'wheeling', 'parkersburg', 'cumberland', 'altoona', 'scranton',
    'harrisburg', 'reading', 'elmira', 'richmond', 'roanoke', 'knoxville',
    'chattanooga', 'birmingham', 'lexington', 'cleveland', 'columbus', 'saginaw',
    'indianapolis', 'terre-haute', 'evansville', 'bowling-green', 'paducah',
    'springfield', 'peoria', 'st-louis', 'des-moines', 'jefferson-city',
    'kansas-city',
  ],
  camp: [
    'bangor', 'portland', 'concord', 'burlington', 'watertown', 'utica', 'albany',
    'montreal', 'kingston', 'erie', 'buffalo', 'elmira', 'binghamton', 'scranton',
    'altoona', 'parkersburg', 'roanoke', 'asheville', 'knoxville', 'detroit',
    'saginaw', 'lansing', 'grand-rapids', 'green-bay', 'madison', 'la-crosse',
    'minneapolis', 'norfolk', 'new-bern', 'wilmington', 'fayetteville', 'raleigh',
    'columbia', 'charleston', 'augusta', 'savannah', 'macon', 'jacksonville',
    'tallahassee', 'pensacola', 'mobile', 'montgomery', 'jackson', 'natchez',
    'little-rock', 'memphis', 'cape-girardeau', 'paducah',
  ],
  farm: [
    'concord', 'worcester', 'hartford', 'burlington', 'poughkeepsie', 'albany',
    'utica', 'syracuse', 'rochester', 'buffalo', 'montreal', 'kingston', 'toronto',
    'trenton', 'philadelphia', 'reading', 'lancaster', 'harrisburg', 'baltimore',
    'frederick', 'fredericksburg', 'charlottesville', 'richmond', 'raleigh',
    'greensboro', 'charlotte', 'columbia', 'parkersburg', 'cleveland', 'columbus',
    'dayton', 'cincinnati', 'toledo', 'fort-wayne', 'indianapolis', 'terre-haute',
    'evansville', 'louisville', 'lexington', 'bowling-green', 'nashville',
    'huntsville', 'memphis', 'paducah', 'cape-girardeau', 'st-louis', 'springfield',
    'peoria', 'quincy', 'davenport', 'dubuque', 'des-moines', 'jefferson-city',
    'kansas-city', 'chicago', 'milwaukee', 'madison', 'la-crosse', 'minneapolis',
    'detroit', 'lansing', 'grand-rapids',
  ],
  plantation: [
    'raleigh', 'fayetteville', 'new-bern', 'charlotte', 'columbia', 'charleston',
    'augusta', 'savannah', 'macon', 'atlanta', 'montgomery', 'birmingham',
    'huntsville', 'mobile', 'pensacola', 'tallahassee', 'jackson', 'vicksburg',
    'natchez', 'baton-rouge', 'new-orleans', 'memphis', 'little-rock',
  ],
  textiles: [
    'boston', 'worcester', 'providence', 'concord', 'portsmouth', 'portland',
    'norwich', 'hartford', 'new-haven', 'new-york', 'utica', 'trenton',
    'philadelphia', 'baltimore', 'richmond', 'lynchburg', 'greensboro', 'charlotte',
    'columbia', 'augusta', 'macon', 'atlanta', 'knoxville', 'huntsville',
  ],
  well: [
    'pittsburgh', 'erie', 'buffalo', 'elmira', 'wheeling', 'parkersburg',
    'columbus', 'dayton', 'fort-wayne', 'toledo', 'lansing', 'saginaw', 'lexington',
    'terre-haute', 'evansville', 'springfield', 'jackson', 'natchez', 'baton-rouge',
  ],
  refinery: [
    'pittsburgh', 'cleveland', 'erie', 'buffalo', 'wheeling', 'parkersburg',
    'toledo', 'detroit', 'chicago', 'indianapolis', 'louisville', 'st-louis',
    'kansas-city', 'new-york', 'philadelphia', 'baltimore', 'boston', 'charleston',
    'new-orleans', 'baton-rouge',
  ],
  ranch: [
    'kansas-city', 'jefferson-city', 'st-louis', 'springfield', 'peoria', 'quincy',
    'des-moines', 'davenport', 'dubuque', 'madison', 'minneapolis', 'chicago',
    'indianapolis', 'terre-haute', 'columbus', 'cincinnati', 'lexington',
    'nashville', 'little-rock', 'jacksonville',
  ],
  packer: [
    'chicago', 'milwaukee', 'st-louis', 'kansas-city', 'peoria', 'quincy',
    'davenport', 'dubuque', 'des-moines', 'minneapolis', 'indianapolis',
    'terre-haute', 'cincinnati', 'louisville', 'columbus', 'cleveland', 'detroit',
    'buffalo', 'pittsburgh', 'baltimore', 'philadelphia', 'new-york', 'boston',
  ],
  papermill: [
    'bangor', 'portland', 'concord', 'burlington', 'worcester', 'hartford',
    'albany', 'watertown', 'montreal', 'kingston', 'buffalo', 'erie',
    'philadelphia', 'harrisburg', 'lynchburg', 'richmond', 'savannah', 'mobile',
    'dayton', 'grand-rapids', 'madison', 'green-bay', 'la-crosse', 'minneapolis',
  ],
  steelworks: [
    'pittsburgh', 'wheeling', 'cleveland', 'erie', 'buffalo', 'altoona', 'scranton',
    'harrisburg', 'reading', 'philadelphia', 'trenton', 'baltimore', 'detroit',
    'toledo', 'columbus', 'cincinnati', 'chicago', 'milwaukee', 'st-louis',
    'birmingham', 'chattanooga',
  ],
  autos: [
    'detroit', 'lansing', 'saginaw', 'grand-rapids', 'toledo', 'cleveland',
    'fort-wayne', 'indianapolis', 'dayton', 'cincinnati', 'columbus', 'buffalo',
    'toronto', 'chicago', 'milwaukee', 'st-louis', 'kansas-city', 'louisville',
    'atlanta',
  ],
}

export const englandHomes: Homes = {
  mine: [
    'newcastle', 'sunderland', 'durham', 'darlington', 'whitehaven', 'leeds',
    'bradford', 'huddersfield', 'halifax', 'barnsley', 'doncaster', 'sheffield',
    'chesterfield', 'mansfield', 'nottingham', 'derby', 'leicester', 'burton',
    'stoke', 'stafford', 'wolverhampton', 'birmingham', 'coventry', 'manchester',
    'bolton', 'oldham', 'rochdale', 'wigan', 'warrington', 'blackburn', 'preston',
    'chester', 'wrexham', 'cardiff', 'newport', 'swansea', 'merthyr-tydfil',
    'carmarthen', 'bristol', 'bath', 'glasgow', 'edinburgh', 'stirling',
    'kilmarnock', 'ayr',
  ],
  steelworks: [
    'sheffield', 'leeds', 'chesterfield', 'derby', 'birmingham', 'wolverhampton',
    'stoke', 'manchester', 'warrington', 'wrexham', 'merthyr-tydfil', 'cardiff',
    'newport', 'swansea', 'newcastle', 'sunderland', 'durham', 'middlesbrough',
    'darlington', 'barrow', 'lincoln', 'glasgow', 'edinburgh', 'kilmarnock',
  ],
  factory: [
    'birmingham', 'coventry', 'wolverhampton', 'manchester', 'bolton', 'oldham',
    'preston', 'liverpool', 'leeds', 'bradford', 'huddersfield', 'halifax',
    'sheffield', 'doncaster', 'hull', 'york', 'nottingham', 'leicester', 'derby',
    'lincoln', 'stoke', 'stafford', 'crewe', 'northampton', 'bedford', 'luton',
    'peterborough', 'london', 'reading', 'swindon', 'chelmsford', 'ipswich',
    'norwich', 'gloucester', 'bristol', 'cardiff', 'portsmouth', 'southampton',
    'plymouth', 'banbury', 'newcastle', 'darlington', 'glasgow', 'edinburgh',
    'kilmarnock',
  ],
  textiles: [
    'manchester', 'bolton', 'oldham', 'rochdale', 'wigan', 'warrington',
    'blackburn', 'preston', 'lancaster', 'liverpool', 'kendal', 'carlisle', 'leeds',
    'bradford', 'huddersfield', 'halifax', 'nottingham', 'derby', 'mansfield',
    'chesterfield', 'leicester', 'norwich', 'glasgow', 'greenock', 'kilmarnock',
    'stirling', 'hawick',
  ],
  hopgarden: [
    'canterbury', 'maidstone', 'hastings', 'dover', 'brighton', 'guildford',
    'winchester', 'chelmsford', 'worcester', 'hereford', 'shrewsbury', 'gloucester',
  ],
  flock: [
    'kendal', 'dumfries', 'hawick', 'berwick', 'brecon', 'aberystwyth',
    'caernarfon', 'hereford', 'exeter', 'barnstaple', 'truro', 'salisbury',
    'cheltenham', 'banbury', 'boston', 'kings-lynn', 'bury-st-edmunds', 'hastings',
    'scarborough',
  ],
  glassworks: [
    'liverpool', 'warrington', 'manchester', 'birmingham', 'wolverhampton',
    'bristol', 'london', 'leeds', 'barnsley', 'doncaster', 'york', 'newcastle',
    'sunderland', 'glasgow', 'edinburgh',
  ],
  saltworks: [
    'chester', 'crewe', 'warrington', 'stafford', 'worcester', 'middlesbrough',
    'darlington',
  ],
  chemplant: [
    'liverpool', 'warrington', 'manchester', 'chester', 'crewe', 'stoke',
    'birmingham', 'bristol', 'swansea', 'hull', 'newcastle', 'sunderland', 'durham',
    'middlesbrough', 'glasgow',
  ],
  autos: [
    'coventry', 'birmingham', 'wolverhampton', 'oxford', 'luton', 'derby',
    'manchester', 'liverpool', 'crewe', 'bristol', 'southampton', 'london',
  ],
}

export const europeHomes: Homes = {
  mine: [
    'essen', 'dortmund', 'dusseldorf', 'munster', 'cologne', 'saarbrucken', 'metz',
    'liege', 'brussels', 'lille', 'eindhoven', 'saintetienne', 'montpellier',
    'toulouse', 'leipzig', 'dresden', 'prague', 'pilsen', 'ostrava', 'katowice',
    'krakow', 'wroclaw', 'miskolc', 'budapest', 'pecs', 'graz', 'sarajevo',
  ],
  steelworks: [
    'essen', 'dortmund', 'dusseldorf', 'saarbrucken', 'metz', 'nancy', 'luxembourg',
    'liege', 'lille', 'saintetienne', 'lyon', 'bremen', 'hanover', 'magdeburg',
    'leipzig', 'kassel', 'ostrava', 'katowice', 'krakow', 'wroclaw', 'prague',
    'pilsen', 'brno', 'vienna', 'graz', 'linz', 'budapest', 'miskolc', 'kosice',
    'milan', 'turin', 'genoa', 'trieste',
  ],
  armsworks: [
    'essen', 'dusseldorf', 'liege', 'saintetienne', 'lyon', 'paris', 'orleans',
    'tours', 'berlin', 'kassel', 'erfurt', 'mannheim', 'karlsruhe', 'stuttgart',
    'augsburg', 'munich', 'pilsen', 'prague', 'brno', 'vienna', 'linz', 'graz',
    'budapest', 'warsaw', 'turin', 'milan', 'genoa', 'verona', 'trieste', 'bern',
    'zurich',
  ],
  sheepfarm: [
    'munster', 'hanover', 'magdeburg', 'erfurt', 'lubeck', 'rostock', 'szczecin',
    'bydgoszcz', 'poznan', 'wroclaw', 'lublin', 'krakow', 'nuremberg', 'augsburg',
    'stuttgart', 'salzburg', 'bern', 'rennes', 'tours', 'orleans', 'reims', 'dijon',
    'limoges', 'clermontferrand', 'toulouse', 'montpellier', 'bologna', 'florence',
    'ancona', 'brno', 'kosice', 'debrecen', 'szeged', 'pecs', 'zagreb', 'ljubljana',
    'sarajevo', 'aarhus', 'aalborg', 'esbjerg',
  ],
  woolmill: [
    'lille', 'reims', 'rouen', 'paris', 'strasbourg', 'lyon', 'montpellier',
    'liege', 'eindhoven', 'cologne', 'bremen', 'hanover', 'berlin', 'leipzig',
    'dresden', 'augsburg', 'stuttgart', 'mannheim', 'zurich', 'lodz', 'warsaw',
    'bydgoszcz', 'wroclaw', 'katowice', 'brno', 'vienna', 'linz', 'graz',
    'budapest', 'milan', 'turin', 'verona', 'florence',
  ],
  vineyard: [
    'bordeaux', 'toulouse', 'montpellier', 'marseille', 'nice', 'lyon', 'dijon',
    'reims', 'orleans', 'tours', 'nantes', 'strasbourg', 'freiburg', 'karlsruhe',
    'mannheim', 'frankfurt', 'stuttgart', 'nuremberg', 'metz', 'geneva', 'lausanne',
    'turin', 'genoa', 'verona', 'venice', 'trieste', 'bologna', 'florence',
    'ancona', 'bolzano', 'vienna', 'graz', 'bratislava', 'brno', 'gyor', 'budapest',
    'miskolc', 'szeged', 'pecs', 'zagreb', 'ljubljana',
  ],
  winery: [
    'bordeaux', 'toulouse', 'montpellier', 'marseille', 'nice', 'lyon', 'dijon',
    'reims', 'orleans', 'tours', 'nantes', 'strasbourg', 'freiburg', 'karlsruhe',
    'mannheim', 'frankfurt', 'stuttgart', 'nuremberg', 'metz', 'geneva', 'lausanne',
    'turin', 'genoa', 'verona', 'venice', 'trieste', 'bologna', 'florence',
    'ancona', 'bolzano', 'vienna', 'graz', 'bratislava', 'brno', 'gyor', 'budapest',
    'miskolc', 'szeged', 'pecs', 'zagreb', 'ljubljana',
  ],
  nitratepit: [
    'magdeburg', 'hanover', 'erfurt', 'leipzig', 'kassel', 'strasbourg', 'freiburg',
    'nancy', 'toulouse', 'wroclaw', 'katowice', 'krakow',
  ],
  chemworks: [
    'mannheim', 'frankfurt', 'cologne', 'dusseldorf', 'dortmund', 'hamburg',
    'berlin', 'magdeburg', 'leipzig', 'munich', 'strasbourg', 'nancy', 'basel',
    'zurich', 'paris', 'rouen', 'lyon', 'grenoble', 'toulouse', 'marseille',
    'brussels', 'antwerp', 'rotterdam', 'milan', 'turin', 'vienna', 'linz',
    'budapest', 'prague', 'ostrava', 'katowice', 'krakow', 'szczecin', 'gdansk',
  ],
  well: [
    'hanover', 'groningen', 'strasbourg', 'bordeaux', 'krakow', 'kosice', 'vienna',
    'milan', 'bologna', 'szeged', 'pecs',
  ],
  refinery: [
    'hamburg', 'bremen', 'hanover', 'cologne', 'karlsruhe', 'leipzig', 'rotterdam',
    'antwerp', 'le-havre', 'rouen', 'nantes', 'bordeaux', 'marseille', 'strasbourg',
    'genoa', 'venice', 'trieste', 'rijeka', 'vienna', 'bratislava', 'budapest',
    'krakow', 'katowice',
  ],
  autos: [
    'paris', 'lille', 'rennes', 'lyon', 'turin', 'milan', 'stuttgart', 'mannheim',
    'frankfurt', 'munich', 'nuremberg', 'cologne', 'dortmund', 'kassel', 'hanover',
    'bremen', 'berlin', 'leipzig', 'antwerp', 'basel', 'prague', 'pilsen', 'brno',
    'graz', 'gyor', 'warsaw',
  ],
}

export const japanHomes: Homes = {
  mine: [
    'iizuka', 'kokura', 'fukuoka', 'omuta', 'kurume', 'saga', 'karatsu', 'nagasaki',
    'sasebo', 'shimonoseki', 'yamaguchi', 'sapporo', 'iwamizawa', 'tomakomai',
    'muroran', 'asahikawa', 'kushiro', 'iwaki', 'hitachi', 'mito',
  ],
  paddy: [
    'sapporo', 'iwamizawa', 'asahikawa', 'aomori', 'hirosaki', 'akita', 'morioka',
    'ishinomaki', 'sendai', 'yamagata', 'sakata', 'tsuruoka', 'yonezawa',
    'fukushima', 'koriyama', 'niigata', 'nagaoka', 'takada', 'toyama', 'kanazawa',
    'fukui', 'mito', 'utsunomiya', 'tokyo', 'chiba', 'hamamatsu', 'nagoya', 'gifu',
    'tsu', 'ise', 'hikone', 'kyoto', 'osaka', 'nara', 'himeji', 'okayama',
    'hiroshima', 'tottori', 'matsue', 'tokushima', 'matsuyama', 'kochi', 'niihama',
    'fukuoka', 'kurume', 'saga', 'kumamoto', 'yatsushiro', 'oita', 'miyazaki',
  ],
  mulberry: [
    'nagano', 'ueda', 'matsumoto', 'iida', 'kofu', 'maebashi', 'hachioji',
    'utsunomiya', 'aizuwakamatsu', 'fukushima', 'koriyama', 'yonezawa', 'yamagata',
    'sendai', 'ichinoseki', 'morioka', 'gifu', 'takayama', 'kyoto', 'maizuru',
    'toyooka', 'tottori', 'kumamoto', 'miyakonojo',
  ],
  silkmill: [
    'nagano', 'ueda', 'matsumoto', 'iida', 'kofu', 'maebashi', 'hachioji',
    'utsunomiya', 'fukushima', 'koriyama', 'yonezawa', 'yamagata', 'sendai',
    'morioka', 'gifu', 'nagoya', 'toyohashi', 'maizuru', 'toyooka', 'tottori',
    'himeji', 'okayama', 'kumamoto',
  ],
  weaver: [
    'kyoto', 'toyooka', 'hikone', 'fukui', 'kanazawa', 'toyama', 'nagaoka',
    'takada', 'tsuruoka', 'yonezawa', 'fukushima', 'koriyama', 'utsunomiya',
    'maebashi', 'hachioji', 'tokyo', 'kofu', 'gifu', 'toyohashi', 'fukuoka',
  ],
  teagarden: [
    'shizuoka', 'hamamatsu', 'numazu', 'odawara', 'gifu', 'tsu', 'yokkaichi', 'ise',
    'nara', 'kyoto', 'kochi', 'fukuoka', 'kurume', 'saga', 'nagasaki', 'kumamoto',
    'nobeoka', 'miyazaki', 'miyakonojo', 'kagoshima',
  ],
  treatyport: [
    'yokohama', 'tokyo', 'nagoya', 'yokkaichi', 'osaka', 'kobe', 'shimonoseki',
    'kokura', 'nagasaki', 'kagoshima', 'tsuruga', 'niigata', 'hakodate', 'muroran',
    'otaru',
  ],
  textiles: [
    'tokyo', 'yokohama', 'hamamatsu', 'toyohashi', 'nagoya', 'gifu', 'tsu',
    'yokkaichi', 'kyoto', 'nara', 'osaka', 'wakayama', 'kobe', 'himeji', 'okayama',
    'fukuyama', 'hiroshima', 'matsuyama', 'niihama', 'fukuoka', 'kurume',
    'kumamoto',
  ],
  oremine: [
    'niihama', 'hitachi', 'utsunomiya', 'akita', 'noshiro', 'morioka', 'kamaishi',
    'miyako', 'hachinohe', 'niigata', 'toyama', 'takayama', 'okayama', 'tsuyama',
    'oita',
  ],
  smelter: [
    'niihama', 'hitachi', 'utsunomiya', 'tokyo', 'yokohama', 'akita', 'sakata',
    'kamaishi', 'hachinohe', 'muroran', 'toyama', 'osaka', 'okayama', 'kokura',
    'omuta', 'oita',
  ],
  papermill: [
    'tomakomai', 'kushiro', 'asahikawa', 'hachinohe', 'ishinomaki', 'iwaki',
    'tokyo', 'numazu', 'shizuoka', 'nagoya', 'yonago', 'tokushima', 'niihama',
    'yatsushiro', 'nobeoka',
  ],
  steelworks: [
    'kokura', 'muroran', 'kamaishi', 'tokyo', 'yokohama', 'chiba', 'nagoya',
    'osaka', 'kobe', 'wakayama', 'himeji', 'hiroshima', 'kure', 'fukuyama', 'oita',
  ],
  shipyard: [
    'nagasaki', 'sasebo', 'kure', 'hiroshima', 'shimonoseki', 'okayama', 'kobe',
    'osaka', 'tsu', 'yokohama', 'tokyo', 'maizuru', 'hakodate',
  ],
  oilport: [
    'tokyo', 'yokohama', 'chiba', 'nagoya', 'yokkaichi', 'osaka', 'wakayama',
    'tokushima', 'okayama', 'kure', 'shimonoseki', 'kokura', 'oita', 'niigata',
    'akita', 'muroran', 'tomakomai',
  ],
  refinery: [
    'tokyo', 'yokohama', 'chiba', 'nagoya', 'yokkaichi', 'osaka', 'wakayama',
    'okayama', 'kure', 'shimonoseki', 'oita', 'niigata', 'akita', 'muroran',
    'tomakomai',
  ],
  autos: [
    'tokyo', 'yokohama', 'utsunomiya', 'maebashi', 'hamamatsu', 'toyohashi',
    'nagoya', 'osaka', 'okayama', 'hiroshima',
  ],
  electronics: [
    'tokyo', 'yokohama', 'hitachi', 'maebashi', 'sendai', 'nagano', 'ueda',
    'matsumoto', 'kofu', 'nagoya', 'kyoto', 'osaka', 'kobe', 'kumamoto', 'oita',
    'miyazaki',
  ],
}
