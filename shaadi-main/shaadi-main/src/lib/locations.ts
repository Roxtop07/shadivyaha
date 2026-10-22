/**
 * Location reference data for the room allotment flow:
 * country → state / region → city, plus the kinds of premises guests stay in.
 *
 * Countries are stored as ISO 3166-1 alpha-2 codes (what the backend keeps in
 * Venue.country). States and cities are listed for India and the usual
 * destination-wedding countries; anywhere else they are typed in.
 */

export interface Region {
  name: string
  cities: string[]
}

export interface CountryData {
  code: string
  name: string
  regions: Region[]
}

const r = (name: string, cities: string[]): Region => ({ name, cities })

/** India first, then destination-wedding countries in rough order of demand. */
export const COUNTRIES_WITH_REGIONS: CountryData[] = [
  {
    code: 'IN',
    name: 'India',
    regions: [
      r('Andhra Pradesh', ['Visakhapatnam', 'Vijayawada', 'Tirupati', 'Guntur', 'Nellore', 'Rajahmundry', 'Kakinada']),
      r('Arunachal Pradesh', ['Itanagar', 'Tawang', 'Ziro']),
      r('Assam', ['Guwahati', 'Dibrugarh', 'Jorhat', 'Silchar', 'Kaziranga']),
      r('Bihar', ['Patna', 'Gaya', 'Bodh Gaya', 'Muzaffarpur', 'Bhagalpur', 'Darbhanga']),
      r('Chhattisgarh', ['Raipur', 'Bhilai', 'Bilaspur', 'Durg']),
      r('Goa', ['North Goa', 'South Goa', 'Panaji', 'Calangute', 'Candolim', 'Anjuna', 'Margao', 'Vasco da Gama']),
      r('Gujarat', ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot', 'Gandhinagar', 'Bhavnagar', 'Jamnagar', 'Bhuj', 'Dwarka']),
      r('Haryana', ['Gurugram', 'Faridabad', 'Manesar', 'Panipat', 'Karnal', 'Ambala', 'Kurukshetra', 'Panchkula']),
      r('Himachal Pradesh', ['Shimla', 'Manali', 'Dharamshala', 'Kasauli', 'Dalhousie', 'Chail', 'Solan']),
      r('Jharkhand', ['Ranchi', 'Jamshedpur', 'Dhanbad', 'Bokaro']),
      r('Karnataka', ['Bengaluru', 'Mysuru', 'Mangaluru', 'Hubballi', 'Udupi', 'Coorg', 'Chikmagalur', 'Hampi']),
      r('Kerala', ['Kochi', 'Thiruvananthapuram', 'Kozhikode', 'Thrissur', 'Kumarakom', 'Alappuzha', 'Munnar', 'Kovalam', 'Varkala', 'Wayanad']),
      r('Madhya Pradesh', ['Indore', 'Bhopal', 'Gwalior', 'Jabalpur', 'Ujjain', 'Khajuraho', 'Orchha', 'Maheshwar', 'Mandu']),
      r('Maharashtra', ['Mumbai', 'Pune', 'Thane', 'Navi Mumbai', 'Nagpur', 'Nashik', 'Chhatrapati Sambhajinagar', 'Kolhapur', 'Lonavala', 'Mahabaleshwar', 'Alibaug']),
      r('Manipur', ['Imphal']),
      r('Meghalaya', ['Shillong', 'Sohra (Cherrapunji)']),
      r('Mizoram', ['Aizawl']),
      r('Nagaland', ['Kohima', 'Dimapur']),
      r('Odisha', ['Bhubaneswar', 'Puri', 'Cuttack', 'Konark', 'Rourkela']),
      r('Punjab', ['Amritsar', 'Ludhiana', 'Jalandhar', 'Patiala', 'Mohali', 'Bathinda']),
      r('Rajasthan', ['Jaipur', 'Udaipur', 'Jodhpur', 'Jaisalmer', 'Pushkar', 'Ajmer', 'Bikaner', 'Sawai Madhopur (Ranthambore)', 'Mount Abu', 'Neemrana', 'Alwar', 'Kota', 'Chittorgarh']),
      r('Sikkim', ['Gangtok', 'Pelling']),
      r('Tamil Nadu', ['Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli', 'Salem', 'Mahabalipuram', 'Ooty', 'Kodaikanal', 'Rameswaram']),
      r('Telangana', ['Hyderabad', 'Secunderabad', 'Warangal']),
      r('Tripura', ['Agartala']),
      r('Uttar Pradesh', ['Lucknow', 'Agra', 'Varanasi', 'Noida', 'Greater Noida', 'Ghaziabad', 'Kanpur', 'Prayagraj', 'Mathura', 'Vrindavan', 'Ayodhya', 'Meerut']),
      r('Uttarakhand', ['Dehradun', 'Rishikesh', 'Mussoorie', 'Haridwar', 'Nainital', 'Ramnagar (Jim Corbett)', 'Auli']),
      r('West Bengal', ['Kolkata', 'Darjeeling', 'Siliguri', 'Durgapur', 'Kalimpong']),
      // Union territories
      r('Andaman and Nicobar Islands', ['Port Blair', 'Swaraj Dweep (Havelock)']),
      r('Chandigarh', ['Chandigarh']),
      r('Dadra and Nagar Haveli and Daman and Diu', ['Daman', 'Diu', 'Silvassa']),
      r('Delhi', ['New Delhi', 'Delhi']),
      r('Jammu and Kashmir', ['Srinagar', 'Jammu', 'Gulmarg', 'Pahalgam', 'Katra']),
      r('Ladakh', ['Leh', 'Kargil']),
      r('Lakshadweep', ['Kavaratti', 'Agatti']),
      r('Puducherry', ['Puducherry', 'Karaikal']),
    ],
  },
  {
    code: 'AE',
    name: 'United Arab Emirates',
    regions: [
      r('Dubai', ['Dubai']),
      r('Abu Dhabi', ['Abu Dhabi']),
      r('Ras Al Khaimah', ['Ras Al Khaimah']),
      r('Sharjah', ['Sharjah']),
      r('Fujairah', ['Fujairah']),
    ],
  },
  {
    code: 'TH',
    name: 'Thailand',
    regions: [
      r('Bangkok', ['Bangkok']),
      r('Phuket', ['Phuket']),
      r('Krabi', ['Krabi', 'Ao Nang']),
      r('Chonburi', ['Pattaya']),
      r('Prachuap Khiri Khan', ['Hua Hin']),
      r('Surat Thani', ['Koh Samui']),
      r('Chiang Mai', ['Chiang Mai']),
    ],
  },
  {
    code: 'ID',
    name: 'Indonesia',
    regions: [
      r('Bali', ['Ubud', 'Seminyak', 'Nusa Dua', 'Uluwatu', 'Jimbaran']),
      r('Jakarta', ['Jakarta']),
    ],
  },
  {
    code: 'MV',
    name: 'Maldives',
    regions: [
      r('Kaafu (Malé Atolls)', ['Malé', 'North Malé Atoll', 'South Malé Atoll']),
      r('Ari Atoll', ['North Ari Atoll', 'South Ari Atoll']),
      r('Baa Atoll', ['Baa Atoll']),
    ],
  },
  {
    code: 'LK',
    name: 'Sri Lanka',
    regions: [
      r('Western Province', ['Colombo', 'Negombo']),
      r('Southern Province', ['Galle', 'Bentota', 'Hikkaduwa']),
      r('Central Province', ['Kandy', 'Nuwara Eliya']),
    ],
  },
  {
    code: 'NP',
    name: 'Nepal',
    regions: [
      r('Bagmati', ['Kathmandu', 'Chitwan']),
      r('Gandaki', ['Pokhara']),
    ],
  },
  {
    code: 'BT',
    name: 'Bhutan',
    regions: [
      r('Thimphu', ['Thimphu']),
      r('Paro', ['Paro']),
      r('Punakha', ['Punakha']),
    ],
  },
  {
    code: 'MU',
    name: 'Mauritius',
    regions: [r('Mauritius', ['Port Louis', 'Grand Baie', 'Flic en Flac', 'Belle Mare', 'Le Morne'])],
  },
  {
    code: 'MY',
    name: 'Malaysia',
    regions: [
      r('Kuala Lumpur', ['Kuala Lumpur']),
      r('Kedah', ['Langkawi']),
      r('Penang', ['George Town']),
    ],
  },
  { code: 'SG', name: 'Singapore', regions: [r('Singapore', ['Singapore'])] },
  {
    code: 'VN',
    name: 'Vietnam',
    regions: [
      r('Ho Chi Minh City', ['Ho Chi Minh City']),
      r('Da Nang', ['Da Nang']),
      r('Hanoi', ['Hanoi']),
      r('Khanh Hoa', ['Nha Trang']),
      r('Quang Nam', ['Hoi An']),
    ],
  },
  { code: 'QA', name: 'Qatar', regions: [r('Doha', ['Doha'])] },
  { code: 'OM', name: 'Oman', regions: [r('Muscat', ['Muscat'])] },
  {
    code: 'TR',
    name: 'Turkey',
    regions: [r('Istanbul', ['Istanbul']), r('Antalya', ['Antalya']), r('Muğla', ['Bodrum'])],
  },
  {
    code: 'IT',
    name: 'Italy',
    regions: [
      r('Tuscany', ['Florence', 'Siena', 'Chianti']),
      r('Lombardy', ['Lake Como', 'Milan']),
      r('Lazio', ['Rome']),
      r('Campania', ['Amalfi', 'Positano', 'Ravello']),
      r('Veneto', ['Venice']),
    ],
  },
  {
    code: 'ES',
    name: 'Spain',
    regions: [
      r('Catalonia', ['Barcelona']),
      r('Balearic Islands', ['Mallorca', 'Ibiza']),
      r('Andalusia', ['Seville', 'Marbella']),
      r('Madrid', ['Madrid']),
    ],
  },
  {
    code: 'PT',
    name: 'Portugal',
    regions: [r('Lisbon', ['Lisbon', 'Sintra']), r('Faro (Algarve)', ['Lagos', 'Albufeira'])],
  },
  {
    code: 'FR',
    name: 'France',
    regions: [r('Île-de-France', ['Paris']), r("Provence-Alpes-Côte d'Azur", ['Nice', 'Cannes', 'Saint-Tropez'])],
  },
  {
    code: 'GR',
    name: 'Greece',
    regions: [r('South Aegean', ['Santorini', 'Mykonos']), r('Attica', ['Athens'])],
  },
  {
    code: 'GB',
    name: 'United Kingdom',
    regions: [
      r('England', ['London', 'Birmingham', 'Leicester', 'Manchester']),
      r('Scotland', ['Edinburgh', 'Glasgow']),
    ],
  },
  {
    code: 'US',
    name: 'United States',
    regions: [
      r('New Jersey', ['Edison', 'Newark', 'Jersey City']),
      r('New York', ['New York City']),
      r('California', ['Los Angeles', 'San Francisco', 'San Jose']),
      r('Texas', ['Houston', 'Dallas']),
      r('Illinois', ['Chicago']),
      r('Florida', ['Miami', 'Orlando']),
    ],
  },
  {
    code: 'CA',
    name: 'Canada',
    regions: [
      r('Ontario', ['Toronto', 'Brampton', 'Mississauga', 'Niagara Falls']),
      r('British Columbia', ['Vancouver', 'Surrey']),
      r('Alberta', ['Calgary', 'Edmonton']),
    ],
  },
  {
    code: 'AU',
    name: 'Australia',
    regions: [
      r('New South Wales', ['Sydney']),
      r('Victoria', ['Melbourne']),
      r('Queensland', ['Gold Coast', 'Brisbane']),
    ],
  },
]

// Every inhabited ISO 3166-1 alpha-2 code, for countries without listed regions.
const ALL_CODES =
  'AD AE AF AG AI AL AM AO AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BW BY BZ ' +
  'CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM ' +
  'FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GT GU GW GY HK HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE ' +
  'JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN ' +
  'MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS ' +
  'PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TG TH TJ TK ' +
  'TL TM TN TO TR TT TV TW TZ UA UG US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW'

let regionNames: Intl.DisplayNames | null = null
export function countryName(code: string): string {
  const listed = COUNTRIES_WITH_REGIONS.find((c) => c.code === code)
  if (listed) return listed.name
  try {
    regionNames ??= new Intl.DisplayNames(['en'], { type: 'region' })
    return regionNames.of(code) ?? code
  } catch {
    return code
  }
}

export interface CountryOption {
  code: string
  name: string
  hasRegions: boolean
}

/** Countries with listed regions first (India on top), then the rest A–Z. */
export function countryOptions(): CountryOption[] {
  const listed = COUNTRIES_WITH_REGIONS.map((c) => ({ code: c.code, name: c.name, hasRegions: true }))
  const listedCodes = new Set(listed.map((c) => c.code))
  const rest = ALL_CODES.split(' ')
    .filter((code) => !listedCodes.has(code))
    .map((code) => ({ code, name: countryName(code), hasRegions: false }))
    .sort((a, b) => a.name.localeCompare(b.name))
  return [...listed, ...rest]
}

export function regionsFor(countryCode: string): Region[] {
  return COUNTRIES_WITH_REGIONS.find((c) => c.code === countryCode)?.regions ?? []
}

export function citiesFor(countryCode: string, regionName: string): string[] {
  return regionsFor(countryCode).find((reg) => reg.name === regionName)?.cities ?? []
}

/** Kinds of places guests are put up in. Stored as Venue.venue_type. */
export const PREMISES_TYPES = [
  'Hotel',
  'Resort',
  'Palace / Heritage Property',
  'Boutique Hotel',
  'Villa',
  'Farmhouse',
  'Banquet Hall & Lawn',
  'Homestay / Guest House',
  'Service Apartment',
  'Dharamshala / Community Hall',
  'Tent / Glamping Camp',
] as const

export const FLOOR_OPTIONS = [
  'Ground Floor',
  '1st Floor',
  '2nd Floor',
  '3rd Floor',
  '4th Floor',
  '5th Floor',
  '6th Floor',
  '7th Floor',
  '8th Floor',
  '9th Floor',
  '10th Floor',
] as const
