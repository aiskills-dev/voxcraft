<script lang="ts">
  import Studio from '../lib/Studio.svelte';
  import { guardarNovo } from '../lib/estado.svelte';
</script>

<Studio aoSalvar={guardarNovo} />
