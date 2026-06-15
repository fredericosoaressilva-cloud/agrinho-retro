// =================================================================
// AGRINHO ADVENTURE - Versão Completa e Funcionando
// =================================================================

let estadoJogo = 'MAPA'; 

let fases = [
  { x: 80,  y: 200, aberta: true,  concluida: false, titulo: "1. Rio" },
  { x: 200, y: 100, aberta: false, concluida: false, titulo: "2. Coleta" },
  { x: 320, y: 200, aberta: false, concluida: false, titulo: "3. Quiz" },
  { x: 440, y: 100, aberta: false, concluida: false, titulo: "4. Abelha" },
  { x: 540, y: 200, aberta: false, concluida: false, titulo: "5. Pulo" },
  { x: 440, y: 340, aberta: false, concluida: false, titulo: "6. Mario" },
  { x: 200, y: 340, aberta: false, concluida: false, titulo: "7. Sonic" }
];

let faseAtual = 0;
let playerMapa = { x: 80, y: 200, targetX: 80, targetY: 200 };

// ====================== PARTÍCULAS ======================
let particulas = [];

class Particula {
  constructor(x, y, cor) {
    this.x = x; this.y = y;
    this.vx = random(-3, 3);
    this.vy = random(-4, -1);
    this.vida = random(35, 55);
    this.cor = cor;
    this.tam = random(5, 9);
  }
  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.vy += 0.12;
    this.vida--;
    this.tam *= 0.97;
  }
  draw() {
    noStroke();
    fill(this.cor);
    circle(this.x, this.y, this.tam);
  }
}

function criarParticulas(x, y, qtd, cor) {
  for (let i = 0; i < qtd; i++) {
    particulas.push(new Particula(x, y, cor));
  }
}

// ====================== VARIÁVEIS DAS FASES ======================
let lixosRio = [], lixosColetadosFase1 = 0, tempoFase1 = 0;
let sementeX, sementeY, sementeVel, venenoX, venenoY, venenoVel, pontosFase2 = 0;
let perguntaAtual = 0;

let quizPerguntas = [
  { pergunta: "Qual técnica evita erosão?", alternativas: ["A) Queimada", "B) Plantio Direto", "C) Monocultura"], correta: 1 },
  { pergunta: "O que é Controle Biológico?", alternativas: ["A) Predadores naturais", "B) Defensivos químicos", "C) Sementes artificiais"], correta: 0 },
  { pergunta: "Vantagem da Rotação de Culturas?", alternativas: ["A) Terra parada", "B) Recuperar solo", "C) Tratores antigos"], correta: 1 }
];

let tamanhoCadeia = 30;
let playerGridX = 1, playerGridY = 1;
let venenos = [{ x: 18, y: 13, delay: 15, tempo: 0 }, { x: 1, y: 13, delay: 20, tempo: 0 }];

let mapaLabirinto = [
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
  [1,0,0,0,1,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1],
  [1,0,1,0,1,0,1,1,1,1,0,1,0,1,1,1,1,1,0,1],
  [1,0,1,0,0,0,0,0,0,1,0,0,0,1,0,0,0,0,0,1],
  [1,0,1,1,1,1,1,1,0,1,1,1,1,1,0,1,1,1,1,1],
  [1,0,0,0,0,0,0,1,0,0,0,0,0,1,0,1,0,0,0,1],
  [1,1,1,1,0,1,0,1,1,1,1,1,0,1,0,1,0,1,1,1],
  [1,0,0,0,0,1,0,0,0,0,0,0,0,0,0,1,0,0,0,1],
  [1,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,1,1,1,0,1,1,1,0,1,1,1,0,1,1,1,1,1,0,1],
  [1,0,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,1],
  [1,0,1,1,1,1,0,1,1,1,0,1,1,1,0,1,1,1,0,1],
  [1,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,2,1],
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
];

let dinoY=300, dinoVelY=0, dinoNoChao=true, pontosFase5=0, velocidadeObstaculo=5.8;
let obstaculosDino = [];

let marioX=50, marioY=350, marioVy=0, marioVx=0, marioNoChao=false, cameraX=0, fimFase6X=1250;
let plataformasMario = [], inimigosMario = [];

let sonicPista = 1, sonicY = 220, pontosFase7 = 0, velocidadeSonic = 11.5;
let itensSonic = [], timerItensSonic = 0, chaoScrollX = 0;

// =================================================================
// SETUP
// =================================================================
function setup() {
  createCanvas(600, 450);
  textFont('Press Start 2P');
  textAlign(CENTER, CENTER);
}

// =================================================================
// DRAW
// =================================================================
function draw() {
  for (let i = particulas.length - 1; i >= 0; i--) {
    particulas[i].update();
    if (particulas[i].vida <= 0) particulas.splice(i, 1);
    else particulas[i].draw();
  }

  if (estadoJogo === 'MAPA') desenharMapa();
  else if (estadoJogo === 'FASE_1') rodarFase1();
  else if (estadoJogo === 'FASE_2') rodarFase2();
  else if (estadoJogo === 'FASE_3') rodarFase3();
  else if (estadoJogo === 'FASE_4') rodarFase4();
  else if (estadoJogo === 'FASE_5') rodarFase5();
  else if (estadoJogo === 'FASE_6') rodarFase6();
  else if (estadoJogo === 'FASE_7') rodarFase7();
  else if (estadoJogo === 'VITORIA_FASE') telaVitoriaFase();
  else if (estadoJogo === 'GAME_OVER') telaGameOver();
  else if (estadoJogo === 'ZEZEROU_O_JOGO') telaFinalDoJogo();
}

// =================================================================
// MAPA E TELAS
// =================================================================
function desenharMapa() {
  background(15, 48, 25);
  for (let i = 0; i < height; i += 5) { stroke(35, 95, 55, 85); line(0, i, width, i); }

  stroke(90, 190, 110); strokeWeight(16);
  for (let i = 0; i < fases.length-1; i++) line(fases[i].x, fases[i].y, fases[i+1].x, fases[i+1].y);
  stroke(200, 255, 170); strokeWeight(7);
  for (let i = 0; i < fases.length-1; i++) line(fases[i].x, fases[i].y, fases[i+1].x, fases[i+1].y);

  for (let i = 0; i < fases.length; i++) {
    let f = fases[i];
    let cor = f.concluida ? '#4CAF50' : f.aberta ? '#FFEB3B' : '#555';
    fill(cor + 'AA'); ellipse(f.x, f.y, 56, 56);
    fill(cor); ellipse(f.x, f.y, 37, 37);
    fill(255); textSize(11); text(f.titulo, f.x, f.y - 40);
  }

  playerMapa.x = lerp(playerMapa.x, playerMapa.targetX, 0.15);
  playerMapa.y = lerp(playerMapa.y, playerMapa.targetY, 0.15);
  fill(255, 110, 30); ellipse(playerMapa.x, playerMapa.y, 31, 31);
  textSize(27); text('🌱', playerMapa.x, playerMapa.y + 8);

  fill(200, 255, 220); textSize(13);
  text("1-7 = Escolher   |   ESPAÇO = Jogar", width/2, height - 22);
}

function telaVitoriaFase() {
  fill(0,0,0,210); rect(0,0,width,height);
  fill(100, 255, 160); textSize(36); text("FASE CONCLUÍDA! 🌾", width/2, height/2-35);
  fill(255); textSize(16); text("ENTER ou ESPAÇO", width/2, height/2+55);
}

function telaGameOver() {
  fill(170, 20, 20, 230); rect(0,0,width,height);
  fill(255); textSize(46); text("GAME OVER", width/2, height/2-45);
  fill(255, 210, 90); textSize(18); text("Tente novamente!", width/2, height/2+25);
}

function telaFinalDoJogo() {
  background(8, 38, 18);
  fill(255, 245, 110); textSize(37); text("🏆 VOCÊ ZEROU! 🏆", width/2, height/2-85);
  fill(170, 255, 190); textSize(19); text("O planeta está salvo!", width/2, height/2-20);
  fill(255); textSize(14); text("ENTER para voltar", width/2, height/2+95);
}

// =================================================================
// FASES
// =================================================================
function resetarFase1() {
  lixosColetadosFase1 = 0;
  tempoFase1 = millis() + 10000;
  lixosRio = [];
  for (let i = 0; i < 7; i++) {
    lixosRio.push({x: random(50,width-50), y: random(140,height-90), vx: random(-3,3), vy: random(-2.5,2.5), emoji: random(['🧴','🛍️','📦','🪣'])});
  }
}

function rodarFase1() {
  background('#29B6F6');
  fill(139, 69, 19); rect(0,0,width,78); rect(0,height-48,width,48);
  fill(0); textSize(20); text('Lixos: ' + (7 - lixosColetadosFase1), width/2, 38);
  let t = Math.ceil((tempoFase1 - millis()) / 1000);
  text(t + 's', width/2, 70);
  if (t <= 0) { estadoJogo = 'GAME_OVER'; criarParticulas(width/2, height/2, 40, '#FF5252'); }

  for (let i = lixosRio.length - 1; i >= 0; i--) {
    let l = lixosRio[i];
    l.x += l.vx; l.y += l.vy;
    if (l.x < 30 || l.x > width-30) l.vx *= -1;
    if (l.y < 110 || l.y > height-70) l.vy *= -1;
    textSize(36); text(l.emoji, l.x, l.y);
  }
}

function resetarFase2() {
  pontosFase2 = 0;
  sementeX = random(40, width-40); sementeY = -30; sementeVel = 7;
  venenoX = random(40, width-40); venenoY = -200; venenoVel = 5.5;
}

function rodarFase2() {
  background('#FFEE58');
  fill(0); textSize(18); text('Pontos: ' + pontosFase2 + '/70', width/2, 55);
  sementeY += sementeVel; venenoY += venenoVel;
  textSize(32); text('🌱', sementeX, sementeY); text('☣️', venenoX, venenoY);
  fill('#2E7D32'); rect(mouseX-40, height-38, 80, 20, 8);

  if (sementeY > height-45 && sementeX > mouseX-40 && sementeX < mouseX+40) {
    pontosFase2 += 14; criarParticulas(sementeX, height-50, 16, '#66BB6A');
    sementeX = random(40,width-40); sementeY = -40; sementeVel = random(7,9.5);
  }
  if (venenoY > height-45 && venenoX > mouseX-40 && venenoX < mouseX+40) {
    pontosFase2 -= 20; criarParticulas(venenoX, height-50, 12, '#FF5252');
    venenoY = -80;
  }
  if (sementeY > height) { sementeX = random(40,width-40); sementeY = -40; }
  if (venenoY > height) { venenoX = random(40,width-40); venenoY = -100; }

  if (pontosFase2 >= 70) ganarFase(1);
  if (pontosFase2 < -15) { estadoJogo = 'GAME_OVER'; criarParticulas(width/2, 200, 30, '#FF5252'); }
}

function rodarFase3() {
  background('#FFCC80');
  let p = quizPerguntas[perguntaAtual];
  fill('#E65100'); textSize(22); text('Pergunta ' + (perguntaAtual+1) + '/3', width/2, 55);
  fill(0); textSize(15); text(p.pergunta, width/2, 115);

  for (let i = 0; i < 3; i++) {
    let btnY = 190 + i * 65;
    fill(mouseY > btnY && mouseY < btnY+52 && mouseX > 40 && mouseX < 560 ? '#FFB74D' : 255);
    stroke('#E65100'); strokeWeight(3); rect(40, btnY, 520, 52, 12);
    noStroke(); fill(0); textAlign(LEFT, CENTER);
    text(p.alternativas[i], 70, btnY + 26);
  }
  textAlign(CENTER, CENTER);
}

function resetarFase4() {
  playerGridX = 1; playerGridY = 1;
  venenos[0].tempo = 0; venenos[1].tempo = 0;
}

function rodarFase4() {
  background('#1A237E');

  for (let l = 0; l < mapaLabirinto.length; l++) {
    for (let c = 0; c < mapaLabirinto[l].length; c++) {
      let x = c * tamanhoCadeia;
      let y = l * tamanhoCadeia;
      if (mapaLabirinto[l][c] === 1) {
        fill('#1B5E20'); rect(x, y, tamanhoCadeia, tamanhoCadeia, 4);
      } else if (mapaLabirinto[l][c] === 2) {
        textSize(28); text('🌳', x + 15, y + 18);
      }
    }
  }

  textSize(28);
  for (let v of venenos) {
    v.tempo++;
    if (v.tempo >= v.delay) {
      v.tempo = 0;
      let nx = v.x, ny = v.y;
      if (v.x < playerGridX) nx++;
      else if (v.x > playerGridX) nx--;
      if (v.y < playerGridY) ny++;
      else if (v.y > playerGridY) ny--;

      if (mapaLabirinto[ny][nx] !== 1) { v.x = nx; v.y = ny; }
    }
    text('☣️', v.x * tamanhoCadeia + 15, v.y * tamanhoCadeia + 15);

    if (v.x === playerGridX && v.y === playerGridY) {
      estadoJogo = 'GAME_OVER';
      criarParticulas(playerGridX * tamanhoCadeia + 15, playerGridY * tamanhoCadeia + 15, 25, '#FF5252');
    }
  }

  text('🐝', playerGridX * tamanhoCadeia + 15, playerGridY * tamanhoCadeia + 15);

  if (mapaLabirinto[playerGridY][playerGridX] === 2) ganarFase(3);

  fill(255); textSize(14); text("Setas para mover a abelha", width/2, 35);
}

function resetarFase5() { dinoY=300; dinoVelY=0; dinoNoChao=true; obstaculosDino=[]; pontosFase5=0; velocidadeObstaculo=5.8; }
function rodarFase5() {
  background('#81D4FA');
  fill('#5D4037'); rect(0,340,width,110);
  fill(0); textSize(20); text('Pontos: ' + pontosFase5 + '/18', width/2, 45);
  dinoVelY += 1.1; dinoY += dinoVelY;
  if (dinoY >= 300) { dinoY = 300; dinoVelY = 0; dinoNoChao = true; }
  textSize(48); text('🏃', 90, dinoY + 25);

  if (frameCount % 55 === 0) obstaculosDino.push({x: width + 30, y: 300});
  for (let i = obstaculosDino.length-1; i >= 0; i--) {
    let o = obstaculosDino[i];
    o.x -= velocidadeObstaculo;
    textSize(38); text('🔥', o.x, o.y + 25);
    if (dist(90, dinoY, o.x, o.y) < 35) { estadoJogo = 'GAME_OVER'; criarParticulas(90, dinoY, 30, '#FF5252'); }
    if (o.x < -40) { obstaculosDino.splice(i,1); pontosFase5++; if(pontosFase5 % 4 === 0) velocidadeObstaculo += 0.7; }
  }
  if (pontosFase5 >= 18) ganarFase(4);
}

function resetarFase6() {
  marioX=50; marioY=350; marioVy=0; marioVx=0; marioNoChao=false; cameraX=0;
  plataformasMario = [{x:220,y:250,w:130,h:30},{x:480,y:180,w:160,h:30},{x:720,y:270,w:110,h:30},{x:950,y:190,w:140,h:30}];
  inimigosMario = [{x:320,y:350,vx:-2.5,minX:220,maxX:420,vivo:true},{x:620,y:350,vx:-3,minX:500,maxX:750,vivo:true}];
}

function rodarFase6() {
  background('#5C94FC');
  if (keyIsDown(LEFT_ARROW)) marioVx = -5.5;
  else if (keyIsDown(RIGHT_ARROW)) marioVx = 5.5;
  else marioVx *= 0.85;

  marioX += marioVx; marioVy += 0.85; marioY += marioVy;
  if (marioY >= 350) { marioY = 350; marioVy = 0; marioNoChao = true; }

  cameraX = lerp(cameraX, marioX - 180, 0.1);
  if (cameraX < 0) cameraX = 0;

  push(); translate(-cameraX, 0);
  fill('#D84315'); for (let x = 0; x < fimFase6X; x += 45) rect(x, 350, 45, 120);
  fill('#E64A19');
  for (let p of plataformasMario) rect(p.x, p.y, p.w, p.h, 6);

  for (let e of inimigosMario) {
    if (!e.vivo) continue;
    e.x += e.vx;
    if (e.x < e.minX || e.x > e.maxX) e.vx *= -1;
    textSize(32); text('🛢️', e.x, e.y);
    if (abs(marioX - e.x) < 30 && abs(marioY - e.y) < 35) {
      if (marioVy > 0 && marioY < e.y) { e.vivo = false; marioVy = -13; }
      else { estadoJogo = 'GAME_OVER'; }
    }
  }
  textSize(42); text('🌳', 1180, 340); text('🚩', 1140, 170);
  textSize(38); text('👨‍🌾', marioX, marioY);
  pop();

  if (marioX >= 1150) ganarFase(5);
}

function resetarFase7() {
  sonicPista = 1; sonicY = 220; pontosFase7 = 0; itensSonic = []; timerItensSonic = 0; chaoScrollX = 0;
}

function rodarFase7() {
  background('#004D40');
  chaoScrollX -= velocidadeSonic * 0.85;
  if (chaoScrollX <= -90) chaoScrollX = 0;

  stroke('#00695C'); strokeWeight(6);
  line(0,160,width,160); line(0,255,width,255); line(0,345,width,345);

  stroke('#00BFA5'); strokeWeight(3);
  for (let x = chaoScrollX; x < width + 100; x += 85) line(x, 160, x-30, 345);

  sonicY = lerp(sonicY, 195 + sonicPista * 78, 0.32);
  textSize(55); text('🦔', 115, sonicY);

  timerItensSonic++;
  if (timerItensSonic > 14) {
    let pista = floor(random(0,3));
    let tipo = random() < 0.72 ? 'MOEDA' : 'ESPINHO';
    itensSonic.push({x: width + 50, pista, tipo});
    timerItensSonic = 0;
  }

  for (let i = itensSonic.length-1; i >= 0; i--) {
    let it = itensSonic[i];
    it.x -= velocidadeSonic;
    let iy = 195 + it.pista * 78;
    textSize(38);
    if (it.tipo === 'MOEDA') {
      text('💧', it.x, iy);
      if (it.x > 95 && it.x < 145 && it.pista === sonicPista) {
        pontosFase7 += 18;
        criarParticulas(it.x, iy, 22, '#81D4FA');
        itensSonic.splice(i,1);
      }
    } else {
      text('🌵', it.x, iy);
      if (it.x > 95 && it.x < 145 && it.pista === sonicPista) {
        pontosFase7 -= 28;
        criarParticulas(it.x, iy, 16, '#FF5252');
        itensSonic.splice(i,1);
      }
    }
    if (it.x < -50) itensSonic.splice(i,1);
  }

  fill(255); textSize(19); text("SONIC SPEED!", width/2, 38);
  fill('#81D4FA'); textSize(26); text("Água: " + pontosFase7 + " / 130", width/2, 78);

  if (pontosFase7 >= 130) { fases[6].concluida = true; estadoJogo = 'ZEZEROU_O_JOGO'; criarParticulas(width/2, height/2, 60, '#FFEB3B'); }
  if (pontosFase7 < -40) estadoJogo = 'GAME_OVER';
}

// =================================================================
// FUNÇÕES AUXILIARES
// =================================================================
function moverParaFase(i) {
  faseAtual = i;
  playerMapa.targetX = fases[i].x;
  playerMapa.targetY = fases[i].y;
}

function ganarFase(i) {
  fases[i].concluida = true;
  if (i + 1 < fases.length) fases[i + 1].aberta = true;
  estadoJogo = 'VITORIA_FASE';
  criarParticulas(width/2, height/2 - 50, 45, '#4CAF50');
}

function mousePressed() {
  if (estadoJogo === 'FASE_1') {
    for (let i = lixosRio.length-1; i >= 0; i--) {
      if (dist(mouseX, mouseY, lixosRio[i].x, lixosRio[i].y) < 30) {
        lixosRio.splice(i,1);
        lixosColetadosFase1++;
        criarParticulas(mouseX, mouseY, 12, '#4FC3F7');
        if (lixosColetadosFase1 >= 7) ganarFase(0);
      }
    }
  }
  if (estadoJogo === 'FASE_3') {
    let p = quizPerguntas[perguntaAtual];
    for (let i = 0; i < 3; i++) {
      let btnY = 190 + i * 65;
      if (mouseX > 40 && mouseX < 560 && mouseY > btnY && mouseY < btnY + 52) {
        if (i === p.correta) {
          perguntaAtual++;
          if (perguntaAtual >= quizPerguntas.length) ganarFase(2);
        } else {
          estadoJogo = 'GAME_OVER';
          criarParticulas(width/2, height/2, 35, '#FF5252');
        }
      }
    }
  }
}

// =================================================================
// INICIALIZAÇÃO
// =================================================================
function keyPressed() {
  // (mesmo código de antes)
  if (estadoJogo === 'MAPA') {
    if (key === '1') moverParaFase(0);
    if (key === '2' && fases[1].aberta) moverParaFase(1);
    if (key === '3' && fases[2].aberta) moverParaFase(2);
    if (key === '4' && fases[3].aberta) moverParaFase(3);
    if (key === '5' && fases[4].aberta) moverParaFase(4);
    if (key === '6' && fases[5].aberta) moverParaFase(5);
    if (key === '7' && fases[6].aberta) moverParaFase(6);

    if (keyCode === ENTER || key === ' ') {
      if (faseAtual === 0) { resetarFase1(); estadoJogo = 'FASE_1'; }
      if (faseAtual === 1) { resetarFase2(); estadoJogo = 'FASE_2'; }
      if (faseAtual === 2) { perguntaAtual = 0; estadoJogo = 'FASE_3'; }
      if (faseAtual === 3) { resetarFase4(); estadoJogo = 'FASE_4'; }
      if (faseAtual === 4) { resetarFase5(); estadoJogo = 'FASE_5'; }
      if (faseAtual === 5) { resetarFase6(); estadoJogo = 'FASE_6'; }
      if (faseAtual === 6) { resetarFase7(); estadoJogo = 'FASE_7'; }
    }
  } 
  else if ((estadoJogo === 'VITORIA_FASE' || estadoJogo === 'GAME_OVER' || estadoJogo === 'ZEZEROU_O_JOGO') && (keyCode === ENTER || key === ' ')) {
    estadoJogo = 'MAPA';
  }

  if (estadoJogo === 'FASE_4') {
    let px = playerGridX, py = playerGridY;
    if (keyCode === LEFT_ARROW) px--;
    if (keyCode === RIGHT_ARROW) px++;
    if (keyCode === UP_ARROW) py--;
    if (keyCode === DOWN_ARROW) py++;
    if (mapaLabirinto[py] && mapaLabirinto[py][px] !== 1) {
      playerGridX = px;
      playerGridY = py;
    }
  }
}