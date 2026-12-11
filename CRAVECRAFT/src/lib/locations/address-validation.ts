import { normalizePhoneNumber } from "@/lib/auth/phone";
import { INDIAN_STATES, isValidIndianPincode } from "@/lib/locations/india";
import { sanitizeText } from "@/lib/security/sanitize";

const STATE_BY_LOWER = new Map(
  INDIAN_STATES.map((s) => [s.toLowerCase(), s])
);

const PIN_ZONE_BY_STATE: Record<string, string[]> = {
  "Delhi": ["1"],
  "Haryana": ["1"],
  "Punjab": ["1"],
  "Himachal Pradesh": ["1"],
  "Jammu and Kashmir": ["1"],
  "Ladakh": ["1"],
  "Chandigarh": ["1"],
  "Uttar Pradesh": ["2"],
  "Uttarakhand": ["2"],
  "Rajasthan": ["3"],
  "Gujarat": ["3"],
  "Maharashtra": ["4"],
  "Madhya Pradesh": ["4"],
  "Chhattisgarh": ["4"],
  "Goa": ["4"],
  "Andhra Pradesh": ["5"],
  "Telangana": ["5"],
  "Karnataka": ["5"],
  "Tamil Nadu": ["6"],
  "Kerala": ["6"],
  "Puducherry": ["6"],
  "West Bengal": ["7"],
  "Odisha": ["7"],
  "Assam": ["7"],
  "Arunachal Pradesh": ["7"],
  "Manipur": ["7"],
  "Meghalaya": ["7"],
  "Mizoram": ["7"],
  "Nagaland": ["7"],
  "Sikkim": ["7"],
  "Tripura": ["7"],
  "Bihar": ["8"],
  "Jharkhand": ["8"],
};

export interface ValidatedAddressPayload {
  label: string;
  recipientName: string;
  phone: string;
  line1: string;
  line2: string | null;
  landmark: string | null;
  city: string;
  state: string;
  pincode: string;
  latitude: number | null;
  longitude: number | null;
}

export function validateIndianAddressInput(input: {
  label?: string | null;
  recipientName: string;
  phone: string;
  line1: string;
  line2?: string | null;
  landmark?: string | null;
  city: string;
  state: string;
  pincode: string;
  latitude?: number | null;
  longitude?: number | null;
}):
  | { valid: true; data: ValidatedAddressPayload }
  | { valid: false; error: string } {
  const label = sanitizeText(input.label || "Home", 30) || "Home";
  const recipientName = sanitizeText(input.recipientName, 100);
  if (recipientName.length < 2 || !/[A-Za-z]{2,}/.test(recipientName)) {
    return {
      valid: false,
      error: "Please enter a valid recipient full name (letters required).",
    };
  }

  const normalizedPhone = normalizePhoneNumber(input.phone);
  if (!normalizedPhone) {
    return {
      valid: false,
      error:
        "Please enter a valid 10-digit Indian mobile number (e.g. 9876543210).",
    };
  }

  const line1 = sanitizeText(input.line1, 200);
  const compactLine1 = line1.replace(/[^A-Za-z0-9]/g, "");
  if (
    line1.length < 6 ||
    compactLine1.length < 5 ||
    !/[A-Za-z]{2,}/.test(line1) ||
    /^(.)\1{4,}$/i.test(compactLine1)
  ) {
    return {
      valid: false,
      error:
        "Please enter a complete delivery street/house address (minimum 6 characters).",
    };
  }

  const city = sanitizeText(input.city, 80);
  if (city.length < 2 || !/[A-Za-z]{2,}/.test(city)) {
    return { valid: false, error: "Please enter a valid Indian city name." };
  }

  const canonicalState = STATE_BY_LOWER.get(sanitizeText(input.state, 80).toLowerCase());
  if (!canonicalState) {
    return { valid: false, error: "Please select a valid Indian state." };
  }

  const cleanPin = sanitizeText(input.pincode, 12).replace(/\s+/g, "");
  if (!isValidIndianPincode(cleanPin)) {
    return {
      valid: false,
      error:
        "Invalid pincode format. Enter a valid 6-digit Indian PIN code (e.g. 516001, cannot start with 0).",
    };
  }

  const expectedZones = PIN_ZONE_BY_STATE[canonicalState];
  if (expectedZones && !expectedZones.includes(cleanPin[0])) {
    return {
      valid: false,
      error: `Pincode ${cleanPin} does not match ${canonicalState} (valid pincodes start with ${expectedZones.join(" or ")}).`,
    };
  }

  return {
    valid: true,
    data: {
      label,
      recipientName,
      phone: normalizedPhone,
      line1,
      line2: input.line2 ? sanitizeText(input.line2, 150) : null,
      landmark: input.landmark ? sanitizeText(input.landmark, 150) : null,
      city,
      state: canonicalState,
      pincode: cleanPin,
      latitude: input.latitude ?? null,
      longitude: input.longitude ?? null,
    },
  };
}
