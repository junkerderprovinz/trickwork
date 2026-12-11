<script lang="ts">
  import { AccentChoice, FieldRow, InfoBubble, Toggle, ToneChoice, useRainbow } from '@glimstone/svelte'
  import { RAINBOW, DEFAULT_ACCENT, applyAccent, applyRainbow, applyTone, rainbowState } from '@glimstone/core/appearance'
  import { applyDisco, discoTap } from '@glimstone/core/disco'
  import { openColorPickerPopover } from '@glimstone/core/colorPicker'
  import { discoTaps, eggs, look, persist, wipeColours } from './appearance.svelte'
  import { tr, words } from './live.svelte'
  import { iconReset } from './icons'
  import { storeDisco } from './looks'

  const rainbow = useRainbow()
  const toneWords = $derived(words().tone)

  function setAccent(accent: string): void {
    look.accent = accent
    applyAccent(accent || undefined)
    persist()
  }

  function setTone(tone: string | undefined): void {
    look.tone = tone ?? ''
    applyTone(tone)
    persist()
  }

  function setRainbow(on: boolean): void {
    // Counted before the rows change, so the disco row comes with them.
    if (discoTap(discoTaps, on, { now: performance.now() })) {
      eggs.disco = true
      look.disco = true
      storeDisco(true)
    }
    // Spread the current state, or the switch would reset a custom palette.
    wipeColours()
    applyRainbow({ ...rainbowState(), on })
    persist()
    applyDisco(look.disco)
  }

  function setReactive(reactive: boolean): void {
    wipeColours()
    applyRainbow({ ...rainbowState(), reactive })
    persist()
  }

  function setRotate(rotate: boolean): void {
    const now = rainbowState()
    wipeColours()
    applyRainbow({ ...now, rotate, seed: rotate ? (now.seed + 1) % RAINBOW.length : 0 })
    persist()
    applyDisco(look.disco)
  }

  function setDisco(on: boolean): void {
    look.disco = on
    storeDisco(on)
    applyDisco(on)
  }

  // All eight are in force at once, so there is no selection and a click can
  // only mean edit. applyRainbow merges onto the defaults of the off state, so
  // the current state is spread first or an edit would switch it off.
  function editPalette(index: number, swatch: HTMLElement): void {
    const palette = [...rainbowState().palette]
    openColorPickerPopover(
      swatch,
      palette[index] ?? RAINBOW[index] ?? DEFAULT_ACCENT,
      (hex) => {
        palette[index] = hex
        applyRainbow({ ...rainbowState(), palette: [...palette] })
        persist()
        applyDisco(look.disco)
      },
      () => {},
    )
  }

  function resetPalette(): void {
    wipeColours()
    applyRainbow({ ...rainbowState(), palette: [...RAINBOW] })
    persist()
    applyDisco(look.disco)
  }
</script>

<!-- The reset at the end of a colour row stands among swatches, so it takes
     their size and shows only its glyph in every label mode. -->
{#snippet reset(onClick: () => void)}
  <button type="button" class="swatch-reset" aria-label={tr('appearance.resetToDefault')} data-tip={tr('appearance.resetToDefault')} onclick={onClick}>
    {@html iconReset()}
  </button>
{/snippet}

<div class="glim-eyebrow">{tr('settings.colours')}</div>
<div class="appearance-settings">
  <!-- The accent row stays, dimmed, while the rainbow owns the colours, since
       its value still paints what takes no hue. The bubble explains that state,
       so it stands only while it holds, outside the dimmed parts. -->
  <FieldRow label={tr('appearance.accent')}>
    {#snippet drawn()}
      <span class:is-dimmed={rainbow.current.on}>{tr('appearance.accent')}</span>
      {#if rainbow.current.on}<InfoBubble tip={tr('appearance.accentRainbowHint')} />{/if}
    {/snippet}
    <div class="swatch-row" class:is-dimmed={rainbow.current.on}>
      <AccentChoice label={tr('appearance.accent')} value={look.accent} text={words().accentChoice} onChange={setAccent} />
    </div>
  </FieldRow>

  <!-- The stone keeps its tone under the rainbow too, so this row stays live. -->
  <FieldRow label={toneWords.label}>
    <div class="swatch-row">
      <ToneChoice label={toneWords.label} value={look.tone} text={words().toneChoice} onChange={setTone} />
    </div>
  </FieldRow>

  <FieldRow label={tr('appearance.rainbow')}>
    <Toggle checked={rainbow.current.on} onChange={setRainbow} />
  </FieldRow>

  <!-- What hangs off the rainbow is absent while it is off, since none of it
       would answer; its own switch stays. -->
  {#if rainbow.current.on}
    <FieldRow label={tr('appearance.rainbowReactive')} hint={tr('appearance.rainbowReactiveHint')}>
      <Toggle checked={rainbow.current.reactive} onChange={setReactive} />
    </FieldRow>
    <FieldRow label={tr('appearance.rainbowRotate')} hint={tr('appearance.rainbowRotateHint')}>
      <Toggle checked={rainbow.current.rotate} onChange={setRotate} />
    </FieldRow>
    {#if eggs.disco || look.disco}
      <FieldRow label={tr('appearance.disco')} hint={tr('appearance.discoHint')}>
        <Toggle checked={look.disco} onChange={setDisco} />
      </FieldRow>
    {/if}
    <!-- The palette comes after every switch that shapes how it is used. -->
    <FieldRow label={tr('appearance.rainbowPalette')}>
      <div class="palette-swatch-row" role="group" aria-label={tr('appearance.rainbowPalette')}>
        {#each rainbow.current.palette as hex, i (i)}
          <button
            type="button"
            class="palette-swatch"
            style:background-color={hex}
            data-tip={hex.toUpperCase()}
            aria-label={hex.toUpperCase()}
            onclick={(event) => editPalette(i, event.currentTarget)}
          ></button>
        {/each}
        {@render reset(resetPalette)}
      </div>
    </FieldRow>
  {/if}
</div>
