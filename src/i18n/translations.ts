import type { AppLang } from '../types';

export interface LangOption {
  code: AppLang;
  flag: string;
  label: string;
  short: string;
}

export const LANG_OPTIONS: LangOption[] = [
  { code: 'vi', flag: '🇻🇳', label: 'Tiếng Việt', short: 'VI' },
  { code: 'en', flag: '🇺🇸', label: 'English', short: 'EN' },
  { code: 'ja', flag: '🇯🇵', label: '日本語', short: 'JA' },
  { code: 'ko', flag: '🇰🇷', label: '한국어', short: 'KO' },
  { code: 'zh', flag: '🇨🇳', label: '中文', short: 'ZH' },
];

export interface UIStrings {
  splashTagline: string;
  splashLoading: string;
  navLearn: string;
  navGames: string;
  navVocab: string;
  navLeague: string;
  navProfile: string;
  level: string;
  changeColor: string;
  dark: string;
  light: string;
  unitLabel: string;
  lessonsWord: string;
  startBtn: string;
  dailyQuests: string;
  questXp: (n: number) => string;
  questLesson: string;
  questCombo: string;
  promoTitle: string;
  promoDesc: string;
  promoCta: string;
  arcadeTitle: string;
  arcadeDesc: (count: number) => string;
  playNow: string;
  backToArcade: string;
  vocabTitle: string;
  vocabMastered: (done: number, total: number) => string;
  flashcards3d: string;
  wordList: string;
  allWords: (n: number) => string;
  searchPlaceholder: string;
  tapToFlip: string;
  meaningLabel: string;
  listen: string;
  needReview: string;
  skip: string;
  masteredBtn: string;
  leagueTitle: string;
  shopTitle: string;
  shopGems: (n: number) => string;
  tabLeague: string;
  tabShop: string;
  promoZone: string;
  powerUps: string;
  vipFrames: string;
  refillHearts: string;
  streakFreeze: string;
  equipped: string;
  equipNow: string;
  unlockedPro: string;
  profileChangeName: string;
  profileSave: string;
  profileUploadPhoto: string;
  profileLoginBtn: string;
  profileLogoutBtn: string;
  profileGuest: string;
  profileSignedIn: string;
  statStreak: string;
  statXp: string;
  statMastered: string;
  statBestGame: string;
  streakDays: (n: number) => string;
  activity7d: string;
  themeSection: string;
  stylesCount: string;
  langSection: string;
  accentSection: string;
  settingsTitle: string;
  darkMode: string;
  soundFx: string;
  dailyGoal: string;
  resetProgress: string;
  proActiveTitle: string;
  proTitle: string;
  proCta: string;
  proManageCta: string;
}

const VI: UIStrings = {
  splashTagline: 'Học tiếng Anh mỗi ngày',
  splashLoading: 'Đang tải...',
  navLearn: 'Học tập',
  navGames: 'Trò chơi',
  navVocab: 'Từ vựng',
  navLeague: 'Xếp hạng',
  navProfile: 'Hồ sơ',
  level: 'Cấp',
  changeColor: 'Đổi màu',
  dark: 'Tối',
  light: 'Sáng',
  unitLabel: 'TẦNG',
  lessonsWord: 'BÀI',
  startBtn: 'HỌC NGAY',
  dailyQuests: 'Nhiệm vụ hôm nay',
  questXp: (n) => `Kiếm ${n} XP hôm nay`,
  questLesson: 'Hoàn thành 1 bài học',
  questCombo: 'Đạt chuỗi Combo ×4',
  promoTitle: '4 Trò chơi tiếng Anh',
  promoDesc: 'Đấu thẻ, Gỡ bom, Tia chớp & Lật ô 4×4!',
  promoCta: 'VÀO KHO TRÒ CHƠI',
  arcadeTitle: 'Kho Trò Chơi',
  arcadeDesc: (count) => `4 trò chơi luyện phản xạ từ ${count} từ vựng`,
  playNow: 'CHƠI NGAY',
  backToArcade: 'Kho trò chơi',
  vocabTitle: 'Kho từ vựng',
  vocabMastered: (d, t) => `Đã thuộc ${d}/${t} từ`,
  flashcards3d: 'Thẻ lật 3D',
  wordList: 'Danh sách',
  allWords: (n) => `Tất cả (${n})`,
  searchPlaceholder: 'Tìm từ vựng...',
  tapToFlip: 'CHẠM ĐỂ LẬT THẺ',
  meaningLabel: 'NGHĨA & VÍ DỤ',
  listen: 'Nghe',
  needReview: 'Cần ôn lại',
  skip: 'Bỏ qua',
  masteredBtn: 'Đã thuộc!',
  leagueTitle: 'Bảng xếp hạng',
  shopTitle: 'Cửa hàng',
  shopGems: (n) => `${n} Kim cương`,
  tabLeague: 'Xếp hạng',
  tabShop: 'Cửa hàng',
  promoZone: 'Vùng thăng hạng',
  powerUps: 'Vật phẩm hỗ trợ',
  vipFrames: 'Khung Avatar VIP',
  refillHearts: 'Hồi đầy 5 Tim',
  streakFreeze: 'Đóng băng Streak',
  equipped: 'Đang đeo',
  equipNow: 'Đeo ngay',
  unlockedPro: 'Miễn phí PRO',
  profileChangeName: 'Đổi tên',
  profileSave: 'Lưu',
  profileUploadPhoto: 'Đổi ảnh đại diện',
  profileLoginBtn: 'Đăng nhập / Đăng ký',
  profileLogoutBtn: 'Đăng xuất',
  profileGuest: 'Khách',
  profileSignedIn: 'Tài khoản',
  statStreak: 'Chuỗi ngày',
  statXp: 'Tổng XP',
  statMastered: 'Từ đã thuộc',
  statBestGame: 'Kỷ lục game',
  streakDays: (n) => `${n} ngày`,
  activity7d: 'Hoạt động 7 ngày',
  themeSection: 'Màu giao diện',
  stylesCount: '6 màu',
  langSection: 'Ngôn ngữ hiển thị',
  accentSection: 'Giọng đọc tiếng Anh',
  settingsTitle: 'Cài đặt',
  darkMode: 'Chế độ tối',
  soundFx: 'Âm thanh hiệu ứng',
  dailyGoal: 'Mục tiêu mỗi ngày',
  resetProgress: 'Đặt lại tiến trình',
  proActiveTitle: 'Đang dùng LingoLee Pro',
  proTitle: 'Tim ∞ · ×2 XP · Khung VIP',
  proCta: 'KÍCH HOẠT PRO',
  proManageCta: 'QUẢN LÝ PRO',
};

const EN: UIStrings = {
  splashTagline: 'Learn English through play · Every day',
  splashLoading: 'Loading 450 words & 4 arcade games...',
  navLearn: 'Learn',
  navGames: 'Games',
  navVocab: 'Vocab',
  navLeague: 'League',
  navProfile: 'Profile',
  level: 'Lv.',
  changeColor: 'Theme',
  dark: 'Dark',
  light: 'Light',
  unitLabel: 'UNIT',
  lessonsWord: 'LESSONS',
  startBtn: 'START!',
  dailyQuests: 'Daily Quests',
  questXp: (n) => `Earn ${n} XP today`,
  questLesson: 'Complete 1 lesson',
  questCombo: 'Hit a ×4 Combo streak',
  promoTitle: '4 English Mini-Games',
  promoDesc: 'Speed Match, Word Bomb, Quiz & 4×4 Memory!',
  promoCta: 'OPEN ARCADE',
  arcadeTitle: 'Game Arcade',
  arcadeDesc: (count) => `4 fast-paced mini-games powered by ${count} curated English words!`,
  playNow: 'PLAY NOW',
  backToArcade: 'Game Arcade',
  vocabTitle: 'Vocabulary Hub',
  vocabMastered: (d, t) => `Mastered ${d}/${t} practical words`,
  flashcards3d: '3D Cards',
  wordList: 'Word List',
  allWords: (n) => `All (${n})`,
  searchPlaceholder: 'Search English word or meaning...',
  tapToFlip: 'TAP TO FLIP CARD',
  meaningLabel: 'MEANING & EXAMPLE',
  listen: 'Listen',
  needReview: 'Review',
  skip: 'Skip',
  masteredBtn: 'Mastered!',
  leagueTitle: 'Leaderboard',
  shopTitle: 'Shop',
  shopGems: (n) => `You have ${n} Gems`,
  tabLeague: 'League',
  tabShop: 'Shop',
  promoZone: 'Promotion Zone',
  powerUps: 'Power-Ups',
  vipFrames: 'VIP Avatar Frames',
  refillHearts: 'Refill 5 Hearts',
  streakFreeze: 'Streak Freeze',
  equipped: 'Equipped',
  equipNow: 'Equip',
  unlockedPro: 'Free w/ PRO',
  profileChangeName: 'Rename',
  profileSave: 'Save',
  profileUploadPhoto: 'Upload Photo',
  profileLoginBtn: 'Sign In / Sign Up',
  profileLogoutBtn: 'Sign Out',
  profileGuest: 'Guest mode (local only)',
  profileSignedIn: 'Signed-in account',
  statStreak: 'Day Streak',
  statXp: 'Total XP',
  statMastered: 'Words Mastered',
  statBestGame: 'Best Game Score',
  streakDays: (n) => `${n} days`,
  activity7d: '7-Day Activity',
  themeSection: 'Interface Theme',
  stylesCount: '6 styles',
  langSection: 'Display Language',
  accentSection: 'English Voice Accent',
  settingsTitle: 'Settings',
  darkMode: 'Dark Mode',
  soundFx: 'Game Sound Effects',
  dailyGoal: 'Daily XP Goal',
  resetProgress: 'Reset Learning Progress',
  proActiveTitle: 'LingoLee Pro is Active!',
  proTitle: 'Unlimited Hearts ∞ · 2× XP · All Frames',
  proCta: 'TRY / ACTIVATE PRO',
  proManageCta: 'MANAGE PRO',
};

const JA: UIStrings = {
  splashTagline: 'ゲーム感覚で毎日楽しく英語学習',
  splashLoading: '450単語と4つのミニゲームを準備中...',
  navLearn: '学習',
  navGames: 'ゲーム',
  navVocab: '単語帳',
  navLeague: 'ランク',
  navProfile: 'マイページ',
  level: 'Lv.',
  changeColor: 'テーマ色',
  dark: 'ダーク',
  light: 'ライト',
  unitLabel: 'ユニット',
  lessonsWord: 'レッスン',
  startBtn: 'スタート!',
  dailyQuests: '今日のミッション',
  questXp: (n) => `今日 ${n} XP 獲得する`,
  questLesson: 'レッスンを1つ完了する',
  questCombo: 'コンボ ×4 を達成する',
  promoTitle: '4つの英語ミニゲーム',
  promoDesc: 'スピードマッチ・爆弾解除・クイズ・神経衰弱！',
  promoCta: 'ゲーム一覧へ',
  arcadeTitle: 'ゲームセンター',
  arcadeDesc: (count) => `全${count}単語から出題！遊びながらXPとダイヤを獲得！`,
  playNow: '今すぐプレイ',
  backToArcade: 'ゲーム一覧',
  vocabTitle: '単語ライブラリ',
  vocabMastered: (d, t) => `習得済み ${d}/${t} 単語`,
  flashcards3d: '3Dカード',
  wordList: '一覧表示',
  allWords: (n) => `すべて (${n})`,
  searchPlaceholder: '英単語や意味を検索...',
  tapToFlip: 'タップしてめくる',
  meaningLabel: '意味と例文',
  listen: '発音',
  needReview: '復習する',
  skip: '次へ',
  masteredBtn: '覚えた!',
  leagueTitle: 'ランキング',
  shopTitle: 'ショップ',
  shopGems: (n) => `所持ダイヤ: ${n}`,
  tabLeague: 'ランク',
  tabShop: 'ショップ',
  promoZone: '昇格ゾーン',
  powerUps: 'サポートアイテム',
  vipFrames: 'VIPアバター枠',
  refillHearts: 'ハート全回復',
  streakFreeze: '連続記録フリーズ',
  equipped: '装備中',
  equipNow: '装備する',
  unlockedPro: 'PRO特典',
  profileChangeName: '名前変更',
  profileSave: '保存',
  profileUploadPhoto: '写真を変更',
  profileLoginBtn: 'ログイン / 新規登録',
  profileLogoutBtn: 'ログアウト',
  profileGuest: 'ゲストモード',
  profileSignedIn: 'ログイン中',
  statStreak: '連続学習',
  statXp: '合計XP',
  statMastered: '覚えた単語',
  statBestGame: '最高スコア',
  streakDays: (n) => `${n}日`,
  activity7d: '過去7日間の学習',
  themeSection: 'カラーテーマ',
  stylesCount: '6種類',
  langSection: '表示言語',
  accentSection: '英語アクセント',
  settingsTitle: '設定',
  darkMode: 'ダークモード',
  soundFx: '効果音',
  dailyGoal: '1日の目標XP',
  resetProgress: '進捗をリセット',
  proActiveTitle: 'LingoLee Pro 利用中！',
  proTitle: 'ハート無制限 ∞・XP 2倍・全枠解放',
  proCta: 'PROを試す / 有効化',
  proManageCta: 'PROプラン管理',
};

const KO: UIStrings = {
  splashTagline: '게임처럼 매일 즐겁게 배우는 영어',
  splashLoading: '450개 영단어와 4가지 미니게임 준비 중...',
  navLearn: '학습',
  navGames: '게임',
  navVocab: '단어장',
  navLeague: '랭킹',
  navProfile: '프로필',
  level: '레벨',
  changeColor: '테마 색상',
  dark: '다크',
  light: '라이트',
  unitLabel: '유닛',
  lessonsWord: '레슨',
  startBtn: '시작!',
  dailyQuests: '오늘의 미션',
  questXp: (n) => `오늘 ${n} XP 획득하기`,
  questLesson: '레슨 1개 완료하기',
  questCombo: '콤보 ×4 달성하기',
  promoTitle: '4가지 영어 미니게임',
  promoDesc: '스피드 매치, 폭탄 해체, 퀴즈, 4×4 기억력 게임!',
  promoCta: '게임 아케이드',
  arcadeTitle: '게임 아케이드',
  arcadeDesc: (count) => `총 ${count}개 영단어로 즐기는 4가지 미니게임!`,
  playNow: '지금 플레이',
  backToArcade: '게임 목록',
  vocabTitle: '단어 라이브러리',
  vocabMastered: (d, t) => `암기 완료 ${d}/${t} 단어`,
  flashcards3d: '3D 카드',
  wordList: '단어 목록',
  allWords: (n) => `전체 (${n})`,
  searchPlaceholder: '영단어 또는 뜻 검색...',
  tapToFlip: '탭하여 뒤집기',
  meaningLabel: '뜻 & 예문',
  listen: '듣기',
  needReview: '복습 필요',
  skip: '건너뛰기',
  masteredBtn: '외웠어요!',
  leagueTitle: '주간 랭킹',
  shopTitle: '상점',
  shopGems: (n) => `보유 보석: ${n}개`,
  tabLeague: '랭킹',
  tabShop: '상점',
  promoZone: '승급 구간',
  powerUps: '지원 아이템',
  vipFrames: 'VIP 아바타 프레임',
  refillHearts: '하트 5개 충전',
  streakFreeze: '연속 학습 보호',
  equipped: '장착 중',
  equipNow: '장착하기',
  unlockedPro: 'PRO 무료',
  profileChangeName: '이름 변경',
  profileSave: '저장',
  profileUploadPhoto: '사진 업로드',
  profileLoginBtn: '로그인 / 회원가입',
  profileLogoutBtn: '로그아웃',
  profileGuest: '게스트 모드',
  profileSignedIn: '로그인된 계정',
  statStreak: '연속 학습',
  statXp: '총 XP',
  statMastered: '외운 단어',
  statBestGame: '최고 게임 점수',
  streakDays: (n) => `${n}일`,
  activity7d: '최근 7일 활동',
  themeSection: '인터페이스 색상',
  stylesCount: '6가지 스타일',
  langSection: '표시 언어',
  accentSection: '영어 발음 억양',
  settingsTitle: '설정',
  darkMode: '다크 모드',
  soundFx: '게임 효과음',
  dailyGoal: '일일 목표 XP',
  resetProgress: '학습 기록 초기화',
  proActiveTitle: 'LingoLee Pro 사용 중!',
  proTitle: '하트 무제한 ∞ · 2배 XP · 전체 프레임',
  proCta: 'PRO 체험 / 활성화',
  proManageCta: 'PRO 관리',
};

const ZH: UIStrings = {
  splashTagline: '像玩游戏一样每天轻松学英语',
  splashLoading: '正在加载 450 个词汇与 4 款小游戏...',
  navLearn: '学习',
  navGames: '游戏',
  navVocab: '词汇',
  navLeague: '排行',
  navProfile: '我的',
  level: '等级',
  changeColor: '切换主题色',
  dark: '深色',
  light: '浅色',
  unitLabel: '单元',
  lessonsWord: '课',
  startBtn: '开始!',
  dailyQuests: '每日任务',
  questXp: (n) => `今日获得 ${n} XP`,
  questLesson: '完成 1 节课程',
  questCombo: '达成 ×4 连击',
  promoTitle: '4 款英语小游戏',
  promoDesc: '极速配对、拆弹拼词、闪电问答、4×4 记忆翻牌！',
  promoCta: '进入游戏大厅',
  arcadeTitle: '游戏大厅',
  arcadeDesc: (count) => `覆盖全部 ${count} 个高频英语词汇，边玩边赚 XP 和钻石！`,
  playNow: '立即开始',
  backToArcade: '返回游戏大厅',
  vocabTitle: '词汇库',
  vocabMastered: (d, t) => `已掌握 ${d}/${t} 个实用词汇`,
  flashcards3d: '3D 闪卡',
  wordList: '词汇列表',
  allWords: (n) => `全部 (${n})`,
  searchPlaceholder: '搜索英文单词或释义...',
  tapToFlip: '点击翻转卡片',
  meaningLabel: '释义与例句',
  listen: '朗读',
  needReview: '待复习',
  skip: '跳过',
  masteredBtn: '已记住!',
  leagueTitle: '每周排行榜',
  shopTitle: '商店',
  shopGems: (n) => `当前拥有 ${n} 颗钻石`,
  tabLeague: '排行',
  tabShop: '商店',
  promoZone: '晋级区',
  powerUps: '辅助道具',
  vipFrames: 'VIP 头像框',
  refillHearts: '恢复 5 颗爱心',
  streakFreeze: '连胜保护盾',
  equipped: '使用中',
  equipNow: '立即佩戴',
  unlockedPro: 'PRO 免费',
  profileChangeName: '改名',
  profileSave: '保存',
  profileUploadPhoto: '上传头像照片',
  profileLoginBtn: '登录 / 注册账号',
  profileLogoutBtn: '退出登录',
  profileGuest: '访客模式',
  profileSignedIn: '已登录账号',
  statStreak: '连续学习',
  statXp: '累计经验',
  statMastered: '已掌握词汇',
  statBestGame: '最高游戏分',
  streakDays: (n) => `${n} 天`,
  activity7d: '近 7 天学习记录',
  themeSection: '界面配色',
  stylesCount: '6 种主题',
  langSection: '界面语言',
  accentSection: '英语发音口音',
  settingsTitle: '设置',
  darkMode: '深色模式',
  soundFx: '游戏音效',
  dailyGoal: '每日 XP 目标',
  resetProgress: '重置学习进度',
  proActiveTitle: '已开通 LingoLee Pro！',
  proTitle: '无限爱心 ∞ · 双倍 XP · 全部 VIP 头像框',
  proCta: '免费试用 / 开通 PRO',
  proManageCta: '管理 PRO 会员',
};

export const TRANSLATIONS: Record<AppLang, UIStrings> = { vi: VI, en: EN, ja: JA, ko: KO, zh: ZH };

export function getT(lang: AppLang): UIStrings {
  return TRANSLATIONS[lang] ?? VI;
}
