// ===== Estado e persistência =====
const CHAVE_ULTIMA_DATA = 'jornada_ultima_data';
const CHAVE_FASE_ATUAL = 'jornada_fase_atual';
const CHAVE_ACERTOS = 'jornada_total_acertos';

function hojeISO(){
  return new Date().toISOString().slice(0,10);
}

function getFaseAtual(){
  return parseInt(localStorage.getItem(CHAVE_FASE_ATUAL) || '1', 10);
}

function jaJogouHoje(){
  return localStorage.getItem(CHAVE_ULTIMA_DATA) === hojeISO();
}

function registrarConclusao(){
  localStorage.setItem(CHAVE_ULTIMA_DATA, hojeISO());
  localStorage.setItem(CHAVE_FASE_ATUAL, String(getFaseAtual() + 1));
  const acertos = parseInt(localStorage.getItem(CHAVE_ACERTOS) || '0', 10);
  localStorage.setItem(CHAVE_ACERTOS, String(acertos + 1));
}

// ===== Dados =====
let FASES = [];
let LABIRINTOS = [];

async function carregarDados(){
  const [respFases, respLab] = await Promise.all([
    fetch('data/fases.json'),
    fetch('data/labirintos.json')
  ]);
  FASES = await respFases.json();
  LABIRINTOS = await respLab.json();
}

function obterFaseDoDia(numeroFase){
  // Se ainda não houver 300 fases cadastradas, repete o conjunto disponível
  const indice = (numeroFase - 1) % FASES.length;
  return FASES[indice];
}

function obterLabirintoDoDia(numeroFase){
  const indice = (numeroFase - 1) % LABIRINTOS.length;
  return LABIRINTOS[indice];
}

// ===== Personagem (SVG) =====
const SVG_PERSONAGEM = `
<svg viewBox="0 0 120 140" xmlns="http://www.w3.org/2000/svg">
  <ellipse cx="60" cy="128" rx="30" ry="6" fill="#000" opacity="0.15"/>
  <path d="M40 138 L44 95 L76 95 L80 138 Z" fill="#6b4226"/>
  <rect x="30" y="60" width="60" height="45" rx="14" fill="#7a9b57"/>
  <rect x="30" y="60" width="60" height="10" fill="#e8a33d" opacity="0.7"/>
  <circle cx="60" cy="42" r="24" fill="#e0b088"/>
  <path d="M36 40 Q34 16 60 14 Q86 16 84 40 Q84 20 60 20 Q36 20 36 40 Z" fill="#1c1712"/>
  <path d="M38 34 Q30 60 40 76 Q46 66 44 44 Z" fill="#1c1712"/>
  <path d="M82 34 Q90 60 80 76 Q74 66 76 44 Z" fill="#1c1712"/>
  <ellipse cx="50" cy="44" rx="3" ry="4" fill="#2a1c10"/>
  <ellipse cx="70" cy="44" rx="3" ry="4" fill="#2a1c10"/>
  <path d="M50 54 Q60 60 70 54" stroke="#8a4a3a" stroke-width="3" fill="none" stroke-linecap="round"/>
  <path d="M20 18 Q60 -6 100 18 Q100 30 88 30 Q76 14 60 14 Q44 14 32 30 Q20 30 20 18 Z" fill="#e8a33d"/>
  <ellipse cx="60" cy="18" rx="42" ry="9" fill="#c98a2f"/>
</svg>`;

// ===== Trilha de lanternas (elemento assinatura) =====
const SVG_LANTERNA = `<svg viewBox="0 0 16 20"><path d="M8 0 L11 4 L5 4 Z" fill="currentColor"/><rect x="4" y="4" width="8" height="11" rx="2" fill="currentColor"/><rect x="6.5" y="15" width="3" height="4" fill="currentColor"/></svg>`;

function renderTrilha(faseAtual){
  const container = document.getElementById('trilha');
  container.innerHTML = '';
  const janelaInicio = Math.max(1, faseAtual - 9);
  for(let i = janelaInicio; i <= faseAtual; i++){
    const div = document.createElement('div');
    div.className = 'lanterna' + (i < faseAtual ? ' acesa' : '') + (i === faseAtual ? ' hoje' : '');
    div.innerHTML = SVG_LANTERNA;
    container.appendChild(div);
  }
}

// ===== Telas =====
const app = document.getElementById('app');

function telaBase(){
  return `
    <div class="titulo">Jornada da Thais</div>
    <div class="subtitulo">Uma fase por dia, um passo mais perto do seu objetivo</div>
    <div class="palco-personagem">${SVG_PERSONAGEM}</div>
    <div class="trilha" id="trilha"></div>
  `;
}

function renderEspera(faseAtual){
  app.innerHTML = telaBase() + `
    <div class="cartao tela-espera">
      <span class="icone-espera">🌙</span>
      <div class="contador-fase">Fase ${faseAtual - 1} concluída</div>
      <p>Você já cuidou da sua jornada de hoje. Volte amanhã para a Fase ${faseAtual} 🌱</p>
      <button class="botao secundario" onclick="location.reload()">Verificar novamente</button>
    </div>
  `;
  renderTrilha(faseAtual);
}

function renderInicio(faseAtual){
  app.innerHTML = telaBase() + `
    <div class="cartao">
      <div class="contador-fase">Fase ${faseAtual} de 300+</div>
      <p>Atravesse o pequeno labirinto de hoje para desbloquear sua pergunta.</p>
      <button class="botao" id="btn-comecar">Começar fase ${faseAtual}</button>
    </div>
  `;
  renderTrilha(faseAtual);
  document.getElementById('btn-comecar').addEventListener('click', () => {
    iniciarLabirinto(obterLabirintoDoDia(faseAtual), () => {
      renderPergunta(faseAtual);
    });
  });
}

function renderPergunta(faseAtual){
  const fase = obterFaseDoDia(faseAtual);
  app.innerHTML = `
    <div class="titulo">Você chegou! 🌾</div>
    <div class="modal-caixa" style="width:100%;max-width:420px;">
      <div class="pergunta-texto">${fase.pergunta}</div>
      <div id="opcoes"></div>
    </div>
  `;
  const container = document.getElementById('opcoes');
  fase.opcoes.forEach((texto, indice) => {
    const btn = document.createElement('button');
    btn.className = 'opcao';
    btn.textContent = texto;
    btn.addEventListener('click', () => responderPergunta(indice, fase, faseAtual, container));
    container.appendChild(btn);
  });
}

function responderPergunta(indiceEscolhido, fase, faseAtual, container){
  const botoes = container.querySelectorAll('.opcao');
  botoes.forEach(b => b.disabled = true);
  const acertou = indiceEscolhido === fase.correta;

  if(acertou){
    botoes[indiceEscolhido].classList.add('certa');
    setTimeout(() => renderResultado(fase, faseAtual), 700);
  } else {
    botoes[indiceEscolhido].classList.add('errada');
    botoes[fase.correta].classList.add('certa');
    setTimeout(() => {
      botoes.forEach(b => { b.disabled = false; b.classList.remove('errada','certa'); });
    }, 1300);
  }
}

function renderResultado(fase, faseAtual){
  registrarConclusao();
  app.innerHTML = `
    <div class="palco-personagem">${SVG_PERSONAGEM}</div>
    <div class="cartao">
      <div class="contador-fase">Resposta certa! ✨</div>
      <div class="mensagem-motivacional">"${fase.mensagem}"</div>
      <button class="botao" onclick="location.reload()">Voltar</button>
    </div>
    <div class="trilha" id="trilha"></div>
  `;
  renderTrilha(faseAtual + 1);
}

// ===== Início do app =====
async function iniciar(){
  await carregarDados();
  const faseAtual = getFaseAtual();
  if(jaJogouHoje()){
    renderEspera(faseAtual);
  } else {
    renderInicio(faseAtual);
  }
}

iniciar();
