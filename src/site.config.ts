export interface NavItem {
  label: string;
  href: string;
  en: string;
}

export interface SocialLink {
  name: string;
  label: string;
  href: string;
}

export const siteConfig = {
  /** 博客名称 */
  title: '墨言侠尘的紫罗兰小站',
  /** 英文副标（用于二次元现代排版点缀） */
  enTitle: 'MOYAN · VIOLET STATION',
  /** 作者昵称 */
  author: '墨言侠尘',
  /** 首页主标语 */
  tagline: '在薄荷微风与紫罗兰光轨之间，记录思考、学习与人间日常',
  /** SEO 描述 */
  description: '墨言侠尘的永久个人博客：收纳学习笔记、专业心得、读书与生活随笔。',
  /** 站点最终访问地址 */
  siteUrl: 'https://moyan896.github.io',
  /** 建站日期（用于首页/页脚实时运行天数胶囊） */
  foundedDate: '2026-12-15',
  /**
   * 自定义头像路径（留空则显示内置紫罗兰×薄荷徽标）
   * 想换自己的二次元头像：将图片放到 public/images/avatar.png 并把下方改为 '/images/avatar.png'
   */
  avatar: '',
  /** 关于页一句话签名 */
  bio: '热爱生活、喜欢用文字梳理思绪的普通记录者。愿每一篇笔记都像夏日薄荷汽水一样清透，又带着紫罗兰的温柔回响。',
  /** 关于页兴趣标签 */
  interests: ['学习笔记', '阅读随笔', '效率工具', '清新设计', '二次元美学', '生活观察'],
  /** 导航栏配置 */
  nav: [
    { label: '首页', href: '/', en: 'HOME' },
    { label: '分类', href: '/categories', en: 'TOPICS' },
    { label: '归档', href: '/archive', en: 'ARCHIVE' },
    { label: '关于', href: '/about', en: 'ABOUT' },
  ] as NavItem[],
  /** 社交与订阅链接 */
  socials: [
    { name: 'github', label: 'GitHub', href: 'https://github.com/moyan896' },
    { name: 'rss', label: 'RSS 订阅', href: '/rss.xml' },
  ] as SocialLink[],
  /** 默认是否开启氛围微粒与点击涟漪（访客可随时在右上角一键开关） */
  defaultEffectsEnabled: true,
} as const;
