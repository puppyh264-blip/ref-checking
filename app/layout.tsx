import React from 'react'
import type { Metadata, Viewport } from 'next'
import { Lora, IBM_Plex_Mono } from 'next/font/google'

import './globals.css'

const _lora = Lora({ subsets: ['latin'], variable: '--font-lora' })
const _ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-ibm-plex-mono',
})

export const metadata: Metadata = {
  title: 'RefCheck - 学术参考文献格式检测',
  description:
    '严格检测学术参考文献格式是否符合目标期刊要求。支持 APA、IEEE、Nature 等 30+ 引用格式，AI 驱动的智能检测与自动纠正。',
}

export const viewport: Viewport = {
  themeColor: '#e8dfc8',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="zh-CN">
      <body className="font-serif antialiased">{children}</body>
    </html>
  )
}
