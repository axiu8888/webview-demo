/**
 * 应用配置接口
 */
export interface AppConfig {
  // 基本信息
  appTitle: string
  appVersion: string
  appMode: 'development' | 'production' | 'test'
  
  // API配置
  api: {
    baseURL: string
    timeout: number
    uploadURL: string
    endpoints: {
      upload: string
      files: string
      delete: string
    }
  }
  
  // 功能开关
  features: {
    enableMock: boolean
    enableDebug: boolean
    enableAnalytics: boolean
    enableCSP: boolean
    enableHttpsOnly: boolean
  }
  
  // 日志配置
  logging: {
    level: 'debug' | 'info' | 'warn' | 'error'
    console: boolean
    file: boolean
  }
  
  // UI配置
  ui: {
    theme: 'light' | 'dark'
    language: 'zh-CN' | 'en-US'
    maxFileSize: number
    allowedFileTypes: string[]
  }
}

/**
 * 环境模式类型
 */
export type EnvironmentMode = 'development' | 'production' | 'test'

/**
 * 构建配置
 */
export interface BuildConfig {
  outDir: string
  assetsDir: string
  sourcemap: boolean
  minify: boolean
  chunkSizeWarningLimit: number
}