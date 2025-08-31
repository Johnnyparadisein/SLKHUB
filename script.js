// Dropdown Management
document.querySelectorAll('.level-header').forEach(header => {
  header.addEventListener('click', () => {
    const dropdownId = header.getAttribute('data-dropdown');
    const content = document.getElementById(dropdownId);
    const isOpen = header.classList.contains('is-open');
    
    // Close all other dropdowns on the page
    document.querySelectorAll('.level-header').forEach(h => {
      h.classList.remove('is-open');
      const c = document.getElementById(h.getAttribute('data-dropdown'));
      if (c) c.classList.remove('is-open');
    });
    
    // Toggle current dropdown
    if (!isOpen) {
      header.classList.add('is-open');
      content.classList.add('is-open');
    }
  });
});

// Progress Tracking
function updateProgress(percentage) {
  const progressFill = document.querySelector('.progress-fill');
  if (progressFill) {
    progressFill.style.width = `${percentage}%`;
    progressFill.setAttribute('data-progress', percentage);
  }
}

// Lesson Progress Simulation
document.querySelectorAll('.lesson-card .btn').forEach((btn, index) => {
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    const card = btn.closest('.lesson-card');
    
    // Mark lesson as started/completed
    if (btn.textContent.includes('დაწყება')) {
      btn.textContent = btn.classList.contains('primary') ? 'გაგრძელება...' : 'დასრულებული ✓';
      btn.classList.remove('ghost');
      btn.classList.add('primary');
      card.style.opacity = '0.8';
      
      // Update progress
      const currentProgress = parseInt(document.querySelector('.progress-fill').getAttribute('data-progress')) || 0;
      const newProgress = Math.min(100, currentProgress + 15);
      updateProgress(newProgress);
    }
  });
});

// Tabs
const tabButtons = Array.from(document.querySelectorAll('.tab'));
const panels = {
  'tabbtn-nn': document.getElementById('tab-nn'),
  'tabbtn-temp': document.getElementById('tab-temp'),
  'tabbtn-tokens': document.getElementById('tab-tokens'),
};
tabButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    tabButtons.forEach(b => { b.classList.remove('is-active'); b.setAttribute('aria-selected', 'false'); });
    Object.values(panels).forEach(p => { p.classList.remove('is-active'); p.hidden = true; });
    btn.classList.add('is-active'); btn.setAttribute('aria-selected', 'true');
    const panel = panels[btn.id];
    if (panel) { panel.classList.add('is-active'); panel.hidden = false; }
  });
});

// Neural network mini-visualizer
(function neuralNetDemo(){
  const canvas = document.getElementById('nn-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  const inputNodes = 3, hiddenNodes = 5, outputNodes = 2;

  function randn() { return (Math.random()*2-1) * 0.7; }
  // fixed random weights for demo stability
  const W1 = Array.from({length: hiddenNodes}, () => Array.from({length: inputNodes}, randn));
  const b1 = Array.from({length: hiddenNodes}, () => randn());
  const W2 = Array.from({length: outputNodes}, () => Array.from({length: hiddenNodes}, randn));
  const b2 = Array.from({length: outputNodes}, () => randn());

  const nodes = {
    input: Array.from({length: inputNodes}, (_, i) => ({x: 80, y: 70 + i*(H-140)/(inputNodes-1), a: 0})),
    hidden: Array.from({length: hiddenNodes}, (_, i) => ({x: W/2, y: 40 + i*(H-80)/(hiddenNodes-1), a: 0})),
    output: Array.from({length: outputNodes}, (_, i) => ({x: W-80, y: H/2 + (i-0.5)*80, a: 0})),
  };

  const feat1 = document.getElementById('feat1');
  const feat2 = document.getElementById('feat2');
  const feat3 = document.getElementById('feat3');
  const btnForward = document.getElementById('btn-forward');
  const btnRand = document.getElementById('btn-rand');

  function sigmoid(x){ return 1 / (1 + Math.exp(-x)); }

  function forward(){
    const x = [parseFloat(feat1.value), parseFloat(feat2.value), parseFloat(feat3.value)];
    nodes.input.forEach((n, i) => n.a = x[i]);
    for (let j=0; j<hiddenNodes; j++){
      let s = b1[j];
      for (let i=0; i<inputNodes; i++) s += W1[j][i] * x[i];
      nodes.hidden[j].a = sigmoid(s);
    }
    const h = nodes.hidden.map(n => n.a);
    for (let k=0; k<outputNodes; k++){
      let s = b2[k];
      for (let j=0; j<hiddenNodes; j++) s += W2[k][j] * h[j];
      nodes.output[k].a = sigmoid(s);
    }
    draw();
  }

  function draw(){
    ctx.clearRect(0,0,W,H);
    ctx.lineWidth = 2;
    // edges input->hidden
    for (let i=0;i<inputNodes;i++){
      for (let j=0;j<hiddenNodes;j++){
        const w = W1[j][i];
        ctx.strokeStyle = w>0? `rgba(15,163,255,${Math.min(Math.abs(w),1)})` : `rgba(244,122,92,${Math.min(Math.abs(w),1)})`;
        drawEdge(nodes.input[i], nodes.hidden[j]);
      }
    }
    // edges hidden->output
    for (let j=0;j<hiddenNodes;j++){
      for (let k=0;k<outputNodes;k++){
        const w = W2[k][j];
        ctx.strokeStyle = w>0? `rgba(15,163,255,${Math.min(Math.abs(w),1)})` : `rgba(244,122,92,${Math.min(Math.abs(w),1)})`;
        drawEdge(nodes.hidden[j], nodes.output[k]);
      }
    }

    // nodes
    nodes.input.forEach(n => drawNode(n, '#4bd8ca'));
    nodes.hidden.forEach(n => drawNode(n, '#0fa3ff'));
    nodes.output.forEach(n => drawNode(n, '#f47a5c'));
  }

  function drawEdge(a, b){
    ctx.beginPath();
    ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }

  function drawNode(n, color){
    const r = 16 + n.a * 10;
    const grad = ctx.createRadialGradient(n.x-4, n.y-4, 4, n.x, n.y, r);
    grad.addColorStop(0, color);
    grad.addColorStop(1, 'white');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.arc(n.x, n.y, r, 0, Math.PI*2); ctx.fill();
    // activation ring
    ctx.lineWidth = 3;
    ctx.strokeStyle = color;
    ctx.beginPath(); ctx.arc(n.x, n.y, r+2, 0, Math.PI*2 * (0.05 + n.a*0.95)); ctx.stroke();
  }

  btnForward?.addEventListener('click', forward);
  btnRand?.addEventListener('click', () => {
    feat1.value = Math.random().toFixed(2);
    feat2.value = Math.random().toFixed(2);
    feat3.value = Math.random().toFixed(2);
    forward();
  });
  [feat1, feat2, feat3].forEach(el => el?.addEventListener('input', forward));
  forward();
})();

// Temperature demo (client-only sampling mock)
(function tempDemo(){
  const slider = document.getElementById('temperature');
  const prompt = document.getElementById('prompt');
  const btn = document.getElementById('btn-generate');
  const out = document.getElementById('gen-output');
  if (!slider || !prompt || !btn || !out) return;

  const candidates = [
    'AI ცვლის ყოველდღიურობას: უბრალო იდეებს აქცევს პროდუქტად.',
    'ხელოვნური ინტელექტი პერსონალურ ასისტენტად გვიქცევს მონაცემებს.',
    'ტექნოლოგია და შემოქმედება ერთიანდება, როცა AI-ს სწორად ვიყენებთ.',
    'ალგორითმები სწავლობენ მაგალითებიდან და უწყვეტად უმჯობესდებიან.',
    'AI არის დიალოგი ადამიანსა და მანქანას შორის.'
  ];

  function sample(temp){
    const base = candidates.slice();
    // simple temperature effect: shuffle amount depends on temp
    const swaps = Math.floor(1 + temp * 8);
    for (let i=0;i<swaps;i++){
      const a = Math.floor(Math.random()*base.length);
      const b = Math.floor(Math.random()*base.length);
      [base[a], base[b]] = [base[b], base[a]];
    }
    const choice = base[Math.floor(Math.random()*base.length)];
    return choice;
  }

  btn.addEventListener('click', () => {
    const t = parseFloat(slider.value);
    const p = prompt.value.trim();
    out.textContent = '...';
    setTimeout(() => {
      const text = sample(t);
      out.innerHTML = `<strong>ტემპერატურა ${t.toFixed(2)}</strong><br>${p ? p + ' — ' : ''}${text}`;
    }, 250);
  });
})();

// Tokenizer demo (naive)
(function tokenizer(){
  const input = document.getElementById('tok-input');
  const tokensEl = document.getElementById('tokens');
  const chars = document.getElementById('char-count');
  const words = document.getElementById('word-count');
  const tokensCount = document.getElementById('token-count');
  if (!input || !tokensEl) return;

  function tokenize(text){
    // naive: split by spaces/punctuation similar to wordpieces, approximate token count
    const pieces = text.trim().length ? text.match(/[\p{L}\p{N}]+|[\p{P}\p{S}]/gu) || [] : [];
    return pieces;
  }

  function update(){
    const text = input.value;
    const pieces = tokenize(text);
    tokensEl.innerHTML = '';
    pieces.forEach(p => {
      const span = document.createElement('span');
      span.className = 'token';
      span.textContent = p;
      tokensEl.appendChild(span);
    });
    chars.textContent = `${text.length} ასო`;
    const wordCount = (text.trim().match(/\S+/g) || []).length;
    words.textContent = `${wordCount} სიტყვა`;
    tokensCount.textContent = `~${pieces.length} ტოკენი`;
  }

  input.addEventListener('input', update);
})();


