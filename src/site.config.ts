export interface NavChildItem {
  label: string;
  href: string;
  en: string;
  desc: string;
  badge?: string;
}

export interface NavItem {
  label: string;
  href: string;
  en: string;
  children?: NavChildItem[];
}

export interface SocialLink {
  name: string;
  label: string;
  href: string;
}

export interface GallerySlide {
  id: string;
  src: string;
  title: string;
  jp: string;
  caption: string;
  position: string;
  moodTag: string;
}

export const siteConfig = {
  /** 博客名称 */
  title: '墨言侠尘的紫罗兰小站',
  /** 英文与日系杂志副标 */
  enTitle: 'MOYAN · VIOLET STATION',
  jpSubtitle: '薄荷と菫の物語・星屑の記録室',
  /** 作者昵称 */
  author: '墨言侠尘',
  /** 首页动态轮播签名句（二次元轻小说温柔感） */
  taglines: [
    '在薄荷微风与紫罗兰光轨之间，打捞每一枚闪亮的日常碎片',
    '窗边落雪与晴空水泡交汇处，是只属于自己的赛博秘密基地',
    '把思考折成星屑纸飞机，寄给未来的某一个晴朗午后',
  ],
  /** 默认 SEO 简介 */
  description: '墨言侠尘的紫罗兰小站——一座融合薄荷青、奶油白与紫罗兰星轨动线的现代二次元个人博客。',
  /** 站点正式访问地址 */
  siteUrl: 'https://moyan896.github.io',
  /** 建站日期（用于时光邮戳运行天数） */
  foundedDate: '2026-12-15',
  /** 专属蜡笔猫耳 Q 版头像 */
  avatar: '/images/avatar-chibi.webp',
  /** 个人介绍（关于页角色档案） */
  bio: '偏爱清透薄荷苏打与紫罗兰星光色彩的普通记录者。在这里收纳学习复盘、书影音感悟、奇妙脑洞与慢节奏的生活观察，愿每次推开这扇窗都能遇见轻盈好心情。',
  /** 角色设定标签（关于页 & Bento） */
  characterTraits: [
    { label: '代号', value: '墨言侠尘' },
    { label: '坐标', value: '紫罗兰星轨 · 04 号窗边' },
    { label: '属性', value: '薄荷苏打 × 异瞳星芒' },
    { label: '常驻信号', value: '学习笔记 / 随笔 / 灵感切片' },
  ],
  /** 兴趣标签 */
  interests: ['清新二次元', '阅读随笔', '学习沉淀', '光影构图', '效率小巧思', '慢节奏观察'],
  /** 首页画报默认 3 张白昼精选原画（夜间自动切换星夜精选组，完整 54 幅见 /gallery） */
  gallery: [
    {
      id: 'art-40',
      src: '/images/art/art-40.webp',
      title: '晴空樱海',
      jp: '青空と桜海',
      caption: '湛蓝春空与粉白樱云交织，白裙少女在漫天花瓣间惬意仰望。',
      position: '42% 46%',
      moodTag: '白昼 · 晴樱',
    },
    {
      id: 'art-24',
      src: '/images/art/art-24.webp',
      title: '踏浪白裙',
      jp: '白波と潮風',
      caption: '站在银光闪烁的浅海潮汐之上，海雾与晴空连成一色。',
      position: '62% 24%',
      moodTag: '白昼 · 海雾',
    },
    {
      id: 'art-08',
      src: '/images/art/art-08.webp',
      title: '澄澈鲸海',
      jp: '碧海と白鯨',
      caption: '晶莹日光落进薄荷色海水，与温柔白鲸共赴一场蓝海梦境。',
      position: '48% 42%',
      moodTag: '白昼 · 碧海',
    },
  ] as GallerySlide[],
  /** 首页「每日紫罗兰签运 / 灵感扭蛋」文案 */
  fortunes: [
    { level: '大吉 ✦ 星轨共振', text: '今天适合把脑海里徘徊很久的小念头落到纸上，灵感会像气泡一样自己浮上来。' },
    { level: '中吉 ✦ 薄荷微风', text: '不必急着追赶进度，慢半拍喝口冰水，反而会撞见意想不到的好解法。' },
    { level: '上上签 ✦ 紫罗兰回响', text: '认真记下的每一笔笔记，都会在未来的某一天变成照亮前路的伏笔。' },
    { level: '小确幸 ✦ 晴空泡泡', text: '今天的好运藏在细节里——也许是一句击中你的书摘，或窗外刚好变粉的晚霞。' },
    { level: '特吉 ✦ 异瞳星芒', text: '保持好奇心与一点点偏执的可爱，你的小站正在悄悄长成独一无二的风景。' },
  ],
  /** Q 版紫发猫耳拍一拍趣味台词 */
  chibiLines: [
    '喵呜～ 紫罗兰星轨信号满格 ✦',
    '拉下右上角绳索切日夜，背景壁纸也会跟着变亮变暗哦！',
    '点顶栏小画框图标可以切换 4 套昼/夜超清壁纸～',
    '插画馆里藏着整整 54 幅宝藏原画，任意一张都能设为背景 ✦',
    '读累了可以去「游戏」栏目打一局斗地主放松哦 ♠',
    '悄悄告诉你，按 Ctrl+K 可以秒搜全站或直达插画馆！',
  ],
  /** 首页 Bento 此刻频率卡片 */
  nowStatus: {
    channel: 'VIOLET FM · 96.8 MHz',
    track: '雪窗薄荷苏打与晚风',
    mood: '灵感冒泡中 ✦',
    note: '一边整理小站画廊，一边在游乐室打磨斗地主残局牌技。',
  },
  /** 导航栏 */
  nav: [
    { label: '首页', href: '/', en: 'HOME' },
    {
      label: '文章',
      href: '/articles',
      en: 'FICTION',
      children: [
        {
          label: '自己写的小说',
          href: '/articles/original',
          en: 'ORIGINAL',
          desc: '原创完结与连载精排作品，支持纸感沉浸阅读与原版 EPUB 下载',
          badge: '1 部完结',
        },
        {
          label: '小说',
          href: '/articles/novels',
          en: 'SHELF',
          desc: '私人藏书架，支持拖入本地任意 EPUB 立即畅读',
          badge: '支持导入',
        },
      ],
    },
    { label: '专栏', href: '/categories', en: 'TOPICS' },
    { label: '时光轴', href: '/archive', en: 'ARCHIVE' },
    { label: '游戏', href: '/games', en: 'ARCADE' },
    { label: '档案', href: '/about', en: 'PROFILE' },
  ] as NavItem[],
  /** 社交链接 */
  socials: [
    { name: 'github', label: 'GitHub', href: 'https://github.com/moyan896' },
    { name: 'rss', label: 'RSS 订阅', href: '/rss.xml' },
  ] as SocialLink[],
  /** 默认开启微粒与星尘动效 */
  defaultEffectsEnabled: true,
} as const;
