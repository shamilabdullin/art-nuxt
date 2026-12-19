// GET /api/iiif/:imageId/:size — картинка из IIIF artic.edu через наш сервер.
// IIIF стоит за Cloudflare: запрос из браузера (<img>) получает 403 со страницей проверки,
// а <img> не умеет слать заголовок AIC-User-Agent — поэтому картинку запрашивает сервер.

const IMAGE_ID_PATTERN = /^[0-9a-f-]{36}$/i
const ONE_YEAR = 60 * 60 * 24 * 365
const ART_V2_IMAGE_PROXY_URL = 'https://art-v20.vercel.app/api/iiif'

function isImageSize(value: string): value is ImageSize {
  return Object.hasOwn(IMAGE_SIZE, value)
}

export default defineEventHandler(async (event) => {
  const imageId = getRouterParam(event, 'imageId')
  const size = getRouterParam(event, 'size')

  if (!imageId || !IMAGE_ID_PATTERN.test(imageId) || !size || !isImageSize(size)) {
    throw createError({ status: 404, statusText: 'Image not found' })
  }

  try {
    const image = await aicFetch
      .raw(`/${imageId}/full/${IMAGE_SIZE[size]},/0/default.jpg`, {
        baseURL: IIIF_BASE_URL,
        responseType: 'stream',
      })
      .catch(async (error: unknown) => {
        const challenge = getAicChallengeResponse(error)
        if (!challenge) throw error

        await challenge.body?.cancel()
        return $fetch.raw(`${ART_V2_IMAGE_PROXY_URL}/${imageId}/${size}`, {
          responseType: 'stream',
        })
      })

    const contentType = image.headers.get('content-type')
    if (!contentType?.startsWith('image/') || !image.body) {
      await image.body?.cancel()
      throw new Error('Not an image')
    }

    return new Response(image.body, {
      headers: {
        'Content-Type': contentType,
        'Cache-Control': `public, max-age=${ONE_YEAR}, s-maxage=${ONE_YEAR}, immutable`,
      },
    })
  } catch {
    throw createError({ status: 502, statusText: 'Image unavailable' })
  }
})
