import { createI18n } from 'vue-i18n'

import { Locale } from '@/enums'

import { en } from './locales/en'
import { zh } from './locales/zh'

const messages = { en, zh }

const [locale, fallbackLocale] = [Locale.ZH, Locale.EN]

export const i18n = createI18n({
  locale,
  fallbackLocale,
  messages,
})
