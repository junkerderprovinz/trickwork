// Locale modules are typed as Partial<Record<TranslationKey, string>>, so a
// missing key passes tsc and vite build. This checks that every locale has
// exactly en's keys, none missing and none left over from a rename.

import { describe, expect, it } from 'vitest'
import { de, en, LOCALES, type Translations } from './i18n'

import ar from './locales/ar'
import cs from './locales/cs'
import da from './locales/da'
import el from './locales/el'
import es from './locales/es'
import fi from './locales/fi'
import fr from './locales/fr'
import he from './locales/he'
import hu from './locales/hu'
import itLocale from './locales/it'
import ja from './locales/ja'
import ko from './locales/ko'
import nl from './locales/nl'
import no from './locales/no'
import pl from './locales/pl'
import pt from './locales/pt'
import ro from './locales/ro'
import ru from './locales/ru'
import sv from './locales/sv'
import th from './locales/th'
import tr from './locales/tr'
import uk from './locales/uk'
import vi from './locales/vi'
import zh from './locales/zh'

const LAZY_DICTS: Record<string, Translations> = {
  fr,
  es,
  it: itLocale,
  pt,
  nl,
  pl,
  ru,
  uk,
  cs,
  sv,
  da,
  fi,
  no,
  tr,
  el,
  hu,
  ro,
  ja,
  ko,
  zh,
  ar,
  he,
  th,
  vi,
}

const enKeys = Object.keys(en).sort()

describe('i18n locale parity', () => {
  it('LOCALES lists exactly 26 entries, matching en+de plus the 24 lazy locales', () => {
    expect(LOCALES).toHaveLength(26)
  })

  it('de (inline, source language) carries every en key and no extra ones', () => {
    expect(Object.keys(de).sort()).toEqual(enKeys)
  })

  it("the Help sentence is GlimStone's own", () => {
    expect(en['about.report']).toBe("Problems, wishes or suggestions? You're welcome to open an issue on GitHub, or come say hi on Discord.")
    expect(de['about.report']).toBe('Probleme, Wünsche oder Verbesserungsvorschläge? Mach gern ein Issue auf GitHub auf, oder schau auf Discord vorbei.')
  })

  it('every language names Discord in the Help sentence, since the card offers it', () => {
    for (const [code, dict] of Object.entries({ en, de, ...LAZY_DICTS })) {
      expect(dict['about.report'], code).toContain('Discord')
    }
  })

  for (const locale of LOCALES) {
    if (locale.value === 'en' || locale.value === 'de') continue
    const dict = LAZY_DICTS[locale.value]

    it(`${locale.value} carries every en key and no extra ones`, () => {
      expect(dict).toBeDefined()
      expect(Object.keys(dict as Translations).sort()).toEqual(enKeys)
    })

    it(`${locale.value} has no empty translated values`, () => {
      for (const [key, value] of Object.entries(dict as Translations)) {
        expect(value, `${locale.value}["${key}"] must not be empty`).not.toBe('')
      }
    })
  }
})
