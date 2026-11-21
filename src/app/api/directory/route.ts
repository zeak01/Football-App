import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const type = request.nextUrl.searchParams.get("type");
  const query = request.nextUrl.searchParams.get("q")?.trim() ?? "";

  if (query.length > 100) {
    return NextResponse.json(
      { error: "Search terms must be 100 characters or fewer." },
      { status: 400 }
    );
  }

  if (type === "academies") {
    const academies = await prisma.academy.findMany({
      where: query
        ? {
            OR: [
              { name: { contains: query, mode: "insensitive" } },
              { city: { contains: query, mode: "insensitive" } },
              { description: { contains: query, mode: "insensitive" } },
              { country: { name: { contains: query, mode: "insensitive" } } },
            ],
          }
        : undefined,
      select: {
        id: true,
        name: true,
        logo: true,
        city: true,
        description: true,
        country: { select: { name: true } },
      },
      orderBy: { name: "asc" },
      take: 20,
    });

    return NextResponse.json({
      results: academies.map((academy) => ({
        id: academy.id,
        name: academy.name,
        image: academy.logo,
        subtitle: [academy.city, academy.country.name].filter(Boolean).join(", "),
        detail: academy.description,
      })),
    });
  }

  if (type === "news") {
    const articles = await prisma.newsArticle.findMany({
      where: query
        ? {
            OR: [
              { title: { contains: query, mode: "insensitive" } },
              { summary: { contains: query, mode: "insensitive" } },
              { tags: { has: query } },
            ],
          }
        : undefined,
      select: {
        id: true,
        title: true,
        summary: true,
        coverImage: true,
        publishedAt: true,
        externalSourceUrl: true,
        category: { select: { name: true } },
      },
      orderBy: { publishedAt: "desc" },
      take: 20,
    });

    return NextResponse.json({
      results: articles.map((article) => ({
        id: article.id,
        name: article.title,
        image: article.coverImage,
        subtitle: `${article.category.name} · ${article.publishedAt.toLocaleDateString()}`,
        detail: article.summary,
        url: article.externalSourceUrl,
      })),
    });
  }

  return NextResponse.json(
    { error: "Choose academies or news." },
    { status: 400 }
  );
}
