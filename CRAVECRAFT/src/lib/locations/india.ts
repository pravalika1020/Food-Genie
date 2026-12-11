export interface IndiaCityHub {
  city: string;
  state: string;
  region: "North" | "South" | "West" | "East" | "Central" | "Northeast";
  popularAreas: string[];
}

export const ALL_INDIA_LABEL = "All India";

export const INDIAN_STATES: string[] = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu and Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Ladakh",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Puducherry",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Chandigarh",
];

export const PAN_INDIA_CITIES: IndiaCityHub[] = [
  {
    city: "Bengaluru",
    state: "Karnataka",
    region: "South",
    popularAreas: ["Indiranagar", "Koramangala", "MG Road", "HSR Layout", "Jayanagar", "Whitefield"],
  },
  {
    city: "Mumbai",
    state: "Maharashtra",
    region: "West",
    popularAreas: ["Bandra West", "Andheri", "Lower Parel", "Powai", "Colaba", "Thane"],
  },
  {
    city: "Delhi NCR",
    state: "Delhi",
    region: "North",
    popularAreas: ["Connaught Place", "Hauz Khas", "Saket", "Gurugram CyberHub", "Noida Sec 18"],
  },
  {
    city: "Hyderabad",
    state: "Telangana",
    region: "South",
    popularAreas: ["Banjara Hills", "Jubilee Hills", "Gachibowli", "Madhapur", "Secunderabad", "Kukatpally"],
  },
  {
    city: "Warangal",
    state: "Telangana",
    region: "South",
    popularAreas: ["Hanamkonda", "Kazipet", "Subedari", "Nakkalagutta"],
  },
  {
    city: "Nizamabad",
    state: "Telangana",
    region: "South",
    popularAreas: ["Khaleelwadi", "Subhash Nagar", "Vinayak Nagar", "Bodhan Road"],
  },
  {
    city: "Karimnagar",
    state: "Telangana",
    region: "South",
    popularAreas: ["Tower Circle", "Kothirampur", "Mankamma Thota", "Jyothinagar"],
  },
  {
    city: "Khammam",
    state: "Telangana",
    region: "South",
    popularAreas: ["Wyra Road", "Lakaram", "Mamillagudem", "Kaviraj Nagar"],
  },
  {
    city: "Nalgonda",
    state: "Telangana",
    region: "South",
    popularAreas: ["Clock Tower", "Prakasham Bazar", "Devarakonda Road", "NG College Road"],
  },
  {
    city: "Chennai",
    state: "Tamil Nadu",
    region: "South",
    popularAreas: ["T. Nagar", "Adyar", "Anna Nagar", "Velachery", "Mylapore"],
  },
  {
    city: "Kolkata",
    state: "West Bengal",
    region: "East",
    popularAreas: ["Park Street", "Salt Lake", "Ballygunge", "New Town"],
  },
  {
    city: "Pune",
    state: "Maharashtra",
    region: "West",
    popularAreas: ["Koregaon Park", "Kothrud", "Hinjewadi", "Viman Nagar"],
  },
  {
    city: "Ahmedabad",
    state: "Gujarat",
    region: "West",
    popularAreas: ["SG Highway", "Navrangpura", "Prahlad Nagar", "Satellite"],
  },
  {
    city: "Jaipur",
    state: "Rajasthan",
    region: "North",
    popularAreas: ["Malviya Nagar", "C-Scheme", "Vaishali Nagar", "MI Road"],
  },
  {
    city: "Kochi",
    state: "Kerala",
    region: "South",
    popularAreas: ["Fort Kochi", "Edappally", "Kakkanad", "MG Road"],
  },
  {
    city: "Chandigarh",
    state: "Chandigarh",
    region: "North",
    popularAreas: ["Sector 17", "Sector 35", "Elante", "Mohali"],
  },
  {
    city: "Lucknow",
    state: "Uttar Pradesh",
    region: "North",
    popularAreas: ["Hazratganj", "Gomti Nagar", "Aliganj"],
  },
  {
    city: "Indore",
    state: "Madhya Pradesh",
    region: "Central",
    popularAreas: ["Vijay Nagar", "Palasia", "Sarafa"],
  },
  {
    city: "Bhubaneswar",
    state: "Odisha",
    region: "East",
    popularAreas: ["Patia", "Saheed Nagar", "Khandagiri"],
  },
  {
    city: "Guwahati",
    state: "Assam",
    region: "Northeast",
    popularAreas: ["GS Road", "Zoo Road", "Paltan Bazaar"],
  },
  {
    city: "Goa",
    state: "Goa",
    region: "West",
    popularAreas: ["Panaji", "Calangute", "Margao"],
  },
  {
    city: "Visakhapatnam",
    state: "Andhra Pradesh",
    region: "South",
    popularAreas: ["MVP Colony", "Beach Road", "Jagadamba Junction", "Gajuwaka", "Madhurawada"],
  },
  {
    city: "Vijayawada",
    state: "Andhra Pradesh",
    region: "South",
    popularAreas: ["MG Road", "Benz Circle", "Governorpet", "Patamata", "Auto Nagar"],
  },
  {
    city: "Tirupati",
    state: "Andhra Pradesh",
    region: "South",
    popularAreas: ["Tirumala Bypass", "Korlagunta", "AIR Bypass Road", "Balaji Colony"],
  },
  {
    city: "Guntur",
    state: "Andhra Pradesh",
    region: "South",
    popularAreas: ["Brodipet", "Arundelpet", "Lakshmipuram", "Pattabhipuram"],
  },
  {
    city: "Rajahmundry",
    state: "Andhra Pradesh",
    region: "South",
    popularAreas: ["Danavaipeta", "Tilak Road", "AV Appa Rao Road", "Morampudi"],
  },
  {
    city: "Kakinada",
    state: "Andhra Pradesh",
    region: "South",
    popularAreas: ["Bhanugudi Junction", "Main Road", "Sarpavaram", "Jagannaickpur"],
  },
  {
    city: "Nellore",
    state: "Andhra Pradesh",
    region: "South",
    popularAreas: ["Magunta Layout", "Trunk Road", "Vedayapalem", "Dargamitta"],
  },
  {
    city: "Kurnool",
    state: "Andhra Pradesh",
    region: "South",
    popularAreas: ["Nandyal Checkpost", "Ballari Chowrasta", "C Camp", "Budhwarpet"],
  },
  {
    city: "Anantapur",
    state: "Andhra Pradesh",
    region: "South",
    popularAreas: ["Saptagiri Circle", "Kamalanagar", "Srinagar Colony", "Subhash Road"],
  },
  {
    city: "Kadapa",
    state: "Andhra Pradesh",
    region: "South",
    popularAreas: [
      "Seven Roads",
      "Yerramukkapalli",
      "Nagarajupeta",
      "RIMS Road",
      "Apsara Circle",
      "Proddatur Road",
    ],
  },
  {
    city: "Patna",
    state: "Bihar",
    region: "East",
    popularAreas: ["Boring Road", "Kankarbagh", "Fraser Road"],
  },
];

export function getCitiesByState(state: string): string[] {
  const lower = state.trim().toLowerCase();
  return PAN_INDIA_CITIES.filter((c) => c.state.toLowerCase() === lower).map(
    (c) => c.city
  );
}

export function isValidIndianPincode(pincode: string): boolean {
  return /^[1-9]\d{5}$/.test(pincode.trim());
}

/**
 * Extracts city name from a formatted location label such as "Mumbai • Bandra West".
 * Returns null for "All India" or raw pincode strings.
 */
export function extractCityFromLocation(locationArea: string): string | null {
  const trimmed = locationArea.trim();
  if (!trimmed || trimmed === ALL_INDIA_LABEL) return null;
  if (isValidIndianPincode(trimmed)) return null;
  const [cityPart] = trimmed.split("•");
  const clean = cityPart?.trim();
  if (!clean || clean.startsWith("GPS:") || clean.toLowerCase() === "pincode") {
    return null;
  }
  return clean;
}
