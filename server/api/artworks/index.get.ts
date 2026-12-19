// GET /api/artworks?limit=12&page=1 — список картин (BFF над artic.edu: браузер туда не пускают).

import featuredCollection from '~~/server/data/featured-collection.json'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const limit = parsePositiveInt('limit', query.limit, 12, 100)
  const page = parsePositiveInt('page', query.page, 1)
  const artistId =
    query.artistId === undefined ? undefined : parsePositiveInt('artistId', query.artistId, 1)

  const must: Record<string, unknown>[] = [
    { term: { is_public_domain: true } },
    { exists: { field: 'image_id' } },
  ]
  if (artistId) must.push({ term: { artist_id: artistId } })

  if (page * limit > AIC_MAX_RESULTS)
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
      totalPages: Math.min(response.pagination.total_pages, Math.floor(AIC_MAX_RESULTS / limit)),
      isFallback: false,
    }
  } catch (error) {
    if (getAicChallengeResponse(error)) {
      const artworks = artistId
        ? featuredCollection.artworks.filter((artwork) => artwork.artist_id === artistId)
        : featuredCollection.artworks
      const offset = (page - 1) * limit

      if (offset < artworks.length) {
        return {
          artworks: artworks.slice(offset, offset + limit).map((artwork) => ({
            id: artwork.id,
            title: artwork.title,
            image_id: artwork.image_id,
            artist_title: artwork.artist_title,
            date_display: artwork.date_display,
          })),
          page,
          totalPages: Math.ceil(artworks.length / limit),
          isFallback: true,
        }
      }
    }
    throw createError({ status: 502, statusText: 'Art Institute API error' })
  }
})
