// Widget interactivo: insertion sort
(function () {
  var root = document.getElementById('insertion-app');
  if (!root || root.dataset.init) return;
  root.dataset.init = '1';

  var arrEl = root.querySelector('.b-array');
  var statusEl = root.querySelector('.b-status');
  var msgEl = root.querySelector('.b-msg');
  var playBtn = root.querySelector('.b-play');

  var arr = [], initArr = [], ops = [], pos = 0, lastOp = null;
  var sortedPrefix = -1, cmps = 0, swaps = 0, done = false, timer = null;
  var N = 9;

  function shuffle() {
    stop();
    arr = [];
    for (var i = 0; i < N; i++) arr.push(Math.floor(Math.random() * 90) + 5);
    initArr = arr.slice();
    ops = []; cmps = 0; swaps = 0; pos = 0; lastOp = null;
    sortedPrefix = -1; done = false;
    var a = arr.slice(), i, j;
    for (i = 1; i < N; i++) {
      j = i;
      while (j > 0) {
        ops.push({ t: 'cmp', i: j, j: j - 1 });
        if (a[j] < a[j - 1]) {
          ops.push({ t: 'swap', i: j, j: j - 1 });
          var tmp = a[j]; a[j] = a[j - 1]; a[j - 1] = tmp;
          j--;
        } else break;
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
    if (op.t === 'swap') {
      swaps++;
      var tmp = arr[op.i]; arr[op.i] = arr[op.j]; arr[op.j] = tmp;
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
    pos = 0; lastOp = null; sortedPrefix = -1;
    cmps = 0; swaps = 0; done = false;
    msgEl.textContent = '';
    render();
  }

  function render() {
    var html = '';
    for (var i = 0; i < arr.length; i++) {
      var cls = 'b-cell';
      if (i <= sortedPrefix) cls += ' b-sorted';
      if (lastOp && !done && lastOp.t !== 'mark' &&
          (lastOp.i === i || lastOp.j === i)) {
        cls += lastOp.t === 'swap' ? ' b-swap' : ' b-cmp';
      }
      html += '<div class="' + cls + '"><div class="b-val">' + arr[i] +
        '</div><div class="b-idx">' + i + '</div></div>';
    }
    arrEl.innerHTML = html;
    var pass = sortedPrefix + 1;
    statusEl.textContent = done
      ? 'comparisons: ' + cmps + ' · swaps: ' + swaps
      : 'pass ' + Math.min(pass, N - 1) + '/' + (N - 1) +
        ' · comparisons: ' + cmps + ' · swaps: ' + swaps;
  }

  root.querySelector('[data-act="shuffle"]').addEventListener('click', shuffle);
  root.querySelector('[data-act="step"]').addEventListener('click', step);
  root.querySelector('[data-act="play"]').addEventListener('click', play);
  root.querySelector('[data-act="reset"]').addEventListener('click', reset);

  shuffle();
})();