type SiteIdentity = {
  filing?: { hostname: string; number: string; href: string }
}

export const siteIdentity: SiteIdentity = {
  filing: {
    hostname: 'cpe.plus',
    number: '湘ICP备2024065803号-3',
    href: 'https://beian.miit.gov.cn/',
  },
}
