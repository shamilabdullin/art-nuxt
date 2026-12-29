// GET /api/artworks?limit=12&page=1 — список картин (BFF над artic.edu: браузер туда не пускают).

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const limit = parsePositiveInt('limit', query.limit, 12, 100)
  const page = parsePositiveInt('page', query.page, 1)
  const artistId =
    query.artistId === undefined ? undefined : parsePositiveInt('artistId', query.artistId, 1)
  const q = typeof query.q === 'string' ? query.q.trim() : ''

  const must: Record<string, unknown>[] = [...AIC_ARTWORK_FILTERS]
  if (artistId) must.push({ term: { artist_id: artistId } })
  if (q.length > 0) must.push({ match: { title: q } })

  const maxPages = Math.floor(AIC_MAX_RESULTS / limit)
  if (page > maxPages)
    throw createError({
      status: 400,
      statusText: `page * limit must not exceed ${AIC_MAX_RESULTS}`,
    })

  try {
    const response = await aicFetch<ApiListResponse<ArtworkSummary>>('artworks/search', {
      query: {
        fields: ARTWORK_SUMMARY_FIELDS,
        limit,
        page,
        params: JSON.stringify({ query: { bool: { must } } }),
      },
    })

    return {
      artworks: response.data,
      page: response.pagination.current_page,
      totalPages: Math.min(response.pagination.total_pages, maxPages),
      isFallback: false,
      snapshotDate: null,
    }
  } catch (error) {
    if (getAicChallengeResponse(error)) {
      const { artworks, artworksByArtist, snapshotDate } = await getLocalCatalog()
      const byArtist = artistId ? (artworksByArtist.get(artistId) ?? []) : artworks

      const title = q.toLowerCase()
      const filtered = title
        ? byArtist.filter((artwork) => artwork.title.toLowerCase().includes(title))
        : byArtist
      const offset = (page - 1) * limit

      return {
        artworks: filtered.slice(offset, offset + limit).map((artwork) => ({
          id: artwork.id,
          title: artwork.title,
          image_id: artwork.image_id,
          artist_title: artwork.artist_title,
          date_display: artwork.date_display,
        })),
        page,
        totalPages: Math.min(Math.ceil(filtered.length / limit), maxPages),
        isFallback: true,
        snapshotDate,
      }
    }
    throw createError({ status: 502, statusText: 'Art Institute API error' })
  }
})
