// GET /api/artists?limit=24&page=1 - список авторов

import featuredCollection from '~~/server/data/featured-collection.json'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const limit = parsePositiveInt('limit', query.limit, 24, 100)
  const page = parsePositiveInt('page', query.page, 1)

  try {
    const response = await aicFetch<ApiListResponse<ArtistSummary>>('artists', {
      query: {
        fields: ARTIST_SUMMARY_FIELDS,
        limit,
        page,
      },
    })

    return {
      artists: response.data,
      page: response.pagination.current_page,
      totalPages: response.pagination.total_pages,
      isFallback: false,
    }
  } catch (error) {
    const offset = (page - 1) * limit
    const { artists } = featuredCollection

    if (getAicChallengeResponse(error) && offset < artists.length) {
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
      }
    }
    throw createError({ status: 502, statusText: 'Art Institute API error' })
  }
})
