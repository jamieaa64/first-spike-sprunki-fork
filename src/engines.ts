// Types that ran in the United States, from the year each one appeared unless
// docs/research.md says otherwise. Prices, speeds and last years are ours. Fast
// engines suit mail and passengers, strong ones long freight trains. Speed 1
// is 40 mph. Drag is the time each extra car adds.
const america = [
  engine('best-friend', 'Best Friend', 1830, 10000, 0.6, 0.3, 1840),
  engine('grasshopper', 'Grasshopper', 1832, 10000, 0.5, 0.12, 1850),
  engine('norris', 'Norris 4-2-0', 1836, 20000, 0.8, 0.18, 1860),
  engine('american', 'American 4-4-0', 1845, 30000, 1, 0.12, 1897),
  engine('camel', 'Camel 0-8-0', 1848, 25000, 0.8, 0.04, 1873),
  engine('mogul', 'Mogul 2-6-0', 1860, 30000, 1.1, 0.08, 1909),
  engine('consolidation', 'Consolidation 2-8-0', 1866, 40000, 1.15, 0.035, 1915),
  engine('ten-wheeler', 'Ten-Wheeler 4-6-0', 1868, 40000, 1.6, 0.12, 1917),
  engine('shay', 'Shay', 1880, 20000, 0.5, 0.002, 1945),
  engine('atlantic', 'Atlantic 4-4-2', 1894, 55000, 2.1, 0.1, 1930),
  engine('pacific', 'Pacific 4-6-2', 1902, 60000, 2.2, 0.08, 1945),
  engine('mikado', 'Mikado 2-8-2', 1904, 50000, 1.7, 0.03, 1949),
  engine('berkshire', 'Berkshire 2-8-4', 1925, 65000, 2, 0.025, 1949),
  engine('hudson', 'Hudson 4-6-4', 1927, 70000, 2.5, 0.07, 1949),
  engine('gg1', 'GG1', 1934, 85000, 2.6, 0.035, 1960),
  engine('mallet', 'Mallet 4-6-6-4', 1936, 70000, 2, 0.018, 1955),
  engine('e-unit', 'E-unit', 1937, 75000, 2.7, 0.06, 1966),
  engine('f-unit', 'F-unit', 1939, 75000, 2.2, 0.02, 1960),
  engine('big-boy', 'Big Boy 4-8-8-4', 1941, 90000, 1.9, 0.01, 1955),
  engine('gp7', 'GP7', 1949, 75000, 2.4, 0.02, 1975),
  engine('sd40', 'SD40', 1966, 90000, 2.6, 0.012),
  engine('fp45', 'FP45', 1967, 105000, 3.2, 0.05),
]
// Types that ran on the continent of Europe, priced and rated beside the
// American ones. Electric engines need no wires here, as in the original.
const europe = [
  engine('g7', 'Prussian G 7', 1893, 30000, 1.1, 0.035, 1924),
  engine('de-glehn', 'de Glehn Atlantic', 1900, 55000, 2.1, 0.11, 1914),
  engine('p8', 'Prussian P 8', 1906, 50000, 1.8, 0.06, 1935),
  engine('s36', 'Bavarian S 3/6', 1908, 65000, 2.3, 0.08, 1931),
  engine('crocodile', 'Swiss Crocodile', 1920, 50000, 1.5, 0.015, 1940),
  engine('br01', 'DRG 01', 1926, 70000, 2.5, 0.065, 1949),
  engine('e18', 'DRG E 18', 1935, 80000, 2.8, 0.055, 1955),
  engine('br50', 'DRG 50', 1939, 60000, 1.9, 0.022, 1959),
  engine('a1242', 'SNCF 242 A 1', 1946, 70000, 2.6, 0.025, 1960),
  engine('v200', 'DB V 200', 1956, 100000, 3, 0.035, 1977),
  engine('e40', 'DB E 40', 1957, 80000, 2.6, 0.014, 1979),
  engine('re66', 'Swiss Re 6/6', 1972, 100000, 3.2, 0.012),
  engine('tgv', 'TGV Sud-Est', 1978, 150000, 4.5, 0.08),
  engine('eurostar', 'Eurostar', 1994, 185000, 4.65, 0.055),
]
// Types that ran in Britain, sold from the year docs/research.md gives.
const britain = [
  engine('royal-george', 'Royal George 0-6-0', 1828, 10000, 0.45, 0.12, 1857),
  engine('rocket', 'Rocket 0-2-2', 1829, 15000, 0.65, 0.26, 1836),
  engine('planet', 'Planet 2-2-0', 1830, 10000, 0.7, 0.22, 1845),
  engine('patentee', 'Patentee 2-2-2', 1834, 20000, 0.85, 0.16, 1860),
  engine('iron-duke', 'Iron Duke 4-2-2', 1847, 30000, 1.4, 0.15, 1880),
  engine('dx-goods', 'DX Goods 0-6-0', 1858, 30000, 1, 0.045, 1905),
  engine('stirling', 'Stirling Single 4-2-2', 1870, 40000, 1.75, 0.14, 1915),
  engine('midland-spinner', 'Midland Spinner 4-2-2', 1887, 50000, 2.05, 0.17, 1920),
  engine('webb', 'Webb Compound 0-8-0', 1893, 50000, 1.2, 0.022, 1945),
  engine('claud-hamilton', 'Claud Hamilton 4-4-0', 1900, 60000, 2, 0.1, 1940),
  engine('gresley-a1', 'Gresley A1 4-6-2', 1922, 60000, 2.4, 0.065, 1952),
  engine('stanier-8f', 'Stanier 8F 2-8-0', 1935, 60000, 1.8, 0.025, 1966),
  engine('a4', 'A4 4-6-2', 1935, 70000, 2.75, 0.06, 1966),
  engine('deltic', 'Deltic', 1961, 105000, 3, 0.04, 1981),
  engine('class-47', 'Class 47', 1962, 90000, 2.6, 0.015),
]
// Types that ran in Japan, bought abroad at first and then built at home. Their
// figures come from the real engines by the method in docs/research-japan.md. The
// gauge and the wires are left out, so the bullet trains run on any track.
const japan = [
  engine('no1', 'No. 1 2-4-0T', 1872, 20000, 1.15, 0.2, 1893),
  engine('jgr-7010', '7010 Goods 0-6-0', 1874, 25000, 0.95, 0.055, 1891),
  engine('benkei', 'Benkei 2-6-0', 1880, 25000, 1.05, 0.08, 1897),
  engine('b6', 'B6 0-6-2T', 1890, 35000, 1.15, 0.04, 1915),
  engine('jgr-5500', '5500 4-4-0', 1894, 40000, 1.55, 0.12, 1915),
  engine('jgr-9600', '9600 2-8-0', 1913, 45000, 1.5, 0.028, 1940),
  engine('jgr-8620', '8620 2-6-0', 1914, 45000, 1.8, 0.09, 1940),
  engine('jgr-4110', '4110 0-10-0T', 1914, 40000, 1, 0.004, 1940),
  engine('c51', 'C51 4-6-2', 1919, 55000, 2.1, 0.08, 1947),
  engine('ef52', 'EF52', 1928, 60000, 2.05, 0.055, 1946),
  engine('d51', 'D51 2-8-2', 1936, 60000, 1.9, 0.025, 1960),
  engine('ef58', 'EF58', 1946, 70000, 2.3, 0.045, 1964),
  engine('c62', 'C62 4-6-4', 1948, 75000, 2.5, 0.065, 1960),
  engine('df50', 'DF50', 1957, 70000, 2, 0.022, 1970),
  engine('kodama', '151 Kodama', 1958, 80000, 2.8, 0.075, 1975),
  engine('dd51', 'DD51', 1962, 80000, 2.3, 0.02, 1985),
  engine('series-0', '0 Series', 1964, 140000, 3.8, 0.08, 1991),
  // The last freight engine here, so it stays on sale to the end.
  engine('ef66', 'EF66', 1968, 95000, 2.7, 0.014, 2060),
  engine('series-300', '300 Series', 1992, 175000, 4.5, 0.06, 2010),
  engine('series-500', '500 Series', 1997, 190000, 4.75, 0.05, 2012),
  engine('e5', 'E5 Series', 2011, 205000, 5, 0.06),
]
// Types that ran in South Africa, from the Cape's first line to the Gautrain. Their
// figures come from the real engines by the same method as Japan's, in
// docs/research-south-africa.md. The gauge and the wires are left out here too.
const africa = [
  engine('cape-no9', 'No. 9 0-4-0T', 1859, 15000, 0.8, 0.05, 1882),
  engine('cape-town', 'Cape Town 0-4-2', 1860, 25000, 1.2, 0.15, 1881),
  engine('cape-goods', 'Cape 1st Class 2-6-0', 1876, 25000, 1.05, 0.065, 1892),
  engine('cape-express', 'Cape 1st Class 4-4-0', 1879, 30000, 1.35, 0.16, 1894),
  engine('natal-d', 'Natal Class D 4-8-2T', 1888, 30000, 1, 0.018, 1912),
  engine('cape-6th', 'Cape 6th Class 4-6-0', 1893, 40000, 1.55, 0.095, 1916),
  engine('nzasm-46', '46 Tonner 0-6-4T', 1893, 35000, 1.3, 0.04, 1912),
  engine('sar-3', 'Class 3 4-8-2', 1909, 50000, 1.65, 0.024, 1930),
  engine('sar-16', 'Class 16 4-6-2', 1914, 50000, 1.85, 0.07, 1936),
  engine('sar-1e', 'Class 1E', 1925, 55000, 1.7, 0.018, 1955),
  engine('sar-gl', 'GL Garratt 4-8-2+2-8-4', 1929, 60000, 1.6, 0.01, 1955),
  engine('sar-16e', 'Class 16E 4-6-2', 1935, 70000, 2.5, 0.065, 1960),
  engine('sar-19d', 'Class 19D 4-8-2', 1937, 50000, 1.8, 0.04, 1965),
  engine('sar-15f', 'Class 15F 4-8-2', 1938, 65000, 2.1, 0.028, 1958),
  engine('sar-25nc', 'Class 25NC 4-8-4', 1953, 75000, 2.3, 0.03, 1975),
  engine('sar-gma', 'GMA Garratt 4-8-2+2-8-4', 1954, 70000, 2, 0.01, 1980),
  engine('sar-6e1', 'Class 6E1', 1969, 85000, 2.7, 0.04, 2012),
  engine('sar-34', 'Class 34', 1971, 85000, 2.45, 0.018, 2012),
  engine('sar-9e', 'Class 9E', 1978, 90000, 2.35, 0.009, 2012),
  // The last two stay on sale to the end, as the EF66 does.
  engine('sar-19e', 'Class 19E', 2009, 110000, 3, 0.014, 2080),
  engine('gautrain', 'Gautrain', 2010, 145000, 3.8, 0.09, 2080),
]
// Types that ran in Australia, from the first engines of Sydney to the Pilbara ore
// trains. Their figures come from the real engines by the same method as Japan's,
// in docs/research-australia-engines.md. The three gauges and the wires are left
// out here too.
const australia = [
  engine('nsw-no1', 'NSW No. 1 0-4-2', 1855, 25000, 1.05, 0.08, 1872),
  engine('sar-b', 'SAR B 2-4-0', 1856, 25000, 1.2, 0.17, 1878),
  engine('vr-o', 'Victorian O 0-6-0', 1862, 25000, 1, 0.05, 1896),
  engine('nsw-z12', 'NSW Z12 4-4-0', 1877, 35000, 1.5, 0.12, 1897),
  engine('sar-y', 'SAR Y 2-6-0', 1885, 30000, 1.2, 0.045, 1910),
  engine('nsw-p', 'NSW P 4-6-0', 1892, 45000, 1.65, 0.085, 1915),
  engine('nsw-d50', 'NSW D50 2-8-0', 1896, 40000, 1.3, 0.028, 1930),
  engine('vr-a2', 'Victorian A2 4-6-0', 1907, 50000, 1.95, 0.075, 1935),
  engine('tgr-k', 'K Garratt 0-4-0+0-4-0', 1909, 30000, 0.9, 0.007, 1930),
  engine('qr-c17', 'Queensland C17 4-8-0', 1920, 35000, 1.5, 0.05, 1953),
  engine('sar-500', 'SAR 500 4-8-4', 1926, 60000, 1.85, 0.02, 1953),
  engine('vr-s', 'Victorian S 4-6-2', 1928, 65000, 2.2, 0.06, 1950),
  engine('nsw-c38', 'NSW C38 4-6-2', 1943, 70000, 2.4, 0.063, 1962),
  engine('sar-520', 'SAR 520 4-8-4', 1943, 60000, 2.3, 0.075, 1960),
  engine('cr-gm', 'GM class', 1951, 80000, 2.65, 0.04, 1972),
  engine('nsw-ad60', 'NSW AD60 Garratt 4-8-4+4-8-4', 1952, 70000, 1.9, 0.01, 1970),
  engine('nsw-46', 'NSW 46 class', 1956, 75000, 2.4, 0.024, 1986),
  engine('cr-cl', 'CL class', 1970, 95000, 2.8, 0.018, 2000),
  engine('xpt', 'XPT', 1982, 120000, 3.5, 0.09, 2010),
  engine('qr-3100', 'Queensland 3100', 1986, 80000, 2.2, 0.007, 2012),
  // The last three stay on sale to the end, as the EF66 does.
  engine('nr', 'NR class', 1996, 110000, 3, 0.015, 2080),
  engine('ett', 'Electric Tilt Train', 1998, 135000, 3.75, 0.095, 2080),
  engine('pilbara-sd70', 'Pilbara SD70ACe', 2005, 120000, 2.7, 0.007, 2080),
]
// Types that ran in South America, from the first trains of Chile and Argentina.
// Their figures come from the real engines by the same method as Japan's, in
// docs/research-south-america-engines.md. The five gauges and the wires are left
// out here too.
const southamerica = [
  engine('copiapo', 'Copiapó 4-4-0', 1851, 20000, 0.8, 0.18, 1866),
  engine('santiago-express', 'Santiago Express 4-4-0', 1856, 25000, 1.1, 0.17, 1889),
  engine('la-portena', 'La Porteña 0-4-0ST', 1857, 15000, 0.65, 0.2, 1878),
  engine('southern-goods', 'Southern Goods 4-6-0', 1862, 25000, 0.97, 0.048, 1900),
  engine('sud-6', 'Sud Class 6 4-4-0', 1888, 35000, 1.5, 0.13, 1912),
  engine('efcb-9', 'EFCB 9 2-8-0', 1889, 30000, 1, 0.03, 1915),
  engine('efcb-158', 'EFCB 158 4-4-0', 1893, 35000, 1.4, 0.11, 1915),
  engine('efcb-240', 'EFCB 240 2-8-0', 1897, 40000, 1.2, 0.028, 1935),
  engine('uruguay-n', 'Uruguay N 2-6-0', 1906, 40000, 1.55, 0.085, 1950),
  engine('kitson-meyer', 'Kitson-Meyer 2-6-0+0-6-2', 1908, 35000, 0.9, 0.012, 1935),
  engine('efcb-380', 'EFCB 380 4-6-2', 1910, 50000, 1.9, 0.068, 1935),
  engine('ps10', 'PS10 4-6-2', 1914, 60000, 2.25, 0.09, 1940),
  engine('trochita', 'La Trochita 2-8-2', 1922, 30000, 1.25, 0.1, 1965),
  engine('antofagasta-garratt', 'Antofagasta Garratt 4-8-2+2-8-4', 1929, 55000, 1.6, 0.01, 1970),
  engine('ps11', 'PS11 4-6-2', 1930, 70000, 2.45, 0.06, 1955),
  engine('texas', 'Texas 2-10-4', 1940, 50000, 1.85, 0.022, 1965),
  engine('paulista-v8', 'Paulista V8', 1940, 80000, 2.6, 0.043, 1975),
  engine('sud-15b', 'Sud 15B 4-8-0', 1949, 60000, 2.2, 0.07, 1965),
  engine('russa', 'Russa', 1951, 85000, 2.35, 0.012, 1985),
  // The G12 and the last two stay on sale to the end, as the EF66 does.
  engine('g12', 'G12', 1953, 65000, 2.25, 0.055, 2080),
  engine('e32', 'E-32', 1961, 85000, 2.7, 0.045, 1990),
  engine('u23c', 'U23C', 1968, 95000, 2.55, 0.014, 2008),
  engine('aez', 'AEZ', 1973, 120000, 3.2, 0.08, 2024),
  engine('br-sd40-2', 'SD40-2', 1980, 100000, 2.65, 0.012, 2015),
  engine('ac44i', 'AC44i', 2008, 125000, 2.9, 0.008, 2080),
  engine('bimode', 'Bi-mode set', 2024, 160000, 4, 0.075, 2080),
]
// Types that ran in India, from the first trains out of Bombay and Calcutta. Their
// figures come from the real engines by the same method as Japan's, in
// docs/research-india-engines.md. The gauges and the wires are left out here too.
const india = [
  engine('in-vulcan', 'GIPR Vulcan 2-4-0', 1853, 25000, 1, 0.15, 1880),
  engine('in-fairy-queen', 'Fairy Queen 2-2-2', 1855, 15000, 0.85, 0.22, 1875),
  engine('in-goods', 'GIPR Goods 0-6-0', 1862, 25000, 0.9, 0.048, 1900),
  engine('in-f', 'F class 0-6-0', 1875, 20000, 0.9, 0.06, 1925),
  engine('in-b', 'Darjeeling B 0-4-0ST', 1889, 20000, 0.75, 0.015, 1935),
  engine('in-eir', 'EIR 4-4-0', 1893, 40000, 1.6, 0.11, 1920),
  engine('in-sg', 'SG Goods 0-6-0', 1903, 40000, 1.4, 0.035, 1930),
  engine('in-hps', 'HPS 4-6-0', 1906, 50000, 1.8, 0.085, 1950),
  engine('in-hg', 'HG 2-8-0', 1907, 50000, 1.45, 0.027, 1945),
  engine('in-xb', 'XB Pacific 4-6-2', 1927, 60000, 2.2, 0.08, 1950),
  engine('in-ef1', 'EF/1 electric', 1928, 60000, 1.75, 0.016, 1965),
  engine('in-ea1', 'EA/1 electric', 1928, 70000, 2.35, 0.07, 1946),
  engine('in-xd', 'XD 2-8-2', 1928, 55000, 1.85, 0.025, 1955),
  engine('in-n', 'N Garratt 4-8-0+0-8-4', 1929, 60000, 1.6, 0.01, 1955),
  engine('in-wp', 'WP Pacific 4-6-2', 1947, 70000, 2.4, 0.062, 1975),
  engine('in-yp', 'YP Pacific 4-6-2', 1949, 45000, 1.85, 0.09, 1980),
  engine('in-wg', 'WG 2-8-2', 1950, 65000, 2.05, 0.018, 1975),
  engine('in-wcm1', 'WCM-1 electric', 1955, 75000, 2.55, 0.042, 1980),
  engine('in-ydm4', 'YDM-4 diesel', 1961, 60000, 2.25, 0.055, 2080),
  engine('in-wdm2', 'WDM-2 diesel', 1962, 80000, 2.6, 0.042, 2000),
  engine('in-wam4', 'WAM-4 electric', 1971, 85000, 2.7, 0.038, 2005),
  engine('in-wap5', 'WAP-5 electric', 1995, 110000, 3.5, 0.06, 2080),
  engine('in-wag9', 'WAG-9 electric', 1996, 105000, 2.75, 0.012, 2080),
  engine('in-wap7', 'WAP-7 electric', 2000, 110000, 3.35, 0.038, 2080),
  engine('in-vande-bharat', 'Vande Bharat', 2019, 150000, 4, 0.08, 2080),
  engine('in-wag12', 'WAG-12 electric', 2020, 135000, 3.3, 0.009, 2080),
]
// What the shops of each part of the world sell.
export const stocks = {
  africa,
  america,
  australia,
  britain,
  europe,
  india,
  japan,
  southamerica,
}
export type Stock = keyof typeof stocks
// Every type once, though two parts of the world can share one.
export const engines = [...new Set(Object.values(stocks).flat())]
function engine<Id extends string>(
  id: Id,
  name: string,
  year: number,
  price: number,
  speed: number,
  drag: number,
  last = year + 49,
) {
  return { id, name, year, price, speed, drag, last }
}
export type Engine = (typeof stocks)[Stock][number]
export const engineModel = (id: string) => engines.find((e) => e.id === id)
// Models stay in the shop for fifty years unless given a last year. Trains can
// run them for longer.
export const lastSaleYear = (model: Engine) => model.last
export const forSale = (model: Engine, year: number) =>
  model.year <= year && year < lastSaleYear(model) + 1
export const catalog = (year: number, stock: readonly Engine[] = america) =>
  stock.filter((e) => forSale(e, year))

// How hard a climb is for this train, next to an American with three cars. An
// engine that feels each extra car little on the level climbs well too.
export const strain = (model: Engine, cars: number) =>
  (2.5 * model.drag * (cars + 1)) / (1 + model.drag * Math.max(0, cars - 1))
// Effort is the level distance in tiles plus the cost of climbing.
// Seconds an engine of speed 1, or 40 mph, takes to cross one level square. It
// covers 80 squares in a year, close to the 85 of the original (R, backend_low.ml).
export const squareSeconds = 3
export const travelSeconds = (effort: number, model: Engine, cars: number) =>
  Math.ceil((squareSeconds * effort) / levelSpeed(model, cars))

// How fast a train runs on level track, where 1 is 40 mph.
export const levelSpeed = (model: Engine, cars: number) =>
  model.speed / (1 + model.drag * Math.max(0, cars - 1))
// A ferry goes at its own pace, whatever engine is aboard.
export const ferrySpeed = 0.25

// Dollars per year. An engine costs more to keep as it ages.
// Dollars a year, after the original's (R, train.ml and player.ml). A train costs
// more with each year of age, and half as much of that if a shop looks after it.
export const upkeep = {
  // A single piece of track, for each of the original's squares it spans.
  segment: 400,
  train: (cars: number, age: number, serviced: boolean) =>
    1000 + 500 * cars + (serviced ? 250 : 500) * age,
}
// Old engines break down on the line. The chance each year grows from the
// tenth year on, up to a limit. A serviced engine runs a quarter of it.
export const soundYears = 10
export const breakdownChance = (age: number, serviced: boolean) =>
  Math.min(0.6, 0.03 * Math.max(0, age - soundYears)) * (serviced ? 0.25 : 1)
// Seconds a broken engine stands before it runs again.
export const repairTime = 10
// Charged each December on cash below zero, as in the original.
export const overdraftRate = 0.12
