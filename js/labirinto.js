function iniciarLabirinto(dados, aoConcluir){
  const tamanho = dados.tamanho;
  let [linhaJogador, colJogador] = dados.inicio;
  const [linhaSaida, colSaida] = dados.saida;
  const ehParede = (l, c) => dados.paredes.some(p => p[0] === l && p[1] === c);

  const app = document.getElementById('app');
  app.innerHTML = `
    <div class="titulo">Atravesse o caminho</div>
    <div class="subtitulo">Arraste ou use as setas para guiar a Thais até a lanterna verde</div>
    <div id="grade-labirinto" style="grid-template-columns: repeat(${tamanho}, 38px);"></div>
    <div class="controles-toque">
      <div></div>
      <button data-dir="cima">▲</button>
      <div></div>
      <button data-dir="esquerda">◀</button>
      <div></div>
      <button data-dir="direita">▶</button>
      <div></div>
      <button data-dir="baixo">▼</button>
      <div></div>
    </div>
  `;

  const grade = document.getElementById('grade-labirinto');

  function desenhar(){
    grade.innerHTML = '';
    for(let l = 0; l < tamanho; l++){
      for(let c = 0; c < tamanho; c++){
        const celula = document.createElement('div');
        celula.className = 'celula';
        if(ehParede(l, c)) celula.classList.add('parede');
        if(l === linhaSaida && c === colSaida) celula.classList.add('saida');
        if(l === linhaJogador && c === colJogador) celula.classList.add('jogador');
        grade.appendChild(celula);
      }
    }
  }

  function mover(direcao){
    let novaLinha = linhaJogador;
    let novaCol = colJogador;
    if(direcao === 'cima') novaLinha--;
    if(direcao === 'baixo') novaLinha++;
    if(direcao === 'esquerda') novaCol--;
    if(direcao === 'direita') novaCol++;

    if(novaLinha < 0 || novaLinha >= tamanho || novaCol < 0 || novaCol >= tamanho) return;
    if(ehParede(novaLinha, novaCol)) return;

    linhaJogador = novaLinha;
    colJogador = novaCol;
    desenhar();

    if(linhaJogador === linhaSaida && colJogador === colSaida){
      setTimeout(aoConcluir, 350);
    }
  }

  document.querySelectorAll('.controles-toque button').forEach(btn => {
    btn.addEventListener('click', () => mover(btn.dataset.dir));
  });

  // Suporte a swipe
  let inicioX = 0, inicioY = 0;
  grade.addEventListener('touchstart', e => {
    inicioX = e.touches[0].clientX;
    inicioY = e.touches[0].clientY;
  }, { passive: true });
  grade.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - inicioX;
    const dy = e.changedTouches[0].clientY - inicioY;
    if(Math.abs(dx) > Math.abs(dy)){
      mover(dx > 0 ? 'direita' : 'esquerda');
    } else if(Math.abs(dy) > 20){
      mover(dy > 0 ? 'baixo' : 'cima');
    }
  }, { passive: true });

  // Suporte a teclado (teste no desktop)
  document.addEventListener('keydown', function ouvinte(e){
    const mapa = { ArrowUp:'cima', ArrowDown:'baixo', ArrowLeft:'esquerda', ArrowRight:'direita' };
    if(mapa[e.key]) mover(mapa[e.key]);
  });

  desenhar();
}
