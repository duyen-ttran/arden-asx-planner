import type { MarketExchange } from '@/types/finance'
import type { LocalizedText } from '@/data/assetInsights'

export interface BrokerSuggestion {
  id: string
  name: string
  initials: string
  tagline: LocalizedText
  description: LocalizedText
  highlight: LocalizedText
  url: string
}

export const MARKET_BROKERS: Record<MarketExchange, BrokerSuggestion[]> = {
  ASX: [
    {
      id: 'cmc-invest',
      name: 'CMC Invest',
      initials: 'CM',
      tagline: {
        en: '$0 brokerage on first buy up to $1,000 per day',
        vi: 'Miễn phí lệnh mua đầu tiên đến 1,000 AUD/ngày',
      },
      description: {
        en: 'Well-established CHESS-sponsored Australian broker offering $0 brokerage on your first daily buy order per ASX security up to $1,000.',
        vi: 'Sàn môi giới lâu đời tại Úc hỗ trợ lưu ký CHESS, miễn phí lệnh mua đầu tiên mỗi ngày dưới 1,000 AUD cho từng mã ASX.',
      },
      highlight: { en: '$0 buys ≤ $1,000', vi: '0 AUD lệnh ≤ 1,000' },
      url: 'https://www.cmcmarkets.com/en-au/stockbroking',
    },
    {
      id: 'betashares-direct',
      name: 'Betashares Direct',
      initials: 'BD',
      tagline: {
        en: 'Zero brokerage on ASX ETFs',
        vi: 'Miễn phí môi giới quỹ ETF ASX',
      },
      description: {
        en: 'Built for long-term ETF investors with automated recurring investments and no brokerage on all ASX-listed ETFs.',
        vi: 'Thiết kế cho nhà đầu tư ETF dài hạn với tính năng mua định kỳ tự động và miễn phí giao dịch mọi quỹ ETF trên ASX.',
      },
      highlight: { en: '$0 brokerage', vi: 'Phí 0 AUD' },
      url: 'https://www.betashares.com.au/direct/',
    },
    {
      id: 'pearler',
      name: 'Pearler',
      initials: 'PL',
      tagline: {
        en: 'Automated investing and CHESS sponsorship',
        vi: 'Đầu tư tự động và lưu ký CHESS',
      },
      description: {
        en: 'Popular with Australian long-term investors for target allocation automation and free buys on selected ETFs.',
        vi: 'Được ưa chuộng tại Úc nhờ tự động tái cân bằng danh mục mục tiêu và miễn phí mua với một số quỹ ETF.',
      },
      highlight: { en: 'CHESS sponsored', vi: 'Lưu ký CHESS' },
      url: 'https://pearler.com/',
    },
    {
      id: 'stake-asx',
      name: 'Stake',
      initials: 'ST',
      tagline: {
        en: 'Low-fee flat pricing for ASX and US',
        vi: 'Phí cố định thấp cho cả ASX và Mỹ',
      },
      description: {
        en: 'Clean modern interface with $3 CHESS-sponsored ASX trades up to $30,000 and access to US equities in one app.',
        vi: 'Giao diện hiện đại, phí giao dịch ASX cố định 3 AUD cho lệnh dưới 30,000 AUD và hỗ trợ chứng khoán Mỹ chung ứng dụng.',
      },
      highlight: { en: '$3 flat fee', vi: 'Phí cố định 3 AUD' },
      url: 'https://hellostake.com/au',
    },
    {
      id: 'commsec',
      name: 'CommSec',
      initials: 'CS',
      tagline: {
        en: 'Full-service broker backed by CommBank',
        vi: 'Nền tảng uy tín trực thuộc CommBank',
      },
      description: {
        en: 'Australia’s largest online broker offering deep research reports, seamless CommBank settlement, and CHESS sponsorship.',
        vi: 'Công ty môi giới trực tuyến lớn nhất Úc với báo cáo nghiên cứu chuyên sâu và liên kết trực tiếp tài khoản CommBank.',
      },
      highlight: { en: 'Major bank broker', vi: 'Ngân hàng lớn' },
      url: 'https://www.commsec.com.au/',
    },
    {
      id: 'vanguard-au',
      name: 'Vanguard Personal Investor',
      initials: 'VG',
      tagline: {
        en: '$0 brokerage on Vanguard ASX ETFs',
        vi: 'Miễn phí môi giới quỹ ETF Vanguard trên ASX',
      },
      description: {
        en: 'Direct platform from Vanguard Australia offering zero-brokerage purchases on Vanguard ETFs and managed funds with automated investing.',
        vi: 'Nền tảng trực tiếp của Vanguard Úc với phí giao dịch 0 AUD cho các quỹ ETF Vanguard và tính năng đầu tư định kỳ tự động.',
      },
      highlight: { en: '$0 Vanguard ETFs', vi: '0 AUD ETF Vanguard' },
      url: 'https://www.vanguard.com.au/personal/',
    },
    {
      id: 'selfwealth',
      name: 'Selfwealth',
      initials: 'SW',
      tagline: {
        en: 'Flat $9.50 CHESS-sponsored ASX trades',
        vi: 'Phí cố định 9.50 AUD có lưu ký CHESS',
      },
      description: {
        en: 'Simple flat-fee trading regardless of order size on ASX with full CHESS sponsorship and access to US and Hong Kong markets.',
        vi: 'Biểu phí cố định không phụ thuộc giá trị lệnh trên ASX với lưu ký CHESS, đồng thời hỗ trợ thị trường Mỹ và Hồng Kông.',
      },
      highlight: { en: '$9.50 flat fee', vi: 'Phí cố định 9.50 AUD' },
      url: 'https://www.selfwealth.com.au/',
    },
    {
      id: 'superhero',
      name: 'Superhero',
      initials: 'SH',
      tagline: {
        en: '$2 flat ASX trades with low minimums',
        vi: 'Phí cố định 2 AUD với mức đầu tư tối thiểu thấp',
      },
      description: {
        en: 'Low-cost Australian investing app offering $2 flat ASX share and ETF trades alongside US markets and superannuation.',
        vi: 'Ứng dụng đầu tư chi phí thấp tại Úc với phí giao dịch ASX cố định 2 AUD, hỗ trợ chứng khoán Mỹ và quỹ hưu trí.',
      },
      highlight: { en: '$2 flat fee', vi: 'Phí cố định 2 AUD' },
      url: 'https://www.superhero.com.au/',
    },
  ],
  US: [
    {
      id: 'ibkr',
      name: 'Interactive Brokers',
      initials: 'IB',
      tagline: {
        en: 'Lowest foreign exchange conversion spreads',
        vi: 'Chênh lệch tỷ giá quy đổi thấp hàng đầu',
      },
      description: {
        en: 'Global multi-market brokerage with institutional-grade spot FX rates, fractional US shares, and extensive ETF coverage.',
        vi: 'Sàn môi giới đa quốc gia với tỷ giá quy đổi sát thị trường, hỗ trợ mua cổ phiếu lẻ Mỹ và danh mục ETF toàn cầu.',
      },
      highlight: { en: 'Low FX spread', vi: 'Tỷ giá tối ưu' },
      url: 'https://www.interactivebrokers.com/',
    },
    {
      id: 'cmc-invest-us',
      name: 'CMC Invest',
      initials: 'CM',
      tagline: {
        en: '$0 brokerage on US stocks and ETFs',
        vi: 'Miễn phí môi giới cổ phiếu và ETF Mỹ',
      },
      description: {
        en: 'Australian-regulated broker offering $0 brokerage on US equity and ETF trades alongside ASX CHESS-sponsored investing in one account.',
        vi: 'Sàn môi giới uy tín tại Úc cung cấp phí môi giới 0 AUD cho cổ phiếu và ETF Mỹ, quản lý chung tài khoản với cổ phiếu ASX.',
      },
      highlight: { en: '$0 US brokerage', vi: 'Phí Mỹ 0 AUD' },
      url: 'https://www.cmcmarkets.com/en-au/stockbroking/international-shares',
    },
    {
      id: 'stake-us',
      name: 'Stake',
      initials: 'ST',
      tagline: {
        en: 'Simple US ETF and stock investing',
        vi: 'Đầu tư ETF và cổ phiếu Mỹ đơn giản',
      },
      description: {
        en: 'Easy access to thousands of NYSE and Nasdaq stocks and ETFs with fractional shares and clean mobile and web apps.',
        vi: 'Tiếp cận hàng nghìn mã cổ phiếu và ETF trên NYSE và Nasdaq với khả năng mua lẻ và trải nghiệm ứng dụng trực quan.',
      },
      highlight: { en: 'Fractional shares', vi: 'Hỗ trợ cổ phiếu lẻ' },
      url: 'https://hellostake.com/au',
    },
    {
      id: 'webull',
      name: 'Webull',
      initials: 'WB',
      tagline: {
        en: 'Detailed charting and order analytics',
        vi: 'Biểu đồ phân tích và công cụ đặt lệnh',
      },
      description: {
        en: 'Feature-rich desktop and mobile platform with extended US market hours, technical indicators, and competitive fees.',
        vi: 'Nền tảng máy tính và di động giàu tính năng với giao dịch ngoài giờ Mỹ, chỉ báo kỹ thuật và mức phí cạnh tranh.',
      },
      highlight: { en: 'Extended hours', vi: 'Giao dịch ngoài giờ' },
      url: 'https://www.webull.com/',
    },
    {
      id: 'moomoo',
      name: 'Moomoo',
      initials: 'MM',
      tagline: {
        en: 'Level 2 quotes and ETF screeners',
        vi: 'Dữ liệu chuyên sâu và bộ lọc ETF',
      },
      description: {
        en: 'Low-cost US equity platform offering multi-market access, fund flow trackers, and free real-time market depth.',
        vi: 'Nền tảng chứng khoán Mỹ chi phí thấp với bộ lọc ETF, theo dõi dòng tiền và dữ liệu độ sâu thị trường.',
      },
      highlight: { en: 'Deep market data', vi: 'Dữ liệu chuyên sâu' },
      url: 'https://www.moomoo.com/',
    },
    {
      id: 'schwab',
      name: 'Charles Schwab',
      initials: 'CS',
      tagline: {
        en: '$0 online US ETF commissions',
        vi: 'Miễn phí hoa hồng ETF Mỹ trực tuyến',
      },
      description: {
        en: 'Long-standing US brokerage providing commission-free online ETF trading, international accounts, and comprehensive research tools.',
        vi: 'Định chế môi giới lâu đời của Mỹ cung cấp giao dịch ETF trực tuyến miễn phí hoa hồng và công cụ nghiên cứu toàn diện.',
      },
      highlight: { en: '$0 ETF trades', vi: 'Miễn phí ETF' },
      url: 'https://www.schwab.com/',
    },
    {
      id: 'fidelity',
      name: 'Fidelity',
      initials: 'FD',
      tagline: {
        en: 'Zero-commission US ETFs and deep research',
        vi: 'Miễn phí ETF Mỹ và báo cáo phân tích sâu',
      },
      description: {
        en: 'Major global asset manager and broker offering $0 online US ETF commissions, fractional shares, and retirement planning resources.',
        vi: 'Tập đoàn quản lý tài sản lớn với phí giao dịch ETF Mỹ trực tuyến 0 USD, hỗ trợ cổ phiếu lẻ và công cụ lập kế hoạch hưu trí.',
      },
      highlight: { en: 'Zero commission', vi: 'Không phí hoa hồng' },
      url: 'https://www.fidelity.com/',
    },
  ],
  HOSE: [
    {
      id: 'ssi',
      name: 'SSI Securities',
      initials: 'SS',
      tagline: {
        en: 'Vietnam’s leading institutional brokerage',
        vi: 'Công ty chứng khoán hàng đầu Việt Nam',
      },
      description: {
        en: 'Market leader in research coverage, liquidity, and direct access to HOSE-listed stocks and SSIAM ETFs via iBoard.',
        vi: 'Đơn vị dẫn đầu về báo cáo phân tích, thanh khoản và giao dịch trực tiếp cổ phiếu HOSE cùng các quỹ ETF qua nền tảng iBoard.',
      },
      highlight: { en: 'Top research', vi: 'Phân tích hàng đầu' },
      url: 'https://www.ssi.com.vn/',
    },
    {
      id: 'tcbs',
      name: 'TCBS (Techcom Securities)',
      initials: 'TC',
      tagline: {
        en: 'Zero online trading fee on TCInvest',
        vi: 'Miễn phí giao dịch trực tuyến TCInvest',
      },
      description: {
        en: 'Digital wealth platform backed by Techcombank offering zero-fee HOSE stock and ETF trading with automated tools.',
        vi: 'Nền tảng quản lý tài sản số thuộc Techcombank, miễn phí giao dịch cổ phiếu và ETF HOSE cùng công cụ đầu tư thông minh.',
      },
      highlight: { en: 'Zero fee policy', vi: 'Miễn phí giao dịch' },
      url: 'https://www.tcbs.com.vn/',
    },
    {
      id: 'vndirect',
      name: 'VNDIRECT',
      initials: 'VN',
      tagline: {
        en: 'Wealth planning and ETF accumulation tools',
        vi: 'Công cụ hoạch định tài sản và tích sản ETF',
      },
      description: {
        en: 'Well-established Vietnamese brokerage known for beginner-friendly educational guides and recurring investment plans.',
        vi: 'Công ty chứng khoán lâu đời tại Việt Nam, nổi bật với tài liệu hướng dẫn người mới và chương trình tích sản định kỳ.',
      },
      highlight: { en: 'Accumulation tools', vi: 'Hỗ trợ tích sản' },
      url: 'https://www.vndirect.com.vn/',
    },
    {
      id: 'vps',
      name: 'VPS Securities',
      initials: 'VP',
      tagline: {
        en: 'Highest retail trading market share on HOSE',
        vi: 'Thị phần môi giới bán lẻ số 1 trên HOSE',
      },
      description: {
        en: 'Fast order execution on SmartOne with competitive retail brokerage rates and full coverage of HOSE securities.',
        vi: 'Khớp lệnh nhanh trên ứng dụng SmartOne với biểu phí cạnh tranh và bao phủ toàn bộ cổ phiếu, ETF trên sàn HOSE.',
      },
      highlight: { en: '#1 retail share', vi: 'Thị phần số 1' },
      url: 'https://www.vps.com.vn/',
    },
    {
      id: 'hsc',
      name: 'HSC Securities',
      initials: 'HS',
      tagline: {
        en: 'Institutional research and HOSE liquidity',
        vi: 'Phân tích tổ chức và thanh khoản HOSE tốt',
      },
      description: {
        en: 'One of Vietnam’s most respected brokerages serving both institutional and retail investors with strong HOSE market insights.',
        vi: 'Một trong những công ty chứng khoán uy tín nhất Việt Nam, phục vụ cả nhà đầu tư cá nhân và tổ chức với báo cáo chất lượng cao.',
      },
      highlight: { en: 'Institutional grade', vi: 'Chuẩn tổ chức' },
      url: 'https://www.hsc.com.vn/',
    },
    {
      id: 'vietcap',
      name: 'Vietcap Securities',
      initials: 'VC',
      tagline: {
        en: 'Equity research and V-Pro trading platform',
        vi: 'Phân tích cổ phiếu và nền tảng V-Pro',
      },
      description: {
        en: 'Leading Vietnamese investment bank and securities firm offering deep equity research and seamless HOSE stock and ETF execution.',
        vi: 'Công ty chứng khoán và ngân hàng đầu tư hàng đầu Việt Nam với báo cáo phân tích chuyên sâu và nền tảng giao dịch hiện đại.',
      },
      highlight: { en: 'Strong research', vi: 'Nghiên cứu chuyên sâu' },
      url: 'https://www.vietcap.com.vn/',
    },
  ],
}
