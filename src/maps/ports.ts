// The cities with a harbor or a river landing on each map, by the kind they
// have. Ports stay where they are, so these stand in every game, once the city
// has been founded. Each list is our own choice of well known ports, at least 7
// squares apart, so that no station reaches two. A sea port up a river, such as London, stands on the river.
type Ports = Record<string, string[]>

export const easternPorts: Ports = {
  seaport: [
    'boston', 'new-york', 'philadelphia', 'baltimore', 'norfolk', 'charleston',
    'savannah', 'mobile', 'new-orleans', 'portland', 'montreal', 'buffalo',
    'cleveland', 'chicago',
  ],
  landing: [
    'albany', 'pittsburgh', 'cincinnati', 'louisville', 'evansville', 'nashville',
    'st-louis', 'memphis', 'vicksburg', 'davenport', 'minneapolis', 'kansas-city',
  ],
}
export const westernPorts: Ports = {
  seaport: [
    'chicago', 'milwaukee', 'duluth', 'new-orleans', 'galveston', 'corpus-christi',
    'san-diego', 'los-angeles', 'san-francisco', 'portland', 'seattle',
  ],
  landing: [
    'st-louis', 'memphis', 'vicksburg', 'shreveport', 'quincy', 'davenport',
    'minneapolis', 'kansas-city', 'omaha', 'sioux-city', 'sacramento',
  ],
}
export const englandPorts: Ports = {
  dock: [
    'london', 'liverpool', 'bristol', 'cardiff', 'swansea', 'plymouth',
    'southampton', 'dover', 'ipswich', 'hull', 'newcastle', 'edinburgh', 'greenock',
  ],
  wharf: [
    'gloucester', 'worcester', 'shrewsbury', 'burton', 'nottingham', 'lincoln',
    'york', 'cambridge', 'bedford', 'reading',
  ],
}
export const europePorts: Ports = {
  harbor: [
    'hamburg', 'bremen', 'rotterdam', 'antwerp', 'le-havre', 'nantes',
    'bordeaux', 'marseille', 'genoa', 'venice', 'trieste', 'gdansk', 'szczecin',
  ],
  rhinequay: [
    'cologne', 'mannheim', 'basel', 'paris', 'lyon', 'magdeburg', 'dresden',
    'regensburg', 'vienna', 'budapest', 'warsaw', 'krakow',
  ],
}
export const japanPorts: Ports = {
  treatyport: [
    'yokohama', 'nagoya', 'kobe', 'hiroshima', 'kokura', 'nagasaki', 'kagoshima',
    'tsuruga', 'niigata', 'hakodate', 'muroran', 'otaru',
  ],
}
export const southAfricaPorts: Ports = {
  exportharbor: [
    'cape-town', 'mossel-bay', 'port-elizabeth', 'east-london', 'durban',
    'richards-bay', 'lourenco-marques', 'port-nolloth', 'luderitz',
  ],
}
export const australiaPorts: Ports = {
  woolport: [
    'sydney', 'newcastle', 'brisbane', 'maryborough-qld', 'melbourne',
    'portland', 'adelaide', 'port-augusta', 'hobart', 'devonport',
  ],
  paddlewharf: [
    'albury', 'echuca', 'swan-hill', 'mildura', 'murray-bridge', 'wagga-wagga',
    'hay', 'wilcannia', 'bourke',
  ],
}
export const southAmericaPorts: Ports = {
  coffeeport: [
    'rio-de-janeiro', 'santos', 'paranagua', 'rio-grande', 'montevideo',
    'buenos-aires', 'bahia-blanca', 'valdivia', 'concepcion', 'valparaiso',
    'coquimbo', 'antofagasta', 'iquique',
  ],
  landing: [
    'porto-alegre', 'rosario', 'santa-fe', 'paysandu', 'concordia', 'corrientes',
    'posadas', 'asuncion', 'villa-concepcion',
  ],
}
export const indiaPorts: Ports = {
  juteport: [
    'karachi', 'bhavnagar', 'bombay', 'marmagao', 'mangalore', 'calicut', 'cochin',
    'tuticorin', 'madras', 'vizagapatam', 'calcutta', 'chittagong',
  ],
  ghat: [
    'agra', 'cawnpore', 'benares', 'patna', 'bhagalpur', 'dacca',
    'gauhati', 'dibrugarh', 'multan', 'sukkur', 'hyderabad-sind',
  ],
}
