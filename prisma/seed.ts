import { PrismaClient, Position, OpportunityType, VerificationStatus, Role, PreferredFoot } from "@prisma/client";

const prisma = new PrismaClient();

const COUNTRIES = [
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
  { code: "GB", name: "United Kingdom", flag: "🇬🇧", region: "EUROPE" },
  { code: "ES", name: "Spain", flag: "🇪🇸", region: "EUROPE" },
  { code: "DE", name: "Germany", flag: "🇩🇪", region: "EUROPE" },
  { code: "FR", name: "France", flag: "🇫🇷", region: "EUROPE" },
  { code: "IT", name: "Italy", flag: "🇮🇹", region: "EUROPE" },
  { code: "PT", name: "Portugal", flag: "🇵🇹", region: "EUROPE" },
  { code: "NL", name: "Netherlands", flag: "🇳🇱", region: "EUROPE" },
  { code: "BE", name: "Belgium", flag: "🇧🇪", region: "EUROPE" },
  { code: "DK", name: "Denmark", flag: "🇩🇰", region: "EUROPE" },
  { code: "BR", name: "Brazil", flag: "🇧🇷", region: "AMERICAS" },
  { code: "AR", name: "Argentina", flag: "🇦🇷", region: "AMERICAS" },
  { code: "US", name: "United States", flag: "🇺🇸", region: "AMERICAS" },
  { code: "MX", name: "Mexico", flag: "🇲🇽", region: "AMERICAS" },
  { code: "CO", name: "Colombia", flag: "🇨🇴", region: "AMERICAS" },
  { code: "UY", name: "Uruguay", flag: "🇺🇾", region: "AMERICAS" },
  { code: "JP", name: "Japan", flag: "🇯🇵", region: "ASIA" },
  { code: "KR", name: "South Korea", flag: "🇰🇷", region: "ASIA" },
  { code: "SA", name: "Saudi Arabia", flag: "🇸🇦", region: "ASIA" },
  { code: "AU", name: "Australia", flag: "🇦🇺", region: "OCEANIA" },
];

const CATEGORIES = [
  { name: "International", slug: "international" },
  { name: "Club Football", slug: "club-football" },
  { name: "Transfers", slug: "transfers" },
  { name: "African Football", slug: "african-football" },
  { name: "European Football", slug: "european-football" },
  { name: "Women's Football", slug: "womens-football" },
  { name: "Youth Academy", slug: "youth-academy" },
  { name: "Talent Spotlight", slug: "talent-spotlight" },
];

const ACADEMIES = [
  {
    name: "Right to Dream Academy",
    slug: "right-to-dream",
    logo: "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=200&auto=format&fit=crop&q=80",
    countryCode: "GH",
    city: "Old Akrade",
    yearEstablished: 1999,
    description: "World-class residential football academy providing excellence in football, education, and character development across West Africa.",
    trainingProgrammes: ["U-12 Elite", "U-15 Youth", "U-18 Professional Pathway"],
    ageCategories: ["U12", "U14", "U16", "U18"],
    coachingPhilosophy: "Developing exceptional footballers with character, intellect, and leadership.",
    facilities: ["FIFA-standard grass pitches", "High-performance gym", "Academic boarding school"],
    admissionRequirements: "National scouting tours and rigorous residential trials.",
    contactEmail: "scouting@righttodream.com",
    verified: true,
  },
  {
    name: "Pepsi Football Academy",
    slug: "pepsi-football-academy",
    logo: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=200&auto=format&fit=crop&q=80",
    countryCode: "NG",
    city: "Lagos",
    yearEstablished: 1992,
    description: "Nigeria's premier grassroots talent nursery with training centres nationwide, having produced international stars.",
    trainingProgrammes: ["Grassroots Starter", "Intermediate Elite", "Pro Showcase"],
    ageCategories: ["U10", "U13", "U15", "U17"],
    coachingPhilosophy: "Focus on technical mastery, discipline, and game awareness.",
    facilities: ["Training grounds", "Medical screening center", "Fitness equipment"],
    admissionRequirements: "Open registration and bi-annual talent evaluation trials.",
    contactEmail: "info@pepsifootballacademy.com",
    verified: true,
  },
  {
    name: "Mohammed VI Football Academy",
    slug: "mohammed-vi-academy",
    logo: "https://images.unsplash.com/photo-1489944445391-11dd35572acb?w=200&auto=format&fit=crop&q=80",
    countryCode: "MA",
    city: "Salé",
    yearEstablished: 2009,
    description: "State-of-the-art national talent centre that helped power Morocco's historic World Cup semi-final generation.",
    trainingProgrammes: ["National Talent", "Elite Youth", "Goalkeeping Centre"],
    ageCategories: ["U13", "U15", "U17", "U19"],
    coachingPhilosophy: "Modern European tactical frameworks merged with North African flair.",
    facilities: ["8 training pitches", "Sports science clinic", "Modern dormitories"],
    admissionRequirements: "Royal Moroccan Football Federation scouting invitations.",
    contactEmail: "admissions@amf.ma",
    verified: true,
  },
  {
    name: "Génération Foot",
    slug: "generation-foot",
    logo: "https://images.unsplash.com/photo-1517466787929-bc90951d0974?w=200&auto=format&fit=crop&q=80",
    countryCode: "SN",
    city: "Dakar",
    yearEstablished: 2000,
    description: "Renowned Senegalese talent incubator partnered with FC Metz, nurturing global icons and African champions.",
    trainingProgrammes: ["Metz Partnership Track", "U17 Championship Squad"],
    ageCategories: ["U14", "U16", "U18", "Senior"],
    coachingPhilosophy: "High-tempo physical conditioning and European positional discipline.",
    facilities: ["Full-size grass stadium", "Tactical analysis studio", "Dormitory complex"],
    admissionRequirements: "Senegal national scouting network selection.",
    contactEmail: "contact@generationfoot.sn",
    verified: true,
  },
  {
    name: "INF Clairefontaine",
    slug: "inf-clairefontaine",
    logo: "https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?w=200&auto=format&fit=crop&q=80",
    countryCode: "FR",
    city: "Clairefontaine-en-Yvelines",
    yearEstablished: 1988,
    description: "The French Football Federation's elite academy that produced World Cup champions and European icons.",
    trainingProgrammes: ["Preformation Federal", "Elite U15"],
    ageCategories: ["U13", "U14", "U15"],
    coachingPhilosophy: "Total technical fluency, decision-making speed, and mental fortitude.",
    facilities: ["Multiple FIFA-grade pitches", "Cryotherapy recovery centre", "Indoor dome"],
    admissionRequirements: "Rigorous regional trials across Île-de-France.",
    contactEmail: "clairefontaine@fff.fr",
    verified: true,
  },
  {
    name: "La Masia",
    slug: "la-masia",
    logo: "https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=200&auto=format&fit=crop&q=80",
    countryCode: "ES",
    city: "Barcelona",
    yearEstablished: 1979,
    description: "FC Barcelona's world-famous youth academy, setting the global gold standard for positional football.",
    trainingProgrammes: ["Alevín", "Infantil", "Cadete", "Juvenil"],
    ageCategories: ["U10", "U12", "U14", "U16", "U18"],
    coachingPhilosophy: "Positional play, rondos, rapid ball circulation, and collective intelligence.",
    facilities: ["Ciutat Esportiva Joan Gamper", "Residencia Oriol Tort", "Medical diagnostics"],
    admissionRequirements: "FC Barcelona global scouting recruitment.",
    contactEmail: "masia@fcbarcelona.cat",
    verified: true,
  },
];

const CLUBS = [
  {
    name: "Sporting Clube de Portugal",
    shortName: "Sporting CP",
    slug: "sporting-cp",
    logo: "https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=200&auto=format&fit=crop&q=80",
    countryCode: "PT",
    city: "Lisbon",
    yearEstablished: 1906,
    stadiumName: "Estádio José Alvalade",
    stadiumCapacity: 50095,
    leagueName: "Primeira Liga",
    description: "One of Europe's greatest talent developers, world-renowned for launching Ballon d'Or winners and world champions.",
    verified: true,
  },
  {
    name: "AFC Ajax",
    shortName: "Ajax",
    slug: "afc-ajax",
    logo: "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=200&auto=format&fit=crop&q=80",
    countryCode: "NL",
    city: "Amsterdam",
    yearEstablished: 1900,
    stadiumName: "Johan Cruyff Arena",
    stadiumCapacity: 55865,
    leagueName: "Eredivisie",
    description: "The historical pioneer of Total Football and youth development with an unmatched philosophy of attacking possession.",
    verified: true,
  },
  {
    name: "Al Ahly SC",
    shortName: "Al Ahly",
    slug: "al-ahly-sc",
    logo: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=200&auto=format&fit=crop&q=80",
    countryCode: "EG",
    city: "Cairo",
    yearEstablished: 1907,
    stadiumName: "Cairo International Stadium",
    stadiumCapacity: 75000,
    leagueName: "Egyptian Premier League",
    description: "The Club of the Century in African football, with a record 12 CAF Champions League titles and world-class scouting.",
    verified: true,
  },
  {
    name: "FC Nordsjælland",
    shortName: "FCN",
    slug: "fc-nordsjaelland",
    logo: "https://images.unsplash.com/photo-1489944445391-11dd35572acb?w=200&auto=format&fit=crop&q=80",
    countryCode: "DK",
    city: "Farum",
    yearEstablished: 1991,
    stadiumName: "Right to Dream Park",
    stadiumCapacity: 10300,
    leagueName: "Danish Superliga",
    description: "Revolutionary European club fielding one of the youngest squads in world football in direct partnership with Right to Dream.",
    verified: true,
  },
];

async function main() {
  console.log("Starting high-efficiency batch seed...");

  // 1. Countries
  console.log("Seeding countries...");
  await prisma.country.createMany({
    data: COUNTRIES,
    skipDuplicates: true,
  });

  // 2. News Categories
  console.log("Seeding news categories...");
  await prisma.newsCategory.createMany({
    data: CATEGORIES,
    skipDuplicates: true,
  });

  // 3. Academies
  console.log("Seeding academies...");
  await prisma.academy.createMany({
    data: ACADEMIES,
    skipDuplicates: true,
  });

  // 4. Clubs
  console.log("Seeding clubs...");
  await prisma.club.createMany({
    data: CLUBS,
    skipDuplicates: true,
  });

  // Fetch created academy and club IDs for relationships
  const createdAcademies = await prisma.academy.findMany({ select: { id: true, slug: true } });
  const createdClubs = await prisma.club.findMany({ select: { id: true, slug: true } });
  const createdCategories = await prisma.newsCategory.findMany({ select: { id: true, slug: true } });

  const academyMap = new Map(createdAcademies.map((a) => [a.slug, a.id]));
  const clubMap = new Map(createdClubs.map((c) => [c.slug, c.id]));
  const categoryMap = new Map(createdCategories.map((c) => [c.slug, c.id]));

  // 5. Opportunities
  console.log("Seeding opportunities...");
  const OPPORTUNITIES = [
    {
      organisationType: "CLUB",
      clubId: clubMap.get("sporting-cp"),
      title: "First Team & U-23 European Trial (Wingers & Midfielders)",
      type: OpportunityType.FIRST_TEAM_TRIAL,
      description: "Sporting CP scouting staff are hosting intensive 5-day assessment trials in Lisbon for international talent with senior potential.",
      requiredPositions: [Position.LEFT_WINGER, Position.RIGHT_WINGER, Position.ATTACKING_MIDFIELD],
      eligibleAgeMin: 17,
      eligibleAgeMax: 21,
      location: "Academia Cristiano Ronaldo, Alcochete, Portugal",
      countryCode: "PT",
      applicationRequirements: "Full match highlight video (minimum 5 mins), verified statistical dossier, passport copy, and recent competitive experience.",
      deadline: new Date(Date.now() + 1000 * 60 * 60 * 24 * 45),
      verifiedStatus: VerificationStatus.VERIFIED,
      isActive: true,
    },
    {
      organisationType: "ACADEMY",
      academyId: academyMap.get("right-to-dream"),
      title: "Full Residential Academy Scholarship & European Pathway 2026/27",
      type: OpportunityType.SCHOLARSHIP,
      description: "Complete 100% funded academic and elite football scholarship at Right to Dream Ghana, with direct path to FC Nordsjælland and MLS.",
      requiredPositions: [Position.CENTRE_BACK, Position.CENTRAL_MIDFIELD, Position.STRIKER],
      eligibleAgeMin: 12,
      eligibleAgeMax: 16,
      location: "Right to Dream Academy, Eastern Region, Ghana",
      countryCode: "GH",
      applicationRequirements: "Birth certificate, academic transcripts, recommendations from club/school, and open trial participation.",
      deadline: new Date(Date.now() + 1000 * 60 * 60 * 24 * 60),
      verifiedStatus: VerificationStatus.VERIFIED,
      isActive: true,
    },
    {
      organisationType: "CLUB",
      clubId: clubMap.get("afc-ajax"),
      title: "Ajax Youth Development International Scouting Showcase",
      type: OpportunityType.SCOUTING_SHOWCASE,
      description: "Official scouting combine evaluated by AFC Ajax international recruiters. Exceptional performers receive direct trial invitations to De Toekomst.",
      requiredPositions: [Position.GOALKEEPER, Position.DEFENSIVE_MIDFIELD, Position.LEFT_BACK, Position.RIGHT_BACK],
      eligibleAgeMin: 16,
      eligibleAgeMax: 19,
      location: "Sportpark De Toekomst, Amsterdam, Netherlands",
      countryCode: "NL",
      applicationRequirements: "Certified physical testing metrics (sprint times, yo-yo test), GPS match data, and video footage.",
      deadline: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30),
      verifiedStatus: VerificationStatus.VERIFIED,
      isActive: true,
    },
    {
      organisationType: "ACADEMY",
      academyId: academyMap.get("mohammed-vi-academy"),
      title: "North African Elite Pro-Development Trial",
      type: OpportunityType.ACADEMY_ADMISSION,
      description: "Exclusive residential recruitment camp focusing on technical refinement, speed of play, and tactical education for promising young talents.",
      requiredPositions: [Position.CENTRE_BACK, Position.STRIKER, Position.CENTRAL_MIDFIELD],
      eligibleAgeMin: 14,
      eligibleAgeMax: 17,
      location: "Mohammed VI Complex, Salé, Morocco",
      countryCode: "MA",
      applicationRequirements: "Medical clearance, scout recommendation letter, and verified regional match recordings.",
      deadline: new Date(Date.now() + 1000 * 60 * 60 * 24 * 21),
      verifiedStatus: VerificationStatus.VERIFIED,
      isActive: true,
    },
    {
      organisationType: "ACADEMY",
      academyId: academyMap.get("pepsi-football-academy"),
      title: "Lagos National Youth Scouting Combine",
      type: OpportunityType.SCOUTING_SHOWCASE,
      description: "Annual multi-club combine featuring scouts from European, African, and Middle Eastern professional leagues.",
      requiredPositions: [Position.STRIKER, Position.LEFT_WINGER, Position.RIGHT_WINGER, Position.ATTACKING_MIDFIELD],
      eligibleAgeMin: 15,
      eligibleAgeMax: 20,
      location: "National Stadium Practice Pitch, Surulere, Lagos, Nigeria",
      countryCode: "NG",
      applicationRequirements: "Proof of age, academy affiliation documentation, and registration slip.",
      deadline: new Date(Date.now() + 1000 * 60 * 60 * 24 * 14),
      verifiedStatus: VerificationStatus.VERIFIED,
      isActive: true,
    },
  ];

  await prisma.recruitmentOpportunity.createMany({
    data: OPPORTUNITIES,
    skipDuplicates: true,
  });

  // 6. Showcase Players
  console.log("Seeding showcase players...");
  const players = [
    {
      email: "ibrahim.diallo@talent.zsportscentre.com",
      name: "Ibrahim Diallo",
      countryCode: "SN",
      nationality: "Senegal",
      position: Position.STRIKER,
      secondaryPosition: Position.RIGHT_WINGER,
      preferredFoot: PreferredFoot.RIGHT,
      heightCm: 186,
      weightKg: 78,
      currentAcademyName: "Génération Foot",
      biography: "Explosive central forward with sharp instinct in the box, lethal transitional speed, and strong aerial presence.",
      skills: ["First-Time Finishing", "High Acceleration", "Aerial Duels", "Press Resistance"],
      achievements: ["Top Scorer Senegal U17 Championship (18 goals)", "Golden Boot West Africa Youth Cup"],
      availabilityStatus: "AVAILABLE",
      profileCompleteness: 95,
    },
    {
      email: "emmanuel.chukwu@talent.zsportscentre.com",
      name: "Emmanuel Chukwu",
      countryCode: "NG",
      nationality: "Nigeria",
      position: Position.ATTACKING_MIDFIELD,
      secondaryPosition: Position.CENTRAL_MIDFIELD,
      preferredFoot: PreferredFoot.BOTH,
      heightCm: 175,
      weightKg: 69,
      currentAcademyName: "Pepsi Football Academy",
      biography: "Creative playmaker possessing rare vision, disguise passing, and two-footed technical elegance under pressure.",
      skills: ["Line-Breaking Passing", "Close Ball Control", "Through Balls", "Set-Piece Mastery"],
      achievements: ["Best Midfielder Lagos Youth Showcase", "14 Assists in 20 appearances"],
      availabilityStatus: "AVAILABLE",
      profileCompleteness: 90,
    },
    {
      email: "lucas.silva@talent.zsportscentre.com",
      name: "Lucas Silva",
      countryCode: "BR",
      nationality: "Brazil",
      position: Position.LEFT_WINGER,
      secondaryPosition: Position.ATTACKING_MIDFIELD,
      preferredFoot: PreferredFoot.LEFT,
      heightCm: 178,
      weightKg: 72,
      currentClubName: "Santos FC Youth",
      biography: "Direct 1v1 dribbler with rapid change of direction, inside-curling strikes, and high expected goal creation.",
      skills: ["1v1 Dribbling", "Cut-Inside Shots", "Dynamic Agility", "Cross Delivery"],
      achievements: ["Copa São Paulo de Futebol Júnior Semifinalist", "Brazil U-18 International"],
      availabilityStatus: "LOOKING_FOR_CLUB",
      profileCompleteness: 88,
    },
    {
      email: "tariq.benali@talent.zsportscentre.com",
      name: "Tariq Benali",
      countryCode: "MA",
      nationality: "Morocco",
      position: Position.CENTRE_BACK,
      secondaryPosition: Position.DEFENSIVE_MIDFIELD,
      preferredFoot: PreferredFoot.RIGHT,
      heightCm: 189,
      weightKg: 82,
      currentAcademyName: "Mohammed VI Football Academy",
      biography: "Commanding modern ball-playing centre-back with excellent tactical composure, defensive timing, and diagonal passing.",
      skills: ["Tactical Reading", "Tackling Accuracy", "Diagonal Long Passing", "Leadership"],
      achievements: ["North Africa U-17 Championship Winner", "Clean Sheets Leader (9 in 12 games)"],
      availabilityStatus: "AVAILABLE",
      profileCompleteness: 92,
    },
  ];

  for (const p of players) {
    const user = await prisma.user.upsert({
      where: { email: p.email },
      update: { name: p.name, role: Role.PLAYER, countryCode: p.countryCode, isVerified: true },
      create: { email: p.email, name: p.name, role: Role.PLAYER, countryCode: p.countryCode, isVerified: true },
    });

    await prisma.playerProfile.upsert({
      where: { userId: user.id },
      update: {
        displayName: p.name,
        nationality: p.nationality,
        countryOfResidence: p.nationality,
        position: p.position,
        secondaryPosition: p.secondaryPosition,
        preferredFoot: p.preferredFoot,
        heightCm: p.heightCm,
        weightKg: p.weightKg,
        currentClubName: p.currentClubName,
        currentAcademyName: p.currentAcademyName,
        biography: p.biography,
        skills: p.skills,
        achievements: p.achievements,
        availabilityStatus: p.availabilityStatus,
        profileCompleteness: p.profileCompleteness,
        verifiedStatus: VerificationStatus.VERIFIED,
      },
      create: {
        userId: user.id,
        displayName: p.name,
        nationality: p.nationality,
        countryOfResidence: p.nationality,
        position: p.position,
        secondaryPosition: p.secondaryPosition,
        preferredFoot: p.preferredFoot,
        heightCm: p.heightCm,
        weightKg: p.weightKg,
        currentClubName: p.currentClubName,
        currentAcademyName: p.currentAcademyName,
        biography: p.biography,
        skills: p.skills,
        achievements: p.achievements,
        availabilityStatus: p.availabilityStatus,
        profileCompleteness: p.profileCompleteness,
        verifiedStatus: VerificationStatus.VERIFIED,
      },
    });
  }

  // 7. News Articles
  console.log("Seeding news articles...");
  const articlesData = [
    {
      title: "The Rise of African Academies: Reshaping Global Scouting Networks",
      slug: "rise-of-african-academies-reshaping-global-scouting",
      summary: "How modern infrastructure and data-driven talent scouting are connecting grassroots African prospects directly to European top tiers.",
      content: "Over the past decade, football academies across Ghana, Nigeria, Senegal, and Morocco have revolutionized talent pipelines. Top European clubs now bypass intermediaries to forge direct development partnerships...",
      categoryId: categoryMap.get("african-football")!,
      coverImage: "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=800&auto=format&fit=crop&q=80",
      author: "Z-Sports Scouting Desk",
      tags: ["Africa", "Academies", "Scouting", "Youth Development"],
      readTimeMinutes: 4,
      isFeatured: true,
    },
    {
      title: "Global Transfer Window Insights: Youth Profiles in High Demand",
      slug: "global-transfer-window-youth-profiles-demand",
      summary: "Analysis of tactical shifts across elite leagues where pace, versatility, and multi-positional IQ dominate club recruitment targets.",
      content: "Recruitment directors across the Premier League, La Liga, and Serie A are increasingly prioritizing age 17-21 talent with high physical output and tactical adaptability...",
      categoryId: categoryMap.get("transfers")!,
      coverImage: "https://images.unsplash.com/photo-1489944445391-11dd35572acb?w=800&auto=format&fit=crop&q=80",
      author: "Z-Sports Analytics",
      tags: ["Transfers", "Analytics", "Youth", "Recruitment"],
      readTimeMinutes: 5,
      isFeatured: true,
    },
    {
      title: "Next-Gen Talent Spotlight: Emerging Midfield Conductors to Watch",
      slug: "next-gen-talent-spotlight-midfield-conductors",
      summary: "A deep dive into three teenage playmakers turning heads in South American and African regional competitions.",
      content: "From dynamic box-to-box operators to calculated tempo controllers, our scouting team reviews three emerging midfielders ready for the international spotlight...",
      categoryId: categoryMap.get("talent-spotlight")!,
      coverImage: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800&auto=format&fit=crop&q=80",
      author: "Head of Talent ID",
      tags: ["Talent", "Midfield", "Scouting", "NextGen"],
      readTimeMinutes: 3,
      isFeatured: false,
    },
    {
      title: "Tactical Evolution: How Inverted Full-Backs Transform the Game",
      slug: "tactical-evolution-inverted-full-backs",
      summary: "Modern scouts look for technical defenders capable of operating in half-spaces and executing press-resistant distribution under pressure.",
      content: "Gone are the days when full-backs only crossed from the byline. Modern football demands technical dual-threat defenders who can step into central midfield during build-up...",
      categoryId: categoryMap.get("club-football")!,
      coverImage: "https://images.unsplash.com/photo-1517466787929-bc90951d0974?w=800&auto=format&fit=crop&q=80",
      author: "Tactical Scouting Group",
      tags: ["Tactics", "Fullbacks", "Development", "Scouting"],
      readTimeMinutes: 6,
      isFeatured: false,
    },
  ];

  await prisma.newsArticle.createMany({
    data: articlesData.filter((a) => a.categoryId),
    skipDuplicates: true,
  });

  console.log("Complete football ecosystem successfully seeded in fast batch mode!");
}

main()
  .catch((e) => {
    console.error("Seeding error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
