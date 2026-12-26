/* Aetheris custom behaviour: hero search, block cubes, relative time, chart colours */

function timeAgo(ts) {
  var s = Math.max(0, Math.floor(Date.now() / 1000) - parseInt(ts, 10));
  if (isNaN(s)) return '-';
  if (s < 60) return s + ' sec ago';
  if (s < 3600) return Math.floor(s / 60) + ' min ago';
  if (s < 86400) return Math.floor(s / 3600) + ' h ago';
  return Math.floor(s / 86400) + ' days ago';
}

function shortHash(h) {
  return (h && h.length > 24) ? h.substring(0, 10) + '&hellip;' + h.substring(h.length - 10) : h;
}

$(document).ready(function () {
  /* chart colours for dark background */
  if (window.Chart) {
    Chart.defaults.color = '#9aa3c7';
    Chart.defaults.borderColor = 'rgba(255,255,255,0.08)';
  }

  /* "Buy" button in the top menu */
  var nav = $('#main-header ul.navbar-nav').first();
  if (nav.length && !$('.nav-buy-btn').length) {
    nav.append('<li class="nav-item ms-lg-auto"><a class="nav-link nav-buy-btn" href="/markets/qutrade/AETH/USDT"><span class="fa-solid fa-cart-shopping"></span> Buy AETH</a></li>');
  }

  /* live wallet core version banner & footer badge (all pages) */
  var footerStatsUl = $('#lblBlockcount').closest('ul, ui');
  if (footerStatsUl.length && !$('#lblCoreVersion').length) {
    footerStatsUl.prepend('<label class="badge nav-link border-0 float-end" id="lblCoreVersion"></label>');
  }

  function refreshCoreBanner() {
    $.ajax({
      url: '/ext/getsummary',
      headers: {
        'Accept': 'application/json, text/javascript, */*; q=0.01',
        'footer-only': 'true'
      },
      cache: false,
      success: function (json) {
        if (!json) return;
        if (json.walletVersion) {
          $('#lblCoreVersion').text(json.walletVersion);
          $('#coreVersionBadge').text(json.walletVersion);
        }
        if (json.protocolversion) {
          $('#coreProtoBadge').text('Protocol ' + json.protocolversion);
        }
        if (json.blockcount && json.blockcount !== '-') {
          var h = Number(json.blockcount);
          $('#coreHeightBadge').text('Block #' + (isNaN(h) ? json.blockcount : h.toLocaleString('en-US')));
        }
        if (json.connections && json.connections !== '-') {
          $('#corePeersBadge').text(json.connections + ' connections');
        }
      }
    });
  }
  refreshCoreBanner();
  setInterval(refreshCoreBanner, 30000);

  /* home page only */
  if (window.location.pathname !== '/' && window.location.pathname !== '') return;
  var host = $('#main-child-container');
  if (!host.length) return;

  $('body').addClass('has-hero');
  host.prepend(
    '<div class="col-lg-12 hero">' +
      '<div class="core-version-banner" id="coreVersionBanner">' +
        '<span class="core-dot"></span>' +
        '<span class="core-label"><span class="fa-solid fa-server"></span> Node Core:</span>' +
        '<strong id="coreVersionBadge">Aetheris Core</strong>' +
        '<span class="core-sep">&bull;</span>' +
        '<span class="core-proto" id="coreProtoBadge">Protocol --</span>' +
        '<span class="core-sep">&bull;</span>' +
        '<span class="core-height" id="coreHeightBadge">Block #--</span>' +
        '<span class="core-sep">&bull;</span>' +
        '<a class="core-link" href="/network"><span id="corePeersBadge">-- connections</span></a>' +
      '</div>' +
      '<h1>Aetheris Block Explorer</h1>' +
      '<p>Search blocks, transactions and addresses on the Aetheris blockchain</p>' +
      '<form class="hero-search" method="post" action="/search"><div class="input-group input-group-lg">' +
        '<input type="text" name="search" placeholder="Search by block height, block hash, tx hash or address" autocomplete="off">' +
        '<button type="submit"><span class="fa-solid fa-magnifying-glass"></span> Search</button>' +
      '</div></form>' +
    '</div>'
  );

  /* latest blocks strip (built from latest transactions) */
  var strip = $('<div class="col-lg-12 blocks-strip"><div class="strip-title">Latest Blocks</div><div class="blocks-row" id="blocksRow"></div></div>');
  var panels = host.find('.row.text-center').first().parent();
  if (panels.length) strip.insertAfter(panels); else strip.insertAfter(host.find('.hero'));

  var seen = {};
  function loadBlocks() {
    $.ajax({
      url: '/ext/getlasttxs/0/0/80/internal',
      headers: { Accept: 'application/json, text/javascript, */*; q=0.01' },
      success: function (json) {
        if (!json || !json.data) return;
        var blocks = [], map = {};
        json.data.forEach(function (r) {
          var idx = r[0];
          if (!map[idx]) { map[idx] = { idx: idx, hash: r[1], ts: r[5], tx: 0 }; blocks.push(map[idx]); }
          map[idx].tx++;
        });
        blocks = blocks.slice(0, 9);
        if (blocks.length > 8) blocks.pop(); /* oldest one may be partial */
        var first = Object.keys(seen).length === 0, html = '';
        blocks.forEach(function (b) {
          var cls = (first || seen[b.idx]) ? '' : ' new';
          html += '<a class="block-cube' + cls + '" href="/block/' + b.hash + '">' +
                  '<div class="bh">#' + b.idx + '</div>' +
                  '<div class="bt">' + b.tx + ' <small>tx</small></div>' +
                  '<div class="bs">' + timeAgo(b.ts) + '</div></a>';
        });
        blocks.forEach(function (b) { seen[b.idx] = true; });
        $('#blocksRow').html(html);
      }
    });
  }
  loadBlocks();
  setInterval(loadBlocks, 20000);
});
