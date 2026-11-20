import { Country } from "@/types";

export const COUNTRIES: Country[] = [
  // Africa
  { code: "NG", name: "Nigeria", flag: "🇳🇬", region: "AFRICA" },
  { code: "GH", name: "Ghana", flag: "🇬🇭", region: "AFRICA" },
  { code: "SN", name: "Senegal", flag: "🇸🇳", region: "AFRICA" },
  { code: "EG", name: "Egypt", flag: "🇪🇬", region: "AFRICA" },
  { code: "MA", name: "Morocco", flag: "🇲🇦", region: "AFRICA" },
  { code: "CI", name: "Côte d'Ivoire", flag: "🇨🇮", region: "AFRICA" },
  { code: "CM", name: "Cameroon", flag: "🇨🇲", region: "AFRICA" },
  { code: "ZA", name: "South Africa", flag: "🇿🇦", region: "AFRICA" },
  { code: "DZ", name: "Algeria", flag: "🇩🇿", region: "AFRICA" },
  { code: "KE", name: "Kenya", flag: "🇰🇪", region: "AFRICA" },

  // Europe
  { code: "GB", name: "United Kingdom", flag: "🇬🇧", region: "EUROPE" },
  { code: "ES", name: "Spain", flag: "🇪🇸", region: "EUROPE" },
  { code: "DE", name: "Germany", flag: "🇩🇪", region: "EUROPE" },
  { code: "FR", name: "France", flag: "🇫🇷", region: "EUROPE" },
  { code: "IT", name: "Italy", flag: "🇮🇹", region: "EUROPE" },
  { code: "PT", name: "Portugal", flag: "🇵🇹", region: "EUROPE" },
  { code: "NL", name: "Netherlands", flag: "🇳🇱", region: "EUROPE" },
  { code: "BE", name: "Belgium", flag: "🇧🇪", region: "EUROPE" },

  // Americas
  { code: "BR", name: "Brazil", flag: "🇧🇷", region: "AMERICAS" },
  { code: "AR", name: "Argentina", flag: "🇦🇷", region: "AMERICAS" },
  { code: "US", name: "United States", flag: "🇺🇸", region: "AMERICAS" },
  { code: "MX", name: "Mexico", flag: "🇲🇽", region: "AMERICAS" },
  { code: "CO", name: "Colombia", flag: "🇨🇴", region: "AMERICAS" },
  { code: "UY", name: "Uruguay", flag: "🇺🇾", region: "AMERICAS" },

  // Asia & Oceania
  { code: "JP", name: "Japan", flag: "🇯🇵", region: "ASIA" },
  { code: "KR", name: "South Korea", flag: "🇰🇷", region: "ASIA" },
  { code: "SA", name: "Saudi Arabia", flag: "🇸🇦", region: "ASIA" },
  { code: "AU", name: "Australia", flag: "🇦🇺", region: "OCEANIA" },
];

export const REGIONS = ["ALL", "AFRICA", "EUROPE", "AMERICAS", "ASIA", "OCEANIA"] as const;

export function getCountryByCode(code: string): Country | undefined {
  return COUNTRIES.find((c) => c.code.toUpperCase() === code.toUpperCase());
}
