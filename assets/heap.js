// Interactive widget: heap sort (tree + array)
(function () {
  var root = document.getElementById('heap-app');
  if (!root || root.dataset.init) return;
  root.dataset.init = '1';

  var treeEl = root.querySelector('.h-tree');
  var arrEl = root.querySelector('.b-array');
  var statusEl = root.querySelector('.b-status');
  var msgEl = root.querySelector('.b-msg');
  var playBtn = root.querySelector('.b-play');

  var arr = [], initArr = [], ops = [], pos = 0, hl = null;
  var sorted = {}, marks = 0;
  var cmps = 0, swaps = 0, done = false, timer = null;
  var N = 7;
  var W = 620, LEVEL_H = 78, R = 21;

  // ---------- simulation: generate the sequence of operations ----------
  function swap(a, i, j) { var t = a[i]; a[i] = a[j]; a[j] = t; }

  function siftDown(a, top, size) {
    while (true) {
      var c = 2 * top + 1;
      if (c >= size) break;
      if (c + 1 < size && a[c + 1] > a[c]) c++;
      ops.push({ t: 'cmp', i: top, j: c });
      if (a[top] >= a[c]) break;
      ops.push({ t: 'swap', i: top, j: c });
      swap(a, top, c);
      top = c;
    }
  }

  function build() {
    arr = [];
    for (var i = 0; i < N; i++) arr.push(Math.floor(Math.random() * 90) + 5);
    initArr = arr.slice();
    ops = []; cmps = 0; swaps = 0; pos = 0; hl = null;
    sorted = {}; marks = 0; done = false;
    var a = arr.slice(), i;
    for (i = Math.floor(N / 2) - 1; i >= 0; i--) siftDown(a, i, N);
    for (i = N - 1; i > 0; i--) {
      ops.push({ t: 'swap', i: 0, j: i });
      swap(a, 0, i);
      ops.push({ t: 'mark', i: i });
      siftDown(a, 0, i);
    }
    msgEl.textContent = '';
    msgEl.classList.remove('b-fail');
    render();
  }

  // ---------- pasos ----------
  function step() {
    if (done) return;
    if (pos >= ops.length) { finish(); return; }
    var op = ops[pos++];
    if (op.t === 'cmp') { cmps++; hl = { i: op.i, j: op.j, type: 'cmp' }; }
    if (op.t === 'swap') {
      swaps++;
      var t = arr[op.i]; arr[op.i] = arr[op.j]; arr[op.j] = t;
      hl = { i: op.i, j: op.j, type: 'swap' };
    }
    if (op.t === 'mark') { sorted[op.i] = true; marks++; hl = null; }
    render();
  }

  function finish() {
    done = true;
    stop();
    hl = null;
    for (var i = 0; i < N; i++) sorted[i] = true;
    msgEl.textContent = '✓ Vector sorted in ' + cmps +
      ' comparisons and ' + swaps + ' swaps';
    render();
  }

  function play() {
    if (timer) { stop(); return; }
    if (done) build();
    timer = setInterval(function () {
      if (done) { stop(); return; }
      step();
    }, 550);
    playBtn.textContent = '⏸ Pause';
  }

  function stop() {
    if (timer) { clearInterval(timer); timer = null; }
    playBtn.textContent = '▶ Play';
  }

  function reset() {
    stop();
    arr = initArr.slice();
    pos = 0; hl = null; sorted = {}; marks = 0;
    cmps = 0; swaps = 0; done = false;
    msgEl.textContent = '';
    render();
  }

  // ---------- dibujo ----------
  function posOf(k) {
    var l = Math.floor(Math.log(k + 1) / Math.LN2);
    var p = k - (Math.pow(2, l) - 1);
    return { x: (p + 0.5) * W / Math.pow(2, l), y: 30 + l * LEVEL_H };
  }

  function nodeColor(k) {
    if (sorted[k]) return { fill: '#e2f0e6', stroke: '#2e7d4f', text: '#2e7d4f' };
    if (hl && (hl.i === k || hl.j === k)) {
      return hl.type === 'swap'
        ? { fill: '#b03a3a', stroke: '#b03a3a', text: '#fff' }
        : { fill: '#d97b29', stroke: '#d97b29', text: '#fff' };
    }
    return { fill: '#ffffff', stroke: '#1f3a5f', text: '#2b2b2b' };
  }

  function renderTree() {
    var H = 30 + (Math.floor(Math.log(N) / Math.LN2)) * LEVEL_H + R + 22;
    var s = '<svg width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '">';
    var k;
    for (k = 1; k < N; k++) {
      var p = posOf(Math.floor((k - 1) / 2)), c = posOf(k);
      s += '<line x1="' + p.x + '" y1="' + p.y + '" x2="' + c.x + '" y2="' + c.y +
        '" stroke="#9db2c9" stroke-width="2"/>';
    }
    for (k = 0; k < N; k++) {
      var c2 = nodeColor(k), p2 = posOf(k);
      s += '<circle cx="' + p2.x + '" cy="' + p2.y + '" r="' + R +
        '" fill="' + c2.fill + '" stroke="' + c2.stroke + '" stroke-width="2.5"/>';
      s += '<text x="' + p2.x + '" y="' + (p2.y + 5) +
        '" text-anchor="middle" font-size="15" font-weight="700" fill="' +
        c2.text + '" font-family="Segoe UI, Arial, sans-serif">' + arr[k] + '</text>';
      s += '<text x="' + p2.x + '" y="' + (p2.y + R + 14) +
        '" text-anchor="middle" font-size="10" fill="#777" font-family="Segoe UI, Arial, sans-serif">' +
        k + '</text>';
    }
    s += '</svg>';
    treeEl.innerHTML = s;
  }

  function render() {
    renderTree();
    var html = '';
    for (var i = 0; i < arr.length; i++) {
      var cls = 'b-cell';
      if (sorted[i]) cls += ' b-sorted';
      if (hl && (hl.i === i || hl.j === i)) {
        cls += hl.type === 'swap' ? ' b-swap' : ' b-cmp';
      }
      html += '<div class="' + cls + '"><div class="b-val">' + arr[i] +
        '</div><div class="b-idx">' + i + '</div></div>';
    }
    arrEl.innerHTML = html;
    var fase = marks === 0 ? 'building heap' : 'sorting';
    statusEl.textContent = done
      ? 'comparisons: ' + cmps + ' · swaps: ' + swaps
      : fase + ' · comparisons: ' + cmps + ' · swaps: ' + swaps;
  }

  root.querySelector('[data-act="shuffle"]').addEventListener('click', build);
  root.querySelector('[data-act="step"]').addEventListener('click', step);
  root.querySelector('[data-act="play"]').addEventListener('click', play);
  root.querySelector('[data-act="reset"]').addEventListener('click', reset);

  build();
})();