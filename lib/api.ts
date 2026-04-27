const ANILIST = 'https://graphql.anilist.co'

async function gql(query: string, variables: Record<string, unknown> = {}) {
  const res = await fetch(ANILIST, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ query, variables }),
    next: { revalidate: 60 },
  })
  if (!res.ok) throw new Error(`AniList error: ${res.status}`)
  const json = await res.json()
  if (json.errors) throw new Error(json.errors.map((e: any) => e.message).join(', '))
  return json.data
}

// Shared media fields
const MEDIA_FIELDS = `
  id
  title { romaji english native }
  coverImage { large }
  bannerImage
  format
  episodes
  description(asHtml: false)
  status
  genres
  averageScore
  startDate { year month day }
  endDate { year month day }
  studios(isMain: true) { nodes { name } }
`

function stripHtml(str: string): string {
  return (str || '').replace(/<[^>]*>/g, '').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&').replace(/&#039;/g,"'").replace(/&quot;/g,'"').trim()
}

function toAnime(m: any): Anime {
  return {
    id: String(m.id),
    name: m.title.english || m.title.romaji,
    jname: m.title.native || '',
    poster: m.coverImage?.large || '/images/no_poster.jpg',
    type: m.format?.replace(/_/g, ' ') || 'TV',
    episodes: { sub: m.episodes ?? null, dub: null },
  }
}

function formatDate(d: any) {
  if (!d?.year) return 'Unknown'
  return `${d.year}-${String(d.month).padStart(2, '0')}-${String(d.day).padStart(2, '0')}`
}

export async function getHome() {
  const now = Math.floor(Date.now() / 1000)
  const twoDaysAgo = now - 86400 * 2

  const query = `{
    trending: Page(page: 1, perPage: 12) {
      media(sort: TRENDING_DESC, type: ANIME, isAdult: false) { ${MEDIA_FIELDS} }
    }
    popular: Page(page: 1, perPage: 5) {
      media(sort: POPULARITY_DESC, type: ANIME, isAdult: false) { ${MEDIA_FIELDS} }
    }
    airing: Page(page: 1, perPage: 5) {
      media(sort: SCORE_DESC, status: RELEASING, type: ANIME, isAdult: false) { ${MEDIA_FIELDS} }
    }
    favorites: Page(page: 1, perPage: 5) {
      media(sort: FAVOURITES_DESC, type: ANIME, isAdult: false) { ${MEDIA_FIELDS} }
    }
    completed: Page(page: 1, perPage: 5) {
      media(sort: END_DATE_DESC, status: FINISHED, type: ANIME, isAdult: false) { ${MEDIA_FIELDS} }
    }
  }`

  const recentQuery = `query ($greater: Int, $lesser: Int) {
    Page(page: 1, perPage: 50) {
      airingSchedules(airingAt_greater: $greater, airingAt_lesser: $lesser, sort: TIME_DESC) {
        episode
        airingAt
        media {
          id
          title { romaji english native }
          coverImage { large }
          format
          episodes
          status
          countryOfOrigin
          isAdult
          nextAiringEpisode { episode }
        }
      }
    }
  }`

  const [data, recentData] = await Promise.all([
    gql(query),
    gql(recentQuery, { greater: twoDaysAgo, lesser: now }),
  ])

  const trending = data.trending.media.map(toAnime)

  const seenIds = new Set<string>()
  const latestEpisodeAnimes = (recentData.Page.airingSchedules as any[])
    .filter(s =>
      s.media &&
      !s.media.isAdult &&
      s.media.countryOfOrigin === 'JP' &&
      ['TV', 'TV_SHORT'].includes(s.media.format) &&
      !seenIds.has(String(s.media.id)) && seenIds.add(String(s.media.id))
    )
    .slice(0, 30)
    .map(s => ({
      id: String(s.media.id),
      name: s.media.title.english || s.media.title.romaji,
      jname: s.media.title.native || '',
      poster: s.media.coverImage?.large || '/images/no_poster.jpg',
      type: s.media.format?.replace(/_/g, ' ') || 'TV',
      episodes: { sub: s.episode, dub: null },
    }))

  return {
    spotlightAnimes: trending.slice(0, 10).map((a: Anime, i: number) => ({
      ...a,
      banner: data.trending.media[i].bannerImage || data.trending.media[i].coverImage?.large || '',
      description: stripHtml(data.trending.media[i].description || ''),
      otherInfo: [data.trending.media[i].format || 'TV'],
    })),
    trendingAnimes: trending,
    latestEpisodeAnimes,
    topAiringAnimes: data.airing.media.map(toAnime),
    mostPopularAnimes: data.popular.media.map(toAnime),
    mostFavoriteAnimes: data.favorites.media.map(toAnime),
    latestCompletedAnimes: data.completed.media.map(toAnime),
    top10Animes: {
      today: data.trending.media.slice(0, 10).map(toAnime),
      week: data.popular.media.slice(0, 10).map(toAnime),
      month: data.favorites.media.slice(0, 10).map(toAnime),
    },
  }
}

export async function getAnime(id: string) {
  const query = `query ($id: Int) {
    Media(id: $id, type: ANIME) {
      ${MEDIA_FIELDS}
      trailer { id site }
      characters(sort: ROLE, perPage: 6) {
        nodes { name { full } image { medium } }
      }
    }
  }`
  const data = await gql(query, { id: parseInt(id) })
  const m = data.Media

  return {
    anime: {
      info: {
        id: String(m.id),
        name: m.title.english || m.title.romaji,
        poster: m.coverImage?.large || '/images/no_poster.jpg',
        description: stripHtml(m.description || ''),
        stats: {
          quality: 'HD',
          type: m.format?.replace(/_/g, ' ') || 'TV',
          episodes: { sub: m.episodes ?? null, dub: null },
        },
      },
      moreInfo: {
        japanese: m.title.native || '',
        status: m.status === 'FINISHED' ? 'Finished Airing' : m.status === 'RELEASING' ? 'Currently Airing' : m.status,
        aired: `${formatDate(m.startDate)} to ${formatDate(m.endDate)}`,
        genres: m.genres || [],
        studios: m.studios?.nodes?.map((s: any) => s.name) || [],
        score: m.averageScore ? `${m.averageScore / 10}/10` : 'N/A',
      },
    },
  }
}

export async function getEpisodes(id: string): Promise<Episode[]> {
  const query = `query ($id: Int) {
    Media(id: $id, type: ANIME) {
      episodes
      status
      nextAiringEpisode { episode }
    }
  }`
  const data = await gql(query, { id: parseInt(id) })
  const m = data.Media
  // For airing anime, use nextAiringEpisode.episode - 1 as the aired count
  // For finished anime, use the total episodes field
  const count =
    m.status === 'RELEASING' && m.nextAiringEpisode
      ? m.nextAiringEpisode.episode - 1
      : m.episodes || 1
  return Array.from({ length: count }, (_, i) => ({
    episodeId: `${id}?ep=${i + 1}`,
    number: i + 1,
    title: `Episode ${i + 1}`,
    isFiller: false,
  }))
}

export async function searchAnime(keyword: string, page = 1) {
  const query = `query ($search: String, $page: Int) {
    Page(page: $page, perPage: 20) {
      pageInfo { total lastPage }
      media(search: $search, type: ANIME, isAdult: false) { ${MEDIA_FIELDS} }
    }
  }`
  const data = await gql(query, { search: keyword, page })
  return {
    animes: data.Page.media.map(toAnime),
    totalPages: data.Page.pageInfo.lastPage || 1,
  }
}

const CATEGORY_QUERY: Record<string, { sort: string; status?: string; format?: string; countryOfOrigin?: string }> = {
  'most-popular':     { sort: 'POPULARITY_DESC' },
  'top-airing':       { sort: 'SCORE_DESC', status: 'RELEASING' },
  'most-favorite':    { sort: 'FAVOURITES_DESC' },
  'new-season':       { sort: 'START_DATE_DESC', status: 'RELEASING' },
  'latest-completed': { sort: 'END_DATE_DESC', status: 'FINISHED' },
  'completed-anime':  { sort: 'END_DATE_DESC', status: 'FINISHED' },
  'ongoing-anime':    { sort: 'UPDATED_AT_DESC', status: 'RELEASING' },
  'subbed-anime':     { sort: 'UPDATED_AT_DESC' },
  'dubbed-anime':     { sort: 'UPDATED_AT_DESC' },
  'chinese-anime':    { sort: 'POPULARITY_DESC', countryOfOrigin: 'CN' },
  movies:             { sort: 'POPULARITY_DESC', format: 'MOVIE' },
  'tv-series':        { sort: 'POPULARITY_DESC', format: 'TV' },
  ova:                { sort: 'POPULARITY_DESC', format: 'OVA' },
  ona:                { sort: 'POPULARITY_DESC', format: 'ONA' },
  special:            { sort: 'POPULARITY_DESC', format: 'SPECIAL' },
}

export async function getCategory(type: string, page = 1) {
  const vars = CATEGORY_QUERY[type] || { sort: 'POPULARITY_DESC' }
  const { sort, status, format, countryOfOrigin } = vars

  const statusFilter = status ? `, status: ${status}` : ''
  const formatFilter = format ? `, format: ${format}` : ''
  const countryFilter = countryOfOrigin ? `, countryOfOrigin: ${countryOfOrigin}` : ''

  const query = `query ($page: Int) {
    Page(page: $page, perPage: 24) {
      pageInfo { total lastPage }
      media(sort: [${sort}], type: ANIME, isAdult: false${statusFilter}${formatFilter}${countryFilter}) {
        ${MEDIA_FIELDS}
      }
    }
  }`
  const data = await gql(query, { page })
  return {
    animes: data.Page.media.map(toAnime),
    totalPages: data.Page.pageInfo.lastPage || 1,
  }
}

export async function getGenre(name: string, page = 1) {
  const query = `query ($genre: String, $page: Int) {
    Page(page: $page, perPage: 24) {
      pageInfo { total lastPage }
      media(genre: $genre, type: ANIME, isAdult: false, sort: POPULARITY_DESC) { ${MEDIA_FIELDS} }
    }
  }`
  const data = await gql(query, { genre: name, page })
  return {
    animes: data.Page.media.map(toAnime),
    totalPages: data.Page.pageInfo.lastPage || 1,
  }
}

export async function getAnimeExtra(id: string) {
  const query = `query ($id: Int) {
    Media(id: $id, type: ANIME) {
      nextAiringEpisode { episode airingAt }
      relations {
        edges {
          relationType(version: 2)
          node {
            id title { romaji english native }
            coverImage { large }
            format episodes status
          }
        }
      }
      recommendations(perPage: 8, sort: RATING_DESC) {
        nodes {
          mediaRecommendation {
            id title { romaji english native }
            coverImage { large }
            format episodes
          }
        }
      }
    }
  }`
  const data = await gql(query, { id: parseInt(id) })
  const m = data.Media

  const related = (m.relations?.edges || [])
    .filter((e: any) => ['SEQUEL','PREQUEL','SIDE_STORY','ALTERNATIVE','SPIN_OFF','PARENT'].includes(e.relationType))
    .map((e: any) => ({
      ...toAnime(e.node),
      relationType: e.relationType.replace(/_/g, ' '),
    }))

  const recommended = (m.recommendations?.nodes || [])
    .filter((n: any) => n.mediaRecommendation)
    .map((n: any) => toAnime(n.mediaRecommendation))

  const next = m.nextAiringEpisode
    ? { episode: m.nextAiringEpisode.episode, airingAt: m.nextAiringEpisode.airingAt }
    : null

  return { related, recommended, nextAiring: next }
}

export async function getSchedule(date: string) {
  // Convert date string to unix timestamp range for that day
  const start = Math.floor(new Date(date + 'T00:00:00').getTime() / 1000)
  const end = Math.floor(new Date(date + 'T23:59:59').getTime() / 1000)

  const query = `query ($start: Int, $end: Int) {
    Page(page: 1, perPage: 30) {
      airingSchedules(airingAt_greater: $start, airingAt_lesser: $end, sort: TIME) {
        airingAt
        episode
        media {
          id
          title { romaji english native }
          coverImage { large }
          format
        }
      }
    }
  }`
  const data = await gql(query, { start, end })
  return data.Page.airingSchedules.map((s: any) => ({
    id: String(s.media.id),
    name: s.media.title.english || s.media.title.romaji,
    jname: s.media.title.native || '',
    poster: s.media.coverImage?.large || '/images/no_poster.jpg',
    type: s.media.format?.replace(/_/g, ' ') || 'TV',
    episode: s.episode,
    airingAt: s.airingAt,
    time: new Date(s.airingAt * 1000).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
  }))
}

// Types
export interface Anime {
  id: string
  name: string
  jname: string
  poster: string
  type: string
  episodes: { sub: number | null; dub: number | null }
}

export interface Episode {
  episodeId: string
  number: number
  title: string
  isFiller: boolean
}
