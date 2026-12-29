import { FetchError } from 'ofetch'

export const aicFetch = $fetch.create({
  baseURL: API_BASE_URL,
  headers: { 'AIC-User-Agent': AIC_USER_AGENT },
})

export function getAicChallengeResponse(error: unknown) {
  const response = error instanceof FetchError ? error.response : undefined
  if (response?.status === 403 && response.headers.get('cf-mitigated') === 'challenge') {
    return response
  }
}

/** API отдаёт не больше 1000 результатов: при page × limit > 1000 отвечает 403. */
export const AIC_MAX_RESULTS = 1000

// Список авторов и их галереи должны учитывать одни и те же работы.
export const AIC_ARTWORK_FILTERS = [
  { term: { is_public_domain: true } },
  { exists: { field: 'image_id' } },
]
