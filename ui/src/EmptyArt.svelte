<script lang="ts">
  import { EMPTY_ART, type EmptyKind } from './emptyArt'

  let { kind }: { kind: EmptyKind } = $props()
</script>

<span class="glim-empty-art">{@html EMPTY_ART[kind]}</span>
