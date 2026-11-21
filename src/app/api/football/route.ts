import { NextRequest, NextResponse } from "next/server";

type JsonRecord = Record<string, unknown>;

type DirectoryEntry = {
  id: string;
  name: string;
  image: string | null;
  subtitle: string | null;
  detail: string | null;
};

function asRecord(value: unknown): JsonRecord | null {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as JsonRecord)
    : null;
}

function asString(value: unknown): string | null {
  return typeof value === "string" && value.length > 0 ? value : null;
}

function asNumber(value: unknown): number | null {
  return typeof value === "number" ? value : null;
}

function hasProviderErrors(value: unknown): boolean {
  if (Array.isArray(value)) {
    return value.length > 0;
  }

  const errors = asRecord(value);
  return errors !== null && Object.keys(errors).length > 0;
}

export async function GET(request: NextRequest) {
  const type = request.nextUrl.searchParams.get("type");
  const query = request.nextUrl.searchParams.get("q")?.trim() ?? "";

  if (type !== "players" && type !== "teams") {
    return NextResponse.json({ error: "Choose players or teams." }, { status: 400 });
  }

  if (query.length < 2 || query.length > 100) {
    return NextResponse.json(
      { error: "Enter a search term between 2 and 100 characters." },
      { status: 400 }
    );
  }

  const apiKey = process.env.API_FOOTBALL_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "Global football search is not configured. Add API_FOOTBALL_KEY to .env.local." },
      { status: 503 }
    );
  }

  const parameters = new URLSearchParams({ search: query });
  const endpoint =
    type === "players"
      ? `players?${new URLSearchParams({
          search: query,
          season: String(new Date().getFullYear()),
        })}`
      : `teams?${parameters}`;

  const response = await fetch(`https://v3.football.api-sports.io/${endpoint}`, {
    headers: { "x-apisports-key": apiKey },
    cache: "no-store",
  });

  if (!response.ok) {
    return NextResponse.json(
      { error: `Football data provider returned HTTP ${response.status}.` },
      { status: 502 }
    );
  }

  const payload = asRecord(await response.json());
  if (!payload || !Array.isArray(payload.response)) {
    return NextResponse.json(
      { error: "Football data provider returned an unexpected response." },
      { status: 502 }
    );
  }

  if (hasProviderErrors(payload.errors)) {
    return NextResponse.json(
      { error: "Football data provider rejected the request. Check your API key and plan." },
      { status: 502 }
    );
  }

  const results: DirectoryEntry[] = payload.response.flatMap((item) => {
    const record = asRecord(item);

    if (type === "players") {
      const player = asRecord(record?.player);
      const firstStatistic = Array.isArray(record?.statistics)
        ? asRecord(record.statistics[0])
        : null;
      const games = asRecord(firstStatistic?.games);
      const team = asRecord(firstStatistic?.team);
      const league = asRecord(firstStatistic?.league);
      const goals = asRecord(firstStatistic?.goals);
      const name = asString(player?.name);

      if (!record || !player || !name) {
        return [];
      }

      const facts = [
        asString(games?.position),
        asString(team?.name),
        asString(league?.name),
        asNumber(goals?.total) !== null ? `${asNumber(goals?.total)} goals` : null,
      ].filter((fact): fact is string => Boolean(fact));

      return [
        {
          id: String(player.id ?? name),
          name,
          image: asString(player.photo),
          subtitle: asString(player.nationality) ?? "Footballer",
          detail: facts.join(" · ") || "No season statistics available.",
        },
      ];
    }

    const team = asRecord(record?.team);
    const venue = asRecord(record?.venue);
    const name = asString(team?.name);

    if (!record || !team || !name) {
      return [];
    }

    return [
      {
        id: String(team.id ?? name),
        name,
        image: asString(team.logo),
        subtitle: asString(team.country) ?? "Football club",
        detail:
          [asString(venue?.city), asString(venue?.name)]
            .filter((fact): fact is string => Boolean(fact))
            .join(" · ") || "Club information",
      },
    ];
  });

  return NextResponse.json({ results });
}
