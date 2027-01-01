function initReminder(options) {
  var opts = Object.assign({
    ip: 'alintras.duckdns.org',
    version: '1.8.x',
    maxPlayers: 16,
    hostNote: 'hosted on a 1GB RAM netbook on my desk',
    statusUrl: 'https://api.mcsrvstat.us/3/' + encodeURIComponent('alintras.duckdns.org'),
    logStatsUrl: 'mc-status.json',
    rareUrl: 'mc-rare.json'
  }, options || {});

  // Theme-Variablen aus style.js: wechselt live mit dem Toggle
  var bg    = 'var(--bg, #fff)';
  var fg    = 'var(--fg, #131313)';
  var muted = 'color-mix(in srgb, ' + fg + ' 60%, transparent)';

  var bar = document.createElement('div');
  bar.id = 'mc-bottom-bar';
  Object.assign(bar.style, {
    position: 'fixed', bottom: '0', left: '0', right: '0',
    background: bg, color: fg, borderTop: '1px solid ' + fg,
    padding: '6px 10px', fontFamily: 'Courier New, monospace',
    fontSize: '0.82em', zIndex: '9999', boxSizing: 'border-box', overflow: 'hidden'
  });

  var btnBase = [
    'font-family:inherit', 'font-size:inherit', 'line-height:1.2',
    'border:1px solid ' + fg, 'background:' + bg, 'color:' + fg,
    'padding:2px 6px', 'cursor:pointer', 'white-space:nowrap',
    'box-sizing:border-box', 'flex-shrink:0'
  ].join(';');

bar.innerHTML =
    '<div id="_mc-panel" style="display:none;margin-bottom:6px;padding-bottom:6px;border-bottom:1px dashed ' + fg + '">' +
      '<div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:6px;color:' + muted + '">' +
        '<span>' + esc(opts.hostNote) + '</span><span id="_mc-stats"></span>' +
      '</div>' +
      '<div id="_mc-events" style="display:flex;flex-direction:column;gap:2px;max-height:120px;overflow-y:auto"></div>' +
    '</div>' +
    '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;min-width:0">' +
      '<span title="' + esc(opts.hostNote) + '" style="display:flex;align-items:center;gap:6px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' +
        '<span id="_mc-dot" style="color:#888;flex-shrink:0">●</span>' +
        '<span id="_mc-status" style="overflow:hidden;text-overflow:ellipsis">minecraft ' + esc(opts.version) + ' · ?/' + esc(opts.maxPlayers) + '</span>' +
      '</span>' +
      '<span style="display:flex;align-items:center;gap:4px;flex-shrink:0">' +
        '<button id="_mc-copy" type="button" title="click to copy" style="' + btnBase + ';max-width:155px;overflow:hidden;text-overflow:ellipsis">' + esc(opts.ip) + '</button>' +
        '<button id="_mc-toggle" type="button" title="click to toggle log" style="' + btnBase + '">log</button>' +
        '<button id="_mc-collapse" type="button" title="minimize" style="' + btnBase + '">▾</button>' +
      '</span>' +
    '</div>';

  document.body.appendChild(bar);

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function(c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  var minimized = false;
  function setMinimized(min) {
    minimized = min;
    ['_mc-status', '_mc-copy', '_mc-toggle'].forEach(function(id) {
      document.getElementById(id).style.display = min ? 'none' : '';
    });
    if (min) {
      document.getElementById('_mc-panel').style.display = 'none';
      document.getElementById('_mc-toggle').textContent = 'log';
    }
    var btn = document.getElementById('_mc-collapse');
    btn.textContent = min ? '▴' : '▾';
    btn.title = min ? 'show mc status' : 'minimize';
    bar.style.left = min ? 'auto' : '0';
    bar.style.borderLeft = min ? '1px solid ' + fg : 'none';
    bar.style.padding = min ? '4px 6px' : '6px 10px';
    if (min) localStorage.setItem('mcBarMinimized', '1');
    else localStorage.removeItem('mcBarMinimized');
  }

  if (localStorage.getItem('mcBarMinimized') === '1') {
    setMinimized(true);
  }

  document.getElementById('_mc-collapse').addEventListener('click', function() {
    setMinimized(!minimized);
  });

  // Minecraft-Tooltip fuer rare events (hover / tap)
  var MC = { WHITE: '#ffffff', GRAY: '#aaaaaa', YELLOW: '#ffff55', AQUA: '#55ffff', GREEN: '#55ff55', DARK_PURPLE: '#aa00aa', GOLD: '#ffaa00' };
  var tips = [];
  var tip = document.createElement('div');
  Object.assign(tip.style, {
    display: 'none', position: 'fixed', zIndex: '10000', pointerEvents: 'none',
    background: '#100010', border: '2px solid #2a0a5e', padding: '5px 8px',
    fontFamily: 'Courier New, monospace', fontSize: '0.82em', maxWidth: '90vw'
  });
  document.body.appendChild(tip);

  function partStyle(p, color) {
    return 'color:' + color + (p.i ? ';font-style:italic' : '');
  }
  function renderPart(p) {
    var mc = MC[p.c] || MC.WHITE;
    if (!p.h) return '<span style="color:' + muted + '">' + esc(p.t) + '</span>';
    tips.push(p.h);
    // MC-Farbe mit fg mischen, damit sie auch im hellen Theme lesbar bleibt
    return '<span data-tip="' + (tips.length - 1) + '" style="cursor:help;' +
      partStyle(p, 'color-mix(in srgb, ' + mc + ' 60%, ' + fg + ')') + '">' + esc(p.t) + '</span>';
  }
  function showTip(e) {
    var el = e.target.closest('[data-tip]');
    if (!el) { tip.style.display = 'none'; return; }
    tip.innerHTML = tips[el.getAttribute('data-tip')].map(function(l) {
      return '<div style="' + partStyle(l, MC[l.c] || MC.WHITE) + '">' + esc(l.t) + '</div>';
    }).join('');
    tip.style.display = 'block';
    var r = el.getBoundingClientRect();
    tip.style.left = Math.max(4, Math.min(r.left, window.innerWidth - tip.offsetWidth - 4)) + 'px';
    tip.style.top = Math.max(4, r.top - tip.offsetHeight - 4) + 'px';
  }
  var evBox = document.getElementById('_mc-events');
  evBox.addEventListener('mouseover', showTip);
  evBox.addEventListener('click', showTip);
  evBox.addEventListener('mouseleave', function() { tip.style.display = 'none'; });
  evBox.addEventListener('scroll', function() { tip.style.display = 'none'; });
  document.getElementById('_mc-toggle').addEventListener('click', function() { tip.style.display = 'none'; });
  document.getElementById('_mc-collapse').addEventListener('click', function() { tip.style.display = 'none'; });

  var curOnline = '?', curMax = opts.maxPlayers, curVer = opts.version;
  function upd() {
    var el = document.getElementById('_mc-status');
    if (el) el.textContent = 'minecraft ' + curVer + ' | ' + curOnline + '/' + curMax;
  }

  document.getElementById('_mc-copy').addEventListener('click', function() {
    var b = this, orig = opts.ip;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(opts.ip).then(function() {
        b.textContent = 'copied!';
        clearTimeout(b._mcTimer);
        b._mcTimer = setTimeout(function() { b.textContent = orig; }, 5000);
      });
    }
  });

  document.getElementById('_mc-toggle').addEventListener('click', function() {
    var p = document.getElementById('_mc-panel'), open = p.style.display === 'none';
    p.style.display = open ? 'block' : 'none';
    this.textContent = open ? 'log ▾' : 'log';
    if (open) { loadDetails(); }
  });

  function updateMainStatus() {
    fetch(opts.statusUrl).then(function(r) { return r.json(); }).then(function(d) {
      var dot = document.getElementById('_mc-dot');
      if (d && d.online) {
        dot.style.color = '#2ecc71';
        curOnline = (d.players && typeof d.players.online === 'number') ? d.players.online : 0;
        curMax = (d.players && typeof d.players.max === 'number') ? d.players.max : opts.maxPlayers;
      } else {
        dot.style.color = '#e74c3c';
        curOnline = 0;
      }
      upd();
    }).catch(function() {
      var dot = document.getElementById('_mc-dot');
      if (dot) dot.style.color = '#e74c3c';
    });
  }

  updateMainStatus();
  setInterval(function() {
    updateMainStatus();
    var p = document.getElementById('_mc-panel');
    if (p && p.style.display === 'block') {
      loadDetails();
    }
  }, 60000);

  function loadDetails() {
    var ev = document.getElementById('_mc-events'), st = document.getElementById('_mc-stats');
    ev.innerHTML = '<span style="color:' + muted + '">loading log...</span>';
    var rare = fetch(opts.rareUrl, { cache: 'no-store' })
      .then(function(r) { if (!r.ok) throw 0; return r.json(); })
      .catch(function() { return { events: [] }; });
    fetch(opts.logStatsUrl, { cache: 'no-store' })
      .then(function(r) { if (!r.ok) throw 0; return r.json(); })
      .then(function(j) { return rare.then(function(x) {
        if (j.stats) {
          var arr = [];
          if (typeof j.stats.totalPlayers === 'number') arr.push('total players: ' + j.stats.totalPlayers);
          //if (j.stats.updated) arr.push('upd ' + j.stats.updated);
          st.textContent = arr.join(' · ');
        }
        // alles nur von heute; joins haben nur "HH:MM", rare events haben ts
        var all = (j.events || []).map(function(e) {
          var t = String(e.time || '0:0').split(':');
          return Object.assign({ ts: new Date().setHours(+t[0], +t[1], 0, 0) }, e);
        }).concat((x.events || []).filter(function(e) {
          return new Date(e.ts).toDateString() === new Date().toDateString();
        })).sort(function(a, b) { return a.ts - b.ts; });
        tip.style.display = 'none';
        tips = [];
        if (all.length) {
          ev.innerHTML = all.slice(-20).reverse().map(function(e) {
            if (e.type === 'rare') {
              return '<div style="display:flex;gap:8px">' +
                '<span style="color:' + muted + '">' + esc(e.time) + '</span>' +
                '<span style="color:#f1a80a;font-weight:bold;width:1ch;text-align:center;flex-shrink:0">★</span>' +
                '<span>' + esc(e.player) + ' ' + (e.parts ? e.parts.map(renderPart).join('') :
                  '<span style="color:' + muted + '">' + esc(e.text) + '</span>') + '</span>' +
              '</div>';
            }
            var join = e.type === 'join';
            return '<div style="display:flex;gap:8px;white-space:nowrap">' +
              '<span style="color:' + muted + '">' + esc(e.time || '--:--') + '</span>' +
              '<span style="color:' + (join ? '#2ecc71' : '#e74c3c') + ';font-weight:bold;width:1ch;text-align:center;flex-shrink:0">' + (join ? '+' : '-') + '</span>' +
              '<span>' + esc(e.player) + ' <span style="color:' + muted + '">' + (join ? 'joined' : 'left') + '</span></span>' +
            '</div>';
          }).join('');
        } else {
          ev.innerHTML = '<span style="color:' + muted + '">nothing today</span>';
        }
      }); })
      .catch(function() {
        ev.innerHTML = '<span style="color:' + muted + '">log unavailable</span>';
      });
  }
}
