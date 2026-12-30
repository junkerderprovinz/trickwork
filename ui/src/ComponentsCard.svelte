<script lang="ts">
  import { InfoBubble } from '@glimstone/svelte'
  import { componentRows, designRow, numberLink, withApp, type ComponentRow } from '@glimstone/core'
  import { POMMELPORTER_REPO } from './donate'
  import { words } from './live.svelte'
  import { callApp, isDesktop } from './wails'
  import { openExternal } from './windows.svelte'

  // Empty in the browser and on a desktop build that ships no installer, which
  // gets no row.
  let installer = $state('')
  if (isDesktop()) {
    void callApp<string>('Installer').then((version) => (installer = version))
  }

  const text = $derived(words().componentsCard)
  const rows = $derived.by(() => {
    const own: ComponentRow[] = installer
      ? [{ name: 'PommelPorter', kind: 'installer', hint: text.installer, version: installer, repoUrl: POMMELPORTER_REPO }]
      : []
    return componentRows([...own, designRow(text)])
  })

  function open(event: MouseEvent, href: string): void {
    event.preventDefault()
    openExternal(href)
  }
</script>

<div class="eyebrow-row">
  <span class="glim-eyebrow">{text.title}</span>
  {#if text.hint}<InfoBubble tip={withApp(text.hint, 'TrickWork')} />{/if}
</div>
<ul class="version-rows">
  {#each rows as row (row.name)}
    {@const link = numberLink(row)}
    <li class="version-row">
      <span class="version-names">
        <span class="version-name">{row.name} {#if row.hint}<InfoBubble tip={row.hint} />{/if}</span>
      </span>
      <a class="version-number glim-num" href={link.href} target="_blank" rel="noreferrer noopener" onclick={(event) => open(event, link.href ?? '')}>{link.shown}</a>
    </li>
  {/each}
</ul>
