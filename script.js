// ============================================================
// RailRakshak — shared interactivity
// ============================================================

// Fill gauges / progress bars once they're in view (or on load for simplicity)
function animateFills(){
  document.querySelectorAll('.gauge__fill, .priority-bar-fill').forEach(function(el){
    var target = el.getAttribute('data-fill') || '0%';
    requestAnimationFrame(function(){
      setTimeout(function(){ el.style.width = target; }, 150);
    });
  });
}

// Animated count-up for stat numbers with data-count
function animateCounts(){
  document.querySelectorAll('[data-count]').forEach(function(el){
    var end = parseFloat(el.getAttribute('data-count'));
    var suffix = el.getAttribute('data-suffix') || '';
    var dur = 1100, start = null;
    function step(ts){
      if(!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      var val = (end * eased);
      el.textContent = (Number.isInteger(end) ? Math.round(val) : val.toFixed(1)) + suffix;
      if(p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  });
}

// Split-flap departure board: cycles small text swaps with a flip animation
function initFlapBoard(){
  var rows = document.querySelectorAll('.board [data-cycle]');
  rows.forEach(function(el){
    var options = JSON.parse(el.getAttribute('data-cycle'));
    var i = 0;
    setInterval(function(){
      i = (i + 1) % options.length;
      el.classList.remove('flip');
      void el.offsetWidth; // restart animation
      el.classList.add('flip');
      setTimeout(function(){ el.textContent = options[i]; }, 220);
    }, 2600 + Math.random()*900);
  });
}

// Weekly / Monthly schedule toggle
function initScheduleToggle(){
  var toggle = document.querySelector('.toggle-group');
  if(!toggle) return;
  var buttons = toggle.querySelectorAll('button');
  var weekly = document.getElementById('weekly-grid');
  var monthly = document.getElementById('monthly-grid');
  buttons.forEach(function(btn){
    btn.addEventListener('click', function(){
      buttons.forEach(function(b){ b.classList.remove('active'); });
      btn.classList.add('active');
      var mode = btn.getAttribute('data-mode');
      if(mode === 'weekly'){
        weekly.style.display = 'grid';
        monthly.style.display = 'none';
      } else {
        weekly.style.display = 'none';
        monthly.style.display = 'grid';
      }
      // restagger chip pop animation
      document.querySelectorAll((mode==='weekly'?'#weekly-grid':'#monthly-grid') + ' .block-chip').forEach(function(chip, idx){
        chip.style.animationDelay = (idx * 40) + 'ms';
        chip.style.animation = 'none';
        void chip.offsetWidth;
        chip.style.animation = '';
      });
      // the pop animation above re-fills opacity to 1 — reapply any active priority filter once it settles
      setTimeout(function(){
        if(typeof window.__applyPriorityFilter === 'function') window.__applyPriorityFilter();
      }, 450);
    });
  });
}

// Homepage: corridor-network map — click a station to see its status
function initCorridorMap(){
  var detail = document.getElementById('map-detail');
  if(!detail) return;
  var chipClass = { 'Cleared': 'clear', 'In review': 'caution', 'Conflict': 'danger' };
  document.querySelectorAll('.map-node').forEach(function(node){
    node.addEventListener('click', function(){
      var name = node.getAttribute('data-name');
      var status = node.getAttribute('data-status');
      var dept = node.getAttribute('data-dept');
      var win = node.getAttribute('data-window');
      var cls = chipClass[status] || 'clear';
      detail.style.background = 'rgba(193,86,11,.06)';
      detail.innerHTML =
        '<b>' + name + '</b> — ' + dept + ' · window ' + win +
        '<span class="status-chip ' + cls + '">' + status.toUpperCase() + '</span>';
      setTimeout(function(){ detail.style.background = ''; }, 400);
    });
  });
}

// Dashboard: availability-target slider flags departments below target
function initTargetSlider(){
  var slider = document.getElementById('target-slider');
  if(!slider) return;
  var val = document.getElementById('target-val');
  var cards = document.querySelectorAll('.dept-card');
  function apply(){
    var target = parseInt(slider.value, 10);
    val.textContent = target + '%';
    cards.forEach(function(card){
      var avail = parseInt(card.getAttribute('data-availability'), 10);
      var status = card.querySelector('.dept-status');
      if(avail < target){
        card.style.borderLeft = '3px solid var(--signal-danger)';
        status.textContent = 'Below target';
        status.style.color = 'var(--signal-danger)';
        status.style.fontWeight = '600';
      } else {
        card.style.borderLeft = '';
        status.textContent = 'Availability';
        status.style.color = '';
        status.style.fontWeight = '';
      }
    });
  }
  slider.addEventListener('input', apply);
  apply();
}

// Schedule: priority-threshold slider fades low-priority chips
function initPrioritySlider(){
  var slider = document.getElementById('priority-slider');
  if(!slider) return;
  var val = document.getElementById('priority-val');
  var approx = { clear: 30, caution: 60, danger: 90 };
  function apply(){
    var threshold = parseInt(slider.value, 10);
    val.textContent = threshold;
    document.querySelectorAll('.block-chip').forEach(function(chip){
      // the entrance "pop" animation fills forwards, which otherwise overrides
      // any inline opacity we set here — kill it once so opacity actually sticks
      chip.style.animation = 'none';
      var level = chip.classList.contains('danger') ? 'danger' : chip.classList.contains('caution') ? 'caution' : 'clear';
      chip.style.opacity = approx[level] >= threshold ? '1' : '0.15';
    });
  }
  slider.addEventListener('input', apply);
  apply();
  window.__applyPriorityFilter = apply;
}

// Analytics: live weight sliders recompute and re-rank the priority queue
function initWeightSliders(){
  var wCrit = document.getElementById('w-crit');
  if(!wCrit) return;
  var wUrg = document.getElementById('w-urg');
  var wImp = document.getElementById('w-imp');
  var list = document.getElementById('priority-list');

  function colorFor(score){
    if(score >= 78) return 'var(--signal-danger)';
    if(score >= 45) return 'var(--signal-caution)';
    return 'var(--signal-clear)';
  }

  function recompute(){
    var rows = Array.prototype.slice.call(list.querySelectorAll('.priority-row'));
    var c = parseInt(wCrit.value, 10), u = parseInt(wUrg.value, 10), i = parseInt(wImp.value, 10);
    var sum = c + u + i || 1;
    document.getElementById('w-crit-val').textContent = Math.round(c / sum * 100) + '%';
    document.getElementById('w-urg-val').textContent = Math.round(u / sum * 100) + '%';
    document.getElementById('w-imp-val').textContent = Math.round(i / sum * 100) + '%';

    var scored = rows.map(function(row){
      var crit = parseFloat(row.getAttribute('data-crit'));
      var urg = parseFloat(row.getAttribute('data-urgency'));
      var imp = parseFloat(row.getAttribute('data-impact'));
      var score = (crit * c + urg * u + imp * i) / sum;
      return { row: row, score: score };
    });
    scored.sort(function(a, b){ return b.score - a.score; });

    var topScore = 0;
    var highCritCount = 0;
    scored.forEach(function(item){
      var score = Math.round(item.score);
      if(score > topScore) topScore = score;
      if(score >= 78) highCritCount++;
      item.row.querySelector('.priority-score').textContent = score;
      var fill = item.row.querySelector('.priority-bar-fill');
      fill.style.width = score + '%';
      fill.style.background = colorFor(score);
      list.appendChild(item.row);
    });

    var topEl = document.getElementById('stat-top');
    var critEl = document.getElementById('stat-critical');
    var queueEl = document.getElementById('stat-queue');
    if(topEl) topEl.textContent = topScore;
    if(critEl) critEl.textContent = highCritCount;
    if(queueEl) queueEl.textContent = rows.length;
  }

  [wCrit, wUrg, wImp].forEach(function(s){ s.addEventListener('input', recompute); });
  recompute();
  window.__recomputePriority = recompute;
}

// Analytics: simulate a new incoming defect and drop it live into the queue
function initDefectInjection(){
  var btn = document.getElementById('inject-defect-btn');
  if(!btn) return;
  var list = document.getElementById('priority-list');

  var pool = [
    { name: 'Fish plate crack',        dept: 'TMS',  tag: 'Engineering',       corridor: 'Mumbai CST–Pune' },
    { name: 'Rail corrugation',        dept: 'TMS',  tag: 'Engineering',       corridor: 'Hubballi–Belagavi' },
    { name: 'Point failure',           dept: 'SMMS', tag: 'Signal & Telecom',  corridor: 'Vadodara–Surat' },
    { name: 'Axle counter fault',      dept: 'SMMS', tag: 'Signal & Telecom',  corridor: 'Mysuru–Bengaluru' },
    { name: 'OHE wire snap',           dept: 'TDMS', tag: 'Traction (TDMS)',   corridor: 'Madgaon Yard' },
    { name: 'Feeder pillar overload',  dept: 'TDMS', tag: 'Traction (TDMS)',   corridor: 'Mumbai CST–Pune' },
    { name: 'Interlocking relay fault',dept: 'SMMS', tag: 'Signal & Telecom',  corridor: 'Madgaon Yard' },
    { name: 'Ballast washout',         dept: 'TMS',  tag: 'Engineering',       corridor: 'Vadodara–Surat' }
  ];

  function rand(min, max){ return Math.floor(Math.random() * (max - min + 1)) + min; }

  btn.addEventListener('click', function(){
    var pick = pool[rand(0, pool.length - 1)];
    var crit = rand(35, 99), urg = rand(30, 95), imp = rand(30, 95);

    var row = document.createElement('div');
    row.className = 'priority-row just-added';
    row.setAttribute('data-crit', crit);
    row.setAttribute('data-urgency', urg);
    row.setAttribute('data-impact', imp);
    row.innerHTML =
      '<div class="label"><b>' + pick.name + '</b><span>' + pick.dept + ' · ' + pick.corridor + '</span></div>' +
      '<div class="priority-bar-track"><div class="priority-bar-fill" style="width:0%"></div></div>' +
      '<div class="priority-score">0</div>';
    list.appendChild(row);

    if(typeof window.__recomputePriority === 'function') window.__recomputePriority();

    setTimeout(function(){ row.classList.remove('just-added'); }, 1700);
  });
}

// SAHAYAK chatbot — scripted assistant answering questions about RailRakshak
function initSahayak(){
  var widget = document.getElementById('sahayak-widget');
  if(!widget) return;
  var toggle = document.getElementById('sahayak-toggle');
  var closeBtn = document.getElementById('sahayak-close');
  var messages = document.getElementById('sahayak-messages');
  var form = document.getElementById('sahayak-form');
  var input = document.getElementById('sahayak-input');
  var quick = document.getElementById('sahayak-quick');

  var knowledge = [
    { keys: ['where is maintenance','maintenance happening','maintenance going on','where is work','current maintenance'],
      a: "Right now: Mumbai CST–Pune (Engineering, 02:10–04:40, cleared) · Vadodara–Surat (Signal & Telecom, 01:30–03:00, in review) · Madgaon Yard (TDMS + Engineering, 04:00–06:20, conflict) · Hubballi–Belagavi (Signal & Telecom, 23:45–02:00, cleared) · Mysuru–Bengaluru (TDMS, 03:00–05:15, cleared)." },
    { keys: ['currently going on','currently in conflict','current status','any conflict','conflict right now','status update',"what's happening"],
      a: "One active conflict: Madgaon Yard, where Engineering and Traction Distribution both want the 04:00–06:20 window. RailRakshak's fix — shift the Traction job 25 minutes earlier so both fit in the same possession." },
    { keys: ['which department','most pending','most jobs','busiest department'],
      a: "Engineering (TMS) currently has the most pending jobs — 3 in queue, versus 2 each for Signal & Telecom and Traction Distribution." },
    { keys: ['top priority','highest priority','most urgent','most critical'],
      a: "OHE insulator failure at Madgaon Yard — Traction Distribution — scoring 94/100, the highest in today's queue." },
    { keys: ['how many blocks', 'blocks scheduled', 'blocks today', 'total blocks'],
      a: "6 blocks are on today's ledger across all three departments — 2 cleared without issue, 1 in review, and a conflicting pair at Madgaon Yard." },
    { keys: ['what is railrakshak','what is this','about this','about railrakshak','project'],
      a: "RailRakshak is an AI system that merges maintenance requests from Engineering (TMS), Signal & Telecom (SMMS) and Traction Distribution (TDMS) with the COA timetable, then outputs one conflict-free block schedule — instead of three departments planning separately." },
    { keys: ['score','scoring','priority','criticality','urgency','impact','how does ai','rank'],
      a: "Every job gets a score out of 100 from three weighted factors — Criticality, Urgency, and Impact. Try the AI Priority Engine page: drag the weight sliders and watch the whole queue re-rank live." },
    { keys: ['tms','smms','tdms','coa'],
      a: "TMS tracks Engineering defects (track/formation), SMMS tracks Signal & Telecom faults, TDMS tracks Traction/OHE power defects, and COA holds the corridor timetable and goods-train forecast. RailRakshak reads all four before proposing a block." },
    { keys: ['madgaon','conflict','yard'],
      a: "Madgaon Yard is flagged because Engineering and Traction Distribution both requested overlapping windows on the same line. RailRakshak's fix: shift the Traction job 25 minutes earlier so both run in the same 04:00–06:20 possession." },
    { keys: ['weekly','monthly','horizon','calendar','plan'],
      a: "The Block Planner publishes two horizons — a weekly plan for immediate execution, and a rolling monthly plan for longer-range maintenance — both checked against the COA timetable." },
    { keys: ['corridor','station','map','maharashtra','gujarat','goa','karnataka','network'],
      a: "The live network covers five corridors across Maharashtra, Gujarat, Goa and Karnataka: Mumbai CST–Pune, Vadodara–Surat, Madgaon Yard, Hubballi–Belagavi and Mysuru–Bengaluru. Scroll up to see it, or tap a station on the map." },
    { keys: ['bdms'],
      a: "BDMS is the existing Block Demand Management System where departments request blocks manually today. RailRakshak doesn't replace BDMS — it feeds it a pre-optimized, conflict-free plan instead of raw competing requests." },
    { keys: ['availability','uptime','downtime','asset'],
      a: "By resolving conflicts before approval and batching compatible jobs from different departments into shared blocks, RailRakshak's simulation shows a 14.2% lift in asset availability." },
    { keys: ['hi','hello','hey','namaste'],
      a: "Namaste! Ask me about the AI scoring, the block planner, or why a corridor is flagged." },
    { keys: ['thank', 'thanks'],
      a: "Happy to help — feel free to explore the Block Planner or AI Priority Engine pages too." }
  ];

  function findAnswer(text){
    var t = text.toLowerCase();
    for(var i = 0; i < knowledge.length; i++){
      for(var j = 0; j < knowledge[i].keys.length; j++){
        if(t.indexOf(knowledge[i].keys[j]) !== -1) return knowledge[i].a;
      }
    }
    return "I'm a scripted demo assistant, so I know RailRakshak's own workings best. Try asking about the AI scoring, TMS/SMMS/TDMS, or why Madgaon Yard shows a conflict — or tap a quick question below.";
  }

  function addMessage(text, who){
    var el = document.createElement('div');
    el.className = 'sahayak-msg ' + who;
    el.textContent = text;
    messages.appendChild(el);
    messages.scrollTop = messages.scrollHeight;
  }

  function respond(userText){
    addMessage(userText, 'user');
    var typing = document.createElement('div');
    typing.className = 'sahayak-msg typing bot';
    typing.innerHTML = '<span></span><span></span><span></span>';
    messages.appendChild(typing);
    messages.scrollTop = messages.scrollHeight;
    setTimeout(function(){
      typing.remove();
      addMessage(findAnswer(userText), 'bot');
    }, 550 + Math.random() * 350);
  }

  toggle.addEventListener('click', function(){
    widget.classList.toggle('open');
    if(widget.classList.contains('open') && messages.children.length === 0){
      addMessage("Namaste! I'm SAHAYAK, RailRakshak's AI block planning assistant. Ask me how scoring works, why a corridor is flagged, or what TMS/SMMS/TDMS mean.", 'bot');
    }
  });
  closeBtn.addEventListener('click', function(){ widget.classList.remove('open'); });

  form.addEventListener('submit', function(e){
    e.preventDefault();
    var text = input.value.trim();
    if(!text) return;
    input.value = '';
    respond(text);
  });

  quick.querySelectorAll('button').forEach(function(btn){
    btn.addEventListener('click', function(){ respond(btn.getAttribute('data-q')); });
  });
}

// Mobile nav toggle
function initNavToggle(){
  var btn = document.querySelector('.navtoggle');
  var links = document.querySelector('.navlinks');
  if(!btn || !links) return;
  btn.addEventListener('click', function(){
    links.style.display = links.style.display === 'flex' ? 'none' : 'flex';
  });
}

document.addEventListener('DOMContentLoaded', function(){
  animateFills();
  animateCounts();
  initFlapBoard();
  initCorridorMap();
  initScheduleToggle();
  initTargetSlider();
  initPrioritySlider();
  initWeightSliders();
  initDefectInjection();
  initSahayak();
  initNavToggle();
});
