import type { UserConfigExport } from '@tarojs/cli'

export default {
  defineConstants: {
    // 部署后端后替换为你的 HTTPS 域名，并在微信公众平台配置 request 合法域名
    API_BASE_URL: '"https://your-domain.com/api/v1"',
  },
  mini: {},
  h5: {},
} satisfies UserConfigExport<'webpack5'>
