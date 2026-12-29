import featuredCollection from '~~/server/data/featured-collection.json'

interface LocalCatalog {
  snapshotDate: string | null
  artworks: ArtworkDetails[]
  artists: ArtistDetails[]
}

async function readCatalog(): Promise<LocalCatalog> {
  const archive =
    await useStorage('assets:server').getItemRaw<Uint8Array<ArrayBuffer>>('catalog.json.gz')
  if (!archive) return { ...featuredCollection, snapshotDate: null }

  const json = new Blob([archive]).stream().pipeThrough(new DecompressionStream('gzip'))
  return new Response(json).json()
}

function indexCatalog(data: LocalCatalog) {
  const artworksByArtist = new Map<number, ArtworkDetails[]>()
  for (const artwork of data.artworks) {
    if (artwork.artist_id === null) continue
    const works = artworksByArtist.get(artwork.artist_id)
    if (works) works.push(artwork)
    else artworksByArtist.set(artwork.artist_id, [artwork])
  }

  const count = (artist: ArtistDetails) => artworksByArtist.get(artist.id)?.length ?? 0
  const artistsWithArtworks = data.artists
    .filter((artist) => artworksByArtist.has(artist.id))
    .sort((a, b) => count(b) - count(a) || a.id - b.id)

  return { ...data, artworksByArtist, artistsWithArtworks }
}

// Список и карточки используют один экземпляр каталога, в том числе при параллельных запросах.
let catalog: Promise<ReturnType<typeof indexCatalog>> | undefined

export function getLocalCatalog() {
  catalog ??= readCatalog()
    .then(indexCatalog)
    .catch((error) => {
      console.error('Не удалось прочитать выгрузку музея', error)
      return indexCatalog({ ...featuredCollection, snapshotDate: null })
    })
  return catalog
}
