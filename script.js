(function(){
  var count = 0;
  var numEl = document.getElementById('count');
  var btn = document.getElementById('screamBtn');
  var canvas = document.getElementById('wave');
  var ctx = canvas.getContext('2d');

  function drawWave(seed){
    var w = canvas.width;
    var h = canvas.height;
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

  btn.addEventListener('click', function(){
    count++;
    numEl.textContent = count;
    numEl.classList.add('pop');
    setTimeout(function(){ numEl.classList.remove('pop'); }, 130);

    drawWave(Math.random() * 12);

    var idx = 55 + Math.floor(Math.random() * 30);
    document.getElementById('meterFill').style.width = idx + '%';
    var words = ['有点抽象', '挺抽象的', '非常抽象', '已经无法描述', '室友开始投诉了'];
    document.getElementById('meterText').textContent =
      '今日抽象指数 ' + idx + '% · ' + words[Math.min(4, Math.floor(idx / 20) - 2 < 0 ? 0 : Math.floor(idx / 20) - 2)];
  });

  var meterFill = document.getElementById('meterFill');
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(e){
      if (!e.isIntersecting) return;
      var v = 62 + Math.floor(Math.random() * 26);
      meterFill.style.width = v + '%';
      document.getElementById('meterText').textContent = '今日抽象指数 ' + v + '% · 挺抽象的';
      io.disconnect();
    });
  }, { threshold: 0.4 });
  io.observe(document.querySelector('.lab-card.small'));

  var jump = document.getElementById('jumpBtn');
  jump.addEventListener('click', function(){
    var lab = document.getElementById('lab');
    lab.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
})();