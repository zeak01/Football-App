export type UserRole =
  | "FAN"
  | "PLAYER"
  | "CLUB_ADMIN"
  | "ACADEMY_ADMIN"
  | "SCOUT"
  | "REPRESENTATIVE"
  | "ADMIN";

export type Position =
  | "GOALKEEPER"
  | "CENTRE_BACK"
  | "LEFT_BACK"
  | "RIGHT_BACK"
  | "DEFENSIVE_MIDFIELD"
  | "CENTRAL_MIDFIELD"
  | "ATTACKING_MIDFIELD"
  | "LEFT_WINGER"
  | "RIGHT_WINGER"
  | "STRIKER";

export type PreferredFoot = "LEFT" | "RIGHT" | "BOTH";

export type VerificationStatus = "UNVERIFIED" | "PENDING" | "VERIFIED" | "REJECTED";

export type ApplicationStatus =
  | "SUBMITTED"
  | "UNDER_REVIEW"
  | "SHORTLISTED"
  | "INVITED"
  | "REJECTED"
  | "ACCEPTED";

export type OpportunityType =
  | "FIRST_TEAM_TRIAL"
  | "ACADEMY_ADMISSION"
  | "YOUTH_DEVELOPMENT"
  | "SCHOLARSHIP"
  | "SCOUTING_SHOWCASE";

export interface Country {
  code: string;
  name: string;
  flag: string;
  region: "AFRICA" | "EUROPE" | "AMERICAS" | "ASIA" | "OCEANIA";
}

export interface PlayerProfile {
  id: string;
  userId: string;
  fullName: string;
  displayName: string;
  profilePhoto?: string;
  nationality: string;
  countryOfResidence: string;
  dateOfBirth?: string;
  age?: number;
  isMinor: boolean;
  position: Position;
  secondaryPosition?: Position;
  preferredFoot: PreferredFoot;
  heightCm?: number;
  weightKg?: number;
  currentClub?: string;
  currentAcademy?: string;
  biography?: string;
  playingExperience?: string;
  achievements?: string[];
  skills?: string[];
  availabilityStatus: "AVAILABLE" | "UNDER_CONTRACT" | "LOOKING_FOR_CLUB" | "IN_ACADEMY";
  cvUrl?: string;
  highlightVideos: { id: string; title: string; url: string; platform: "YOUTUBE" | "VIMEO" | "UPLOAD" }[];
  verifiedStatus: VerificationStatus;
  profileCompleteness: number;
}

export interface Club {
  id: string;
  name: string;
  shortName?: string;
  slug: string;
  logo: string;
  coverImage?: string;
  country: string;
  city: string;
  yearEstablished: number;
  stadiumName: string;
  stadiumCapacity?: number;
  leagueName: string;
  division?: string;
  description: string;
  website?: string;
  socialLinks?: {
    twitter?: string;
    instagram?: string;
    facebook?: string;
  };
  achievements: string[];
  trophiesCount: number;
  verified: boolean;
  recruitmentActive: boolean;
  squadCount?: number;
}

export interface Academy {
  id: string;
  name: string;
  slug: string;
  logo: string;
  coverImage?: string;
  country: string;
  city: string;
  yearEstablished: number;
  description: string;
  trainingProgrammes: string[];
  ageCategories: string[];
  coachingPhilosophy: string;
  facilities: string[];
  admissionRequirements: string;
  contactEmail: string;
  contactPhone?: string;
  website?: string;
  verified: boolean;
  recruitmentActive: boolean;
}

export interface RecruitmentOpportunity {
  id: string;
  organisationType: "CLUB" | "ACADEMY";
  organisationId: string;
  organisationName: string;
  organisationLogo: string;
  title: string;
  type: OpportunityType;
  description: string;
  requiredPositions: Position[];
  eligibleAgeMin: number;
  eligibleAgeMax: number;
  location: string;
  country: string;
  applicationRequirements: string;
  deadline: string;
  verifiedStatus: VerificationStatus;
  active: boolean;
  applicationsCount?: number;
}

export interface NewsArticle {
  id: string;
  title: string;
  slug: string;
  summary: string;
  content: string;
  category:
    | "INTERNATIONAL"
    | "CLUB_FOOTBALL"
    | "TRANSFERS"
    | "AFRICAN_FOOTBALL"
    | "EUROPEAN_FOOTBALL"
    | "WOMENS_FOOTBALL"
    | "YOUTH_ACADEMY"
    | "TALENT_SPOTLIGHT";
  coverImage: string;
  publishedAt: string;
  author: string;
  sourceAttribution?: string;
  tags: string[];
  readTimeMinutes: number;
}
