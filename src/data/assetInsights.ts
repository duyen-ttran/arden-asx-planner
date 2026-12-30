export interface ExposureItem {
  label: string
  labelVi: string
  pct: number
}

export interface LocalizedText {
  en: string
  vi: string
}

export interface AssetInsight {
  summary: LocalizedText
  investsIn: LocalizedText
  role: LocalizedText
  benchmark: string
  holdingsCount: string
  distributionFreq: LocalizedText
  currency: LocalizedText
  riskLevel: 'low' | 'moderate' | 'high' | 'very_high'
  regionExposure: ExposureItem[]
  sectorExposure: ExposureItem[]
  topHoldings: string[]
  consideration: LocalizedText
}

export const ASSET_INSIGHTS: Record<string, AssetInsight> = {
  VAS: {
    summary: {
      en: 'Australia’s largest ETF by assets, providing broad single-trade exposure to the 300 largest companies listed on the ASX.',
      vi: 'Quỹ ETF lớn nhất tại Úc, mang lại khả năng đầu tư trọn gói vào 300 công ty niêm yết lớn nhất trên sàn ASX.',
    },
    investsIn: {
      en: 'Tracks the S&P/ASX 300 Index across major banks, miners, healthcare, retail, and mid-cap Australian businesses. Distributes franked dividends quarterly.',
      vi: 'Mô phỏng chỉ số S&P/ASX 300 gồm nhóm ngân hàng lớn, khai khoáng, y tế, bán lẻ và các doanh nghiệp vốn hóa vừa tại Úc. Trả cổ tức (có franking credit) hàng quý.',
    },
    role: { en: 'Core AU Equity', vi: 'Cốt lõi Cổ phiếu Úc' },
    benchmark: 'S&P/ASX 300 Index',
    holdingsCount: '~300',
    distributionFreq: { en: 'Quarterly', vi: 'Hàng quý' },
    currency: { en: 'AUD (Domestic)', vi: 'AUD (Nội địa)' },
    riskLevel: 'high',
    regionExposure: [{ label: 'Australia', labelVi: 'Úc', pct: 100 }],
    sectorExposure: [
      { label: 'Financials', labelVi: 'Tài chính & Ngân hàng', pct: 31 },
      { label: 'Materials', labelVi: 'Nguyên vật liệu', pct: 20 },
      { label: 'Healthcare', labelVi: 'Y tế', pct: 10 },
      { label: 'Consumer Disc.', labelVi: 'Tiêu dùng tùy chọn', pct: 8 },
      { label: 'Industrials & Other', labelVi: 'Công nghiệp & Khác', pct: 31 },
    ],
    topHoldings: ['CBA', 'BHP', 'CSL', 'NAB', 'WBC', 'ANZ', 'WES', 'MQG'],
    consideration: {
      en: 'Heavily tilted toward the Big 4 banks and resource miners (~50% combined) — best paired with global equities like VGS or BGBL.',
      vi: 'Tỷ trọng cao ở 4 ngân hàng lớn và nhóm khai khoáng (~50%) — nên kết hợp cùng ETF quốc tế như VGS hoặc BGBL để đa dạng hóa.',
    },
  },
  A200: {
    summary: {
      en: 'The lowest-fee Australian shares ETF on the ASX (0.04% p.a.), capturing the top 200 Australian listed companies.',
      vi: 'Quỹ ETF cổ phiếu Úc có phí quản lý thấp nhất sàn ASX (0.04%/năm), bao phủ 200 công ty niêm yết hàng đầu của Úc.',
    },
    investsIn: {
      en: 'Tracks the Solactive Australia 200 Index. Over 94% portfolio overlap with VAS, omitting the smallest 100 companies to lower costs.',
      vi: 'Mô phỏng chỉ số Solactive Australia 200. Trùng lặp hơn 94% danh mục với VAS nhưng lược bỏ 100 công ty nhỏ nhất để tối ưu phí quản lý.',
    },
    role: { en: 'Core AU Equity (Low Fee)', vi: 'Cốt lõi Úc (Phí siêu thấp)' },
    benchmark: 'Solactive Australia 200',
    holdingsCount: '~200',
    distributionFreq: { en: 'Quarterly', vi: 'Hàng quý' },
    currency: { en: 'AUD (Domestic)', vi: 'AUD (Nội địa)' },
    riskLevel: 'high',
    regionExposure: [{ label: 'Australia', labelVi: 'Úc', pct: 100 }],
    sectorExposure: [
      { label: 'Financials', labelVi: 'Tài chính & Ngân hàng', pct: 32 },
      { label: 'Materials', labelVi: 'Nguyên vật liệu', pct: 21 },
      { label: 'Healthcare', labelVi: 'Y tế', pct: 10 },
      { label: 'Consumer & Retail', labelVi: 'Tiêu dùng & Bán lẻ', pct: 11 },
      { label: 'Other', labelVi: 'Khác', pct: 26 },
    ],
    topHoldings: ['CBA', 'BHP', 'CSL', 'NAB', 'WBC', 'ANZ', 'GMG', 'WES'],
    consideration: {
      en: 'Virtually identical long-term performance to VAS with slightly lower fees; concentrate in one rather than holding both.',
      vi: 'Hiệu suất dài hạn gần như tương đương VAS nhưng phí rẻ hơn một chút; chỉ nên chọn một trong hai để tránh trùng lặp.',
    },
  },
  IOZ: {
    summary: {
      en: 'iShares Core S&P/ASX 200 ETF delivering institutional liquidity and low-cost exposure to Australia’s flagship share index.',
      vi: 'Quỹ ETF iShares bám sát chỉ số S&P/ASX 200 với thanh khoản cao và mức phí cạnh tranh cho nhà đầu tư dài hạn.',
    },
    investsIn: {
      en: 'Physically holds the 200 largest ASX-listed companies weighted by float-adjusted market capitalization.',
      vi: 'Nắm giữ trực tiếp 200 doanh nghiệp lớn nhất sàn ASX theo tỷ trọng vốn hóa thả nổi.',
    },
    role: { en: 'Core AU Equity', vi: 'Cốt lõi Cổ phiếu Úc' },
    benchmark: 'S&P/ASX 200 Index',
    holdingsCount: '~200',
    distributionFreq: { en: 'Quarterly', vi: 'Hàng quý' },
    currency: { en: 'AUD (Domestic)', vi: 'AUD (Nội địa)' },
    riskLevel: 'high',
    regionExposure: [{ label: 'Australia', labelVi: 'Úc', pct: 100 }],
    sectorExposure: [
      { label: 'Financials', labelVi: 'Tài chính & Ngân hàng', pct: 32 },
      { label: 'Materials', labelVi: 'Nguyên vật liệu', pct: 20 },
      { label: 'Healthcare', labelVi: 'Y tế', pct: 10 },
      { label: 'Real Estate & Tech', labelVi: 'BĐS & Công nghệ', pct: 11 },
      { label: 'Other', labelVi: 'Khác', pct: 27 },
    ],
    topHoldings: ['CBA', 'BHP', 'CSL', 'NAB', 'WBC', 'ANZ', 'MQG', 'WES'],
    consideration: {
      en: 'Sits right between A200 (0.04%) and VAS (0.07%) on fees, tracking the classic ASX 200 benchmark.',
      vi: 'Phí quản lý (0.05%) nằm giữa A200 và VAS, bám sát chỉ số chuẩn ASX 200 phổ biến.',
    },
  },
  VHY: {
    summary: {
      en: 'Income-focused Australian ETF targeting high forecast dividend yield companies with strong franking credit potential.',
      vi: 'Quỹ ETF tập trung vào dòng tiền cổ tức từ các doanh nghiệp Úc có tỷ suất cổ tức dự phóng cao và franking credit tốt.',
    },
    investsIn: {
      en: 'Selects ASX companies with higher expected 12-month dividends while capping any single company at 10% and any sector at 40%.',
      vi: 'Chọn lọc cổ phiếu Úc có cổ tức dự kiến cao nhất trong 12 tháng tới, giới hạn tối đa 10%/mã và 40%/ngành để giảm rủi ro tập trung.',
    },
    role: { en: 'Income & Franked Yield', vi: 'Thu nhập & Cổ tức' },
    benchmark: 'FTSE Australia High Div Yield',
    holdingsCount: '~70',
    distributionFreq: { en: 'Quarterly', vi: 'Hàng quý' },
    currency: { en: 'AUD (Domestic)', vi: 'AUD (Nội địa)' },
    riskLevel: 'high',
    regionExposure: [{ label: 'Australia', labelVi: 'Úc', pct: 100 }],
    sectorExposure: [
      { label: 'Financials', labelVi: 'Tài chính & Ngân hàng', pct: 39 },
      { label: 'Materials', labelVi: 'Nguyên vật liệu', pct: 23 },
      { label: 'Energy', labelVi: 'Năng lượng', pct: 11 },
      { label: 'Consumer Staples', labelVi: 'Tiêu dùng thiết yếu', pct: 8 },
      { label: 'Other', labelVi: 'Khác', pct: 19 },
    ],
    topHoldings: ['CBA', 'BHP', 'NAB', 'WBC', 'WES', 'ANZ', 'WDS', 'TLS'],
    consideration: {
      en: 'Higher cash distributions can create larger annual tax liabilities during the accumulation phase compared to lower-yield growth funds.',
      vi: 'Tỷ suất cổ tức cao giúp tạo dòng tiền tốt nhưng có thể làm tăng nghĩa vụ thuế hàng năm nếu bạn đang ở giai đoạn tích lũy tài sản.',
    },
  },
  SYI: {
    summary: {
      en: 'Concentrated high-dividend Australian ETF screening for sustainability of dividend payouts rather than headline yield alone.',
      vi: 'Quỹ ETF cổ tức chọn lọc tập trung vào độ bền vững của mức chi trả cổ tức tại thị trường Úc.',
    },
    investsIn: {
      en: 'Tracks roughly 30–50 ASX companies with stable or growing dividends, positive earnings, and strong payout coverage.',
      vi: 'Nắm giữ khoảng 30–50 công ty Úc có lịch sử cổ tức ổn định, lợi nhuận dương và khả năng duy trì chi trả bền vững.',
    },
    role: { en: 'Income & Dividend', vi: 'Thu nhập cổ tức chọn lọc' },
    benchmark: 'MSCI Australia Select High Div',
    holdingsCount: '~45',
    distributionFreq: { en: 'Quarterly', vi: 'Hàng quý' },
    currency: { en: 'AUD (Domestic)', vi: 'AUD (Nội địa)' },
    riskLevel: 'high',
    regionExposure: [{ label: 'Australia', labelVi: 'Úc', pct: 100 }],
    sectorExposure: [
      { label: 'Financials', labelVi: 'Tài chính & Ngân hàng', pct: 38 },
      { label: 'Materials', labelVi: 'Nguyên vật liệu', pct: 25 },
      { label: 'Energy', labelVi: 'Năng lượng', pct: 10 },
      { label: 'Utilities & Telco', labelVi: 'Tiện ích & Viễn thông', pct: 12 },
      { label: 'Other', labelVi: 'Khác', pct: 15 },
    ],
    topHoldings: ['BHP', 'RIO', 'CBA', 'NAB', 'WDS', 'WBC', 'TLS', 'ANZ'],
    consideration: {
      en: 'More concentrated than VHY (~45 stocks vs ~70), meaning individual commodity or bank cycles can swing yield significantly.',
      vi: 'Danh mục cô đọng hơn VHY (~45 mã so với ~70 mã), nên biến động chu kỳ ngân hàng hoặc hàng hóa ảnh hưởng rõ rệt hơn.',
    },
  },
  VGS: {
    summary: {
      en: 'One of Australia’s most popular core global ETFs, offering instant diversification across ~1,400 developed-market companies outside Australia.',
      vi: 'Một trong những quỹ ETF quốc tế phổ biến nhất tại Úc, phân bổ vào ~1.400 tập đoàn lớn thuộc các thị trường phát triển ngoài Úc.',
    },
    investsIn: {
      en: 'Tracks the MSCI World ex-Australia Index covering large and mid-cap equities across North America, Europe, and developed Asia-Pacific.',
      vi: 'Mô phỏng chỉ số MSCI World ex-Australia gồm các doanh nghiệp vốn hóa lớn và vừa tại Bắc Mỹ, Châu Âu và Châu Á - Thái Bình Dương phát triển.',
    },
    role: { en: 'Core Global Equity', vi: 'Cốt lõi Quốc tế' },
    benchmark: 'MSCI World ex-Australia',
    holdingsCount: '~1,400',
    distributionFreq: { en: 'Quarterly', vi: 'Hàng quý' },
    currency: { en: 'Unhedged (FX exposed)', vi: 'Không phòng hộ tỷ giá' },
    riskLevel: 'high',
    regionExposure: [
      { label: 'United States', labelVi: 'Hoa Kỳ', pct: 72 },
      { label: 'Europe', labelVi: 'Châu Âu', pct: 16 },
      { label: 'Japan', labelVi: 'Nhật Bản', pct: 6 },
      { label: 'Canada & Other', labelVi: 'Canada & Khác', pct: 6 },
    ],
    sectorExposure: [
      { label: 'Technology', labelVi: 'Công nghệ', pct: 25 },
      { label: 'Financials', labelVi: 'Tài chính', pct: 16 },
      { label: 'Healthcare', labelVi: 'Y tế', pct: 12 },
      { label: 'Industrials', labelVi: 'Công nghiệp', pct: 11 },
      { label: 'Consumer & Other', labelVi: 'Tiêu dùng & Khác', pct: 36 },
    ],
    topHoldings: ['Apple', 'Microsoft', 'NVIDIA', 'Amazon', 'Meta', 'Alphabet', 'Broadcom', 'Tesla'],
    consideration: {
      en: 'Unhedged currency exposure means a strengthening AUD reduces returns in AUD terms, while a weaker AUD boosts them.',
      vi: 'Không phòng hộ tỷ giá: khi đồng AUD tăng giá mạnh so với USD, lợi nhuận quy đổi sang AUD sẽ giảm và ngược lại.',
    },
  },
  BGBL: {
    summary: {
      en: 'Low-cost challenger to VGS (0.08% vs 0.18% p.a.) providing nearly identical exposure to developed-market equities worldwide.',
      vi: 'Lựa chọn thay thế tiết kiệm phí cho VGS (0.08% so với 0.18%/năm) với danh mục cổ phiếu thị trường phát triển gần như tương đương.',
    },
    investsIn: {
      en: 'Tracks the Solactive GBS Developed Markets ex Australia Large & Mid Cap Index across ~1,300 global blue-chip leaders.',
      vi: 'Bám sát chỉ số Solactive GBS Developed Markets ex Australia, nắm giữ ~1.300 doanh nghiệp hàng đầu toàn cầu.',
    },
    role: { en: 'Core Global Equity (Low Fee)', vi: 'Cốt lõi Quốc tế (Phí thấp)' },
    benchmark: 'Solactive Developed ex-AU',
    holdingsCount: '~1,300',
    distributionFreq: { en: 'Semi-annual', vi: '6 tháng/lần' },
    currency: { en: 'Unhedged (FX exposed)', vi: 'Không phòng hộ tỷ giá' },
    riskLevel: 'high',
    regionExposure: [
      { label: 'United States', labelVi: 'Hoa Kỳ', pct: 72 },
      { label: 'Europe', labelVi: 'Châu Âu', pct: 16 },
      { label: 'Japan', labelVi: 'Nhật Bản', pct: 6 },
      { label: 'Other Developed', labelVi: 'Thị trường khác', pct: 6 },
    ],
    sectorExposure: [
      { label: 'Technology', labelVi: 'Công nghệ', pct: 25 },
      { label: 'Financials', labelVi: 'Tài chính', pct: 15 },
      { label: 'Healthcare', labelVi: 'Y tế', pct: 12 },
      { label: 'Industrials', labelVi: 'Công nghiệp', pct: 11 },
      { label: 'Consumer & Other', labelVi: 'Tiêu dùng & Khác', pct: 37 },
    ],
    topHoldings: ['Apple', 'Microsoft', 'NVIDIA', 'Amazon', 'Meta', 'Alphabet', 'Eli Lilly', 'Broadcom'],
    consideration: {
      en: 'Launched more recently than VGS, so historical return data is shorter — though long-term exposure closely mirrors VGS.',
      vi: 'Ra mắt muộn hơn VGS nên dữ liệu lịch sử ngắn hơn (chưa đủ 5–10 năm), nhưng cơ cấu danh mục dài hạn gần giống VGS.',
    },
  },
  IVV: {
    summary: {
      en: 'Ultra-low-fee (0.04% p.a.) Australian-domiciled access to the S&P 500 — 500 leading large-cap US companies.',
      vi: 'Cách đầu tư tiết kiệm phí bậc nhất (0.04%/năm) vào chỉ số S&P 500 ngay tại sàn ASX — 500 doanh nghiệp hàng đầu nước Mỹ.',
    },
    investsIn: {
      en: 'Tracks the S&P 500 Index spanning US technology, healthcare, financials, consumer brands, and global multinational giants.',
      vi: 'Mô phỏng chỉ số S&P 500 bao phủ các tập đoàn đa quốc gia lớn nhất của Mỹ thuộc lĩnh vực công nghệ, y tế, tài chính và tiêu dùng.',
    },
    role: { en: 'Core US Growth', vi: 'Tăng trưởng Cốt lõi Mỹ' },
    benchmark: 'S&P 500 Index (AUD)',
    holdingsCount: '500',
    distributionFreq: { en: 'Quarterly', vi: 'Hàng quý' },
    currency: { en: 'Unhedged (USD/AUD)', vi: 'Không phòng hộ USD/AUD' },
    riskLevel: 'high',
    regionExposure: [{ label: 'United States', labelVi: 'Hoa Kỳ', pct: 100 }],
    sectorExposure: [
      { label: 'Technology', labelVi: 'Công nghệ', pct: 32 },
      { label: 'Financials', labelVi: 'Tài chính', pct: 13 },
      { label: 'Healthcare', labelVi: 'Y tế', pct: 11 },
      { label: 'Consumer Disc.', labelVi: 'Tiêu dùng tùy chọn', pct: 11 },
      { label: 'Comm. & Other', labelVi: 'Truyền thông & Khác', pct: 33 },
    ],
    topHoldings: ['Apple', 'Microsoft', 'NVIDIA', 'Amazon', 'Meta', 'Alphabet', 'Berkshire', 'Broadcom'],
    consideration: {
      en: 'Single-country exposure (100% US) and unhedged to AUD/USD; historically strong returns with low dividend yield (~1%).',
      vi: 'Tập trung hoàn toàn vào thị trường Mỹ và không phòng hộ tỷ giá; lợi nhuận lịch sử ấn tượng nhưng tỷ suất cổ tức thấp (~1%).',
    },
  },
  NDQ: {
    summary: {
      en: 'High-growth innovation ETF tracking the Nasdaq-100 — dominated by global software, semiconductor, AI, and digital platforms.',
      vi: 'Quỹ ETF tăng trưởng mạnh bám sát chỉ số Nasdaq-100, quy tụ các tập đoàn công nghệ, AI, bán dẫn và nền tảng số dẫn đầu thế giới.',
    },
    investsIn: {
      en: 'Invests in the 100 largest non-financial companies listed on the Nasdaq Stock Market, tilted strongly toward mega-cap tech.',
      vi: 'Đầu tư vào 100 công ty phi tài chính lớn nhất niêm yết trên sàn Nasdaq với tỷ trọng rất cao ở nhóm công nghệ vốn hóa siêu lớn.',
    },
    role: { en: 'Satellite Tech Growth', vi: 'Vệ tinh Tăng trưởng Công nghệ' },
    benchmark: 'Nasdaq-100 Index (AUD)',
    holdingsCount: '100',
    distributionFreq: { en: 'Semi-annual', vi: '6 tháng/lần' },
    currency: { en: 'Unhedged (USD/AUD)', vi: 'Không phòng hộ USD/AUD' },
    riskLevel: 'very_high',
    regionExposure: [{ label: 'United States', labelVi: 'Hoa Kỳ', pct: 97 }, { label: 'Other', labelVi: 'Quốc tế khác', pct: 3 }],
    sectorExposure: [
      { label: 'Technology', labelVi: 'Công nghệ', pct: 52 },
      { label: 'Comm. Services', labelVi: 'Truyền thông', pct: 16 },
      { label: 'Consumer Disc.', labelVi: 'Tiêu dùng tùy chọn', pct: 14 },
      { label: 'Healthcare', labelVi: 'Y tế', pct: 6 },
      { label: 'Consumer & Other', labelVi: 'Khác', pct: 12 },
    ],
    topHoldings: ['Apple', 'Microsoft', 'NVIDIA', 'Broadcom', 'Amazon', 'Meta', 'Costco', 'Tesla'],
    consideration: {
      en: 'Higher fee (0.48%) and sharper drawdowns during tech downturns; best sized as a growth satellite rather than a full core.',
      vi: 'Phí quản lý cao hơn (0.48%) và biên độ sụt giảm mạnh hơn khi thị trường công nghệ điều chỉnh; phù hợp làm phần vệ tinh tăng trưởng.',
    },
  },
  QUAL: {
    summary: {
      en: 'Factor-based global ETF filtering for profitable, resilient “quality” companies with high return on equity and low debt.',
      vi: 'Quỹ ETF quốc tế theo yếu tố Chất lượng (Quality), lọc chọn các doanh nghiệp có ROE cao, lợi nhuận ổn định và nợ vay thấp.',
    },
    investsIn: {
      en: 'Tracks the MSCI World ex-Australia Quality Index (~300 global companies ranked by earnings stability, profitability, and balance sheet strength).',
      vi: 'Mô phỏng chỉ số MSCI World ex-Australia Quality (~300 công ty toàn cầu có bảng cân đối tài chính lành mạnh và biên lợi nhuận bền vững).',
    },
    role: { en: 'Global Quality Core/Tilt', vi: 'Nghiêng về Chất lượng Toàn cầu' },
    benchmark: 'MSCI World ex-AU Quality',
    holdingsCount: '~300',
    distributionFreq: { en: 'Annual', vi: 'Hàng năm' },
    currency: { en: 'Unhedged (FX exposed)', vi: 'Không phòng hộ tỷ giá' },
    riskLevel: 'high',
    regionExposure: [
      { label: 'United States', labelVi: 'Hoa Kỳ', pct: 76 },
      { label: 'Switzerland', labelVi: 'Thụy Sĩ', pct: 7 },
      { label: 'Europe', labelVi: 'Châu Âu khác', pct: 12 },
      { label: 'Asia-Pacific', labelVi: 'Châu Á - TBD', pct: 5 },
    ],
    sectorExposure: [
      { label: 'Technology', labelVi: 'Công nghệ', pct: 33 },
      { label: 'Healthcare', labelVi: 'Y tế', pct: 18 },
      { label: 'Industrials', labelVi: 'Công nghiệp', pct: 14 },
      { label: 'Financials', labelVi: 'Tài chính', pct: 10 },
      { label: 'Other', labelVi: 'Khác', pct: 25 },
    ],
    topHoldings: ['NVIDIA', 'Microsoft', 'Apple', 'Meta', 'Visa', 'Eli Lilly', 'ASML', 'Costco'],
    consideration: {
      en: 'Higher fee (0.40%) than broad market ETFs (VGS/BGBL) and significant overlap with mega-cap US tech leaders.',
      vi: 'Phí quản lý (0.40%) cao hơn các ETF thị trường rộng như VGS/BGBL và có mức trùng lặp đáng kể ở nhóm công nghệ lớn của Mỹ.',
    },
  },
  HACK: {
    summary: {
      en: 'Thematic ETF capturing global cybersecurity pure-plays protecting cloud infrastructure, enterprise networks, and AI systems.',
      vi: 'Quỹ ETF chuyên đề tập trung vào các công ty an ninh mạng toàn cầu bảo vệ hạ tầng đám mây, dữ liệu doanh nghiệp và hệ thống AI.',
    },
    investsIn: {
      en: 'Tracks the Nasdaq Consumer Technology Association Cybersecurity Index (~35–40 specialist security software and hardware leaders).',
      vi: 'Mô phỏng chỉ số an ninh mạng toàn cầu (~35–40 doanh nghiệp chuyên sâu về phần mềm, bảo mật mạng và phần cứng an ninh).',
    },
    role: { en: 'Thematic Satellite', vi: 'Vệ tinh Chuyên đề' },
    benchmark: 'Nasdaq CTA Cybersecurity',
    holdingsCount: '~35',
    distributionFreq: { en: 'Semi-annual', vi: '6 tháng/lần' },
    currency: { en: 'Unhedged (FX exposed)', vi: 'Không phòng hộ tỷ giá' },
    riskLevel: 'very_high',
    regionExposure: [
      { label: 'United States', labelVi: 'Hoa Kỳ', pct: 80 },
      { label: 'Israel', labelVi: 'Israel', pct: 10 },
      { label: 'Japan & Europe', labelVi: 'Nhật & Châu Âu', pct: 10 },
    ],
    sectorExposure: [
      { label: 'Cybersecurity Software', labelVi: 'Phần mềm bảo mật', pct: 68 },
      { label: 'Networking & Systems', labelVi: 'Mạng & Hạ tầng', pct: 22 },
      { label: 'IT Services', labelVi: 'Dịch vụ CNTT', pct: 10 },
    ],
    topHoldings: ['CrowdStrike', 'Palo Alto Networks', 'Cisco', 'Fortinet', 'Broadcom', 'Zscaler', 'Okta'],
    consideration: {
      en: 'High fee (0.67% p.a.) and concentrated single-sector volatility; historical spikes should not be extrapolated linearly.',
      vi: 'Phí cao (0.67%/năm) và biến động mạnh do chỉ tập trung 1 ngành hẹp; không nên kỳ vọng tốc độ tăng nóng gần đây lặp lại mãi.',
    },
  },
  DHHF: {
    summary: {
      en: 'Simple 100% equities “all-in-one” ETF combining Australian, US, developed international, and emerging markets in one ticket.',
      vi: 'Quỹ ETF “tất cả trong một” 100% cổ phiếu, tự động phân bổ vào Úc, Mỹ, các nước phát triển và thị trường mới nổi chỉ qua một mã.',
    },
    investsIn: {
      en: 'Holds a blended portfolio of low-cost underlying equity ETFs targeting ~37% Australia and ~63% global shares (developed + emerging).',
      vi: 'Đầu tư qua rổ các quỹ ETF cổ phiếu chi phí thấp với mục tiêu ~37% cổ phiếu Úc và ~63% cổ phiếu quốc tế (gồm cả thị trường mới nổi).',
    },
    role: { en: 'All-in-One Portfolio', vi: 'Danh mục Trọn gói' },
    benchmark: 'Internal 100% Equity Mix',
    holdingsCount: '~8,000+',
    distributionFreq: { en: 'Quarterly', vi: 'Hàng quý' },
    currency: { en: 'Mostly Unhedged', vi: 'Phần lớn không phòng hộ' },
    riskLevel: 'high',
    regionExposure: [
      { label: 'United States', labelVi: 'Hoa Kỳ', pct: 40 },
      { label: 'Australia', labelVi: 'Úc', pct: 37 },
      { label: 'Europe & Japan', labelVi: 'Châu Âu & Nhật Bản', pct: 16 },
      { label: 'Emerging Markets', labelVi: 'Thị trường mới nổi', pct: 7 },
    ],
    sectorExposure: [
      { label: 'Financials', labelVi: 'Tài chính', pct: 23 },
      { label: 'Technology', labelVi: 'Công nghệ', pct: 17 },
      { label: 'Materials', labelVi: 'Nguyên vật liệu', pct: 11 },
      { label: 'Healthcare', labelVi: 'Y tế', pct: 10 },
      { label: 'Industrials & Other', labelVi: 'Công nghiệp & Khác', pct: 39 },
    ],
    topHoldings: ['A200 (AU)', 'VTI (US)', 'SPDW (Dev ex-US)', 'SPEM (Emerging)'],
    consideration: {
      en: 'Auto-rebalances with 0% bonds — ideal for hands-off investors with a 7–10+ year horizon who can ride out equity volatility.',
      vi: 'Tự động tái cân bằng và không nắm giữ trái phiếu — phù hợp nhà đầu tư bận rộn có tầm nhìn 7–10+ năm.',
    },
  },
  VDHG: {
    summary: {
      en: 'Vanguard’s flagship “all-in-one” diversified fund blending ~90% global & Australian equities with ~10% defensive bonds and cash.',
      vi: 'Quỹ đa tài sản “tất cả trong một” nổi tiếng của Vanguard, kết hợp ~90% cổ phiếu toàn cầu/Úc và ~10% trái phiếu/tiền mặt phòng thủ.',
    },
    investsIn: {
      en: 'Wraps seven Vanguard wholesale index funds (AU, International, Hedged Intl, Emerging Markets, Small Caps, Global & AU Bonds).',
      vi: 'Đầu tư qua 7 quỹ chỉ số gốc của Vanguard gồm cổ phiếu Úc, quốc tế, có phòng hộ tỷ giá, vốn hóa nhỏ, mới nổi và trái phiếu.',
    },
    role: { en: 'All-in-One High Growth', vi: 'Trọn gói Tăng trưởng Cao' },
    benchmark: '90% Growth / 10% Defensive',
    holdingsCount: '~16,000+',
    distributionFreq: { en: 'Quarterly', vi: 'Hàng quý' },
    currency: { en: 'Partially Hedged', vi: 'Phòng hộ một phần' },
    riskLevel: 'high',
    regionExposure: [
      { label: 'Australia (incl. Bonds)', labelVi: 'Úc (gồm trái phiếu)', pct: 40 },
      { label: 'United States', labelVi: 'Hoa Kỳ', pct: 36 },
      { label: 'Europe & Japan', labelVi: 'Châu Âu & Nhật', pct: 18 },
      { label: 'Emerging Markets', labelVi: 'Thị trường mới nổi', pct: 6 },
    ],
    sectorExposure: [
      { label: 'Global & US Equities', labelVi: 'Cổ phiếu Quốc tế', pct: 54 },
      { label: 'Australian Equities', labelVi: 'Cổ phiếu Úc', pct: 36 },
      { label: 'Bonds & Cash', labelVi: 'Trái phiếu & Tiền mặt', pct: 10 },
    ],
    topHoldings: ['VAS (AU)', 'VGS / VGAD (Intl)', 'VGE (EM)', 'VISM (Small)', 'VAF / VBND (Bonds)'],
    consideration: {
      en: 'Smoother ride than 100% equity funds thanks to the 10% defensive buffer, though MER (0.27%) and tax distributions tend to be slightly higher.',
      vi: 'Biến động êm hơn các quỹ 100% cổ phiếu nhờ 10% trái phiếu đệm, nhưng phí (0.27%) và cổ tức chịu thuế thường nhỉnh hơn.',
    },
  },
  GOLD: {
    summary: {
      en: 'Physically backed gold bullion ETF traded directly in AUD on the ASX, designed as an inflation and geopolitical portfolio hedge.',
      vi: 'Quỹ ETF vàng vật chất giao dịch bằng AUD trực tiếp trên ASX, đóng vai trò phòng ngừa lạm phát và rủi ro địa chính trị.',
    },
    investsIn: {
      en: 'Each unit represents an entitlement to physical LBMA-accredited gold bars stored securely in London bank vaults.',
      vi: 'Mỗi chứng chỉ quỹ đại diện cho lượng vàng miếng vật chất đạt chuẩn quốc tế LBMA được lưu giữ tại kho hầm ngân hàng ở London.',
    },
    role: { en: 'Defensive Hedge / Commodity', vi: 'Phòng thủ / Hàng hóa' },
    benchmark: 'LBMA Gold Price (AUD)',
    holdingsCount: 'Physical Gold',
    distributionFreq: { en: 'None (Growth only)', vi: 'Không trả cổ tức' },
    currency: { en: 'Unhedged (USD/AUD)', vi: 'Không phòng hộ USD/AUD' },
    riskLevel: 'moderate',
    regionExposure: [{ label: 'Physical Bullion', labelVi: 'Vàng vật chất', pct: 100 }],
    sectorExposure: [{ label: 'Precious Metals', labelVi: 'Kim loại quý', pct: 100 }],
    topHoldings: ['Physical Gold Bullion (LBMA Good Delivery Bars)'],
    consideration: {
      en: 'Produces zero dividend income and can go through multi-year flat or drawdown periods; typically used as a 5–10% diversifier.',
      vi: 'Không sinh cổ tức và có thể đi ngang hoặc giảm sâu qua nhiều năm; thường chỉ nên chiếm tỷ trọng 5–10% để đa dạng hóa.',
    },
  },
  CBA: {
    summary: {
      en: 'Australia’s largest bank and ASX heavyweight, anchored by retail mortgages, business banking, and a long history of fully franked dividends.',
      vi: 'Ngân hàng lớn nhất nước Úc và cổ phiếu trụ cột của ASX, nổi bật với mảng tín dụng bán lẻ và lịch sử trả cổ tức đều đặn (fully franked).',
    },
    investsIn: {
      en: 'Single ASX company operating across Australian and New Zealand retail, institutional, and business banking services.',
      vi: 'Cổ phiếu doanh nghiệp đơn lẻ hoạt động chủ yếu ở mảng ngân hàng bán lẻ, doanh nghiệp và định chế tại Úc và New Zealand.',
    },
    role: { en: 'Blue-Chip Income Stock', vi: 'Cổ phiếu Trụ cột Cổ tức' },
    benchmark: 'ASX Listed Bank',
    holdingsCount: '1 stock',
    distributionFreq: { en: 'Semi-annual', vi: '6 tháng/lần' },
    currency: { en: 'AUD (Domestic)', vi: 'AUD (Nội địa)' },
    riskLevel: 'high',
    regionExposure: [{ label: 'Australia & NZ', labelVi: 'Úc & New Zealand', pct: 100 }],
    sectorExposure: [{ label: 'Banking & Financials', labelVi: 'Ngân hàng & Tài chính', pct: 100 }],
    topHoldings: ['Retail Banking', 'Business Banking', 'Institutional Banking', 'ASB (New Zealand)'],
    consideration: {
      en: 'Single-stock concentration risk and sensitivity to Australian housing, net interest margins, and credit cycles.',
      vi: 'Rủi ro tập trung của cổ phiếu đơn lẻ, chịu ảnh hưởng trực tiếp bởi thị trường nhà ở Úc, lãi suất và chu kỳ tín dụng.',
    },
  },
  BHP: {
    summary: {
      en: 'One of the world’s largest diversified mining companies with Tier-1 iron ore, copper, metallurgical coal, and potash assets.',
      vi: 'Một trong những tập đoàn khai khoáng đa dạng lớn nhất thế giới, sở hữu mỏ quặng sắt, đồng, than luyện kim và kali hàng đầu.',
    },
    investsIn: {
      en: 'Single global resources company generating revenues tied closely to industrial demand, China infrastructure, and global electrification.',
      vi: 'Cổ phiếu đơn lẻ ngành tài nguyên toàn cầu, doanh thu phụ thuộc lớn vào nhu cầu công nghiệp, hạ tầng và xu hướng điện khí hóa.',
    },
    role: { en: 'Blue-Chip Resources Stock', vi: 'Cổ phiếu Tài nguyên Lớn' },
    benchmark: 'ASX Listed Miner',
    holdingsCount: '1 stock',
    distributionFreq: { en: 'Semi-annual', vi: '6 tháng/lần' },
    currency: { en: 'AUD (USD revenue)', vi: 'AUD (Doanh thu USD)' },
    riskLevel: 'very_high',
    regionExposure: [
      { label: 'Australia', labelVi: 'Úc', pct: 68 },
      { label: 'Americas (Copper/Potash)', labelVi: 'Châu Mỹ', pct: 32 },
    ],
    sectorExposure: [
      { label: 'Iron Ore', labelVi: 'Quặng sắt', pct: 50 },
      { label: 'Copper', labelVi: 'Đồng', pct: 32 },
      { label: 'Coal & Other', labelVi: 'Than & Khoáng sản khác', pct: 18 },
    ],
    topHoldings: ['WA Iron Ore', 'Escondida (Copper)', 'Olympic Dam', 'Jansen (Potash)'],
    consideration: {
      en: 'Dividends and share price are highly cyclical and swing with global commodity prices.',
      vi: 'Giá cổ phiếu và mức cổ tức mang tính chu kỳ rất cao, biến động mạnh theo giá hàng hóa và quặng sắt thế giới.',
    },
  },
  CSL: {
    summary: {
      en: 'Global biotechnology leader specializing in plasma-derived therapies, rare disease medicines, and seasonal influenza vaccines.',
      vi: 'Tập đoàn công nghệ sinh học hàng đầu thế giới chuyên về liệu pháp huyết tương, thuốc bệnh hiếm và vắc-xin cúm.',
    },
    investsIn: {
      en: 'Single global healthcare company earning the majority of its revenue offshore across the US, Europe, and Asia.',
      vi: 'Cổ phiếu đơn lẻ ngành y tế toàn cầu với phần lớn doanh thu đến từ thị trường Mỹ, Châu Âu và Châu Á.',
    },
    role: { en: 'Blue-Chip Healthcare Stock', vi: 'Cổ phiếu Y tế Toàn cầu' },
    benchmark: 'ASX Listed Biotech',
    holdingsCount: '1 stock',
    distributionFreq: { en: 'Semi-annual', vi: '6 tháng/lần' },
    currency: { en: 'AUD (Global revenue)', vi: 'AUD (Doanh thu toàn cầu)' },
    riskLevel: 'high',
    regionExposure: [
      { label: 'North America', labelVi: 'Bắc Mỹ', pct: 52 },
      { label: 'Europe', labelVi: 'Châu Âu', pct: 28 },
      { label: 'Australia & Asia', labelVi: 'Úc & Châu Á', pct: 20 },
    ],
    sectorExposure: [
      { label: 'CSL Behring (Plasma)', labelVi: 'Huyết tương (Behring)', pct: 75 },
      { label: 'CSL Seqirus (Vaccines)', labelVi: 'Vắc-xin (Seqirus)', pct: 13 },
      { label: 'CSL Vifor (Renal/Iron)', labelVi: 'Điều trị thận/sắt (Vifor)', pct: 12 },
    ],
    topHoldings: ['CSL Behring', 'CSL Seqirus', 'CSL Vifor'],
    consideration: {
      en: 'Lower dividend yield than banks; long-term performance relies heavily on R&D execution, margins, and regulatory approvals.',
      vi: 'Tỷ suất cổ tức thấp hơn nhóm ngân hàng; tăng trưởng phụ thuộc vào hiệu quả R&D, biên lợi nhuận và phê duyệt y khoa.',
    },
  },
  WES: {
    summary: {
      en: 'Iconic Australian diversified conglomerate best known for Bunnings Warehouse, Kmart Group, Officeworks, and chemicals/health.',
      vi: 'Tập đoàn đa ngành biểu tượng của Úc, sở hữu chuỗi Bunnings Warehouse, Kmart Group, Officeworks cùng mảng hóa chất và y tế.',
    },
    investsIn: {
      en: 'Single ASX blue-chip operating high-margin retail franchises and essential industrial businesses across Australia and NZ.',
      vi: 'Cổ phiếu trụ cột Úc vận hành các chuỗi bán lẻ có thị phần thống trị và mảng công nghiệp thiết yếu tại Úc và New Zealand.',
    },
    role: { en: 'Blue-Chip Consumer Core', vi: 'Cổ phiếu Tiêu dùng Trụ cột' },
    benchmark: 'ASX Listed Conglomerate',
    holdingsCount: '1 stock',
    distributionFreq: { en: 'Semi-annual', vi: '6 tháng/lần' },
    currency: { en: 'AUD (Domestic)', vi: 'AUD (Nội địa)' },
    riskLevel: 'high',
    regionExposure: [{ label: 'Australia & NZ', labelVi: 'Úc & New Zealand', pct: 100 }],
    sectorExposure: [
      { label: 'Bunnings (Hardware)', labelVi: 'Bunnings (Vật liệu)', pct: 58 },
      { label: 'Kmart Group', labelVi: 'Kmart Group (Bán lẻ)', pct: 24 },
      { label: 'Chemicals, Health & Other', labelVi: 'Hóa chất, Y tế & Khác', pct: 18 },
    ],
    topHoldings: ['Bunnings Warehouse', 'Kmart & Target', 'Officeworks', 'WesCEF', 'Priceline Health'],
    consideration: {
      en: 'Valued as a resilient Australian retail leader, yet sensitive to domestic consumer spending, inflation, and housing renovations.',
      vi: 'Được đánh giá cao nhờ chất lượng quản trị tốt, nhưng vẫn nhạy cảm với sức mua tiêu dùng nội địa và lạm phát Úc.',
    },
  },
  MQG: {
    summary: {
      en: 'Global asset manager and investment bank headquartered in Sydney, with deep leadership in infrastructure, energy transition, and markets.',
      vi: 'Tập đoàn quản lý tài sản và ngân hàng đầu tư toàn cầu trụ sở tại Sydney, dẫn đầu về hạ tầng, năng lượng sạch và thị trường tài chính.',
    },
    investsIn: {
      en: 'Single diversified financial group deriving ~65% of earnings internationally across infrastructure funds, commodities, and advisory.',
      vi: 'Cổ phiếu tài chính đa quốc gia với khoảng ~65% lợi nhuận đến từ thị trường nước ngoài qua quỹ hạ tầng, hàng hóa và tư vấn.',
    },
    role: { en: 'Global Financial Growth', vi: 'Tài chính Tăng trưởng Toàn cầu' },
    benchmark: 'ASX Listed Financial',
    holdingsCount: '1 stock',
    distributionFreq: { en: 'Semi-annual', vi: '6 tháng/lần' },
    currency: { en: 'AUD (Global earnings)', vi: 'AUD (Thu nhập toàn cầu)' },
    riskLevel: 'very_high',
    regionExposure: [
      { label: 'Americas', labelVi: 'Châu Mỹ', pct: 36 },
      { label: 'Australia', labelVi: 'Úc', pct: 33 },
      { label: 'EMEA & Asia', labelVi: 'Châu Âu & Châu Á', pct: 31 },
    ],
    sectorExposure: [
      { label: 'Asset Management', labelVi: 'Quản lý tài sản', pct: 35 },
      { label: 'Commodities & Markets', labelVi: 'Hàng hóa & Thị trường', pct: 38 },
      { label: 'Banking & Financial', labelVi: 'Ngân hàng bán lẻ', pct: 27 },
    ],
    topHoldings: ['Macquarie Asset Mgmt', 'Commodities & Global Markets', 'Banking & Financial Services', 'Macquarie Capital'],
    consideration: {
      en: 'More volatile than domestic retail banks because earnings swing with global dealmaking, interest rates, and energy volatility.',
      vi: 'Biến động mạnh hơn các ngân hàng bán lẻ nội địa do lợi nhuận gắn liền với thị trường vốn toàn cầu và giao dịch hàng hóa.',
    },
  },
}
