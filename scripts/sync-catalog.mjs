import { existsSync } from 'node:fs'
import { mkdir, rename, writeFile } from 'node:fs/promises'
import { gzipSync, zstdDecompressSync } from 'node:zlib'
import { parquetReadObjects } from 'hyparquet'
import { AIC_USER_AGENT, API_BASE_URL } from '../shared/utils/api.ts'
import { ARTIST_DETAILS_FIELDS, ARTIST_SUMMARY_FIELDS } from '../shared/utils/artist.ts'
import { ARTWORK_DETAILS_FIELDS } from '../shared/utils/painting.ts'

const dataset = 'art-institute-of-chicago/api-data'
const assets = new URL('../server/assets/', import.meta.url)
const target = new URL('catalog.json.gz', assets)

async function needsCatalog() {
  if (existsSync(target)) return false
  const response = await fetch(new URL('artworks/search?limit=1&fields=id', API_BASE_URL), {
    headers: { 'AIC-User-Agent': AIC_USER_AGENT },
    signal: AbortSignal.timeout(5000),
  })
  await response.body?.cancel()
  return response.status === 403 && response.headers.get('cf-mitigated') === 'challenge'
}

async function download(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(120_000) })
  if (!response.ok) throw new Error(`HTTP ${response.status} — ${url}`)
  return response
}

async function readTable(sha, name, columns) {
  const url = `https://huggingface.co/datasets/${dataset}/resolve/${sha}/${name}.parquet`
  const response = await download(url)
  return parquetReadObjects({
    file: await response.arrayBuffer(),
    columns,
    compressors: { ZSTD: (bytes) => zstdDecompressSync(bytes) },
  })
}

// Отсутствующие поля, в том числе HTML-описания, возвращаем как null.
function selectFields(fields) {
  const keys = fields.split(',')
  return (record) => Object.fromEntries(keys.map((key) => [key, record[key] ?? null]))
}

async function syncCatalog() {
  console.log('Загружаю официальную выгрузку Art Institute of Chicago…')
  // Берём обе таблицы из одной версии официальной выгрузки.
  const revision = await download(`https://huggingface.co/api/datasets/${dataset}`)
  const { sha, lastModified } = await revision.json()
  const snapshotDate = new Date(lastModified).toISOString().slice(0, 10)

  const works = await readTable(sha, 'artworks', [
    ...ARTWORK_DETAILS_FIELDS.split(',').filter((field) => field !== 'description'),
    'is_boosted',
    'boost_rank',
  ])
  const artworks = works
    .filter((work) => work.is_public_domain && work.image_id)
    .sort(
      (a, b) =>
        Number(b.is_boosted) - Number(a.is_boosted) ||
        Number(a.boost_rank ?? Infinity) - Number(b.boost_rank ?? Infinity) ||
        Number(a.id) - Number(b.id),
    )
    .map(selectFields(ARTWORK_DETAILS_FIELDS))

  const agents = await readTable(sha, 'agents', [...ARTIST_SUMMARY_FIELDS.split(','), 'is_artist'])
  const artists = agents.filter((agent) => agent.is_artist).map(selectFields(ARTIST_DETAILS_FIELDS))

  if (!artworks.length || !artists.length) throw new Error('Выгрузка музея пуста')

  // В Parquet идентификаторы и годы имеют тип bigint.
  const json = JSON.stringify({ snapshotDate, artworks, artists }, (_, value) =>
    typeof value === 'bigint' ? Number(value) : value,
  )
  await mkdir(assets, { recursive: true })
  const temporary = new URL(`catalog.json.gz.${process.pid}`, assets)
  await writeFile(temporary, gzipSync(json))
  await rename(temporary, target)
  console.log(`Каталог от ${snapshotDate} — ${artworks.length} работ, ${artists.length} авторов`)
}

if (process.argv.includes('--if-needed')) {
  try {
    if (await needsCatalog()) await syncCatalog()
  } catch (error) {
    // Недоступность внешних сервисов не должна останавливать Nuxt.
    console.warn('Не удалось подготовить резервный каталог.', error.message)
  }
} else {
  await syncCatalog()
}
