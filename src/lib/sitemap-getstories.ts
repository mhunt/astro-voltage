const SB_API = 'https://api.storyblok.com/v2/cdn/stories';

type Params = Record<string, string | number | undefined> & { token?: string };

function toQuery(params: Params) {
  const q = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined) q.set(k, String(v));
  });
  return q.toString();
}

/** Fetch all stories with pagination (published version) */
export async function getAllStories(params: Params) {
  // Allow overriding the token via params.token (useful for preview tokens)
  const token = params.token ?? import.meta.env.STORYBLOK_API_TOKEN;
  if (!token) throw new Error('Missing STORYBLOK_API_TOKEN or params.token');

  const perPage = 100;
  let page = 1;
  const all: any[] = [];

  while (true) {
    // Don't include params.token twice - clone and remove token key
    const qParams = { ...params } as Record<string, any>;
    delete qParams.token;

    const url = `${SB_API}?${toQuery({
      token,
      per_page: perPage,
      page,
      version: 'published',
      ...qParams,
    })}`;

    const res = await fetch(url, { headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error(`Storyblok ${res.status}`);
    const json = await res.json();
    const batch = json.stories ?? [];
    all.push(...batch);
    if (batch.length < perPage) break;
    page++;
  }
  return all;
}
