import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { OpportunityType, Position } from "@prisma/client";

export async function GET(request: NextRequest) {
  const type = request.nextUrl.searchParams.get("type");
  const query = request.nextUrl.searchParams.get("q")?.trim() ?? "";
  const region = request.nextUrl.searchParams.get("region");
  const position = request.nextUrl.searchParams.get("position");
  const opportunityType = request.nextUrl.searchParams.get("opportunityType");
  const id = request.nextUrl.searchParams.get("id");

  if (query.length > 100) {
    return NextResponse.json(
      { error: "Search terms must be 100 characters or fewer." },
      { status: 400 }
    );
  }

  // 1. Opportunities / Trials
  if (type === "opportunities") {
    const opportunities = await prisma.recruitmentOpportunity.findMany({
      where: {
        isActive: true,
        ...(id ? { id } : {}),
        ...(opportunityType && opportunityType !== "ALL"
          ? { type: opportunityType as OpportunityType }
          : {}),
        ...(position && position !== "ALL"
          ? { requiredPositions: { has: position as Position } }
          : {}),
        ...(query
          ? {
              OR: [
                { title: { contains: query, mode: "insensitive" } },
                { description: { contains: query, mode: "insensitive" } },
                { location: { contains: query, mode: "insensitive" } },
                { club: { name: { contains: query, mode: "insensitive" } } },
                { academy: { name: { contains: query, mode: "insensitive" } } },
              ],
            }
          : {}),
      },
      include: {
        club: { select: { name: true, logo: true, leagueName: true } },
        academy: { select: { name: true, logo: true, city: true } },
      },
      orderBy: { deadline: "asc" },
      take: 25,
    });

    return NextResponse.json({
      results: opportunities.map((opp) => {
        const orgName = opp.club?.name ?? opp.academy?.name ?? "Global Football Network";
        const orgLogo = opp.club?.logo ?? opp.academy?.logo ?? null;
        const typeLabel = opp.type.replace(/_/g, " ");

        return {
          id: opp.id,
          name: opp.title,
          image: orgLogo,
          subtitle: `${orgName} • ${opp.location}`,
          detail: opp.description,
          badge: typeLabel,
          type: "opportunity",
          location: opp.location,
          countryCode: opp.countryCode,
          deadline: opp.deadline.toISOString(),
          positions: opp.requiredPositions,
          ageGroup: `${opp.eligibleAgeMin}-${opp.eligibleAgeMax} years`,
          verified: opp.verifiedStatus === "VERIFIED",
          meta: {
            organisationType: opp.organisationType,
            organisationName: orgName,
            applicationRequirements: opp.applicationRequirements,
            eligibleAgeMin: opp.eligibleAgeMin,
            eligibleAgeMax: opp.eligibleAgeMax,
          },
        };
      }),
    });
  }

  // 2. Talents / Players
  if (type === "talents") {
    const players = await prisma.playerProfile.findMany({
      where: {
        ...(id ? { id } : {}),
        ...(position && position !== "ALL"
          ? {
              OR: [
                { position: position as Position },
                { secondaryPosition: position as Position },
              ],
            }
          : {}),
        ...(query
          ? {
              OR: [
                { displayName: { contains: query, mode: "insensitive" } },
                { nationality: { contains: query, mode: "insensitive" } },
                { currentClubName: { contains: query, mode: "insensitive" } },
                { currentAcademyName: { contains: query, mode: "insensitive" } },
                { biography: { contains: query, mode: "insensitive" } },
                { skills: { has: query } },
              ],
            }
          : {}),
      },
      include: {
        user: { select: { countryCode: true, avatarUrl: true } },
      },
      orderBy: { profileCompleteness: "desc" },
      take: 25,
    });

    return NextResponse.json({
      results: players.map((p) => ({
        id: p.id,
        name: p.displayName,
        image: p.profilePhoto ?? p.user.avatarUrl,
        subtitle: `${p.position.replace(/_/g, " ")} • ${p.nationality} • ${p.currentClubName ?? p.currentAcademyName ?? "Free Agent"}`,
        detail: p.biography,
        badge: p.availabilityStatus.replace(/_/g, " "),
        type: "talent",
        positions: [p.position, ...(p.secondaryPosition ? [p.secondaryPosition] : [])],
        skills: p.skills,
        achievements: p.achievements,
        verified: p.verifiedStatus === "VERIFIED",
        meta: {
          heightCm: p.heightCm,
          weightKg: p.weightKg,
          preferredFoot: p.preferredFoot,
          profileCompleteness: p.profileCompleteness,
          currentOrganisation: p.currentClubName ?? p.currentAcademyName ?? "Free Agent",
        },
      })),
    });
  }

  // 3. Academies
  if (type === "academies") {
    const academies = await prisma.academy.findMany({
      where: {
        ...(id ? { id } : {}),
        ...(region && region !== "ALL"
          ? { country: { region: region.toUpperCase() } }
          : {}),
        ...(query
          ? {
              OR: [
                { name: { contains: query, mode: "insensitive" } },
                { city: { contains: query, mode: "insensitive" } },
                { description: { contains: query, mode: "insensitive" } },
                { country: { name: { contains: query, mode: "insensitive" } } },
              ],
            }
          : {}),
      },
      select: {
        id: true,
        name: true,
        logo: true,
        city: true,
        description: true,
        yearEstablished: true,
        facilities: true,
        trainingProgrammes: true,
        ageCategories: true,
        admissionRequirements: true,
        contactEmail: true,
        website: true,
        verified: true,
        country: { select: { name: true, flag: true, region: true } },
      },
      orderBy: { name: "asc" },
      take: 25,
    });

    return NextResponse.json({
      results: academies.map((academy) => ({
        id: academy.id,
        name: academy.name,
        image: academy.logo,
        subtitle: `${academy.city}, ${academy.country.name} ${academy.country.flag}`,
        detail: academy.description,
        badge: `Est. ${academy.yearEstablished}`,
        type: "academy",
        location: `${academy.city}, ${academy.country.name}`,
        facilities: academy.facilities,
        programmes: academy.trainingProgrammes,
        contactEmail: academy.contactEmail,
        url: academy.website,
        verified: academy.verified,
        meta: {
          region: academy.country.region,
          ageCategories: academy.ageCategories,
          admissionRequirements: academy.admissionRequirements,
        },
      })),
    });
  }

  // 4. Clubs
  if (type === "clubs" || type === "partner-clubs") {
    const clubs = await prisma.club.findMany({
      where: {
        ...(id ? { id } : {}),
        ...(region && region !== "ALL"
          ? { country: { region: region.toUpperCase() } }
          : {}),
        ...(query
          ? {
              OR: [
                { name: { contains: query, mode: "insensitive" } },
                { shortName: { contains: query, mode: "insensitive" } },
                { city: { contains: query, mode: "insensitive" } },
                { leagueName: { contains: query, mode: "insensitive" } },
                { description: { contains: query, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      include: {
        country: { select: { name: true, flag: true, region: true } },
      },
      orderBy: { name: "asc" },
      take: 25,
    });

    return NextResponse.json({
      results: clubs.map((club) => ({
        id: club.id,
        name: club.name,
        image: club.logo,
        subtitle: `${club.leagueName} • ${club.city}, ${club.country.name} ${club.country.flag}`,
        detail: club.description,
        badge: club.shortName ?? "PRO CLUB",
        type: "club",
        location: `${club.stadiumName} (${club.city})`,
        verified: club.verified,
        meta: {
          stadium: club.stadiumName,
          capacity: club.stadiumCapacity,
          league: club.leagueName,
          yearEstablished: club.yearEstablished,
        },
      })),
    });
  }

  // 5. News Articles
  if (type === "news") {
    const articles = await prisma.newsArticle.findMany({
      where: query
        ? {
            OR: [
              { title: { contains: query, mode: "insensitive" } },
              { summary: { contains: query, mode: "insensitive" } },
              { content: { contains: query, mode: "insensitive" } },
              { tags: { has: query } },
            ],
          }
        : undefined,
      select: {
        id: true,
        title: true,
        summary: true,
        content: true,
        coverImage: true,
        publishedAt: true,
        externalSourceUrl: true,
        author: true,
        tags: true,
        readTimeMinutes: true,
        isFeatured: true,
        category: { select: { name: true, slug: true } },
      },
      orderBy: [{ isFeatured: "desc" }, { publishedAt: "desc" }],
      take: 25,
    });

    return NextResponse.json({
      results: articles.map((article) => ({
        id: article.id,
        name: article.title,
        image: article.coverImage,
        subtitle: `${article.category.name} • ${article.author} • ${new Date(article.publishedAt).toLocaleDateString()}`,
        detail: article.summary,
        url: article.externalSourceUrl,
        badge: `${article.readTimeMinutes} min read`,
        type: "news",
        skills: article.tags,
        meta: {
          content: article.content,
          isFeatured: article.isFeatured,
          category: article.category.name,
        },
      })),
    });
  }

  return NextResponse.json(
    { error: "Choose opportunities, talents, academies, clubs, or news." },
    { status: 400 }
  );
}
