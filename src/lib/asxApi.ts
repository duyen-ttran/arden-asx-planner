import snapshotRaw from '@/data/asxSnapshot.json'
import type { AsxAsset, AsxSearchResult } from '@/types/finance'

export interface SnapshotPayload {
  updatedAt: string
  assets: AsxAsset[]
}

export const INITIAL_SNAPSHOT = snapshotRaw as unknown as SnapshotPayload

export async function fetchLiveAsxAsset(ticker: string): Promise<AsxAsset> {
  const clean = ticker.toUpperCase().replace(/\.AX$/i, '').trim()
  const resp = await fetch(`/api/asx/quote?symbol=${encodeURIComponent(clean)}`)
  if (!resp.ok) {
    let msg = `Could not load ${clean}.AX`
    try {
      const err = (await resp.json()) as { error?: string }
      if (err.error) msg = err.error
    } catch {
      // ignore parse failure
    }
    throw new Error(msg)
  }
  const contentType = resp.headers.get('content-type') || ''
  if (!contentType.includes('application/json')) {
    throw new Error('Live ASX lookup is unavailable in static preview')
  }
  return (await resp.json()) as AsxAsset
}

export async function searchAsxAssets(query: string): Promise<AsxSearchResult[]> {
  const q = query.trim()
  if (!q) return []
  const resp = await fetch(`/api/asx/search?q=${encodeURIComponent(q)}`)
  if (!resp.ok) return []
  const contentType = resp.headers.get('content-type') || ''
  if (!contentType.includes('application/json')) return []
  try {
    const json = (await resp.json()) as { quotes?: AsxSearchResult[] }
    return json.quotes || []
  } catch {
    return []
  }
}
