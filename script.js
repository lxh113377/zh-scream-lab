(function(){
  var STATIC = location.search.indexOf('static') >= 0;
  var count = 0;
  var numEl = document.getElementById('count');
  var btn = document.getElementById('screamBtn');
  var canvas = document.getElementById('wave');
  var ctx = canvas.getContext('2d');
  var meterFill = document.getElementById('meterFill');
  var meterText = document.getElementById('meterText');
  var histEl = document.getElementById('hist');
  var soundChk = document.getElementById('soundChk');
  var history = [];

  /* ---------- 波形 ---------- */
  function drawWave(seed){
    var w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#1A1035';
    ctx.fillRect(0, 0, w, h);

    var colors = ['#FFE24B', '#FF5CA8', '#7C3AED'];
    for (var layer = 0; layer < 3; layer++){
      ctx.beginPath();
      ctx.strokeStyle = colors[layer];
      ctx.lineWidth = 3 - layer * 0.6;
      ctx.globalAlpha = 0.95 - layer * 0.22;
      var amp = 46 - layer * 11;
      var freq = 0.021 + layer * 0.012;
      for (var x = 0; x <= w; x += 2){
        var y = h / 2 +
          Math.sin(x * freq + seed + layer) * amp +
          Math.sin(x * freq * 2.7 + seed * 1.7) * (amp * 0.34);
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  drawWave(0.6);

  /* ---------- Web Audio：现场合成一声怪叫 ---------- */
  var actx = null;
  function screamSound(baseHz){
    if (!soundChk || !soundChk.checked) return;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!actx) actx = new AC();
      if (actx.state === 'suspended') actx.resume();

      var t0 = actx.currentTime;
      var osc = actx.createOscillator();
      var gain = actx.createGain();
      var filter = actx.createBiquadFilter();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(baseHz, t0);
      osc.frequency.exponentialRampToValueAtTime(baseHz * 2.4, t0 + 0.09);
      osc.frequency.exponentialRampToValueAtTime(baseHz * 0.62, t0 + 0.46);

      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(baseHz * 3, t0);
      filter.Q.value = 6;

      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(0.16, t0 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.52);

      osc.connect(filter); filter.connect(gain); gain.connect(actx.destination);
      osc.start(t0); osc.stop(t0 + 0.55);
    } catch (e) { /* 静音也不影响计数 */ }
  }

  /* ---------- 抽象指数 ---------- */
  var WORDS = ['有点抽象', '挺抽象的', '非常抽象', '已经无法描述', '室友开始投诉了'];
  function wordFor(v){
    var i = Math.floor((v - 40) / 12);
    if (i < 0) i = 0;
    if (i > 4) i = 4;
    return WORDS[i];
  }
  function setMeter(v){
    meterFill.style.width = v + '%';
    meterText.textContent = '今日抽象指数 ' + v + '% · ' + wordFor(v);
  }

  /* ---------- 历史 ---------- */
  function renderHist(){
    if (!history.length){
      histEl.innerHTML = '<li class="empty">还没有记录。按空格试试。</li>';
      return;
    }
    var html = '';
    for (var i = history.length - 1; i >= 0; i--){
      var it = history[i];
      var ratio = Math.round((it.hz - 140) / 420 * 100);
      if (ratio < 8) ratio = 8;
      if (ratio > 100) ratio = 100;
      html += '<li><span class="h-idx">#' + it.n + '</span>' +
              '<span class="h-bar"><i style="width:' + ratio + '%"></i></span>' +
              '<span class="h-hz">' + it.hz + ' Hz</span>' +
              '<span class="h-hz">' + it.time + '</span></li>';
    }
    histEl.innerHTML = html;
  }

  function pad2(n){ return n < 10 ? '0' + n : '' + n; }

  /* ---------- 主交互 ---------- */
  function scream(){
    count++;
    numEl.textContent = count;
    numEl.classList.add('pop');
    setTimeout(function(){ numEl.classList.remove('pop'); }, 140);

    var seed = Math.random() * 12;
    drawWave(seed);

    var hz = 140 + Math.floor(seed * 35);
    var d = new Date();
    history.push({ n: count, hz: hz, time: pad2(d.getHours()) + ':' + pad2(d.getMinutes()) + ':' + pad2(d.getSeconds()) });
    if (history.length > 5) history.shift();
    renderHist();

    setMeter(55 + Math.floor(Math.random() * 30));
    screamSound(hz);
  }

  btn.addEventListener('click', scream);

  document.addEventListener('keydown', function(e){
    if (e.code === 'Space' || e.key === ' '){
      var tag = (e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea') return;
      e.preventDefault();
      scream();
    }
  });

  /* 首屏默认：进度条与文案已有静态值，滚动到视口时再补一次随机 */
  if (!STATIC){
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if (!e.isIntersecting) return;
        if (!history.length) setMeter(62 + Math.floor(Math.random() * 26));
        io.disconnect();
      });
    }, { threshold: 0.4 });
    io.observe(document.querySelector('.lab-card.small'));
  }

  var jump = document.getElementById('jumpBtn');
  jump.addEventListener('click', function(){
    var lab = document.getElementById('lab');
    lab.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  renderHist();
})();

/* nav scroll highlight */
(function(){
  var navSel = '.nav nav a';
  var links = [].slice.call(document.querySelectorAll(navSel));
  if (!links.length) return;
  var map = {};
  links.forEach(function(a){ var id = a.getAttribute('href').slice(1); var el = document.getElementById(id); if (el) map[id] = { el: el, a: a }; });
  function sync(){
    var y = window.scrollY + window.innerHeight * 0.3, cur = null;
    Object.keys(map).forEach(function(id){ if (map[id].el.offsetTop <= y) cur = id; });
    var keys = Object.keys(map);
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) cur = keys[keys.length - 1];
    if (!cur) cur = keys.length ? keys[0] : null;
    links.forEach(function(a){ a.classList.toggle('on', a === (cur && map[cur].a)); });
  }
  window.addEventListener('scroll', sync, { passive: true });
  window.addEventListener('resize', sync, { passive: true });
  sync();
})();
