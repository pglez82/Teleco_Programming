// Widget interactivo: selection sort
(function () {
  var root = document.getElementById('selection-app');
  if (!root || root.dataset.init) return;
  root.dataset.init = '1';

  var arrEl = root.querySelector('.b-array');
  var statusEl = root.querySelector('.b-status');
  var msgEl = root.querySelector('.b-msg');
  var playBtn = root.querySelector('.b-play');

  var arr = [], initArr = [], ops = [], pos = 0, lastOp = null;
  var pmin = 0, sortedPrefix = -1;
  var cmps = 0, swaps = 0, done = false, timer = null;
  var N = 9;

  function shuffle() {
    stop();
    arr = [];
    for (var i = 0; i < N; i++) arr.push(Math.floor(Math.random() * 90) + 5);
    initArr = arr.slice();
    ops = []; cmps = 0; swaps = 0; pos = 0; lastOp = null;
    pmin = 0; sortedPrefix = -1; done = false;
    var a = arr.slice(), i, k;
    for (i = 0; i < N - 1; i++) {
      var p = i;
      for (k = i + 1; k < N; k++) {
        ops.push({ t: 'cmp', i: k, j: p });
        if (a[k] < a[p]) {
          p = k;
          ops.push({ t: 'newmin', k: k });
        }
      }
      if (p !== i) {
        ops.push({ t: 'swap', i: i, j: p });
        var tmp = a[i]; a[i] = a[p]; a[p] = tmp;
      }
      ops.push({ t: 'mark', i: i });
    }
    msgEl.textContent = '';
    msgEl.classList.remove('b-fail');
    render();
  }

  function step() {
    if (done) return;
    if (pos >= ops.length) { finish(); return; }
    var op = ops[pos++];
    lastOp = op;
    if (op.t === 'cmp') { cmps++; }
    if (op.t === 'newmin') { pmin = op.k; }
    if (op.t === 'swap') {
      swaps++;
      var tmp = arr[op.i]; arr[op.i] = arr[op.j]; arr[op.j] = tmp;
      pmin = op.j;
    }
    if (op.t === 'mark') { sortedPrefix = op.i; }
    render();
  }

  function finish() {
    done = true;
    stop();
    lastOp = null;
    sortedPrefix = N - 1;
    msgEl.textContent = '✓ Vector sorted in ' + cmps +
      ' comparisons and ' + swaps + ' swaps';
    render();
  }

  function play() {
    if (timer) { stop(); return; }
    if (done) shuffle();
    timer = setInterval(function () {
      if (done) { stop(); return; }
      step();
    }, 380);
    playBtn.textContent = '⏸ Pause';
  }

  function stop() {
    if (timer) { clearInterval(timer); timer = null; }
    playBtn.textContent = '▶ Play';
  }

  function reset() {
    stop();
    arr = initArr.slice();
    pos = 0; lastOp = null; pmin = 0; sortedPrefix = -1;
    cmps = 0; swaps = 0; done = false;
    msgEl.textContent = '';
    render();
  }

  function render() {
    var html = '';
    for (var i = 0; i < arr.length; i++) {
      var cls = 'b-cell';
      if (i <= sortedPrefix) cls += ' b-sorted';
      else if (i === pmin) cls += ' b-pmin';
      if (lastOp && !done && lastOp.t === 'cmp' &&
          (lastOp.i === i || lastOp.j === i)) {
        cls = 'b-cell b-cmp';
      }
      html += '<div class="' + cls + '"><div class="b-val">' + arr[i] +
        '</div><div class="b-idx">' + i + '</div></div>';
    }
    arrEl.innerHTML = html;
    statusEl.textContent = done
      ? 'comparisons: ' + cmps + ' · swaps: ' + swaps
      : 'pass ' + (sortedPrefix + 1) + '/' + (N - 1) +
        ' · min at ' + pmin +
        ' · comparisons: ' + cmps + ' · swaps: ' + swaps;
  }

  root.querySelector('[data-act="shuffle"]').addEventListener('click', shuffle);
  root.querySelector('[data-act="step"]').addEventListener('click', step);
  root.querySelector('[data-act="play"]').addEventListener('click', play);
  root.querySelector('[data-act="reset"]').addEventListener('click', reset);

  shuffle();
})();