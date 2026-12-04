import {
  GITHUB_REFRESH_MS,
  GITHUB_USERNAME,
  parseGitHubCalendar,
  parseGitHubCommits,
  parseGitHubProfile,
  type GitHubActivity,
} from "@/lib/githubActivity";

let cached: { value: GitHubActivity; expires: number } | null = null;
let pending: Promise<GitHubActivity> | null = null;

const fallbackProfile = {
  login: GITHUB_USERNAME,
  name: "Vaibhav Sharma",
  url: `https://github.com/${GITHUB_USERNAME}`,
  publicRepos: 18,
  followers: 12,
};

async function request(url: string, html = false) {
  const headers: Record<string, string> = {
    "User-Agent": "Vaibhav-Portfolio",
    Accept: html ? "text/html" : "application/vnd.github+json",
  };

  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(url, {
    headers,
    signal: AbortSignal.timeout(10_000),
    next: { revalidate: GITHUB_REFRESH_MS / 1000 },
  });

  if (!res.ok) throw new Error(`GitHub HTTP ${res.status}`);
  return html ? res.text() : res.json();
}

async function loadActivity(): Promise<GitHubActivity> {
  const [profile, commits, calendar] = await Promise.allSettled([
    request(`https://api.github.com/users/${GITHUB_USERNAME}`).then(
      parseGitHubProfile,
    ),
    request(
      `https://api.github.com/search/commits?q=author%3A${GITHUB_USERNAME}&sort=committer-date&order=desc&per_page=5`,
    ).then(parseGitHubCommits),
    request(
      `https://github.com/users/${GITHUB_USERNAME}/contributions`,
      true,
    ).then((html) => parseGitHubCalendar(String(html))),
  ]);

  const errors: string[] = [];
  if (profile.status === "rejected")
    errors.push("Profile statistics unavailable.");
  if (commits.status === "rejected") errors.push("Recent commits unavailable.");
  if (calendar.status === "rejected")
    errors.push("GitHub calendar unavailable.");

  return {
    username: GITHUB_USERNAME,
    profile: profile.status === "fulfilled" ? profile.value : fallbackProfile,
    commits: commits.status === "fulfilled" ? commits.value : null,
    calendar: calendar.status === "fulfilled" ? calendar.value : null,
    errors,
    checkedAt: new Date().toISOString(),
  };
}

export async function GET() {
  const now = Date.now();
  if (!cached || cached.expires <= now) {
    if (!pending) pending = loadActivity();
    const current = pending;
    try {
      const value = await current;
      cached = {
        value,
        expires: now + (value.errors.length ? 60_000 : GITHUB_REFRESH_MS),
      };
    } finally {
      if (pending === current) pending = null;
    }
  }

  return Response.json(cached!.value, {
    status: 200,
    headers: {
      "Cache-Control": "public, s-maxage=900, stale-while-revalidate=300",
    },
  });
}
