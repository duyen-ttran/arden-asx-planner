import { defineConfig, type Plugin, type Connect } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'node:path'

interface CacheEntry {
  expiresAt: number
  data: unknown
}

const cache = new Map<string, CacheEntry>()
const CACHE_TTL_MS = 10 * 60 * 1000 // 10 minutes

const KNOWN_MER: Record<string, { mer: number; provider: string; category: string }> = {
  VAS: { mer: 0.07, provider: 'Vanguard', category: 'AU Shares' },
  A200: { mer: 0.04, provider: 'Betashares', category: 'AU Shares' },
  IOZ: { mer: 0.05, provider: 'iShares', category: 'AU Shares' },
  STW: { mer: 0.05, provider: 'SPDR', category: 'AU Shares' },
  VHY: { mer: 0.25, provider: 'Vanguard', category: 'Income & Dividend' },
  SYI: { mer: 0.20, provider: 'SPDR', category: 'Income & Dividend' },
  VGS: { mer: 0.18, provider: 'Vanguard', category: 'Global Shares' },
  BGBL: { mer: 0.08, provider: 'Betashares', category: 'Global Shares' },
  IVV: { mer: 0.04, provider: 'iShares', category: 'US Shares' },
  VTS: { mer: 0.03, provider: 'Vanguard', category: 'US Shares' },
  VEU: { mer: 0.04, provider: 'Vanguard', category: 'Global Shares' },
  NDQ: { mer: 0.48, provider: 'Betashares', category: 'US Tech & Growth' },
  FANG: { mer: 0.35, provider: 'Global X', category: 'US Tech & Growth' },
  QUAL: { mer: 0.40, provider: 'VanEck', category: 'Global Shares' },
  MOAT: { mer: 0.49, provider: 'VanEck', category: 'US Shares' },
  HACK: { mer: 0.67, provider: 'Betashares', category: 'Thematic' },
  ASIA: { mer: 0.67, provider: 'Betashares', category: 'Thematic' },
  ETHI: { mer: 0.59, provider: 'Betashares', category: 'Global Shares' },
  DHHF: { mer: 0.19, provider: 'Betashares', category: 'All-in-One' },
  GHHF: { mer: 0.35, provider: 'Betashares', category: 'All-in-One' },
  VDHG: { mer: 0.27, provider: 'Vanguard', category: 'All-in-One' },
  VDGR: { mer: 0.27, provider: 'Vanguard', category: 'All-in-One' },
  VAF: { mer: 0.10, provider: 'Vanguard', category: 'Fixed Income' },
  GOLD: { mer: 0.40, provider: 'Global X', category: 'Commodities' },
  PMGOLD: { mer: 0.15, provider: 'Perth Mint', category: 'Commodities' },
  AAA: { mer: 0.18, provider: 'Betashares', category: 'Cash & Yield' },
}

function calcCagr(series: Array<{ ts: number; val: number }>, yearsBack: number): number | null {
  if (series.length < 2) return null
  const endPt = series[series.length - 1]
  const secPerYear = 365.25 * 24 * 3600
  const targetTs = endPt.ts - yearsBack * secPerYear
  if (series[0].ts > targetTs + 0.12 * yearsBack * secPerYear) return null
  let startPt = series[0]
  let bestDiff = Math.abs(series[0].ts - targetTs)
  for (const pt of series) {
    const diff = Math.abs(pt.ts - targetTs)
    if (diff < bestDiff) {
      bestDiff = diff
      startPt = pt
    }
  }
  const actualYears = (endPt.ts - startPt.ts) / secPerYear
  if (actualYears < 0.5 || startPt.val <= 0 || endPt.val <= 0) return null
  return Number((((endPt.val / startPt.val) ** (1 / actualYears) - 1) * 100).toFixed(2))
}

async function fetchYahooAsset(rawTicker: string) {
  const cleaned = rawTicker.toUpperCase().trim()
  if (!cleaned) throw new Error('Invalid ticker symbol')

  let market: 'ASX' | 'US' | 'HOSE' = 'ASX'
  let symbol = ''
  let ticker = ''
  if (cleaned.endsWith('.VN')) {
    market = 'HOSE'
    ticker = cleaned.replace(/\.VN$/, '').replace(/[^A-Z0-9]/g, '')
    symbol = `${ticker}.VN`
  } else if (cleaned.startsWith('HOSE:')) {
    market = 'HOSE'
    ticker = cleaned.replace(/^HOSE:/, '').replace(/[^A-Z0-9]/g, '')
    symbol = `${ticker}.VN`
  } else if (cleaned.startsWith('US:') || cleaned.endsWith('.US')) {
    market = 'US'
    ticker = cleaned.replace(/^US:/, '').replace(/\.US$/, '').replace(/[^A-Z0-9.]/g, '')
    symbol = ticker
  } else {
    market = 'ASX'
    ticker = cleaned.replace(/\.AX$/, '').replace(/[^A-Z0-9]/g, '')
    symbol = `${ticker}.AX`
  }
  if (!ticker) throw new Error('Invalid ticker symbol')
  const cacheKey = `quote:${symbol}`
  const hit = cache.get(cacheKey)
  if (hit && hit.expiresAt > Date.now()) return hit.data

  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?range=10y&interval=1mo&events=div`
  const resp = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0 (compatible; ArdenWealth/1.0)' },
    signal: AbortSignal.timeout(10000),
  })
  if (!resp.ok) throw new Error(`Yahoo Finance returned ${resp.status} for ${symbol}`)
  const json = (await resp.json()) as {
    chart?: {
      result?: Array<{
        meta: Record<string, unknown>
        timestamp?: number[]
        indicators?: {
          quote?: Array<{ close?: Array<number | null> }>
          adjclose?: Array<{ adjclose?: Array<number | null> }>
        }
        events?: {
          dividends?: Record<string, { date: number; amount: number }>
        }
      }>
      error?: { description?: string }
    }
  }
  const res = json.chart?.result?.[0]
  if (!res) throw new Error(json.chart?.error?.description || `No ASX data found for ${symbol}`)

  const meta = res.meta
  const timestamps = res.timestamp || []
  const closes = res.indicators?.quote?.[0]?.close || []
  const adjcloses = res.indicators?.adjclose?.[0]?.adjclose || closes

  const history: Array<{ date: string; ts: number; close: number; adjClose: number }> = []
  const priceSeries: Array<{ ts: number; val: number }> = []
  const totalSeries: Array<{ ts: number; val: number }> = []

  for (let i = 0; i < timestamps.length; i++) {
    const c = closes[i]
    const a = adjcloses[i] ?? c
    if (c == null || a == null || c <= 0 || a <= 0) continue
    const ts = timestamps[i]
    const date = new Date(ts * 1000).toISOString().slice(0, 10)
    history.push({
      date,
      ts,
      close: Number(c.toFixed(2)),
      adjClose: Number(a.toFixed(2)),
    })
    priceSeries.push({ ts, val: c })
    totalSeries.push({ ts, val: a })
  }

  const nowTs = Date.now() / 1000
  const cutoff1y = nowTs - 365.25 * 24 * 3600
  const divEvents = Object.values(res.events?.dividends || {}).sort((x, y) => x.date - y.date)
  let trailingDiv = 0
  const recentDividends = divEvents.map((dv) => {
    if (dv.date >= cutoff1y) trailingDiv += dv.amount
    return {
      date: new Date(dv.date * 1000).toISOString().slice(0, 10),
      amount: Number(dv.amount.toFixed(4)),
    }
  })

  const price = Number(meta.regularMarketPrice || history[history.length - 1]?.close || 0)
  const prevClose = Number(meta.chartPreviousClose || meta.previousClose || price)
  const changePercent =
    meta.regularMarketChangePercent != null
      ? Number(Number(meta.regularMarketChangePercent).toFixed(2))
      : prevClose > 0
        ? Number((((price - prevClose) / prevClose) * 100).toFixed(2))
        : 0

  const dividendYield = price > 0 ? Number(((trailingDiv / price) * 100).toFixed(2)) : 0
  const secPerYear = 365.25 * 24 * 3600
  const actualSpanYears =
    totalSeries.length >= 2
      ? (totalSeries[totalSeries.length - 1].ts - totalSeries[0].ts) / secPerYear
      : 0
  const maxCagr =
    actualSpanYears > 0.5
      ? Number(
          (
            ((totalSeries[totalSeries.length - 1].val / totalSeries[0].val) **
              (1 / actualSpanYears) -
              1) *
            100
          ).toFixed(2)
        )
      : null

  // Annualized volatility over up to 5y
  const recentPts = totalSeries.length > 61 ? totalSeries.slice(-61) : totalSeries
  const monthlyRets: number[] = []
  for (let i = 1; i < recentPts.length; i++) {
    if (recentPts[i - 1].val > 0) {
      monthlyRets.push(recentPts[i].val / recentPts[i - 1].val - 1)
    }
  }
  let volatility: number | null = null
  if (monthlyRets.length > 6) {
    const mean = monthlyRets.reduce((s, r) => s + r, 0) / monthlyRets.length
    const variance =
      monthlyRets.reduce((s, r) => s + (r - mean) ** 2, 0) / (monthlyRets.length - 1)
    volatility = Number((Math.sqrt(variance * 12) * 100).toFixed(1))
  }

  let peak = -1
  let maxDrawdown = 0
  for (const p of totalSeries) {
    if (p.val > peak) peak = p.val
    if (peak > 0) {
      const dd = ((p.val - peak) / peak) * 100
      if (dd < maxDrawdown) maxDrawdown = dd
    }
  }

  const instrumentType = String(meta.instrumentType || '').toUpperCase()
  const isEtf = instrumentType === 'ETF' || ticker in KNOWN_MER
  const known = KNOWN_MER[ticker]

  const payload = {
    ticker,
    symbol,
    market,
    name: String(meta.longName || meta.shortName || ticker),
    shortName: String(meta.shortName || ticker),
    assetType: isEtf ? 'ETF' : 'STOCK',
    category: known?.category || (market === 'HOSE' ? (isEtf ? 'Vietnam ETFs' : 'Vietnam Stocks') : market === 'US' ? (isEtf ? 'US Shares' : 'US Shares') : (isEtf ? 'ASX ETF' : 'ASX Stocks')),
    provider: known?.provider || `${market} Listed`,
    description: `${market}-listed ${isEtf ? 'exchange traded fund' : 'equity'} fetched live from market data (${symbol}).`,
    currency: String(meta.currency || (market === 'HOSE' ? 'VND' : market === 'US' ? 'USD' : 'AUD')),
    price: Number(price.toFixed(2)),
    changePercent,
    mer: known?.mer ?? 0,
    dividendYield,
    trailingAnnualDividend: Number(trailingDiv.toFixed(4)),
    volatility,
    maxDrawdown: Number(maxDrawdown.toFixed(1)),
    cagr: {
      '1y': calcCagr(totalSeries, 1),
      '3y': calcCagr(totalSeries, 3),
      '5y': calcCagr(totalSeries, 5),
      '10y': calcCagr(totalSeries, 10),
      max: maxCagr,
    },
    priceCagr5y: calcCagr(priceSeries, 5),
    historySpanYears: Number(actualSpanYears.toFixed(1)),
    firstDate: history[0]?.date || null,
    lastDate: history[history.length - 1]?.date || null,
    history,
    recentDividends: recentDividends.slice(-12),
    isLive: true,
    fetchedAt: new Date().toISOString(),
  }

  cache.set(cacheKey, { expiresAt: Date.now() + CACHE_TTL_MS, data: payload })
  return payload
}

async function searchYahooAsx(query: string) {
  const q = query.trim()
  if (!q) return { quotes: [] }
  const cacheKey = `search:${q.toLowerCase()}`
  const hit = cache.get(cacheKey)
  if (hit && hit.expiresAt > Date.now()) return hit.data

  const searchTerm = q.toUpperCase().endsWith('.AX') ? q : `${q}`
  const url = `https://query1.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(searchTerm)}&quotesCount=15&newsCount=0`
  const resp = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0 (compatible; ArdenWealth/1.0)' },
    signal: AbortSignal.timeout(8000),
  })
  if (!resp.ok) throw new Error(`Search failed (${resp.status})`)
  const json = (await resp.json()) as {
    quotes?: Array<{
      symbol?: string
      shortname?: string
      longname?: string
      exchange?: string
      quoteType?: string
    }>
  }

  const seen = new Set<string>()
  const quotes = (json.quotes || [])
    .filter((item) => {
      if (!item.symbol) return false
      const sym = item.symbol.toUpperCase()
      const ex = String(item.exchange || '').toUpperCase()
      return (
        sym.endsWith('.AX') ||
        ex === 'ASX' ||
        sym.endsWith('.VN') ||
        ex === 'HOSE' ||
        ex === 'VSE' ||
        ['NMS', 'NYQ', 'PCX', 'ASE', 'NGM', 'ARCX'].includes(ex)
      )
    })
    .map((item) => {
      const symbol = item.symbol!.toUpperCase()
      const ex = String(item.exchange || '').toUpperCase()
      const isAx = symbol.endsWith('.AX') || ex === 'ASX'
      const isVn = symbol.endsWith('.VN') || ex === 'HOSE' || ex === 'VSE'
      const market: 'ASX' | 'US' | 'HOSE' = isAx ? 'ASX' : isVn ? 'HOSE' : 'US'
      const ticker = symbol.replace(/\.AX$|\.VN$/, '')
      return {
        ticker,
        symbol,
        market,
        name: item.longname || item.shortname || ticker,
        assetType: item.quoteType === 'ETF' || ticker in KNOWN_MER ? 'ETF' : 'STOCK',
        exchange: market,
      }
    })
    .filter((item) => {
      if (seen.has(item.symbol)) return false
      seen.add(item.symbol)
      return true
    })

  // Fallback: if query looks like a short ASX ticker and wasn't returned, allow direct lookup
  const cleanTicker = q.toUpperCase().replace(/\.AX$|\.VN$/, '').replace(/[^A-Z0-9]/g, '')
  if (quotes.length === 0 && cleanTicker.length >= 2 && cleanTicker.length <= 8) {
    const isVn = q.toUpperCase().endsWith('.VN')
    quotes.push({
      ticker: cleanTicker,
      symbol: isVn ? `${cleanTicker}.VN` : `${cleanTicker}.AX`,
      market: isVn ? 'HOSE' : 'ASX',
      name: `Look up ${isVn ? `${cleanTicker}.VN on HOSE` : `${cleanTicker}.AX on ASX`}`,
      assetType: cleanTicker in KNOWN_MER ? 'ETF' : 'STOCK',
      exchange: isVn ? 'HOSE' : 'ASX',
    })
  }

  const payload = { quotes: quotes.slice(0, 8) }
  cache.set(cacheKey, { expiresAt: Date.now() + 5 * 60 * 1000, data: payload })
  return payload
}

function attachAsxMiddleware(middlewares: Connect.Server) {
  middlewares.use(async (req, res, next) => {
    if (!req.url || !req.url.startsWith('/api/asx/')) {
      return next()
    }
    const parsed = new URL(req.url, 'http://localhost')
    res.setHeader('Content-Type', 'application/json')

    try {
      if (parsed.pathname === '/api/asx/quote') {
        const symbol = parsed.searchParams.get('symbol') || ''
        const data = await fetchYahooAsset(symbol)
        res.statusCode = 200
        res.end(JSON.stringify(data))
        return
      }
      if (parsed.pathname === '/api/asx/search') {
        const q = parsed.searchParams.get('q') || ''
        const data = await searchYahooAsx(q)
        res.statusCode = 200
        res.end(JSON.stringify(data))
        return
      }
      res.statusCode = 404
      res.end(JSON.stringify({ error: 'Not found' }))
    } catch (err) {
      res.statusCode = 502
      res.end(
        JSON.stringify({
          error: err instanceof Error ? err.message : 'Failed to fetch live ASX market data',
        })
      )
    }
  })
}

function asxApiPlugin(): Plugin {
  return {
    name: 'asx-live-api-proxy',
    configureServer(server) {
      attachAsxMiddleware(server.middlewares)
    },
    configurePreviewServer(server) {
      attachAsxMiddleware(server.middlewares)
    },
  }
}

export default defineConfig({
  base: process.env.VITE_BASE_PATH || '/',
  plugins: [react(), tailwindcss(), asxApiPlugin()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
})
