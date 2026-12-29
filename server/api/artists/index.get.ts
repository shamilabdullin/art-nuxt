// GET /api/artists?limit=24&page=1 - список авторов

interface ArtistAggregation {
  aggregations: { artists: { buckets: { key: number }[] } }
}

// Сначала группируем доступные работы по авторам, затем запрашиваем профили одной страницы.
const getArtistIds = defineCachedFunction(
  async () => {
    const result = await aicFetch<ArtistAggregation>('artworks/search', {
      query: {
        params: JSON.stringify({
          limit: 0,
          query: { bool: { must: AIC_ARTWORK_FILTERS } },
          aggs: { artists: { terms: { field: 'artist_id', size: 10_000 } } },
        }),
      },
    })
    return result.aggregations.artists.buckets.map(({ key }) => key)
  },
  { name: 'artists-with-artworks', maxAge: 3600 },
)

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const limit = parsePositiveInt('limit', query.limit, 24, 100)
  const page = parsePositiveInt('page', query.page, 1)
  const offset = (page - 1) * limit

  try {
    const artistIds = await getArtistIds()
    const ids = artistIds.slice(offset, offset + limit)
    const artists: ArtistSummary[] = []
    if (ids.length) {
      const response = await aicFetch<{ data: ArtistSummary[] }>('artists', {
        query: { fields: ARTIST_SUMMARY_FIELDS, ids: ids.join(','), limit },
      })
      const byId = new Map(response.data.map((artist) => [artist.id, artist]))
      for (const id of ids) {
        const artist = byId.get(id)
        if (artist) artists.push(artist)
      }
    }

    return {
      artists,
      page,
      totalPages: Math.ceil(artistIds.length / limit),
      isFallback: false,
      snapshotDate: null,
    }
  } catch (error) {
    if (getAicChallengeResponse(error)) {
      const { artistsWithArtworks: artists, snapshotDate } = await getLocalCatalog()
      return {
        artists: artists.slice(offset, offset + limit).map((artist) => ({
          id: artist.id,
          title: artist.title,
          birth_date: artist.birth_date,
          death_date: artist.death_date,
        })),
        page,
        totalPages: Math.ceil(artists.length / limit),
        isFallback: true,
        snapshotDate,
      }
    }
    throw createError({ status: 502, statusText: 'Art Institute API error' })
  }
})
