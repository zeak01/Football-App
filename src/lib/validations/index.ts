import { z } from "zod";

export const RegisterSchema = z.object({
  name: z.string().min(2, "Full name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Must contain at least one uppercase letter")
    .regex(/[0-9]/, "Must contain at least one number"),
  countryCode: z.string().min(2, "Please select your country"),
  role: z.enum([
    "FAN",
    "PLAYER",
    "CLUB_ADMIN",
    "ACADEMY_ADMIN",
    "SCOUT",
    "REPRESENTATIVE",
  ]),
  termsAccepted: z.literal(true, {
    errorMap: () => ({ message: "You must accept the Terms of Service & Privacy Policy" }),
  }),
});

export const LoginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export const PlayerProfileSchema = z.object({
  displayName: z.string().min(2, "Display name is required"),
  nationality: z.string().min(2, "Nationality is required"),
  countryOfResidence: z.string().min(2, "Current country is required"),
  dateOfBirth: z.string().optional(),
  position: z.enum([
    "GOALKEEPER",
    "CENTRE_BACK",
    "LEFT_BACK",
    "RIGHT_BACK",
    "DEFENSIVE_MIDFIELD",
    "CENTRAL_MIDFIELD",
    "ATTACKING_MIDFIELD",
    "LEFT_WINGER",
    "RIGHT_WINGER",
    "STRIKER",
  ]),
  secondaryPosition: z.string().optional(),
  preferredFoot: z.enum(["LEFT", "RIGHT", "BOTH"]),
  heightCm: z.coerce.number().min(120).max(230).optional(),
  weightKg: z.coerce.number().min(30).max(130).optional(),
  currentClubName: z.string().optional(),
  currentAcademyName: z.string().optional(),
  biography: z.string().max(2000).optional(),
  playingExperience: z.string().max(2000).optional(),
  availabilityStatus: z.enum(["AVAILABLE", "UNDER_CONTRACT", "LOOKING_FOR_CLUB", "IN_ACADEMY"]),
  isMinor: z.boolean().default(false),
  guardianConsent: z.boolean().default(false),
  guardianName: z.string().optional(),
  guardianContact: z.string().optional(),
});

export const RecruitmentOpportunitySchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters"),
  type: z.enum([
    "FIRST_TEAM_TRIAL",
    "ACADEMY_ADMISSION",
    "YOUTH_DEVELOPMENT",
    "SCHOLARSHIP",
    "SCOUTING_SHOWCASE",
  ]),
  description: z.string().min(20, "Please provide a detailed description"),
  requiredPositions: z.array(z.string()).min(1, "Select at least one position"),
  eligibleAgeMin: z.coerce.number().min(10).max(40),
  eligibleAgeMax: z.coerce.number().min(10).max(40),
  location: z.string().min(2, "Location is required"),
  countryCode: z.string().min(2, "Country is required"),
  applicationRequirements: z.string().min(10, "State application requirements"),
  deadline: z.string().min(1, "Deadline date is required"),
});

export const ApplicationSubmissionSchema = z.object({
  opportunityId: z.string().uuid(),
  coverLetter: z.string().min(20, "Please write a brief statement on why you are applying"),
  cvUrl: z.string().url("Please provide a valid document URL").optional().or(z.literal("")),
});

export const VerificationRequestSchema = z.object({
  targetType: z.enum(["PLAYER", "CLUB", "ACADEMY", "SCOUT"]),
  notes: z.string().min(10, "Explain your credentials and verification background"),
  documentUrls: z.array(z.string().url()).min(1, "Provide at least one credential link or document"),
});

export const ReportSchema = z.object({
  entityType: z.enum(["USER", "OPPORTUNITY", "PROFILE", "MESSAGE"]),
  entityId: z.string().optional(),
  reason: z.string().min(3, "Please specify the reason for reporting"),
  details: z.string().min(15, "Please describe the violation in detail"),
});
