<script lang="ts">
  import Cartao from '../lib/ui/Cartao.svelte';
</script>

<div class="sobre">
  <h2>Sobre o voxcraft</h2>
  <p>O voxcraft lê um texto em voz alta com uma voz por personagem. É código aberto, licença MIT, feito em Svelte, e não tem vínculo com nenhuma empresa.</p>

  <Cartao titulo="Como funciona">
    <p>No navegador, a leitura usa as vozes instaladas no seu sistema, e o texto não sai da sua máquina. Com poucas vozes instaladas, as personagens se diferenciam por tom e ritmo.</p>
    <p>O servidor local é opcional. Com ele você ouve com vozes neurais, gera o MP3 e busca texto por link. Nesse caminho o texto passa pelo serviço de voz da Microsoft (Edge TTS).</p>
  </Cartao>

  <Cartao titulo="Links">
    <ul>
      <li><a href="https://github.com/aiskills-dev/voxcraft">Código no GitHub</a></li>
      <li><a href="https://github.com/aiskills-dev/voxcraft#como-usar">Como usar e rodar o servidor local</a></li>
      <li><a href="https://github.com/aiskills-dev/voxcraft/issues">Sugestões e problemas</a></li>
    </ul>
  </Cartao>

  <p class="hint">Fontes Newsreader e IBM Plex Mono (licença OFL). Os textos de exemplo são originais do projeto.</p>
</div>

<style>
  .sobre { max-width: 720px; display: grid; gap: var(--e-4); padding: var(--e-5) 0 var(--e-6); }
  h2 { font-size: 34px; margin: 0; }
  p { margin: 0 0 var(--e-2); }
  ul { margin: 0; padding-left: var(--e-5); } li { margin: var(--e-1) 0; }
  a { color: var(--accent); text-underline-offset: 3px; }
</style>
