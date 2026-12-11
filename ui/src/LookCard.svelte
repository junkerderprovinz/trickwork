<script lang="ts">
  import { onMount } from 'svelte'
  import { FieldRow, LanguagePicker, Selector, Toggle } from '@glimstone/svelte'
  import {
    LAYOUTS,
    LIGHT_LEVELS,
    MOTION_LEVELS,
    SHAPES,
    TONE_STRENGTHS,
    applyLayout,
    applyLight,
    applyShape,
    applyToneStrength,
    leafTap,
    stoneTap,
    stormTap,
    type Layout,
    type Light,
    type Motion,
    type Shape,
    type ToneStrength,
  } from '@glimstone/core/appearance'
  import { GLYPH_STYLES, applyGlyphs, type GlyphStyle } from '@glimstone/core/glyphStyle'
  import { LABEL_MODES, setLabelMode, type LabelMode } from '@glimstone/core/controls'
  import { applyOled, darkShowing, oledRefusal, storedOled, watchDarkShowing } from '@glimstone/core/theme'
  import { eggs, leafTaps, look, persist, stoneTaps, stormTaps } from './appearance.svelte'
  import { locale, svgSnippet, tr, words } from './live.svelte'
  import {
    GLYPH_STYLE_GLYPHS,
    LABEL_GLYPHS,
    LAYOUT_GLYPHS,
    LIGHT_GLYPHS,
    MOTION_GLYPHS,
    segmentGlyph,
    SHAPE_GLYPHS,
    THEME_GLYPHS,
    TONE_GLYPHS,
  } from './icons'
  import { LOCALES, setLocale, type TranslationKey } from './i18n'
  import { setMotion } from './looks'
  import { applyTheme, type ThemePref } from './theme'

  const SHAPE_KEYS: Record<Shape, TranslationKey> = {
    round: 'appearance.round',
    soft: 'appearance.soft',
    square: 'appearance.square',
    leaf: 'appearance.leaf',
  }
  const MOTION_KEYS: Record<Motion, TranslationKey> = {
    off: 'appearance.motionOff',
    subtle: 'appearance.motionSubtle',
    wild: 'appearance.motionWild',
    storm: 'appearance.motionStorm',
  }
  const LIGHT_KEYS: Record<Light, TranslationKey> = {
    off: 'appearance.lightOff',
    edge: 'appearance.lightEdge',
    glow: 'appearance.lightGlow',
    stone: 'appearance.lightStone',
  }
  const GLYPH_STYLE_KEYS: Record<GlyphStyle, TranslationKey> = {
    filled: 'appearance.glyphsFilled',
    line: 'appearance.glyphsLine',
  }
  const LAYOUT_KEYS: Record<Layout, TranslationKey> = {
    cards: 'appearance.layoutCards',
    flat: 'appearance.layoutFlat',
  }
  const LABEL_KEYS: Record<LabelMode, TranslationKey> = {
    text: 'appearance.labelText',
    textGlyph: 'appearance.labelTextGlyph',
    glyph: 'appearance.labelGlyph',
    reactive: 'appearance.labelReactive',
  }
  const THEMES: { id: ThemePref; key: TranslationKey }[] = [
    { id: 'dark', key: 'appearance.dark' },
    { id: 'light', key: 'appearance.light' },
    { id: 'system', key: 'appearance.system' },
  ]

  const glyph = (g: Parameters<typeof segmentGlyph>[0]) => svgSnippet(segmentGlyph(g))

  const themes = $derived(THEMES.map((c) => ({ id: c.id, label: tr(c.key), glyph: glyph(THEME_GLYPHS[c.id]) })))
  const shapes = $derived(
    (look.shape === 'leaf' || eggs.leaf ? [...SHAPES, 'leaf' as const] : SHAPES).map((s) => ({ id: s, label: tr(SHAPE_KEYS[s]), glyph: glyph(SHAPE_GLYPHS[s]) })),
  )
  const motions = $derived(
    (look.motion === 'storm' || eggs.storm ? [...MOTION_LEVELS, 'storm' as const] : MOTION_LEVELS).map((m) => ({
      id: m,
      label: tr(MOTION_KEYS[m]),
      glyph: glyph(MOTION_GLYPHS[m]),
    })),
  )
  const lights = $derived(
    (look.light === 'stone' || eggs.stone ? [...LIGHT_LEVELS, 'stone' as const] : LIGHT_LEVELS).map((l) => ({
      id: l,
      label: tr(LIGHT_KEYS[l]),
      glyph: glyph(LIGHT_GLYPHS[l]),
    })),
  )
  const glyphStyles = $derived(GLYPH_STYLES.map((g) => ({ id: g, label: tr(GLYPH_STYLE_KEYS[g]), glyph: glyph(GLYPH_STYLE_GLYPHS[g]) })))
  const layouts = $derived(LAYOUTS.map((l) => ({ id: l, label: tr(LAYOUT_KEYS[l]), glyph: glyph(LAYOUT_GLYPHS[l]) })))
  const labels = $derived(LABEL_MODES.map((m) => ({ id: m, label: tr(LABEL_KEYS[m]), glyph: glyph(LABEL_GLYPHS[m]) })))
  const toneWords = $derived(words().tone)
  const strengths = $derived(TONE_STRENGTHS.map((s) => ({ id: s, label: toneWords[s], glyph: glyph(TONE_GLYPHS[s]) })))

  function pickTheme(theme: ThemePref): void {
    look.theme = theme
    applyTheme(theme)
    persist()
  }

  // A run of taps on the chosen shape finds the leaf, on the chosen motion the
  // storm, and on the chosen light the stone. The selector reports a tap on its
  // chosen segment as a change to that segment, so the taps are counted where
  // the change arrives, before it lands.
  function pickToneStrength(strength: ToneStrength): void {
    look.toneStrength = strength
    applyToneStrength(strength)
    persist()
  }

  function pickShape(tapped: Shape): void {
    const shape = leafTap(leafTaps, tapped, look.shape) ?? tapped
    if (shape === 'leaf') eggs.leaf = true
    look.shape = shape
    applyShape(shape)
    persist()
  }

  function pickLight(tapped: Light): void {
    const light = stoneTap(stoneTaps, tapped, look.light) ?? tapped
    if (light === 'stone') eggs.stone = true
    look.light = light
    applyLight(light)
    persist()
  }

  function pickGlyphs(style: GlyphStyle): void {
    look.glyphs = style
    applyGlyphs(style)
    persist()
  }

  function pickLayout(layout: Layout): void {
    look.layout = layout
    applyLayout(layout)
    persist()
  }

  function pickMotion(tapped: Motion): void {
    const motion = stormTap(stormTaps, tapped, look.motion) ?? tapped
    if (motion === 'storm') eggs.storm = true
    look.motion = motion
    setMotion(motion)
  }

  function pickLabels(mode: LabelMode): void {
    look.labelMode = mode
    setLabelMode('buttons', mode)
  }

  // OLED belongs to this screen rather than to the person, so it stays on the
  // device. It counts only while the dark theme shows, and rests meanwhile
  // without letting go. Under Light it refuses, since there is no dark theme
  // to put on black.
  let oled = $state(storedOled())
  let dark = $state(darkShowing())
  const refused = $derived(
    oledRefusal(look.theme, {
      sentence: tr('appearance.oledLight'),
      dark: tr('appearance.dark'),
      system: tr('appearance.system'),
      light: tr('appearance.light'),
    }),
  )
  onMount(() => watchDarkShowing((now) => (dark = now)))
</script>

<div class="glim-eyebrow">{tr('settings.look')}</div>
<div class="appearance-settings">
  <FieldRow label={tr('appearance.language')}>
    <LanguagePicker value={locale()} languages={LOCALES} width="hug" onChange={(code) => void setLocale(code)} />
  </FieldRow>
  <FieldRow label={tr('appearance.theme')}>
    <Selector items={themes} value={look.theme} onChange={pickTheme} inline />
  </FieldRow>
  <FieldRow label={tr('appearance.oled')} hint={tr('appearance.oledHint')}>
    {#snippet drawn()}<span class:is-dimmed={!dark}>{tr('appearance.oled')}</span>{/snippet}
    <Toggle
      checked={oled}
      {...refused ? { refused } : {}}
      onChange={(on) => {
        oled = on
        applyOled(on)
      }}
    />
  </FieldRow>
  <FieldRow label={toneWords.label} hint={toneWords.hint}>
    <Selector items={strengths} value={look.toneStrength} onChange={pickToneStrength} inline />
  </FieldRow>
  <FieldRow label={tr('appearance.shape')}>
    <Selector items={shapes} value={look.shape} onChange={pickShape} inline />
  </FieldRow>
  <FieldRow label={tr('appearance.lighting')} hint={tr('appearance.lightingHint')}>
    <Selector items={lights} value={look.light} onChange={pickLight} inline />
  </FieldRow>
  <FieldRow label={tr('appearance.glyphs')} hint={tr('appearance.glyphsHint')}>
    <Selector items={glyphStyles} value={look.glyphs} onChange={pickGlyphs} inline />
  </FieldRow>
  <FieldRow label={tr('appearance.motion')} hint={tr('appearance.motionHint')}>
    <Selector items={motions} value={look.motion} onChange={pickMotion} inline />
  </FieldRow>
  <FieldRow label={tr('appearance.labels')} hint={tr('appearance.labelsHint')}>
    <Selector items={labels} value={look.labelMode} onChange={pickLabels} inline />
  </FieldRow>
  <FieldRow label={tr('appearance.layout')}>
    <Selector items={layouts} value={look.layout} onChange={pickLayout} inline />
  </FieldRow>
</div>
