export type Language = 'en' | 'vi'

export interface Translations {
  // Brand & Nav
  brandName: string
  navPlanner: string
  skipToContent: string
  openMenu: string
  closeMenu: string
  mainNav: string
  languageLabel: string
  yearsInputLabel: string
  navTracker: string
  navSaved: string
  marketBadge: string
  toggleTheme: string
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
  // Planner modes & controls
  calculationBasis: string
  basisTooltip: string
  modeEtf: string
  modeCustom: string
  yieldLabel: string
  chartLink: string
  historicalWindow: string
  grossPa: string
  fallbackNote: (ticker: string, span: number, horizon: string, rate: string) => string
  expectedAnnualReturn: string
  dividendYieldPortion: string
  startingBalance: string
  regularInvestment: string
  perYearInvested: (amt: string) => string
  timeHorizon: string
  horizonModeDuration: string
  horizonModeDates: string
  startDateLabel: string
  endDateLabel: string
  dateRangeInvalid: string
  yearsUnit: (n: number) => string
  yearsShort: (n: number) => string
  yearWord: string
  assumptionsTitle: string
  reinvestDividends: string
  reinvestDividendsSub: string
  inflationRate: string
  annualStepUp: string
  merFeeLabel: string
  // Frequencies
  freqShortBtn: Record<'weekly' | 'fortnightly' | 'monthly' | 'quarterly' | 'annually', string>
  freqSuffix: Record<'weekly' | 'fortnightly' | 'monthly' | 'quarterly' | 'annually', string>
  // Hero summary
  projectedBalanceIn: (target: string) => string
  customForecastBadge: string
  todaysAudBadge: (inf: number) => string
  compoundGain: (amt: string, positive: boolean) => string
  totalInvestedMult: (mult: string) => string
  grossLabel: string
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
  growthOf10k: string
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
  // Save Dialog
  saveDialogTitle: string
  saveDialogDesc: string
  saveDialogPlaceholder: string
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    brandName: 'Arden',
    navPlanner: 'Planner',
    skipToContent: 'Skip to main content',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    mainNav: 'Main',
    languageLabel: 'Language',
    yearsInputLabel: 'Number of years',
    navTracker: 'ASX Tracker',
    navSaved: 'Saved',
    marketBadge: 'ASX · AUD',
    toggleTheme: 'Toggle color theme',
    plannerTitle: 'Compound Investment Planner',
    plannerSubtitle:
      'Model long-term compounding using real ASX historical total returns or your own custom annual rate.',
    trackerTitle: 'ASX ETF & Stock Tracker',
    trackerSubtitle:
      'Track live prices, dividend yields, and 1Y–10Y CAGR across popular ASX funds — or search any ticker on demand.',
    plansTitle: 'Saved Wealth Plans',
    plansSubtitle:
      'Compare your saved contribution scenarios side by side and reload any plan into the calculator.',
    footerSource:
      'Arden Wealth Planner · Historical total returns (DRP adjusted) and live ASX quotes via Yahoo Finance (.AX).',
    footerDisclaimer: 'Projections are illustrative only and do not constitute personal financial advice.',
    savePlan: 'Save plan',
    saved: 'Saved',
    cancel: 'Cancel',
    close: 'Close',
    exportCsv: 'Export CSV',
    simulate: 'Simulate',
    loading: 'Loading…',
    calculationBasis: 'Calculation basis',
    basisTooltip:
      'Project using live historical ASX total-return CAGR (with DRP), or specify your own custom expected annual return.',
    modeEtf: 'ASX ETF / Stock',
    modeCustom: 'Custom Rate',
    yieldLabel: 'Yield',
    chartLink: 'Chart',
    historicalWindow: 'Historical return window',
    grossPa: 'p.a.',
    fallbackNote: (ticker, span, horizon, rate) =>
      `${ticker} has ${span}y of history; using ${horizon} CAGR (${rate}% p.a.).`,
    expectedAnnualReturn: 'Expected annual return',
    dividendYieldPortion: 'Dividend yield portion (p.a.)',
    startingBalance: 'Starting balance',
    regularInvestment: 'Regular investment',
    perYearInvested: (amt) => `${amt} invested per year`,
    timeHorizon: 'Time horizon',
    horizonModeDuration: 'Duration',
    horizonModeDates: 'Date range',
    startDateLabel: 'Start date',
    endDateLabel: 'End date',
    dateRangeInvalid: 'End date must be at least 1 month after start date.',
    yearsUnit: (n) => {
      const r = Number.isInteger(n) ? n : Number(n.toFixed(1))
      return `${r} ${r === 1 ? 'year' : 'years'}`
    },
    yearsShort: (n) => `${n} yrs`,
    yearWord: 'Year',
    assumptionsTitle: 'Assumptions & DRP',
    reinvestDividends: 'Reinvest dividends (DRP)',
    reinvestDividendsSub: 'Compound distributions back in',
    inflationRate: 'Inflation rate (% p.a.)',
    annualStepUp: 'Annual contribution step-up (%)',
    merFeeLabel: 'Management fee / MER (% p.a.)',
    freqShortBtn: {
      weekly: 'Wk',
      fortnightly: 'Fn',
      monthly: 'Mo',
      quarterly: 'Qtr',
      annually: 'Yr',
    },
    freqSuffix: {
      weekly: '/wk',
      fortnightly: '/fn',
      monthly: '/mo',
      quarterly: '/qtr',
      annually: '/yr',
    },
    projectedBalanceIn: (target) => `Projected balance in ${target}`,
    customForecastBadge: 'Custom Forecast',
    todaysAudBadge: (inf) => `Today's AUD (${inf}% inflation)`,
    compoundGain: (amt, pos) => `${amt} compound ${pos ? 'gain' : 'loss'}`,
    totalInvestedMult: (mult) => `${mult}× total invested`,
    grossLabel: 'p.a. gross',
    futureDollars: 'Future $',
    todaysDollars: "Today's $",
    contributedShare: (pct) => `Contributed ${pct}%`,
    growthShare: (pct) => `Investment growth ${pct}%`,
    totalContributed: 'Total contributed',
    totalCompoundReturn: 'Total compound return',
    onCapital: (pct) => `${pct}% on capital`,
    estAnnualIncome: 'Est. annual income',
    monthlyInYr: (amt, yr) => `~${amt}/mo in yr ${yr}`,
    estFeeDrag: 'Est. fee drag',
    inflationImpact: 'Inflation impact',
    feeOverYears: (fee, yrs) => `${fee}% p.a. over ${yrs}y`,
    purchasingGap: (inf) => `${inf}% p.a. purchasing gap`,
    tabProjection: 'Projection',
    tabCompare: 'Compare ETFs',
    tabInsights: 'Fund Insights',
    tabSchedule: 'Breakdown',
    legendProjectedNominal: 'Projected portfolio value',
    legendProjectedReal: "Projected real value (today's AUD)",
    legendContributed: 'Total contributed',
    tooltipTodaysValue: "Today's value",
    tooltipProjectedBalance: 'Projected balance',
    tooltipCompoundGain: 'Compound gain',
    tooltipInTodaysAud: "In today's AUD",
    pastPerfNote: 'Historical performance does not guarantee future returns.',
    overlayLabel: 'Overlay:',
    cashBenchLabel: 'Cash 4.5%',
    activeScenario: 'Active scenario',
    vsActive: 'vs active',
    colYear: 'Year',
    colDate: 'Date',
    colContributed: 'Contributed',
    colAnnualGain: 'Annual Gain',
    colEstDividends: 'Est. Dividends',
    colTodaysAud: "Today's $",
    colEndingBalance: 'Ending Balance',
    insightsHeading: (ticker) => `About ${ticker}`,
    insightsRole: 'Portfolio role',
    insightsBenchmark: 'Benchmark',
    insightsHoldings: 'Holdings',
    insightsDistributions: 'Distributions',
    insightsCurrency: 'Currency',
    insightsRisk: 'Risk level',
    insightsWhatItInvests: 'What it invests in',
    insightsRegionExposure: 'Geographic exposure',
    insightsSectorExposure: 'Sector / Asset exposure',
    insightsTopHoldings: 'Top holdings & exposure',
    insightsKeyConsideration: 'Key consideration',
    insightsIndicativeNote: 'Allocations & holdings are indicative approximations for educational research.',
    insightsCustomFallback: 'Switch to ASX ETF / Stock mode to view fund exposure, sector breakdown, top holdings, and risk profile.',
    insightsDynamicFallback: (ticker, isEtf) =>
      `${ticker}.AX is a live-fetched ASX ${isEtf ? 'ETF' : 'equity'}. Detailed curated breakdown is not yet catalogued — use the price history, dividend yield, volatility, and max drawdown metrics for evaluation.`,
    riskLabels: {
      low: 'Low',
      moderate: 'Moderate',
      high: 'High',
      very_high: 'Very High',
    },
    searchPlaceholder: 'Search or add any ASX ETF / stock (e.g. TLS, FANG, STW)',
    updatedPrefix: (date) => `Updated ${date}`,
    refreshLive: 'Refresh live',
    refreshing: 'Refreshing…',
    availableLive: 'Available to fetch live from ASX',
    trackBtn: '+ Track',
    colAsset: 'Asset',
    colTrend5y: '5Y Trend',
    colPrice: 'Price',
    col1d: '1D',
    col1y: '1Y',
    col5yPa: '5Y p.a.',
    col10yPa: '10Y p.a.',
    colYield: 'Yield',
    colMer: 'MER',
    colAction: 'Action',
    watchlistEmpty: 'Your watchlist is empty. Click the star next to any ASX ETF or stock to pin it here.',
    filterEmpty: 'No tracked assets match your filter. Fetch any live ASX ticker on demand.',
    fetchLiveBtn: (t) => `Fetch ${t}.AX live`,
    fetchingLabel: 'Fetching…',
    categories: {
      All: 'All',
      Watchlist: 'Watchlist',
      'AU Shares': 'AU Shares',
      'Global Shares': 'Global Shares',
      'US Shares': 'US Shares',
      'US Tech & Growth': 'US Tech',
      'Income & Dividend': 'Income & Dividend',
      'All-in-One': 'All-in-One',
      Thematic: 'Thematic',
      Commodities: 'Commodities',
      'ASX Stocks': 'ASX Stocks',
      'ASX ETF': 'ASX ETF',
    },
    growthOf10k: 'Growth of $10,000 invested',
    totalReturnToggle: 'Total Return',
    priceOnlyToggle: 'Price Only',
    stat1yReturn: '1Y Total Return',
    stat3yCagr: '3Y CAGR',
    stat5yCagr: '5Y CAGR',
    stat10yCagr: '10Y CAGR',
    statYieldTtm: 'Dividend Yield (TTM)',
    statMerFee: 'MER Fee',
    statVolatility: 'Ann. Volatility (5Y)',
    statMaxDrawdown: 'Max Drawdown',
    statHistorySpan: 'History Span',
    recentDistributions: 'Recent Distributions',
    perUnitTtm: '/ unit (TTM)',
    simulateInPlanner: (t) => `Simulate ${t} in Planner`,
    noSavedPlans: 'No saved plans yet',
    noSavedPlansDesc:
      'Configure an ASX ETF projection or custom interest rate scenario in the Planner and click "Save plan" to compare long-term goals side by side.',
    openPlanner: 'Open Planner',
    scenarioComparison: 'Scenario Comparison',
    scenarioComparisonDesc: 'Nominal projected balance across your saved plans (up to 5 shown).',
    projectedInDuration: (label) => `Projected · ${label}`,
    gainSuffix: 'gain',
    contributionLabel: 'Contribution',
    loadInPlanner: 'Load in Planner',
    saveDialogTitle: 'Save investment plan',
    saveDialogDesc: 'Give this scenario a memorable name to compare it against other ETFs or custom rates.',
    saveDialogPlaceholder: 'e.g. Core VAS + $500 monthly',
  },
  vi: {
    brandName: 'Arden',
    navPlanner: 'Lập kế hoạch',
    skipToContent: 'Chuyển đến nội dung chính',
    openMenu: 'Mở menu',
    closeMenu: 'Đóng menu',
    mainNav: 'Chính',
    languageLabel: 'Ngôn ngữ',
    yearsInputLabel: 'Số năm đầu tư',
    navTracker: 'Theo dõi ASX',
    navSaved: 'Đã lưu',
    marketBadge: 'ASX · AUD',
    toggleTheme: 'Đổi giao diện sáng/tối',
    plannerTitle: 'Hoạch định đầu tư lãi kép',
    plannerSubtitle:
      'Mô phỏng tăng trưởng dài hạn dựa trên tỷ suất sinh lời thực tế của các mã ASX hoặc tự nhập lãi suất kỳ vọng.',
    trackerTitle: 'Theo dõi ETF & Cổ phiếu ASX',
    trackerSubtitle:
      'Cập nhật giá, tỷ suất cổ tức và CAGR 1–10 năm của các quỹ ETF ASX phổ biến — hoặc tìm bất kỳ mã nào.',
    plansTitle: 'Kế hoạch đã lưu',
    plansSubtitle:
      'So sánh trực quan các kịch bản đầu tư đã lưu và tải lại vào công cụ tính toán bất kỳ lúc nào.',
    footerSource:
      'Arden Wealth Planner · Lợi nhuận tổng (có tái đầu tư cổ tức DRP) và giá ASX trực tiếp từ Yahoo Finance (.AX).',
    footerDisclaimer: 'Các con số chỉ mang tính minh họa, không phải lời khuyên tài chính cá nhân.',
    savePlan: 'Lưu kế hoạch',
    saved: 'Đã lưu',
    cancel: 'Hủy',
    close: 'Đóng',
    exportCsv: 'Xuất CSV',
    simulate: 'Mô phỏng',
    loading: 'Đang tải…',
    calculationBasis: 'Cơ sở tính toán',
    basisTooltip:
      'Dự phóng theo tỷ suất sinh lời kép lịch sử (CAGR có DRP) của mã ASX đã chọn, hoặc tự nhập mức lợi suất kỳ vọng hàng năm.',
    modeEtf: 'ETF / Cổ phiếu ASX',
    modeCustom: 'Lãi suất tùy chỉnh',
    yieldLabel: 'Cổ tức',
    chartLink: 'Biểu đồ',
    historicalWindow: 'Khung thời gian lịch sử',
    grossPa: '/năm',
    fallbackNote: (ticker, span, horizon, rate) =>
      `${ticker} có ${span} năm dữ liệu; tạm dùng CAGR ${horizon} (${rate}%/năm).`,
    expectedAnnualReturn: 'Lợi suất kỳ vọng hàng năm',
    dividendYieldPortion: 'Tỷ suất cổ tức ước tính (%/năm)',
    startingBalance: 'Số vốn ban đầu',
    regularInvestment: 'Đầu tư định kỳ',
    perYearInvested: (amt) => `Tổng đầu tư ${amt} mỗi năm`,
    timeHorizon: 'Khoảng thời gian đầu tư',
    horizonModeDuration: 'Số năm',
    horizonModeDates: 'Theo ngày',
    startDateLabel: 'Ngày bắt đầu',
    endDateLabel: 'Ngày kết thúc',
    dateRangeInvalid: 'Ngày kết thúc cần sau ngày bắt đầu ít nhất 1 tháng.',
    yearsUnit: (n) => `${Number.isInteger(n) ? n : n.toFixed(1)} năm`,
    yearsShort: (n) => `${n} năm`,
    yearWord: 'Năm',
    assumptionsTitle: 'Giả định nâng cao & DRP',
    reinvestDividends: 'Tái đầu tư cổ tức (DRP)',
    reinvestDividendsSub: 'Tự động cộng dồn cổ tức để hưởng lãi kép',
    inflationRate: 'Tỷ lệ lạm phát (%/năm)',
    annualStepUp: 'Tăng mức đóng góp hàng năm (%)',
    merFeeLabel: 'Phí quản lý / MER (%/năm)',
    freqShortBtn: {
      weekly: 'Tuần',
      fortnightly: '2 tuần',
      monthly: 'Tháng',
      quarterly: 'Quý',
      annually: 'Năm',
    },
    freqSuffix: {
      weekly: '/tuần',
      fortnightly: '/2 tuần',
      monthly: '/tháng',
      quarterly: '/quý',
      annually: '/năm',
    },
    projectedBalanceIn: (target) => `Giá trị dự kiến vào ${target}`,
    customForecastBadge: 'Dự phóng tùy chỉnh',
    todaysAudBadge: (inf) => `Theo giá trị hôm nay (lạm phát ${inf}%)`,
    compoundGain: (amt, pos) => `${amt} ${pos ? 'lợi nhuận lãi kép' : 'chênh lệch giảm'}`,
    totalInvestedMult: (mult) => `gấp ${mult}× vốn gốc`,
    grossLabel: '/năm (trước phí)',
    futureDollars: 'Giá trị tương lai',
    todaysDollars: 'Giá trị thực',
    contributedShare: (pct) => `Vốn gốc ${pct}%`,
    growthShare: (pct) => `Lãi kép ${pct}%`,
    totalContributed: 'Tổng vốn đã góp',
    totalCompoundReturn: 'Tổng lợi nhuận kép',
    onCapital: (pct) => `${pct}% trên vốn góp`,
    estAnnualIncome: 'Thu nhập cổ tức dự kiến',
    monthlyInYr: (amt, yr) => `~${amt}/tháng vào năm ${yr}`,
    estFeeDrag: 'Tổng phí quản lý ước tính',
    inflationImpact: 'Ảnh hưởng lạm phát',
    feeOverYears: (fee, yrs) => `${fee}%/năm trong ${yrs} năm`,
    purchasingGap: (inf) => `hao hụt sức mua ${inf}%/năm`,
    tabProjection: 'Biểu đồ dự phóng',
    tabCompare: 'So sánh ETF',
    tabInsights: 'Tổng quan quỹ',
    tabSchedule: 'Bảng chi tiết',
    legendProjectedNominal: 'Giá trị danh mục dự kiến',
    legendProjectedReal: 'Giá trị thực (quy đổi hiện tại)',
    legendContributed: 'Tổng vốn đã góp',
    tooltipTodaysValue: 'Giá trị thực hôm nay',
    tooltipProjectedBalance: 'Số dư dự kiến',
    tooltipCompoundGain: 'Lợi nhuận kép',
    tooltipInTodaysAud: 'Quy đổi AUD hôm nay',
    pastPerfNote: 'Hiệu suất trong quá khứ không đảm bảo kết quả tương lai.',
    overlayLabel: 'So sánh thêm:',
    cashBenchLabel: 'Tiền gửi 4.5%',
    activeScenario: 'Kịch bản hiện tại',
    vsActive: 'so với hiện tại',
    colYear: 'Năm',
    colDate: 'Mốc thời gian',
    colContributed: 'Vốn đã góp',
    colAnnualGain: 'Lợi nhuận năm',
    colEstDividends: 'Cổ tức dự kiến',
    colTodaysAud: 'Giá trị thực',
    colEndingBalance: 'Số dư cuối kỳ',
    insightsHeading: (ticker) => `Tổng quan về ${ticker}`,
    insightsRole: 'Vai trò danh mục',
    insightsBenchmark: 'Chỉ số tham chiếu',
    insightsHoldings: 'Số lượng mã',
    insightsDistributions: 'Kỳ trả cổ tức',
    insightsCurrency: 'Rủi ro tỷ giá',
    insightsRisk: 'Mức độ rủi ro',
    insightsWhatItInvests: 'Chiến lược & Danh mục đầu tư',
    insightsRegionExposure: 'Phân bổ địa lý',
    insightsSectorExposure: 'Phân bổ ngành / Tài sản',
    insightsTopHoldings: 'Các mã nắm giữ lớn nhất',
    insightsKeyConsideration: 'Lưu ý quan trọng',
    insightsIndicativeNote: 'Tỷ trọng phân bổ và cổ phiếu nắm giữ mang tính tham khảo cho mục đích tìm hiểu.',
    insightsCustomFallback: 'Chuyển sang chế độ ETF / Cổ phiếu ASX để xem phân bổ địa lý, ngành nghề, top cổ phiếu và mức độ rủi ro.',
    insightsDynamicFallback: (ticker, isEtf) =>
      `${ticker}.AX là ${isEtf ? 'quỹ ETF' : 'cổ phiếu'} được tải trực tiếp từ ASX. Chưa có phần phân tích tóm tắt sẵn — hãy tham khảo biểu đồ lịch sử, tỷ suất cổ tức, độ biến động và mức sụt giảm tối đa.`,
    riskLabels: {
      low: 'Thấp',
      moderate: 'Trung bình',
      high: 'Cao',
      very_high: 'Rất cao',
    },
    searchPlaceholder: 'Tìm hoặc thêm bất kỳ mã ASX nào (vd: TLS, FANG, STW)',
    updatedPrefix: (date) => `Cập nhật ${date}`,
    refreshLive: 'Làm mới giá',
    refreshing: 'Đang tải…',
    availableLive: 'Có thể tải trực tiếp từ ASX',
    trackBtn: '+ Theo dõi',
    colAsset: 'Mã tài sản',
    colTrend5y: 'Xu hướng 5Y',
    colPrice: 'Giá',
    col1d: '1N',
    col1y: '1Y',
    col5yPa: '5Y/năm',
    col10yPa: '10Y/năm',
    colYield: 'Cổ tức',
    colMer: 'Phí MER',
    colAction: 'Thao tác',
    watchlistEmpty: 'Danh sách theo dõi đang trống. Nhấn biểu tượng ngôi sao cạnh mã ETF hoặc cổ phiếu để ghim.',
    filterEmpty: 'Không có mã nào khớp bộ lọc. Bạn có thể tải trực tiếp mã ASX bất kỳ.',
    fetchLiveBtn: (t) => `Tải trực tiếp ${t}.AX`,
    fetchingLabel: 'Đang tải…',
    categories: {
      All: 'Tất cả',
      Watchlist: 'Theo dõi',
      'AU Shares': 'Cổ phiếu Úc',
      'Global Shares': 'Quốc tế',
      'US Shares': 'Mỹ',
      'US Tech & Growth': 'Công nghệ Mỹ',
      'Income & Dividend': 'Cổ tức cao',
      'All-in-One': 'Trọn gói',
      Thematic: 'Chuyên đề',
      Commodities: 'Hàng hóa',
      'ASX Stocks': 'Cổ phiếu lẻ ASX',
      'ASX ETF': 'ETF ASX',
    },
    growthOf10k: 'Tăng trưởng của $10,000 đầu tư',
    totalReturnToggle: 'Tổng lợi nhuận',
    priceOnlyToggle: 'Chỉ tính giá',
    stat1yReturn: 'Lợi nhuận 1 năm',
    stat3yCagr: 'CAGR 3 năm',
    stat5yCagr: 'CAGR 5 năm',
    stat10yCagr: 'CAGR 10 năm',
    statYieldTtm: 'Tỷ suất cổ tức (12T)',
    statMerFee: 'Phí quản lý (MER)',
    statVolatility: 'Biến động/năm (5Y)',
    statMaxDrawdown: 'Sụt giảm tối đa',
    statHistorySpan: 'Độ dài dữ liệu',
    recentDistributions: 'Lịch sử chi trả cổ tức',
    perUnitTtm: '/ chứng chỉ (12T)',
    simulateInPlanner: (t) => `Mô phỏng ${t} trong kế hoạch`,
    noSavedPlans: 'Chưa có kế hoạch nào được lưu',
    noSavedPlansDesc:
      'Thiết lập kịch bản ETF ASX hoặc lãi suất tùy chỉnh ở mục Lập kế hoạch rồi nhấn "Lưu kế hoạch" để so sánh song song.',
    openPlanner: 'Mở công cụ lập kế hoạch',
    scenarioComparison: 'So sánh các kịch bản',
    scenarioComparisonDesc: 'Giá trị dự kiến danh nghĩa giữa các kế hoạch đã lưu (tối đa 5 kế hoạch).',
    projectedInDuration: (label) => `Dự kiến · ${label}`,
    gainSuffix: 'lợi nhuận',
    contributionLabel: 'Mức góp định kỳ',
    loadInPlanner: 'Tải vào kế hoạch',
    saveDialogTitle: 'Lưu kế hoạch đầu tư',
    saveDialogDesc: 'Đặt tên dễ nhớ cho kịch bản này để tiện so sánh với các mã ETF hoặc mức lãi suất khác.',
    saveDialogPlaceholder: 'vd: VAS dài hạn + $500/tháng',
  },
}
