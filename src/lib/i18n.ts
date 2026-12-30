export type Language = 'en' | 'vi'

export interface Translations {
  // Brand & Nav
  brandName: string
  navHome: string
  navPlanner: string
  navTracker: string
  navInvestments: string
  navSaved: string
  skipToContent: string
  openMenu: string
  closeMenu: string
  collapseSidebar: string
  expandSidebar: string
  mainNav: string
  languageLabel: string
  languageEnglish: string
  languageVietnamese: string
  marketBadge: string
  switchToDark: string
  switchToLight: string
  // Currency & Exchange Rate
  currencyLabel: string
  currencyAudName: string
  currencyVndName: string
  exchangeRateTitle: string
  fxModeLive: string
  fxModeCustom: string
  fxRefreshBtn: string
  fxRefreshing: string
  fxLiveNote: (rate: string) => string
  fxFallbackNote: (rate: string) => string
  fxCustomLabel: string
  // Stepper ARIA
  decreaseAmount: (label: string) => string
  increaseAmount: (label: string) => string
  // Page headers
  plannerTitle: string
  plannerSubtitle: string
  trackerTitle: string
  trackerSubtitle: string
  plansTitle: string
  plansSubtitle: string
  // Footer
  footerSource: string
  footerDisclaimer: string
  // Common
  savePlan: string
  saved: string
  cancel: string
  close: string
  exportCsv: string
  simulate: string
  loading: string
  unavailableLabel: string
  // Planner modes & controls
  planParametersTitle: string
  calculationBasis: string
  basisTooltip: string
  modeEtf: string
  modeCustom: string
  yieldLabel: string
  chartLink: string
  historicalWindow: string
  grossPa: string
  horizonLabels: Record<'1y' | '3y' | '5y' | '10y' | 'max', string>
  fallbackNote: (ticker: string, span: number, horizon: string, rate: string) => string
  expectedAnnualReturn: string
  dividendYieldPortion: string
  startingBalance: string
  regularInvestment: string
  contributionFrequency: string
  perYearInvested: (amt: string) => string
  timeHorizon: string
  horizonModeDuration: string
  horizonModeDates: string
  yearsInputLabel: string
  yearsWordPlural: string
  yearsHorizonHint: string
  startDateLabel: string
  endDateLabel: string
  dateRangeInvalid: string
  quickAddYears: (n: number) => string
  yearsUnit: (n: number) => string
  yearWord: string
  assumptionsTitle: string
  reinvestDividends: string
  reinvestDividendsSub: string
  inflationRate: string
  annualStepUp: string
  merFeeLabel: string
  // Frequencies (full words, no abbreviations)
  freqShortBtn: Record<'weekly' | 'fortnightly' | 'monthly' | 'quarterly' | 'annually', string>
  freqSuffix: Record<'weekly' | 'fortnightly' | 'monthly' | 'quarterly' | 'annually', string>
  // Hero summary & KPI stat cards
  projectedBalanceIn: (target: string) => string
  customForecastBadge: string
  etfHorizonBadge: (ticker: string, horizonLabel: string) => string
  todaysValueBadge: (inf: number) => string
  compoundGain: (amt: string, positive: boolean) => string
  totalInvestedMult: (mult: string) => string
  grossLabel: string
  valueDisplayModeLabel: string
  futureDollars: string
  todaysDollars: string
  contributedShare: (pct: string) => string
  growthShare: (pct: string) => string
  totalContributed: string
  totalCompoundReturn: string
  onCapital: (pct: string) => string
  estAnnualIncome: string
  monthlyInYr: (amt: string, yr: string) => string
  estFeeDrag: string
  inflationImpact: string
  feeOverYears: (fee: string, yrs: string) => string
  purchasingGap: (inf: string) => string
  // Tabs
  tabProjection: string
  tabCompare: string
  tabInsights: string
  tabSchedule: string
  // Chart & Legend
  legendProjectedNominal: string
  legendProjectedReal: string
  legendContributed: string
  tooltipTodaysValue: string
  tooltipProjectedBalance: string
  tooltipCompoundGain: string
  tooltipInTodaysAud: string
  pastPerfNote: string
  overlayLabel: string
  cashBenchLabel: string
  activeScenario: string
  vsActive: string
  compareSelectFunds: string
  compareSearchPlaceholder: string
  compareLimitHint: (selected: number, max: number) => string
  compareClearAll: string
  compareRemoveFund: (ticker: string) => string
  // Yearly Schedule Table
  colYear: string
  colDate: string
  colContributed: string
  colAnnualGain: string
  colEstDividends: string
  colTodaysAud: string
  colEndingBalance: string
  // Fund Insights
  insightsHeading: (ticker: string) => string
  insightsRole: string
  insightsBenchmark: string
  insightsHoldings: string
  insightsDistributions: string
  insightsCurrency: string
  insightsRisk: string
  insightsWhatItInvests: string
  insightsRegionExposure: string
  insightsSectorExposure: string
  insightsTopHoldings: string
  insightsKeyConsideration: string
  insightsIndicativeNote: string
  insightsCustomFallback: string
  insightsDynamicFallback: (ticker: string, isEtf: boolean) => string
  riskLabels: Record<'low' | 'moderate' | 'high' | 'very_high', string>
  // Tracker
  searchPlaceholder: string
  updatedPrefix: (date: string) => string
  refreshLive: string
  refreshing: string
  availableLive: string
  trackBtn: string
  colAsset: string
  colTrend5y: string
  colPrice: string
  col1d: string
  col1y: string
  col5yPa: string
  col10yPa: string
  colYield: string
  colMer: string
  colAction: string
  watchlistEmpty: string
  filterEmpty: string
  fetchLiveBtn: (ticker: string) => string
  fetchingLabel: string
  categories: Record<string, string>
  // Detail Sheet
  growthOfAmount: (amt: string) => string
  totalReturnToggle: string
  priceOnlyToggle: string
  stat1yReturn: string
  stat3yCagr: string
  stat5yCagr: string
  stat10yCagr: string
  statYieldTtm: string
  statMerFee: string
  statVolatility: string
  statMaxDrawdown: string
  statHistorySpan: string
  recentDistributions: string
  perUnitTtm: string
  simulateInPlanner: (ticker: string) => string
  // Saved Plans
  noSavedPlans: string
  noSavedPlansDesc: string
  openPlanner: string
  scenarioComparison: string
  scenarioComparisonDesc: string
  projectedInDuration: (label: string) => string
  gainSuffix: string
  contributionLabel: string
  loadInPlanner: string
  deletePlanLabel: string
  // Save Dialog
  saveDialogTitle: string
  saveDialogDesc: string
  saveDialogPlaceholder: string
  // Multi-market & Home Dashboard
  allMarkets: string
  marketLabels: Record<'ASX' | 'US' | 'HOSE', string>
  homeTitle: string
  homeSubtitle: string
  homeSearchPlaceholder: string
  marketPulseTitle: string
  exploreMarketBtn: string
  yourWatchlistTitle: string
  featuredFundsTitle: string
  savedPlansSnapshotTitle: string
  browseMarketTrackerBtn: string
  topPerformersTitle: string
  topYieldsTitle: string
  viewDetailsBtn: string
  assetsCountLabel: (n: number) => string
  noSearchMatches: string
  // Full-page Asset Detail View
  backTo: (label: string) => string
  inWatchlist: string
  addToWatchlist: string
  nativePriceLabel: (price: string) => string
  performanceAndRiskTitle: string
  returnToRiskRatio: string
  keyStrengthsTitle: string
  fundProfileTitle: string
  issuerLabel: string
  exchangeLabel: string
  domicileLabel: string
  managementStyleLabel: string
  fundSizeLabel: string
  inceptionLabel: string
  quickPlanTitle: string
  quickPlanSubtitle: string
  quickPlanDisclaimer: string
  whereToBuyTitle: string
  whereToBuySubtitle: string
  visitPlatformBtn: string
  whereToBuyDisclaimer: string
  showAllPlatforms: (count: number) => string
  showFewerPlatforms: string
  similarFundsTitle: string
  noDistributionsNote: string
  // Current investments view
  investmentsTitle: string
  investmentsSubtitle: string
  invKpiValue: string
  invKpiInvested: string
  invKpiReturn: string
  invKpiDividends: string
  invPositionsMeta: (lots: number, unique: number) => string
  invFeesMeta: (amt: string) => string
  invOverallReturnMeta: (pct: string) => string
  invYieldMeta: (pct: string) => string
  invColDate: string
  invColAsset: string
  invColMarket: string
  invColUnits: string
  invColBuyPrice: string
  invColCost: string
  invColValue: string
  invColReturn: string
  invColReturnPct: string
  invColBroker: string
  invColFee: string
  invColNote: string
  invFilterPerformance: string
  invPerfGain: string
  invPerfLoss: string
  addInvestmentBtn: string
  addInvestmentTitle: string
  editInvestmentTitle: string
  addInvestmentDesc: string
  entryModeLabel: string
  entryModeUnits: string
  entryModeAmount: string
  amountInvestedLabel: string
  calculatedUnitsLabel: (u: string) => string
  livePriceLabel: string
  livePreviewTitle: string
  saveBtn: string
  editInvestmentLabel: string
  deleteInvestmentLabel: string
  investmentsSearchPlaceholder: string
  investmentsEmpty: string
  investmentsEmptyFirst: string
  selectAssetPlaceholder: string
  plannerEmptyTitle: string
  plannerEmptyDesc: string
  plannerSelectFundHint: string
  quickPlanEmptyHint: string
  yearsPlaceholder: string
  amountPlaceholder: string
  // Reusable DataGrid
  gridRowsPerPage: string
  gridShowingRange: (start: number, end: number, total: number) => string
  gridSelectedCount: (n: number) => string
  gridResetFilters: string
  gridClearSelection: string
  gridSelectAll: string
  gridSelectRow: string
  gridFirstPage: string
  gridPrevPage: string
  gridNextPage: string
  gridLastPage: string
  gridPageOf: (page: number, total: number) => string
  gridDeleteSelected: string
  gridExportSelected: string
  gridAddWatchlist: string
  gridRemoveWatchlist: string
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    brandName: 'Arden',
    navHome: 'Home',
    navPlanner: 'Investment planner',
    navTracker: 'Market tracker',
    navInvestments: 'Investments',
    navSaved: 'Saved plans',
    skipToContent: 'Skip to main content',
    openMenu: 'Open navigation menu',
    closeMenu: 'Close navigation menu',
    collapseSidebar: 'Collapse sidebar',
    expandSidebar: 'Expand sidebar',
    mainNav: 'Main navigation',
    languageLabel: 'Language',
    languageEnglish: 'English',
    languageVietnamese: 'Tiếng Việt',
    marketBadge: 'Australian Securities Exchange',
    switchToDark: 'Switch to dark mode',
    switchToLight: 'Switch to light mode',
    currencyLabel: 'Currency',
    currencyAudName: 'Australian Dollar (AUD)',
    currencyVndName: 'Vietnamese Dong (VND)',
    exchangeRateTitle: 'Exchange rate',
    fxModeLive: 'Current market rate',
    fxModeCustom: 'Custom rate',
    fxRefreshBtn: 'Refresh',
    fxRefreshing: 'Updating…',
    fxLiveNote: (rate) => `1 AUD = ${rate} (live market rate)`,
    fxFallbackNote: (rate) => `1 AUD = ${rate} (reference rate)`,
    fxCustomLabel: 'Custom rate for 1 AUD',
    decreaseAmount: (label) => `Decrease ${label}`,
    increaseAmount: (label) => `Increase ${label}`,
    plannerTitle: 'Compound investment planner',
    plannerSubtitle:
      'Model long-term compounding using historical total returns across ASX, US, and HOSE or your own expected annual rate.',
    trackerTitle: 'Global market tracker',
    trackerSubtitle:
      'Explore prices, dividend yields, and multi-year compound annual returns across ASX, United States, and HOSE Vietnam markets.',
    plansTitle: 'Saved plans',
    plansSubtitle:
      'Compare your saved investment scenarios side by side and reopen any plan in the planner.',
    footerSource:
      'Arden Wealth Planner · Historical total returns (dividend reinvestment adjusted) and ASX quotes.',
    footerDisclaimer: 'Projections are illustrative only and do not constitute personal financial advice.',
    savePlan: 'Save plan',
    saved: 'Plan saved',
    cancel: 'Cancel',
    close: 'Close',
    exportCsv: 'Export',
    simulate: 'Plan',
    loading: 'Loading…',
    unavailableLabel: 'Unavailable',
    planParametersTitle: 'Plan parameters',
    calculationBasis: 'Calculation basis',
    basisTooltip:
      'Project using historical ASX total-return annual growth (with dividends reinvested), or enter your own expected annual return.',
    modeEtf: 'Fund or stock',
    modeCustom: 'Custom return rate',
    yieldLabel: 'Dividend yield',
    chartLink: 'Details',
    historicalWindow: 'Historical return window',
    grossPa: 'per year',
    horizonLabels: {
      '1y': '1 year',
      '3y': '3 years',
      '5y': '5 years',
      '10y': '10 years',
      max: 'All time',
    },
    fallbackNote: (ticker, span, horizon, rate) =>
      `${ticker} has ${span} years of history; using ${horizon} annual return (${rate}% per year).`,
    expectedAnnualReturn: 'Expected annual return',
    dividendYieldPortion: 'Annual dividend yield (%)',
    startingBalance: 'Starting balance',
    regularInvestment: 'Regular investment',
    contributionFrequency: 'Contribution frequency',
    perYearInvested: (amt) => `${amt} invested per year`,
    timeHorizon: 'Time horizon',
    horizonModeDuration: 'Duration',
    horizonModeDates: 'Date range',
    yearsInputLabel: 'Number of years',
    yearsWordPlural: 'years',
    yearsHorizonHint: 'Enter between 1 and 50 years',
    startDateLabel: 'Start date',
    endDateLabel: 'End date',
    dateRangeInvalid: 'End date must be at least 1 month after the start date.',
    quickAddYears: (n) => `+${n} years`,
    yearsUnit: (n) => {
      const r = Number.isInteger(n) ? n : Number(n.toFixed(1))
      return `${r} ${r === 1 ? 'year' : 'years'}`
    },
    yearWord: 'Year',
    assumptionsTitle: 'Advanced assumptions',
    reinvestDividends: 'Reinvest dividends automatically',
    reinvestDividendsSub: 'Compound distributions back into your balance',
    inflationRate: 'Annual inflation rate (%)',
    annualStepUp: 'Annual contribution increase (%)',
    merFeeLabel: 'Annual management fee (%)',
    freqShortBtn: {
      weekly: 'Weekly',
      fortnightly: 'Fortnightly',
      monthly: 'Monthly',
      quarterly: 'Quarterly',
      annually: 'Annually',
    },
    freqSuffix: {
      weekly: 'per week',
      fortnightly: 'per fortnight',
      monthly: 'per month',
      quarterly: 'per quarter',
      annually: 'per year',
    },
    projectedBalanceIn: (target) => `Projected balance in ${target}`,
    customForecastBadge: 'Custom return rate',
    etfHorizonBadge: (ticker, horizonLabel) => `${ticker} · ${horizonLabel} annual return`,
    todaysValueBadge: (inf) => `Adjusted for ${inf}% annual inflation`,
    compoundGain: (amt, pos) => `${amt} compound ${pos ? 'gain' : 'loss'}`,
    totalInvestedMult: (mult) => `${mult}× total invested`,
    grossLabel: 'annual return (before fees)',
    valueDisplayModeLabel: 'Display value mode',
    futureDollars: 'Future value',
    todaysDollars: "Today's value",
    contributedShare: (pct) => `Total contributed ${pct}%`,
    growthShare: (pct) => `Investment growth ${pct}%`,
    totalContributed: 'Total contributed',
    totalCompoundReturn: 'Total compound return',
    onCapital: (pct) => `${pct}% return on capital`,
    estAnnualIncome: 'Estimated annual dividends',
    monthlyInYr: (amt, yr) => `About ${amt} per month in year ${yr}`,
    estFeeDrag: 'Estimated management fees',
    inflationImpact: 'Inflation impact',
    feeOverYears: (fee, yrs) => `${fee}% per year over ${yrs} years`,
    purchasingGap: (inf) => `${inf}% annual inflation impact`,
    tabProjection: 'Growth projection',
    tabCompare: 'Compare funds',
    tabInsights: 'Fund overview',
    tabSchedule: 'Yearly breakdown',
    legendProjectedNominal: 'Projected portfolio value',
    legendProjectedReal: "Projected real value (today's value)",
    legendContributed: 'Total contributed',
    tooltipTodaysValue: "Today's value",
    tooltipProjectedBalance: 'Projected balance',
    tooltipCompoundGain: 'Compound gain',
    tooltipInTodaysAud: "In today's value",
    pastPerfNote: 'Historical performance does not guarantee future returns.',
    overlayLabel: 'Compare with',
    cashBenchLabel: 'Cash benchmark (4.5%)',
    activeScenario: 'Active plan',
    vsActive: 'compared to active plan',
    compareSelectFunds: 'Select funds',
    compareSearchPlaceholder: 'Search any ETF or stock',
    compareLimitHint: (selected, max) => `${selected} of ${max} selected`,
    compareClearAll: 'Clear',
    compareRemoveFund: (ticker) => `Remove ${ticker} from comparison`,
    colYear: 'Year',
    colDate: 'Date',
    colContributed: 'Total contributed',
    colAnnualGain: 'Annual gain',
    colEstDividends: 'Estimated dividends',
    colTodaysAud: "Today's value",
    colEndingBalance: 'Ending balance',
    insightsHeading: (ticker) => `About ${ticker}`,
    insightsRole: 'Portfolio role',
    insightsBenchmark: 'Benchmark index',
    insightsHoldings: 'Number of holdings',
    insightsDistributions: 'Distribution frequency',
    insightsCurrency: 'Currency exposure',
    insightsRisk: 'Risk level',
    insightsWhatItInvests: 'What it invests in',
    insightsRegionExposure: 'Geographic exposure',
    insightsSectorExposure: 'Sector and asset exposure',
    insightsTopHoldings: 'Top holdings',
    insightsKeyConsideration: 'Key consideration',
    insightsIndicativeNote: 'Allocations and holdings are indicative approximations for research.',
    insightsCustomFallback:
      'Switch to ASX fund or stock mode to explore fund exposure, sector breakdown, top holdings, and risk profile.',
    insightsDynamicFallback: (ticker, isEtf) =>
      `${ticker}.AX is a live-fetched ASX ${isEtf ? 'fund' : 'company'}. Detailed curated breakdown is not yet catalogued — use the price history, dividend yield, volatility, and maximum drawdown metrics for evaluation.`,
    riskLabels: {
      low: 'Low',
      moderate: 'Moderate',
      high: 'High',
      very_high: 'Very high',
    },
    searchPlaceholder: 'Search funds or stocks across ASX, US, and HOSE',
    updatedPrefix: (date) => `Updated ${date}`,
    refreshLive: 'Refresh',
    refreshing: 'Refreshing…',
    availableLive: 'Available to load live from ASX',
    trackBtn: 'Track',
    colAsset: 'Asset',
    colTrend5y: '5-year trend',
    colPrice: 'Price',
    col1d: 'Daily change',
    col1y: '1-year return',
    col5yPa: '5-year annual',
    col10yPa: '10-year annual',
    colYield: 'Dividend yield',
    colMer: 'Management fee',
    colAction: 'Action',
    watchlistEmpty: 'Your watchlist is empty. Select the star beside any fund or stock to pin it here.',
    filterEmpty: 'No tracked assets match your filter. You can load any ASX ticker on demand.',
    fetchLiveBtn: (t) => `Load ${t}.AX live`,
    fetchingLabel: 'Loading…',
    categories: {
      All: 'All assets',
      Watchlist: 'Watchlist',
      'AU Shares': 'Australian shares',
      'Global Shares': 'Global shares',
      'US Shares': 'US shares',
      'US Tech & Growth': 'US technology and growth',
      'Income & Dividend': 'Income and dividend',
      'All-in-One': 'All-in-one funds',
      Thematic: 'Thematic',
      Commodities: 'Commodities',
      'ASX Stocks': 'ASX stocks',
      'ASX ETF': 'ASX ETFs',
      'Vietnam ETFs': 'Vietnam ETFs',
      'Vietnam Stocks': 'Vietnam stocks',
      'Fixed Income': 'Fixed income',
    },
    growthOfAmount: (amt) => `Growth of ${amt} invested`,
    totalReturnToggle: 'Total return',
    priceOnlyToggle: 'Price only',
    stat1yReturn: '1-year total return',
    stat3yCagr: '3-year annual return',
    stat5yCagr: '5-year annual return',
    stat10yCagr: '10-year annual return',
    statYieldTtm: 'Trailing 12-month dividend yield',
    statMerFee: 'Annual management fee',
    statVolatility: '5-year annual volatility',
    statMaxDrawdown: 'Maximum drawdown',
    statHistorySpan: 'Available history',
    recentDistributions: 'Recent distributions',
    perUnitTtm: 'per unit (last 12 months)',
    simulateInPlanner: (t) => `Plan ${t}`,
    noSavedPlans: 'No saved plans yet',
    noSavedPlansDesc:
      'Set up an ASX fund projection or custom return scenario in the planner and select "Save plan" to compare goals side by side.',
    openPlanner: 'Open planner',
    scenarioComparison: 'Scenario comparison',
    scenarioComparisonDesc: 'Projected future value across your saved plans (up to 5 shown).',
    projectedInDuration: (label) => `Projected · ${label}`,
    gainSuffix: 'gain',
    contributionLabel: 'Regular contribution',
    loadInPlanner: 'Open',
    deletePlanLabel: 'Delete plan',
    saveDialogTitle: 'Save investment plan',
    saveDialogDesc: 'Give this scenario a clear name so you can compare it with other funds or rates.',
    saveDialogPlaceholder: 'For example, Core VAS with $500 monthly',
    allMarkets: 'All markets',
    marketLabels: {
      ASX: 'ASX · Australia',
      US: 'US · NYSE and Nasdaq',
      HOSE: 'HOSE · Vietnam',
    },
    homeTitle: 'Welcome to Arden',
    homeSubtitle:
      'Research funds across Australia, the United States, and Vietnam, then turn your ideas into long-term compounding plans.',
    homeSearchPlaceholder: 'Search any fund or stock (for example, VAS, VOO, QQQ, E1VFVN30, FPT)',
    marketPulseTitle: 'Market pulse',
    exploreMarketBtn: 'Explore',
    yourWatchlistTitle: 'Your watchlist',
    featuredFundsTitle: 'Explore funds by market',
    savedPlansSnapshotTitle: 'Your saved plans',
    browseMarketTrackerBtn: 'View all',
    topPerformersTitle: 'Top 5-year returns',
    topYieldsTitle: 'Highest dividend yields',
    viewDetailsBtn: 'Details',
    assetsCountLabel: (n) => `${n} ${n === 1 ? 'asset' : 'assets'}`,
    noSearchMatches: 'No matching funds or stocks found in our tracked markets.',
    backTo: (label) => `Back to ${label}`,
    inWatchlist: 'In watchlist',
    addToWatchlist: 'Add to watchlist',
    nativePriceLabel: (price) => `Exchange price: ${price}`,
    performanceAndRiskTitle: 'Performance and risk metrics',
    returnToRiskRatio: 'Return-to-risk ratio',
    keyStrengthsTitle: 'Key strengths',
    fundProfileTitle: 'Fund profile',
    issuerLabel: 'Issuer or exchange',
    exchangeLabel: 'Exchange',
    domicileLabel: 'Domicile',
    managementStyleLabel: 'Strategy',
    fundSizeLabel: 'Approximate fund size',
    inceptionLabel: 'Launched',
    quickPlanTitle: 'Quick compounding preview',
    quickPlanSubtitle: 'Estimated balance in 20 years using your current planner contributions and this asset’s historical return.',
    quickPlanDisclaimer: 'Illustrative estimate only based on past performance.',
    whereToBuyTitle: 'Where to buy',
    whereToBuySubtitle: 'Popular brokerage platforms supporting this exchange.',
    visitPlatformBtn: 'Visit',
    whereToBuyDisclaimer: 'Platform suggestions are informational only and not paid endorsements or financial advice. Verify fees and regional eligibility before investing.',
    showAllPlatforms: (count) => `Show all ${count} platforms`,
    showFewerPlatforms: 'Show fewer',
    similarFundsTitle: 'Similar funds to explore',
    noDistributionsNote: 'This fund follows an accumulating structure or has no recorded cash dividend payouts in the last 12 months. Underlying dividends are typically retained inside the fund’s net asset value.',
    investmentsTitle: 'Current investments',
    investmentsSubtitle: 'Log your manual ETF and stock purchases to track live portfolio value, return, and estimated annual dividends.',
    invKpiValue: 'Current value',
    invKpiInvested: 'Total invested',
    invKpiReturn: 'Total return',
    invKpiDividends: 'Estimated annual dividends',
    invPositionsMeta: (lots, unique) => `${lots} ${lots === 1 ? 'entry' : 'entries'} · ${unique} ${unique === 1 ? 'fund' : 'funds'}`,
    invFeesMeta: (amt) => `Includes ${amt} in fees`,
    invOverallReturnMeta: (pct) => `${pct} overall return`,
    invYieldMeta: (pct) => `${pct} average yield`,
    invColDate: 'Date',
    invColAsset: 'Asset',
    invColMarket: 'Market',
    invColUnits: 'Units',
    invColBuyPrice: 'Buy price',
    invColCost: 'Invested',
    invColValue: 'Current value',
    invColReturn: 'Return',
    invColReturnPct: 'Return (%)',
    invColBroker: 'Broker',
    invColFee: 'Brokerage fee',
    invColNote: 'Note',
    invFilterPerformance: 'Performance',
    invPerfGain: 'In profit',
    invPerfLoss: 'At a loss',
    addInvestmentBtn: 'Add investment',
    addInvestmentTitle: 'Add investment',
    editInvestmentTitle: 'Edit investment',
    addInvestmentDesc: 'Enter what you bought and Arden will calculate live value and return using current market prices.',
    entryModeLabel: 'Entry method',
    entryModeUnits: 'By units',
    entryModeAmount: 'By amount',
    amountInvestedLabel: 'Amount invested',
    calculatedUnitsLabel: (u) => `Equals ${u} units`,
    livePriceLabel: 'Live price',
    livePreviewTitle: 'Live performance preview',
    saveBtn: 'Save',
    editInvestmentLabel: 'Edit',
    deleteInvestmentLabel: 'Delete',
    investmentsSearchPlaceholder: 'Search ticker, fund name, broker, or note',
    investmentsEmpty: 'No investments match your search or filters.',
    investmentsEmptyFirst: 'No investments logged yet. Select "Add investment" to record your first purchase.',
    selectAssetPlaceholder: 'Select an ETF or stock',
    plannerEmptyTitle: 'Start your investment plan',
    plannerEmptyDesc:
      'Select a fund or custom return rate, enter your investment amount, and set a time horizon to see your compounding projection.',
    plannerSelectFundHint: 'Select a fund above to view its historical returns and overview.',
    quickPlanEmptyHint:
      'Enter an amount and time horizon in the planner to preview compounding growth for this fund.',
    yearsPlaceholder: '1–50',
    amountPlaceholder: '0',
    gridRowsPerPage: 'Rows per page',
    gridShowingRange: (start, end, total) => `Showing ${start}–${end} of ${total}`,
    gridSelectedCount: (n) => `${n} selected`,
    gridResetFilters: 'Reset',
    gridClearSelection: 'Clear',
    gridSelectAll: 'Select all rows on this page',
    gridSelectRow: 'Select row',
    gridFirstPage: 'First page',
    gridPrevPage: 'Previous page',
    gridNextPage: 'Next page',
    gridLastPage: 'Last page',
    gridPageOf: (page, total) => `Page ${page} of ${total}`,
    gridDeleteSelected: 'Delete',
    gridExportSelected: 'Export',
    gridAddWatchlist: 'Star',
    gridRemoveWatchlist: 'Unstar',
  },
  vi: {
    brandName: 'Arden',
    navHome: 'Trang chủ',
    navPlanner: 'Lập kế hoạch đầu tư',
    navTracker: 'Theo dõi thị trường',
    navInvestments: 'Khoản đầu tư',
    navSaved: 'Kế hoạch đã lưu',
    skipToContent: 'Chuyển đến nội dung chính',
    openMenu: 'Mở menu điều hướng',
    closeMenu: 'Đóng menu điều hướng',
    collapseSidebar: 'Thu gọn thanh bên',
    expandSidebar: 'Mở rộng thanh bên',
    mainNav: 'Điều hướng chính',
    languageLabel: 'Ngôn ngữ',
    languageEnglish: 'English',
    languageVietnamese: 'Tiếng Việt',
    marketBadge: 'Sở giao dịch chứng khoán Úc (ASX)',
    switchToDark: 'Chuyển sang giao diện tối',
    switchToLight: 'Chuyển sang giao diện sáng',
    currencyLabel: 'Tiền tệ',
    currencyAudName: 'Đô la Úc (AUD)',
    currencyVndName: 'Đồng Việt Nam (VND)',
    exchangeRateTitle: 'Tỷ giá quy đổi',
    fxModeLive: 'Tỷ giá thị trường',
    fxModeCustom: 'Tỷ giá tùy chỉnh',
    fxRefreshBtn: 'Cập nhật',
    fxRefreshing: 'Đang cập nhật…',
    fxLiveNote: (rate) => `1 AUD = ${rate} (tỷ giá thị trường)`,
    fxFallbackNote: (rate) => `1 AUD = ${rate} (tỷ giá tham khảo)`,
    fxCustomLabel: 'Tỷ giá tùy chỉnh cho 1 AUD',
    decreaseAmount: (label) => `Giảm ${label}`,
    increaseAmount: (label) => `Tăng ${label}`,
    plannerTitle: 'Hoạch định đầu tư lãi kép',
    plannerSubtitle:
      'Mô phỏng tăng trưởng dài hạn dựa trên lợi nhuận lịch sử từ ASX, Mỹ và HOSE hoặc tỷ suất sinh lời kỳ vọng của riêng bạn.',
    trackerTitle: 'Theo dõi thị trường toàn cầu',
    trackerSubtitle:
      'Khám phá giá, tỷ suất cổ tức và lợi nhuận kép nhiều năm trên ba thị trường ASX (Úc), Mỹ và HOSE (Việt Nam).',
    plansTitle: 'Kế hoạch đã lưu',
    plansSubtitle:
      'So sánh trực quan các kịch bản đầu tư đã lưu và mở lại trong công cụ lập kế hoạch bất kỳ lúc nào.',
    footerSource:
      'Arden Wealth Planner · Lợi nhuận tổng lịch sử (đã tái đầu tư cổ tức) và dữ liệu ASX.',
    footerDisclaimer: 'Các con số chỉ mang tính minh họa, không phải lời khuyên tài chính cá nhân.',
    savePlan: 'Lưu kế hoạch',
    saved: 'Đã lưu kế hoạch',
    cancel: 'Hủy',
    close: 'Đóng',
    exportCsv: 'Xuất tệp',
    simulate: 'Lập kế hoạch',
    loading: 'Đang tải…',
    unavailableLabel: 'Chưa có',
    planParametersTitle: 'Thiết lập kế hoạch',
    calculationBasis: 'Cơ sở tính toán',
    basisTooltip:
      'Dự phóng theo lợi nhuận tổng kép lịch sử (có tái đầu tư cổ tức) của mã ASX đã chọn, hoặc nhập mức lợi suất kỳ vọng hàng năm.',
    modeEtf: 'Quỹ hoặc cổ phiếu',
    modeCustom: 'Tỷ suất sinh lời tùy chỉnh',
    yieldLabel: 'Tỷ suất cổ tức',
    chartLink: 'Chi tiết',
    historicalWindow: 'Khung thời gian lịch sử',
    grossPa: 'mỗi năm',
    horizonLabels: {
      '1y': '1 năm',
      '3y': '3 năm',
      '5y': '5 năm',
      '10y': '10 năm',
      max: 'Toàn kỳ',
    },
    fallbackNote: (ticker, span, horizon, rate) =>
      `${ticker} có ${span} năm dữ liệu lịch sử; đang dùng lợi nhuận ${horizon} (${rate}% mỗi năm).`,
    expectedAnnualReturn: 'Lợi suất kỳ vọng hàng năm',
    dividendYieldPortion: 'Tỷ suất cổ tức hàng năm (%)',
    startingBalance: 'Số vốn ban đầu',
    regularInvestment: 'Đầu tư định kỳ',
    contributionFrequency: 'Tần suất đóng góp',
    perYearInvested: (amt) => `Tổng đầu tư ${amt} mỗi năm`,
    timeHorizon: 'Khoảng thời gian đầu tư',
    horizonModeDuration: 'Số năm',
    horizonModeDates: 'Khoảng ngày',
    yearsInputLabel: 'Số năm đầu tư',
    yearsWordPlural: 'năm',
    yearsHorizonHint: 'Nhập từ 1 đến 50 năm',
    startDateLabel: 'Ngày bắt đầu',
    endDateLabel: 'Ngày kết thúc',
    dateRangeInvalid: 'Ngày kết thúc cần sau ngày bắt đầu ít nhất 1 tháng.',
    quickAddYears: (n) => `+${n} năm`,
    yearsUnit: (n) => `${Number.isInteger(n) ? n : n.toFixed(1)} năm`,
    yearWord: 'Năm',
    assumptionsTitle: 'Giả định nâng cao',
    reinvestDividends: 'Tự động tái đầu tư cổ tức',
    reinvestDividendsSub: 'Cộng dồn cổ tức vào số dư để hưởng lãi kép',
    inflationRate: 'Tỷ lệ lạm phát hàng năm (%)',
    annualStepUp: 'Mức tăng đóng góp hàng năm (%)',
    merFeeLabel: 'Phí quản lý hàng năm (%)',
    freqShortBtn: {
      weekly: 'Hàng tuần',
      fortnightly: 'Mỗi 2 tuần',
      monthly: 'Hàng tháng',
      quarterly: 'Hàng quý',
      annually: 'Hàng năm',
    },
    freqSuffix: {
      weekly: 'mỗi tuần',
      fortnightly: 'mỗi 2 tuần',
      monthly: 'mỗi tháng',
      quarterly: 'mỗi quý',
      annually: 'mỗi năm',
    },
    projectedBalanceIn: (target) => `Số dư dự kiến vào ${target}`,
    customForecastBadge: 'Tỷ suất sinh lời tùy chỉnh',
    etfHorizonBadge: (ticker, horizonLabel) => `${ticker} · Lợi nhuận ${horizonLabel}`,
    todaysValueBadge: (inf) => `Đã điều chỉnh lạm phát ${inf}% mỗi năm`,
    compoundGain: (amt, pos) => `${amt} ${pos ? 'lợi nhuận lãi kép' : 'chênh lệch giảm'}`,
    totalInvestedMult: (mult) => `Gấp ${mult}× tổng vốn đã góp`,
    grossLabel: 'mỗi năm (trước phí)',
    valueDisplayModeLabel: 'Chế độ hiển thị giá trị',
    futureDollars: 'Giá trị tương lai',
    todaysDollars: 'Giá trị hôm nay',
    contributedShare: (pct) => `Tổng vốn đã góp ${pct}%`,
    growthShare: (pct) => `Tăng trưởng đầu tư ${pct}%`,
    totalContributed: 'Tổng vốn đã góp',
    totalCompoundReturn: 'Tổng lợi nhuận kép',
    onCapital: (pct) => `${pct}% lợi nhuận trên vốn`,
    estAnnualIncome: 'Thu nhập cổ tức dự kiến',
    monthlyInYr: (amt, yr) => `Khoảng ${amt} mỗi tháng vào năm ${yr}`,
    estFeeDrag: 'Tổng phí quản lý ước tính',
    inflationImpact: 'Ảnh hưởng lạm phát',
    feeOverYears: (fee, yrs) => `${fee}% mỗi năm trong ${yrs} năm`,
    purchasingGap: (inf) => `Tác động lạm phát ${inf}% mỗi năm`,
    tabProjection: 'Biểu đồ tăng trưởng',
    tabCompare: 'So sánh quỹ',
    tabInsights: 'Tổng quan quỹ',
    tabSchedule: 'Bảng chi tiết theo năm',
    legendProjectedNominal: 'Giá trị danh mục dự kiến',
    legendProjectedReal: 'Giá trị thực (giá trị hôm nay)',
    legendContributed: 'Tổng vốn đã góp',
    tooltipTodaysValue: 'Giá trị hôm nay',
    tooltipProjectedBalance: 'Số dư dự kiến',
    tooltipCompoundGain: 'Lợi nhuận kép',
    tooltipInTodaysAud: 'Theo giá trị hôm nay',
    pastPerfNote: 'Hiệu suất trong quá khứ không đảm bảo kết quả tương lai.',
    overlayLabel: 'So sánh với',
    cashBenchLabel: 'Tiền gửi tham chiếu (4.5%)',
    activeScenario: 'Kịch bản hiện tại',
    vsActive: 'so với kế hoạch hiện tại',
    compareSelectFunds: 'Chọn quỹ',
    compareSearchPlaceholder: 'Tìm quỹ ETF hoặc cổ phiếu',
    compareLimitHint: (selected, max) => `Đã chọn ${selected} / ${max}`,
    compareClearAll: 'Xóa tất cả',
    compareRemoveFund: (ticker) => `Bỏ ${ticker} khỏi so sánh`,
    colYear: 'Năm',
    colDate: 'Mốc thời gian',
    colContributed: 'Tổng vốn đã góp',
    colAnnualGain: 'Lợi nhuận năm',
    colEstDividends: 'Cổ tức dự kiến',
    colTodaysAud: 'Giá trị hôm nay',
    colEndingBalance: 'Số dư cuối kỳ',
    insightsHeading: (ticker) => `Tổng quan về ${ticker}`,
    insightsRole: 'Vai trò danh mục',
    insightsBenchmark: 'Chỉ số tham chiếu',
    insightsHoldings: 'Số lượng mã',
    insightsDistributions: 'Tần suất trả cổ tức',
    insightsCurrency: 'Phơi nhiễm tiền tệ',
    insightsRisk: 'Mức độ rủi ro',
    insightsWhatItInvests: 'Chiến lược và danh mục đầu tư',
    insightsRegionExposure: 'Phân bổ địa lý',
    insightsSectorExposure: 'Phân bổ ngành và tài sản',
    insightsTopHoldings: 'Các mã nắm giữ lớn nhất',
    insightsKeyConsideration: 'Lưu ý quan trọng',
    insightsIndicativeNote: 'Tỷ trọng phân bổ và danh mục nắm giữ mang tính tham khảo cho mục đích tìm hiểu.',
    insightsCustomFallback:
      'Chuyển sang chế độ Quỹ ETF hoặc cổ phiếu ASX để xem phân bổ địa lý, ngành nghề, cổ phiếu hàng đầu và mức độ rủi ro.',
    insightsDynamicFallback: (ticker, isEtf) =>
      `${ticker}.AX là ${isEtf ? 'quỹ ETF' : 'cổ phiếu'} được tải trực tiếp từ ASX. Chưa có phần phân tích tóm tắt sẵn — hãy tham khảo biểu đồ lịch sử, tỷ suất cổ tức, độ biến động và mức sụt giảm tối đa.`,
    riskLabels: {
      low: 'Thấp',
      moderate: 'Trung bình',
      high: 'Cao',
      very_high: 'Rất cao',
    },
    searchPlaceholder: 'Tìm quỹ hoặc cổ phiếu trên ASX, Mỹ và HOSE',
    updatedPrefix: (date) => `Cập nhật ${date}`,
    refreshLive: 'Cập nhật',
    refreshing: 'Đang cập nhật…',
    availableLive: 'Có thể tải trực tiếp từ ASX',
    trackBtn: 'Theo dõi',
    colAsset: 'Tài sản',
    colTrend5y: 'Xu hướng 5 năm',
    colPrice: 'Giá',
    col1d: 'Thay đổi ngày',
    col1y: 'Lợi nhuận 1 năm',
    col5yPa: 'Trung bình 5 năm',
    col10yPa: 'Trung bình 10 năm',
    colYield: 'Tỷ suất cổ tức',
    colMer: 'Phí quản lý',
    colAction: 'Thao tác',
    watchlistEmpty: 'Danh sách theo dõi đang trống. Chọn biểu tượng ngôi sao cạnh mã ETF hoặc cổ phiếu để ghim tại đây.',
    filterEmpty: 'Không có tài sản nào khớp bộ lọc. Bạn có thể tải trực tiếp mã ASX bất kỳ.',
    fetchLiveBtn: (t) => `Tải trực tiếp ${t}.AX`,
    fetchingLabel: 'Đang tải…',
    categories: {
      All: 'Tất cả tài sản',
      Watchlist: 'Theo dõi',
      'AU Shares': 'Cổ phiếu Úc',
      'Global Shares': 'Cổ phiếu quốc tế',
      'US Shares': 'Cổ phiếu Mỹ',
      'US Tech & Growth': 'Công nghệ và tăng trưởng Mỹ',
      'Income & Dividend': 'Thu nhập và cổ tức',
      'All-in-One': 'Quỹ trọn gói',
      Thematic: 'Chuyên đề',
      Commodities: 'Hàng hóa',
      'ASX Stocks': 'Cổ phiếu ASX',
      'ASX ETF': 'Quỹ ETF ASX',
      'Vietnam ETFs': 'Quỹ ETF Việt Nam',
      'Vietnam Stocks': 'Cổ phiếu Việt Nam',
      'Fixed Income': 'Trái phiếu',
    },
    growthOfAmount: (amt) => `Tăng trưởng của ${amt} đầu tư`,
    totalReturnToggle: 'Tổng lợi nhuận',
    priceOnlyToggle: 'Chỉ tính giá',
    stat1yReturn: 'Tổng lợi nhuận 1 năm',
    stat3yCagr: 'Lợi nhuận hàng năm 3 năm',
    stat5yCagr: 'Lợi nhuận hàng năm 5 năm',
    stat10yCagr: 'Lợi nhuận hàng năm 10 năm',
    statYieldTtm: 'Tỷ suất cổ tức 12 tháng gần nhất',
    statMerFee: 'Phí quản lý hàng năm',
    statVolatility: 'Độ biến động hàng năm (5 năm)',
    statMaxDrawdown: 'Mức sụt giảm tối đa',
    statHistorySpan: 'Độ dài dữ liệu',
    recentDistributions: 'Lịch sử chi trả cổ tức gần đây',
    perUnitTtm: 'mỗi đơn vị (12 tháng qua)',
    simulateInPlanner: (t) => `Kế hoạch ${t}`,
    noSavedPlans: 'Chưa có kế hoạch nào được lưu',
    noSavedPlansDesc:
      'Thiết lập kịch bản quỹ ASX hoặc tỷ suất sinh lời tùy chỉnh trong mục Lập kế hoạch rồi chọn "Lưu kế hoạch" để so sánh.',
    openPlanner: 'Mở kế hoạch',
    scenarioComparison: 'So sánh các kịch bản',
    scenarioComparisonDesc: 'Giá trị tương lai dự kiến giữa các kế hoạch đã lưu (hiển thị tối đa 5 kế hoạch).',
    projectedInDuration: (label) => `Dự kiến · ${label}`,
    gainSuffix: 'lợi nhuận',
    contributionLabel: 'Đóng góp định kỳ',
    loadInPlanner: 'Mở',
    deletePlanLabel: 'Xóa kế hoạch',
    saveDialogTitle: 'Lưu kế hoạch đầu tư',
    saveDialogDesc: 'Đặt tên rõ ràng cho kịch bản này để dễ so sánh với các quỹ hoặc mức lợi suất khác.',
    saveDialogPlaceholder: 'Ví dụ: VAS dài hạn với 500 AUD mỗi tháng',
    allMarkets: 'Tất cả thị trường',
    marketLabels: {
      ASX: 'ASX · Úc',
      US: 'Mỹ · NYSE và Nasdaq',
      HOSE: 'HOSE · Việt Nam',
    },
    homeTitle: 'Chào mừng đến với Arden',
    homeSubtitle:
      'Nghiên cứu quỹ ETF và cổ phiếu tại Úc, Hoa Kỳ và Việt Nam, sau đó biến ý tưởng thành kế hoạch tích sản dài hạn.',
    homeSearchPlaceholder: 'Tìm kiếm nhanh mã bất kỳ (ví dụ: VAS, VOO, QQQ, E1VFVN30, FPT)',
    marketPulseTitle: 'Tổng quan thị trường',
    exploreMarketBtn: 'Khám phá',
    yourWatchlistTitle: 'Danh sách theo dõi',
    featuredFundsTitle: 'Khám phá quỹ theo thị trường',
    savedPlansSnapshotTitle: 'Kế hoạch đã lưu của bạn',
    browseMarketTrackerBtn: 'Xem tất cả',
    topPerformersTitle: 'Lợi nhuận 5 năm cao nhất',
    topYieldsTitle: 'Tỷ suất cổ tức cao nhất',
    viewDetailsBtn: 'Chi tiết',
    assetsCountLabel: (n) => `${n} tài sản`,
    noSearchMatches: 'Không tìm thấy quỹ hoặc cổ phiếu nào khớp với từ khóa.',
    backTo: (label) => `Quay lại ${label}`,
    inWatchlist: 'Đang theo dõi',
    addToWatchlist: 'Thêm vào theo dõi',
    nativePriceLabel: (price) => `Giá gốc trên sàn: ${price}`,
    performanceAndRiskTitle: 'Chỉ số hiệu suất và rủi ro',
    returnToRiskRatio: 'Tỷ lệ lợi nhuận trên rủi ro',
    keyStrengthsTitle: 'Điểm nổi bật',
    fundProfileTitle: 'Hồ sơ quỹ',
    issuerLabel: 'Đơn vị phát hành',
    exchangeLabel: 'Sàn giao dịch',
    domicileLabel: 'Nơi đăng ký quỹ',
    managementStyleLabel: 'Chiến lược quản lý',
    fundSizeLabel: 'Quy mô quỹ ước tính',
    inceptionLabel: 'Năm ra mắt',
    quickPlanTitle: 'Xem nhanh tiềm năng lãi kép',
    quickPlanSubtitle: 'Số dư ước tính sau 20 năm theo mức đóng góp hiện tại của bạn và lợi nhuận lịch sử của mã này.',
    quickPlanDisclaimer: 'Con số chỉ mang tính minh họa dựa trên dữ liệu quá khứ.',
    whereToBuyTitle: 'Nơi mua tham khảo',
    whereToBuySubtitle: 'Các nền tảng môi giới phổ biến hỗ trợ sàn giao dịch này.',
    visitPlatformBtn: 'Mở trang',
    whereToBuyDisclaimer: 'Danh sách chỉ mang tính thông tin tham khảo, không phải tài trợ hoặc lời khuyên tài chính. Vui lòng kiểm tra biểu phí và điều kiện khu vực trước khi đầu tư.',
    showAllPlatforms: (count) => `Xem tất cả ${count} nền tảng`,
    showFewerPlatforms: 'Thu gọn',
    similarFundsTitle: 'Các quỹ tương tự',
    noDistributionsNote: 'Quỹ này hoạt động theo cơ chế tích lũy hoặc chưa ghi nhận chi trả cổ tức tiền mặt trong 12 tháng qua. Cổ tức nhận được thường được giữ lại trong giá trị tài sản ròng (NAV).',
    investmentsTitle: 'Khoản đầu tư hiện tại',
    investmentsSubtitle: 'Ghi nhận các lần mua ETF và cổ phiếu để theo dõi giá trị hiện tại, lợi nhuận thực tế và cổ tức ước tính hàng năm.',
    invKpiValue: 'Giá trị hiện tại',
    invKpiInvested: 'Tổng vốn đã đầu tư',
    invKpiReturn: 'Tổng lợi nhuận',
    invKpiDividends: 'Cổ tức ước tính mỗi năm',
    invPositionsMeta: (lots, unique) => `${lots} lệnh mua · ${unique} mã`,
    invFeesMeta: (amt) => `Bao gồm ${amt} phí giao dịch`,
    invOverallReturnMeta: (pct) => `${pct} tổng hiệu suất`,
    invYieldMeta: (pct) => `Tỷ suất trung bình ${pct}`,
    invColDate: 'Ngày mua',
    invColAsset: 'Tài sản',
    invColMarket: 'Thị trường',
    invColUnits: 'Số lượng',
    invColBuyPrice: 'Giá mua',
    invColCost: 'Vốn góp',
    invColValue: 'Giá trị hiện tại',
    invColReturn: 'Lợi nhuận',
    invColReturnPct: 'Hiệu suất',
    invColBroker: 'Nền tảng',
    invColFee: 'Phí giao dịch',
    invColNote: 'Ghi chú',
    invFilterPerformance: 'Hiệu suất',
    invPerfGain: 'Đang lãi',
    invPerfLoss: 'Đang lỗ',
    addInvestmentBtn: 'Thêm khoản đầu tư',
    addInvestmentTitle: 'Thêm khoản đầu tư',
    editInvestmentTitle: 'Chỉnh sửa khoản đầu tư',
    addInvestmentDesc: 'Nhập thông tin lần mua của bạn để Arden tự động tính giá trị và lợi nhuận theo giá thị trường.',
    entryModeLabel: 'Cách nhập',
    entryModeUnits: 'Theo số lượng',
    entryModeAmount: 'Theo số tiền',
    amountInvestedLabel: 'Số tiền đầu tư',
    calculatedUnitsLabel: (u) => `Tương đương ${u} đơn vị`,
    livePriceLabel: 'Giá hiện tại',
    livePreviewTitle: 'Ước tính hiệu suất hiện tại',
    saveBtn: 'Lưu',
    editInvestmentLabel: 'Sửa',
    deleteInvestmentLabel: 'Xóa',
    investmentsSearchPlaceholder: 'Tìm mã, tên quỹ, nền tảng hoặc ghi chú',
    investmentsEmpty: 'Không có khoản đầu tư nào khớp với tìm kiếm hoặc bộ lọc.',
    investmentsEmptyFirst: 'Chưa có khoản đầu tư nào. Chọn "Thêm khoản đầu tư" để ghi nhận lần mua đầu tiên.',
    selectAssetPlaceholder: 'Chọn quỹ ETF hoặc cổ phiếu',
    plannerEmptyTitle: 'Bắt đầu lập kế hoạch đầu tư',
    plannerEmptyDesc:
      'Chọn quỹ hoặc tỷ suất sinh lời tùy chỉnh, nhập số tiền đầu tư và khoảng thời gian để xem dự phóng lãi kép.',
    plannerSelectFundHint: 'Chọn một mã quỹ ở trên để xem tổng quan và lợi nhuận lịch sử.',
    quickPlanEmptyHint:
      'Nhập số tiền và thời gian trong công cụ lập kế hoạch để xem dự phóng tăng trưởng cho mã này.',
    yearsPlaceholder: '1–50',
    amountPlaceholder: '0',
    gridRowsPerPage: 'Số dòng mỗi trang',
    gridShowingRange: (start, end, total) => `Hiển thị ${start}–${end} trên ${total}`,
    gridSelectedCount: (n) => `Đã chọn ${n}`,
    gridResetFilters: 'Đặt lại',
    gridClearSelection: 'Bỏ chọn',
    gridSelectAll: 'Chọn tất cả dòng trên trang này',
    gridSelectRow: 'Chọn dòng',
    gridFirstPage: 'Trang đầu',
    gridPrevPage: 'Trang trước',
    gridNextPage: 'Trang sau',
    gridLastPage: 'Trang cuối',
    gridPageOf: (page, total) => `Trang ${page} / ${total}`,
    gridDeleteSelected: 'Xóa',
    gridExportSelected: 'Xuất tệp',
    gridAddWatchlist: 'Ghim sao',
    gridRemoveWatchlist: 'Bỏ sao',
  },
}
