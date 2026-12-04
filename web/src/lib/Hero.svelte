<script lang="ts">
  let { aoOuvir }: { aoOuvir: () => void } = $props();
</script>

<section class="hero">
  <div>
    <p class="sobre">leitor de roteiros em voz alta</p>
    <h2>Um capítulo entra.<br>Cada personagem fala com a <em>própria voz</em>.</h2>
    <p class="sub">O voxcraft separa narrador e personagens, você corrige quem diz cada linha, e o texto é lido em voz alta com a palavra marcada na página. O MP3 sai pelo servidor local.</p>
    <div class="acoes">
      <button onclick={aoOuvir}>Ouvir uma amostra</button>
      <a class="botao-sec" href="https://github.com/marlonferreira1800-hue/voxcraft#como-usar">Usar meu texto</a>
    </div>
    <p class="hint">Código aberto, licença MIT. Sem cadastro.</p>
  </div>
  <aside class="folha" aria-hidden="true">
    <div class="cab"><span>FOLHA DE GRAVAÇÃO</span><span>cap. 1</span></div>
    <div class="lin"><span class="tc">00:00</span><b class="n">NARRADOR</b><span class="tx">O vento batia na porta do farol havia três noites.</span></div>
    <div class="lin"><span class="tc">00:06</span><b class="a">TEREZA</b><span class="tx">Alguém devia ter vindo buscar a lanterna.</span></div>
    <div class="lin"><span class="tc">00:10</span><b class="b">ONOFRE</b><span class="tx">Ninguém vem. Acenda você mesma.</span></div>
  </aside>
</section>

<style>
  .hero { display: grid; grid-template-columns: 1.15fr .85fr; gap: 48px; align-items: center; padding: 52px 0 46px; }
  .sobre { font: 500 12px var(--mono); letter-spacing: .14em; text-transform: uppercase; color: var(--accent); margin: 0 0 16px; }
  h2 { font-size: 48px; line-height: 1.08; letter-spacing: -.02em; font-weight: 500; margin: 0 0 18px; }
  h2 em { font-style: italic; color: var(--accent); }
  .sub { max-width: 520px; font-size: 18px; opacity: .85; margin: 0 0 24px; }
  .acoes { display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 10px; }
  .acoes button { padding: 13px 26px; font-size: 14px; }
  .botao-sec { display: inline-block; border: 1px solid var(--txt); border-radius: 2px; padding: 12px 16px;
    font: 500 13px var(--mono); color: var(--txt); text-decoration: none; }
  .botao-sec:hover { background: var(--txt); color: var(--bg); }
  .folha { background: var(--panel); border: 1px solid var(--txt); padding: 16px 18px 14px;
    box-shadow: 6px 6px 0 var(--txt); transform: rotate(.6deg); font-family: var(--mono); }
  .cab { display: flex; justify-content: space-between; font-size: 11px; letter-spacing: .12em; color: var(--dim);
    border-bottom: 1px dashed var(--dim); padding-bottom: 8px; margin-bottom: 8px; }
  .lin { display: grid; grid-template-columns: 42px 76px 1fr; gap: 8px; padding: 6px 0; font-size: 12px;
    line-height: 1.45; border-bottom: 1px dotted var(--line); }
  .tc { color: var(--dim); } .n { color: var(--dim); } .a { color: #2f4f6b; } .b { color: #8a3b2a; }
  :global(.noite) .a { color: #8fb3d1; } :global(.noite) .b { color: #e29a85; }
  .tx { font-family: var(--serif); font-size: 14px; }
  @media (max-width: 820px) { .hero { grid-template-columns: 1fr; gap: 32px; padding-top: 34px; } h2 { font-size: 36px; } }
</style>
