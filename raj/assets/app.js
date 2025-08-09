// Mobile nav toggle
(function(){
  var button = document.querySelector('.hamburger');
  var menu = document.getElementById('nav-menu');
  if (!button || !menu) return;
  button.addEventListener('click', function(){
    var isOpen = menu.classList.toggle('open');
    button.setAttribute('aria-expanded', String(isOpen));
  });
})();

// Escape HTML utility
function escapeHtml(str){
  return String(str).replace(/[&<>"]/g, function(c){
    return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]);
  });
}

function formatDateTime(d){
  var dt = (d instanceof Date) ? d : new Date(d);
  var yyyy = dt.getFullYear();
  var mm = String(dt.getMonth()+1).padStart(2,'0');
  var dd = String(dt.getDate()).padStart(2,'0');
  var hh = String(dt.getHours()).padStart(2,'0');
  var mi = String(dt.getMinutes()).padStart(2,'0');
  return yyyy + '-' + mm + '-' + dd + ' ' + hh + ':' + mi;
}

// Donation form (persists to localStorage)
(function(){
  var form = document.getElementById('donation-form');
  if (!form) return;
  var msg = document.getElementById('donation-msg');
  form.addEventListener('submit', function(e){
    e.preventDefault();
    var name = document.getElementById('donor-name').value.trim();
    var email = document.getElementById('donor-email').value.trim();
    var amount = parseFloat(document.getElementById('amount').value);
    var ngo = document.getElementById('ngo').value;
    var method = document.getElementById('method').value;
    var frequency = document.getElementById('frequency').value;

    if (!name || !email || !ngo || !method || !(amount > 0)) {
      alert('Please complete all required fields with valid information.');
      return;
    }

    var donation = {
      date: new Date().toISOString(),
      ngo: ngo,
      amount: amount,
      method: method,
      email: email,
      frequency: frequency
    };

    var list = [];
    try { list = JSON.parse(localStorage.getItem('donations') || '[]'); } catch(_) { list = []; }
    list.unshift(donation);
    localStorage.setItem('donations', JSON.stringify(list));

    if (msg) { msg.classList.remove('hidden'); setTimeout(function(){ msg.classList.add('hidden'); }, 3500); }
    form.reset();
  });
})();

// History render + filter
(function(){
  var tbody = document.getElementById('history-body');
  if (!tbody) return;
  var input = document.getElementById('filter-text');

  var list = [];
  try { list = JSON.parse(localStorage.getItem('donations') || '[]'); } catch(_) { list = []; }

  if (list.length === 0) {
    list = [{ date: new Date().toISOString(), ngo: 'Education For All', amount: 100, method: 'Card', email: 'sample@donor.org', frequency: 'One-time' }];
  }

  list.forEach(function(d){
    var tr = document.createElement('tr');
    tr.innerHTML = '<td>' + formatDateTime(d.date) + '</td>' +
                   '<td>' + escapeHtml(d.ngo) + (d.frequency && d.frequency !== 'One-time' ? ' <span style="color:#94a3b8;">(' + escapeHtml(d.frequency) + ')</span>' : '') + '</td>' +
                   '<td>₹' + Number(d.amount).toFixed(2) + '</td>' +
                   '<td>' + escapeHtml(d.method) + '</td>' +
                   '<td>' + escapeHtml(d.email) + '</td>' +
                   '<td><span class="badge" style="background:rgba(16,185,129,0.18); border-color: rgba(16,185,129,0.38); color:#34d399;">Success</span></td>';
    tbody.appendChild(tr);
  });

  if (input) {
    input.addEventListener('input', function(){
      var q = input.value.toLowerCase();
      Array.prototype.forEach.call(tbody.querySelectorAll('tr'), function(row){
        var text = row.textContent.toLowerCase();
        row.style.display = text.indexOf(q) !== -1 ? '' : 'none';
      });
    });
  }
})();

// Contact form (demo)
(function(){
  var form = document.getElementById('contact-form');
  if (!form) return;
  var msg = document.getElementById('contact-msg');
  form.addEventListener('submit', function(e){
    e.preventDefault();
    if (!form.checkValidity()) { alert('Please fill in all required fields.'); return; }
    if (msg) { msg.classList.remove('hidden'); setTimeout(function(){ msg.classList.add('hidden'); }, 3500); }
    form.reset();
  });
})();

// FAQ accordion
(function(){
  var items = document.querySelectorAll('.faq-item');
  items.forEach(function(item){
    var btn = item.querySelector('.faq-q');
    if (!btn) return;
    btn.addEventListener('click', function(){
      var open = item.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(open));
    });
  });
})();

// Footer year
(function(){
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();

// Generic carousel arrows
(function(){
  document.querySelectorAll('.carousel').forEach(function(root){
    var track = root.querySelector('.carousel-track');
    var prev = root.querySelector('.carousel-arrow.left');
    var next = root.querySelector('.carousel-arrow.right');
    if (!track || !prev || !next) return;

    function update(){
      var maxScroll = track.scrollWidth - track.clientWidth;
      prev.disabled = track.scrollLeft <= 0;
      next.disabled = track.scrollLeft >= maxScroll - 2;
    }

    function getGapPx(){
      var cs = window.getComputedStyle(track);
      var g = cs.gap || cs.columnGap || '16px';
      var n = parseFloat(g);
      return isNaN(n) ? 16 : n;
    }
    function oneCardWidth(){
      var firstCard = track.querySelector('.donation-card');
      if (!firstCard) return Math.max(320, track.clientWidth * 0.8);
      return firstCard.getBoundingClientRect().width + getGapPx();
    }
    var step = function(){ return oneCardWidth(); };
    prev.addEventListener('click', function(){ track.scrollBy({ left: -step(), behavior: 'smooth' }); });
    next.addEventListener('click', function(){ track.scrollBy({ left: step(), behavior: 'smooth' }); });
    track.addEventListener('scroll', update);
    window.addEventListener('resize', update);
    update();

    // Autoplay
    var autoplayMs = parseInt(root.getAttribute('data-autoplay-ms') || '3000', 10);
    var autoId;
    function tick(){
      var maxScroll = track.scrollWidth - track.clientWidth;
      if (track.scrollLeft >= maxScroll - 2) {
        // Jump to start without animation then step forward smoothly
        track.scrollTo({ left: 0, behavior: 'auto' });
      } else {
        track.scrollBy({ left: step(), behavior: 'smooth' });
      }
    }
    function start(){ stop(); autoId = setInterval(tick, autoplayMs); }
    function stop(){ if (autoId) { clearInterval(autoId); autoId = null; } }

    root.addEventListener('mouseenter', stop);
    root.addEventListener('mouseleave', start);
    root.addEventListener('focusin', stop);
    root.addEventListener('focusout', start);
    start();
  });
})();




