const translations = {
  pt: {
    title: 'Styke Vizualizer | Visualizador de áudio para Windows',
    description: 'Styke Vizualizer, visualizador de áudio flutuante para Windows. Explore os modos Spectrum, Wave e Pulse.',
    navigation: 'Navegação principal',
    language: 'Idioma',
    modes: 'Modos da demonstração',
    demo: 'Demo',
    features: 'Recursos',
    platform: 'VISUALIZADOR DE ÁUDIO PARA WINDOWS',
    headline: ['O som ganha', 'forma.'],
    intro: 'Um visualizador flutuante que reage ao áudio do seu PC, com vidro ao vivo e três formas de acompanhar o som.',
    download: 'Baixar para Windows',
    tryDemo: 'Testar demo',
    preview: 'DEMONSTRAÇÃO',
    play: 'Animar',
    pause: 'Pausar',
    pulse: 'Anéis que pulsam com a batida.',
    spectrum: 'Barras que mostram a intensidade das frequências.',
    wave: 'Uma onda que acompanha o movimento do som.',
    featuresTitle: 'Do seu jeito, na sua tela.',
    glass: 'Vidro ao vivo',
    glassDetail: 'O fundo do painel acompanha as janelas abertas, com desfoque e refração colorida nas bordas.',
    audio: 'Áudio do sistema',
    audioDetail: 'Visualize músicas, vídeos e jogos. Ajuste o subgrave para dar espaço à batida no modo Pulse.',
    floating: 'Sempre à mão',
    floatingDetail: 'Mova o painel pela tela, fixe-o acima dos apps e ajuste a sensibilidade ao seu gosto.',
    downloadTitle: 'Instale o Styke Vizualizer',
    installDetail: 'Baixe o instalador x64, execute-o e abra o Styke no Windows.',
    pending: 'Download público em preparação.',
    releases: 'Versões no GitHub',
    license: 'Licença',
    support: 'Apoiar no Patreon'
  },
  en: {
    title: 'Styke Vizualizer | Audio visualizer for Windows',
    description: 'Styke Vizualizer is a floating audio visualizer for Windows. Explore Spectrum, Wave and Pulse.',
    navigation: 'Main navigation',
    language: 'Language',
    modes: 'Demo modes',
    demo: 'Demo',
    features: 'Features',
    platform: 'AUDIO VISUALIZER FOR WINDOWS',
    headline: ['Sound takes', 'shape.'],
    intro: 'A floating visualizer that reacts to your PC audio, with live glass and three ways to see the sound.',
    download: 'Download for Windows',
    tryDemo: 'Try the demo',
    preview: 'INTERACTIVE DEMO',
    play: 'Animate',
    pause: 'Pause',
    pulse: 'Rings that pulse to the beat.',
    spectrum: 'Bars that show the intensity of each frequency.',
    wave: 'A waveform that follows the movement of sound.',
    featuresTitle: 'Make it yours.',
    glass: 'Live glass',
    glassDetail: 'The panel follows the windows behind it, with soft blur and colorful edge refraction.',
    audio: 'System audio',
    audioDetail: 'Visualize music, videos and games. Dial back the sub-bass to bring out the beat in Pulse mode.',
    floating: 'Always within reach',
    floatingDetail: 'Move the panel, pin it above other apps and adjust the sensitivity to your taste.',
    downloadTitle: 'Install Styke Vizualizer',
    installDetail: 'Download the x64 installer, run it and open Styke on Windows.',
    pending: 'Public download coming soon.',
    releases: 'Releases on GitHub',
    license: 'License',
    support: 'Support on Patreon'
  }
};

const modeButtons = document.querySelectorAll('[data-mode]');
const languageButtons = document.querySelectorAll('[data-language]');
const canvas = document.querySelector('#visual');
const context = canvas.getContext('2d');
const play = document.querySelector('#play');
const modeDescription = document.querySelector('#mode-description');
let language = 'pt';
let mode = 'pulse';
let playing = false;
let animation;
let time = 0;
let startedAt;

function refreshDemoText() {
  const copy = translations[language];
  modeDescription.textContent = copy[mode];
  document.querySelector('#play-label').textContent = playing ? copy.pause : copy.play;
  document.querySelector('#play-symbol').textContent = playing ? 'Ⅱ' : '▶';
  play.setAttribute('aria-pressed', playing);
}

function setLanguage(next) {
  language = next;
  const copy = translations[next];
  document.documentElement.lang = next === 'pt' ? 'pt-BR' : 'en';
  document.title = copy.title;
  for (const element of document.querySelectorAll('[data-text]')) {
    const value = copy[element.dataset.text];
    if (element.tagName === 'META') element.content = value;
    else if (Array.isArray(value)) {
      const accent = document.createElement('em');
      accent.textContent = value[1];
      element.replaceChildren(value[0], accent);
    } else element.textContent = value;
  }
  for (const element of document.querySelectorAll('[data-label]')) {
    element.setAttribute('aria-label', copy[element.dataset.label]);
  }
  for (const button of languageButtons) button.setAttribute('aria-pressed', button.dataset.language === next);
  refreshDemoText();
}

function draw() {
  const { width, height } = canvas;
  const center = height / 2;
  context.clearRect(0, 0, width, height);
  context.lineCap = 'round';
  const gradient = context.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, '#97dfff');
  gradient.addColorStop(.52, '#f9f1ff');
  gradient.addColorStop(1, '#c5a2ff');
  context.strokeStyle = gradient;
  context.shadowColor = '#c3aaff';
  context.shadowBlur = 13;
  const beat = Math.pow((1 + Math.cos(time * 9)) / 2, 6);

  if (mode === 'pulse') {
    for (let ring = 0; ring < 4; ring++) {
      context.globalAlpha = 1 - ring * .19;
      context.lineWidth = 4 - ring * .53;
      context.beginPath();
      const radius = 44 + ring * 17 + (playing ? beat * (8 + ring * 2) : 0);
      context.arc(width / 2, center, radius, 0, 2 * Math.PI);
      context.stroke();
    }
    context.globalAlpha = 1;
  } else if (mode === 'spectrum') {
    context.lineWidth = 6;
    for (let i = 0; i < 37; i++) {
      const amplitude = (.34 + .66 * Math.abs(Math.sin(i * .42 + time * 4))) *
        (.37 + .63 * Math.sin(i * Math.PI / 36)) * (40 + beat * 66);
      const x = 47 + i * (width - 94) / 36;
      context.beginPath();
      context.moveTo(x, center - amplitude);
      context.lineTo(x, center + amplitude);
      context.stroke();
    }
  } else {
    context.lineWidth = 5;
    context.beginPath();
    for (let x = 30; x <= width - 30; x += 4) {
      const phase = (x - 30) / (width - 60);
      const amplitude = Math.sin(Math.PI * phase) * (44 + beat * 30);
      const y = center + Math.sin(phase * 30 - time * 9) * amplitude;
      if (x === 30) context.moveTo(x, y);
      else context.lineTo(x, y);
    }
    context.stroke();
  }
  context.shadowBlur = 0;
}

function animate(now) {
  startedAt ??= now - time * 1000;
  time = (now - startedAt) / 1000;
  draw();
  animation = requestAnimationFrame(animate);
}

function setPlaying(next) {
  playing = next;
  cancelAnimationFrame(animation);
  startedAt = undefined;
  if (playing) animation = requestAnimationFrame(animate);
  else draw();
  refreshDemoText();
}

for (const button of modeButtons) {
  button.addEventListener('click', () => {
    mode = button.dataset.mode;
    for (const item of modeButtons) item.setAttribute('aria-pressed', item === button);
    refreshDemoText();
    draw();
  });
}
for (const button of languageButtons) {
  button.addEventListener('click', () => {
    setLanguage(button.dataset.language);
    try { localStorage.setItem('styke-language', language); } catch {}
  });
}
play.addEventListener('click', () => setPlaying(!playing));
document.addEventListener('visibilitychange', () => {
  if (document.hidden && playing) setPlaying(false);
});

const { repository, asset, patreon } = window.stykeSite;
if (/^[\w-]+\/[\w.-]+$/.test(repository) && /^[\w.-]+\.exe$/.test(asset)) {
  const releases = 'https://github.com/' + repository + '/releases';
  const releaseLink = document.querySelector('#release-link');
  releaseLink.href = releases;
  releaseLink.hidden = false;
  const endpoint = 'https://api.github.com/repos/' + repository + '/releases/latest';
  fetch(endpoint, { signal: AbortSignal.timeout(5000) }).then(async response => {
    if (!response.ok) return;
    const release = await response.json();
    const available = release.assets?.find(file => file.name === asset);
    if (!available) return;
    for (const link of document.querySelectorAll('[data-download]')) {
      link.href = releases + '/latest/download/' + encodeURIComponent(asset);
      link.hidden = false;
    }
    document.querySelector('#download-status').hidden = true;
  }).catch(() => {});
}
if (/^https:\/\/(?:www\.)?patreon\.com\//i.test(patreon)) {
  const support = document.querySelector('#support');
  support.href = patreon;
  support.hidden = false;
}

try {
  if (localStorage.getItem('styke-language') === 'en') language = 'en';
} catch {}
setLanguage(language);
draw();
