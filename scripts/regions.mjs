// What scripts/region.mjs needs to know about each region.
import { europe } from './europe.mjs'
import { britain } from './britain.mjs'
import { japan } from './japan.mjs'
import { southAfrica } from './south-africa.mjs'
import { australia } from './australia.mjs'
import { southAmerica } from './south-america.mjs'
import { india } from './india.mjs'

const eastern = {
  milesPerSquare: 6.25,
  center: [-81.5, 38.4],
  start: 1830,
  major: [
  'Mississippi', 'Missouri', 'Ohio', 'Tennessee', 'Cumberland', 'Wabash',
  'Illinois', 'Arkansas', 'Red', 'White', 'Hudson', 'Mohawk', 'Connecticut',
  'Delaware', 'Susquehanna', 'W. Branch Susquehanna', 'Potomac', 'James',
  'Allegheny', 'Monongahela', 'Kanawha', 'Roanoke', 'Savannah', 'Altamaha',
  'Cape Fear', 'Great Pee Dee', 'Santee', 'Congaree', 'Chattahoochee',
  'Alabama', 'Tombigbee', 'Pearl', 'St. Lawrence', 'Ottawa', 'Kennebec',
  'Penobscot', 'Merrimack', 'Wisconsin', 'Des Moines', 'Niagara', 'St. Clair',
  'Saint John', 'Minnesota', 'Kentucky', 'Scioto',
],
  // The cities, larger ones of 1830 first. The choice is ours. It covers the
  // largest places of 1830 that stand far enough apart, and those that grew up
  // inland during the century.
  names: [
    'New York', 'Philadelphia', 'Boston', 'Baltimore', 'New Orleans',
    'Cincinnati', 'Charleston', 'Albany', 'Washington,  D.C.', 'Pittsburgh',
    'Richmond', 'Louisville', 'Providence', 'St. Louis', 'Montréal', 'Buffalo',
    'Rochester', 'Savannah', 'Norfolk', 'Hartford', 'New Haven', 'Cleveland',
    'Detroit', 'Nashville', 'Mobile', 'Memphis', 'Lexington', 'Portland',
    'Worcester', 'Syracuse', 'Utica', 'Chicago', 'Toronto', 'Augusta',
    'Columbus', 'Portsmouth', 'Reading', 'Trenton', 'Poughkeepsie', 'Norwich',
    'Petersburg', 'Fredericksburg', 'Frederick', 'Fayetteville', 'New Bern',
    'Indianapolis', 'Milwaukee', 'Springfield', 'Harrisburg', 'Lancaster',
    'Wilmington', 'Raleigh', 'Columbia', 'Charlotte', 'Greensboro', 'Macon',
    'Atlanta', 'Montgomery', 'Birmingham', 'Chattanooga', 'Knoxville',
    'Huntsville', 'Vicksburg', 'Natchez', 'Jackson', 'Baton Rouge',
    'Pensacola', 'Tallahassee', 'Jacksonville', 'Little Rock', 'Lynchburg',
    'Roanoke', 'Charlottesville', 'Wheeling', 'Parkersburg', 'Cumberland',
    'Altoona', 'Scranton', 'Binghamton', 'Elmira', 'Erie', 'Toledo', 'Dayton',
    'Fort Wayne', 'Terre Haute', 'Evansville', 'Peoria', 'Davenport', 'Quincy',
    'Dubuque', 'Des Moines', 'Kansas City', 'Jefferson City', 'Madison',
    'Green Bay', 'Minneapolis', 'La Crosse', 'Grand Rapids', 'Lansing',
    'Saginaw', 'Kingston', 'Burlington', 'Concord', 'Bangor',
    'Cape Girardeau', 'Paducah', 'Bowling Green', 'Asheville', 'Watertown',
  ],
  // The year each of the younger ones was founded, laid out or first made a
  // town. The rest were there by the start.
  founded: {
    Chicago: 1833, Dubuque: 1833, Milwaukee: 1835, Davenport: 1836,
    Madison: 1836, Atlanta: 1837, Toledo: 1837, 'Grand Rapids': 1838,
    Chattanooga: 1839, Scranton: 1840, 'La Crosse': 1842, 'Des Moines': 1843,
    Lansing: 1847, Altoona: 1849, 'Kansas City': 1850, Roanoke: 1852,
    Minneapolis: 1856, Birmingham: 1871,
  },
  // Where several cities share a name, the state.
  states: {
    Portsmouth: 'New Hampshire', Reading: 'Pennsylvania', Trenton: 'New Jersey',
    Poughkeepsie: 'New York', Norwich: 'Connecticut', Petersburg: 'Virginia',
    Fredericksburg: 'Virginia', Frederick: 'Maryland',
    Fayetteville: 'North Carolina', 'New Bern': 'North Carolina',
    Macon: 'Georgia', Birmingham: 'Alabama', Greensboro: 'North Carolina',
    Cumberland: 'Maryland', Quincy: 'Illinois', Jackson: 'Mississippi',
    Portland: 'Maine', Columbus: 'Ohio', Springfield: 'Illinois',
    Lancaster: 'Pennsylvania', Wilmington: 'North Carolina',
    Jacksonville: 'Florida',
    Kingston: 'Ontario', Burlington: 'Vermont', Charleston: 'South Carolina',
    Augusta: 'Georgia', Albany: 'New York', Rochester: 'New York',
    Columbia: 'South Carolina', Concord: 'New Hampshire', Madison: 'Wisconsin',
    'Kansas City': 'Missouri', 'Bowling Green': 'Kentucky',
    Watertown: 'New York', Lexington: 'Kentucky', Richmond: 'Virginia',
    Huntsville: 'Alabama', Paducah: 'Kentucky',
  },
}
const western = {
  milesPerSquare: 8,
  center: [-105.5, 38.4],
  start: 1866,
  // The plains rise to a mile above the sea without a hill, so heights here are
  // measured from the low ground around each square.
  relief: true,
  major: [
    'Mississippi', 'Missouri', 'Arkansas', 'Red', 'Platte', 'North Platte',
    'South Platte', 'Kansas', 'Rio Grande', 'Pecos', 'Brazos', 'Colorado',
    'Canadian', 'Yellowstone', 'Snake', 'Columbia', 'Willamette',
    'Sacramento', 'San Joaquin', 'Green', 'Gila', 'Des Moines', 'Illinois',
    'Minnesota', 'Wisconsin', 'White', 'Ohio', 'Humboldt', 'James', 'Sabine',
    'Trinity', 'Bighorn',
  ],
  // Larger or older ones first. The choice is ours: the river and Gulf cities
  // where lines west began, the ports of the Pacific, and the towns the
  // railroads and mines made between them.
  names: [
    'St. Louis', 'New Orleans', 'Chicago', 'San Francisco', 'Milwaukee',
    'Memphis', 'Sacramento', 'Kansas City', 'Omaha', 'Galveston',
    'San Antonio', 'Salt Lake City', 'Portland', 'Denver', 'Minneapolis',
    'Houston', 'Los Angeles', 'Dallas', 'Fort Worth', 'Austin', 'Santa Fe',
    'Stockton', 'San Jose', 'San Diego', 'Seattle', 'Davenport', 'Dubuque',
    'Des Moines', 'Peoria', 'Quincy', 'Springfield', 'Little Rock',
    'Shreveport', 'Vicksburg', 'Baton Rouge', 'La Crosse', 'Green Bay',
    'Cedar Rapids', 'Sioux City', 'Topeka', 'St. Joseph', 'Jefferson City',
    'Fort Smith', 'Waco', 'Corpus Christi', 'Laredo', 'El Paso', 'Tucson',
    'Yuma', 'San Bernardino', 'Santa Barbara', 'Eugene', 'Salem',
    'Walla Walla', 'Boise', 'Helena', 'Butte', 'Bozeman', 'Missoula',
    'Pueblo', 'Albuquerque', 'Ogden', 'Provo', 'Grand Island', 'Salina',
    'Sioux Falls', 'Duluth', 'Mankato', 'Lincoln', 'Cheyenne', 'Laramie',
    'North Platte', 'Reno', 'Elko', 'Bakersfield', 'Wichita', 'Phoenix',
    'Colorado Springs', 'Fargo', 'Dodge City', 'Bismarck', 'Fresno',
    'Redding', 'Spokane', 'Tacoma', 'Joplin', 'Roswell', 'Rapid City',
    'Miles City', 'Durango', 'Pierre', 'Abilene', 'Aberdeen', 'Billings',
    'Flagstaff', 'Tulsa', 'Grand Junction', 'Medford', 'Needles',
    'Great Falls', 'Midland', 'Yakima', 'Minot', 'Amarillo', 'Casper',
    'Oklahoma City', 'Pocatello', 'Lubbock', 'Las Vegas', 'Twin Falls',
  ],
  founded: {
    Lincoln: 1867, Cheyenne: 1867, Laramie: 1868, 'North Platte': 1868,
    Reno: 1868, Elko: 1869, Bakersfield: 1869, Wichita: 1870, Phoenix: 1870,
    'Colorado Springs': 1871, Fargo: 1871, 'Dodge City': 1872,
    Bismarck: 1872, Fresno: 1872, Redding: 1872, Spokane: 1873, Tacoma: 1873,
    Joplin: 1873, Roswell: 1873, 'Rapid City': 1876, 'Miles City': 1877,
    Durango: 1880, Pierre: 1880, Abilene: 1881, Aberdeen: 1881,
    Billings: 1882, Flagstaff: 1882, Tulsa: 1882, 'Grand Junction': 1882,
    McCook: 1882, Medford: 1883, Needles: 1883, 'Great Falls': 1884,
    Midland: 1885, Yakima: 1885, Minot: 1886, Amarillo: 1887, Casper: 1888,
    'Oklahoma City': 1889, Pocatello: 1889, Lubbock: 1890, 'Las Vegas': 1905,
    'Twin Falls': 1904,
  },
  states: {
    Portland: 'Oregon', Springfield: 'Missouri', Salem: 'Oregon',
    Abilene: 'Texas', Aberdeen: 'South Dakota', Midland: 'Texas',
    Quincy: 'Illinois', 'Las Vegas': 'Nevada', Lincoln: 'Nebraska',
    'Kansas City': 'Missouri', Durango: 'Colorado', Medford: 'Oregon',
    Jackson: 'Mississippi', Stockton: 'California', Peoria: 'Illinois',
    Fargo: 'North Dakota', Helena: 'Montana', Houston: 'Texas',
    Dallas: 'Texas', Austin: 'Texas', Phoenix: 'Arizona',
    Bakersfield: 'California', Needles: 'California', Milwaukee: 'Wisconsin',
    Memphis: 'Tennessee', Denver: 'Colorado', Seattle: 'Washington',
    'St. Joseph': 'Missouri', Laredo: 'Texas', Waco: 'Texas',
    'San Antonio': 'Texas', 'Grand Island': 'Nebraska', Salina: 'Kansas',
    Davenport: 'Iowa', Roswell: 'New Mexico', Pierre: 'South Dakota',
    'Fort Worth': 'Texas', Vicksburg: 'Mississippi', Pueblo: 'Colorado',
  },
}
// England, Wales and the south of Scotland. britain.mjs has the towns.
const england = {
  milesPerSquare: 2.35,
  center: [-2, 53],
  parallels: [50.5, 55.5],
  start: 1828,
  coast: 'ne_10m_land',
  moreRivers: ['ne_10m_rivers_europe'],
  heights: 'elev-britain.csv',
  minutes: 1,
  // The hills are low, so a step is smaller than in America.
  step: 100,
  major: ['Thames', 'Severn', 'Trent', 'Great Ouse', 'Wye', 'Tweed', 'Swale'],
  names: britain.map(([name]) => name),
  at: Object.fromEntries(britain.map(([name, at]) => [name, at])),
  // Both sets of figures. britain.mjs says which are estimates.
  counts: Object.fromEntries(
    britain.map(([name, , counted, estimated]) => [
      name,
      { ...estimated, ...counted },
    ]),
  ),
  founded: { Middlesbrough: 1830, Crewe: 1843, Barrow: 1846 },
  states: {},
}
export const regions = {
  'eastern-usa': eastern,
  'western-usa': western,
  england,
  europe,
  japan,
  'south-africa': southAfrica,
  australia,
  'south-america': southAmerica,
  india,
}
