// Interactive widget: binary search
(function () {
  var root = document.getElementById('binary-app');
  if (!root || root.dataset.init) return;
  root.dataset.init = '1';

  var arrEl = root.querySelector('.b-array');
  var statusEl = root.querySelector('.b-status');
  var msgEl = root.querySelector('.b-msg');
  var targetEl = root.querySelector('.b-target');
  var playBtn = root.querySelector('.b-play');

  var BASE = [2, 3, 5, 8, 12, 16, 23, 34, 56];
  var N = BASE.length;
  var target = 0, ops = [], pos = 0;
  var left = 0, right = 0, k = 0, steps = 0;
  var state = 'run'; // run | found | fail
  var done = false, timer = null;

  function newTarget() {
    stop();
    if (Math.random() < 0.6) {
      target = BASE[Math.floor(Math.random() * N)];
    } else {
      // target that is NOT in the vector
      do {
        target = Math.floor(Math.random() * 60) + 1;
      } while (BASE.indexOf(target) >= 0);
    }
    ops = []; pos = 0;
    left = 0; right = N - 1; k = -1; steps = 0; state = 'run'; done = false;
    var r = right, l = left, kk = 0;
    while (true) {
      if (l > r) { ops.push({ t: 'fail' }); break; }
      kk = Math.floor((l + r) / 2);
      ops.push({ t: 'check', k: kk, left: l, right: r });
      if (BASE[kk] === target) { ops.push({ t: 'found', k: kk }); break; }
      if (target < BASE[kk]) { ops.push({ t: 'narrow' }); r = kk - 1; }
      else { ops.push({ t: 'narrow' }); l = kk + 1; }
    }
    msgEl.textContent = '';
    msgEl.classList.remove('b-fail');
    targetEl.innerHTML = '🔍 Looking for: <b>' + target + '</b>' +
      (BASE.indexOf(target) < 0 ? ' <span class="b-absent">(not in the vector)</span>' : '');
    render();
  }

  function apply(op) {
    if (op.t === 'check') { k = op.k; left = op.left; right = op.right; steps++; }
    if (op.t === 'narrow') {
      if (target < BASE[k]) right = k - 1; else left = k + 1;
    }
    if (op.t === 'found') { state = 'found'; }
    if (op.t === 'fail') { state = 'fail'; }
  }

  function step() {
    if (done) return;
    if (pos >= ops.length) { finish(); return; }
    apply(ops[pos++]);
    render();
  }

  function finish() {
    done = true;
    stop();
    if (state === 'run') {
      state = ops.length ? 'run' : 'fail';
    }
    render();
  }

  function play() {
    if (timer) { stop(); return; }
    if (done) newTarget();
    timer = setInterval(function () {
      if (done) { stop(); return; }
      step();
    }, 650);
    playBtn.textContent = '⏸ Pause';
  }

  function stop() {
    if (timer) { clearInterval(timer); timer = null; }
    playBtn.textContent = '▶ Play';
  }

  function reset() {
    stop();
    pos = 0;
    left = 0; right = N - 1; k = -1; steps = 0; state = 'run'; done = false;
    msgEl.textContent = '';
    render();
  }

  function render() {
    var html = '';
    for (var i = 0; i < N; i++) {
      var cls = 'b-cell';
      var inRange = i >= left && i <= right;
      if (!inRange && state === 'run') cls += ' b-dim';
      if (state === 'found' && i === k) cls = 'b-cell b-found';
      if (state === 'run' && i === k) cls += ' b-cmp';
      html += '<div class="' + cls + '"><div class="b-val">' + BASE[i] +
        '</div><div class="b-idx">' + i + '</div></div>';
    }
    arrEl.innerHTML = html;

    if (state === 'found') {
      msgEl.textContent = '✓ ' + target + ' found at position ' + k +
        ' (' + steps + ' steps)';
      msgEl.classList.remove('b-fail');
      statusEl.textContent = 'left=' + left + ' · right=' + right + ' · k=' + k;
    } else if (state === 'fail') {
      msgEl.textContent = '✗ ' + target + ' is not in the vector (left > right)';
      msgEl.classList.add('b-fail');
      statusEl.textContent = 'left=' + left + ' · right=' + right;
    } else {
      statusEl.textContent = 'left=' + left + ' · right=' + right +
        (k >= 0 ? ' · k=' + k : '') + ' · steps: ' + steps;
    }
  }

  root.querySelector('[data-act="shuffle"]').addEventListener('click', newTarget);
  root.querySelector('[data-act="step"]').addEventListener('click', step);
  root.querySelector('[data-act="play"]').addEventListener('click', play);
  root.querySelector('[data-act="reset"]').addEventListener('click', reset);

  newTarget();
})();