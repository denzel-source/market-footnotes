window.renderBankingReader=function(companies,showAll,evidence){
 const host=document.getElementById('banking-page');
 const esc=s=>String(s??'Not recorded').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 let step=0;
 const titles=['Your question','Supporting evidence','Main concern','What is uncertain?','What changes the view?'];
 host.innerHTML=`<header class="reader-header"><p class="eyebrow">Banking · three-company pilot</p><h1>Same sector. Different questions.</h1><p>Compare NCBA, Equity and KCB using existing H1 2026 research. No overall winner is implied.</p></header><section class="panel ncba-reader"><div class="journey-controls"><label>Focus<select id="bank-focus"><option value="business">How strong is the business?</option><option value="income">Can dividends last?</option><option value="value">What might it be worth?</option></select></label><label>Horizon<select id="bank-horizon"><option value="long">3+ years</option><option value="near">Next 12 months</option></select></label></div><nav class="reader-steps" aria-label="Comparison sections">${titles.map((t,i)=>`<button data-bank-step="${i}">${i+1}. ${t}</button>`).join('')}</nav><p id="bank-progress" role="status"></p><div id="bank-content"></div><div class="reader-controls"><button id="bank-back">← Back</button><button id="bank-next">Next →</button><button id="bank-reset">Reset</button></div></section><details class="panel"><summary>Compare individual figures</summary><p>One metric at a time. Missing information is not zero.</p><label>Metric<select id="matrix-metric">${evidence.metrics.map(m=>`<option value="${esc(m.key)}">${esc(m.label)}</option>`).join('')}</select></label><div id="matrix-result"></div></details>`;
 const focus=host.querySelector('#bank-focus'),horizon=host.querySelector('#bank-horizon');
 focus.value=document.getElementById('reading-focus').value || 'business';horizon.value=document.getElementById('reading-horizon').value || 'long';
 const stories={NCBA:'A larger declared interim dividend sits alongside rising expected loan-loss costs. New ownership adds a separate question about future strategy.',EQTY:'The existing profile points to strong reported returns and disclosed asset quality. Its operating evidence is more developed than its provisional valuation.',KCB:'Reported returns sit alongside a higher bad-loan ratio in this three-bank set. The profile records improvement from FY2025, but the remaining credit burden still matters.'};
 const income=evidence.income;
 const value=evidence.value;
 const cards=fn=>`<div class="bank-pilot-cards">${companies.map(d=>`<article><h3>${esc(d.identity.ticker)}</h3>${fn(d)}</article>`).join('')}</div>`;
 function render(move=false){
  const kind=focus.value,near=horizon.value==='near';
  const next=kind==='business'?(near?'Compare the next results with credit costs, problem loans and coverage.':'Test earnings, funding and capital across several reporting periods.') : kind==='income'?(near?'Confirm declarations, eligibility and actual payment dates.':'Compare recurring earnings, payout history and capital retained over several years.'):(near?'Validate input dates and a comparable market reference.':'Compare sustainable returns and growth using a consistent valuation method.');
  const comparison=kind==='business'?cards(d=>{const f=d.research.fundamentals,m=f.metrics;return `<p><strong>${esc(m.return_on_equity_pct)}%</strong> reported return on equity</p><p><strong>${esc(m.gross_npl_ratio_pct)}%</strong> gross bad-loan ratio</p><p>About KES ${esc(m.gross_npl_ratio_pct)} per KES 100 of gross loans is classified as non-performing. This is not the amount permanently lost.</p><small>${esc(f.period)} · ${esc(f.period_end)}</small>`;}):cards(d=>`<p>${esc((kind==='income'?income:value)[d.identity.ticker])}</p>`);
  const path=evidence.decision_paths[kind];
  const field=index=>cards(d=>`<p>${esc(path.companies[d.identity.ticker][index])}</p>`);
  const views=[
   `<h2>${esc(path.question)}</h2><p>${esc(near?path.near:path.long)}</p><p>Follow the evidence, concern and next test for each bank. This guide helps you form a research judgement; it does not select an investment for you.</p>`,
   `<h2>What supports the case?</h2>${field(0)}<details open><summary>See the underlying snapshot</summary>${comparison}<p>Operating comparison: H1 2026. Return on equity measures the bank’s profitability, not your personal investment return. Dividend records identify their own financial years. Group scope and definitions differ, so these figures do not establish an overall winner.</p></details>`,
   `<h2>What is the main concern?</h2>${field(1)}<p>A stronger figure in one area does not settle the whole case.</p>`,
   `<h2>What could change your judgement?</h2>${field(2)}<p>${kind==='value'?'All three models start with net assets per share. Equity and NCBA test different profitability assumptions; KCB tests different growth assumptions. Because the tests differ, a larger range does not mean a better investment.':'These gaps limit this particular judgement. They do not erase the evidence already available.'}</p>`,
   `<h2>What would strengthen or weaken the view?</h2>${cards(d=>{const c=path.companies[d.identity.ticker];return `<p><strong>Stronger case:</strong> ${esc(c[3])}</p><p><strong>Weaker case:</strong> ${esc(c[4])}</p><a href="#${esc(d.identity.ticker)}">Explore ${esc(d.identity.ticker)} →</a><p><a href="${esc(d.research.fundamentals.source.url)}" target="_blank" rel="noopener noreferrer">Reporting source ↗</a></p>`;})}<p><strong>Your next test:</strong> ${esc(near?path.near:path.long)}</p><p>These are research conditions to investigate, not forecasts or an overall ranking.</p>`
  ];
  host.querySelector('#bank-content').innerHTML=`<section class="reader-section">${views[step]}</section>`;
  host.querySelector('#bank-progress').textContent=`${step+1} of 5 · ${titles[step]}`;
  host.querySelector('#bank-back').disabled=step===0;host.querySelector('#bank-next').disabled=step===4;
  host.querySelectorAll('[data-bank-step]').forEach(b=>{if(Number(b.dataset.bankStep)===step)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');});
  if(move){const h=host.querySelector('#bank-content h2');h.tabIndex=-1;h.focus();}
 }
 function matrix(){
  const row=evidence.metrics.find(m=>m.key===host.querySelector('#matrix-metric').value);
  host.querySelector('#matrix-result').innerHTML=cards(d=>{const c=row.cells[d.identity.ticker];const v=c.value===null?'Not populated':row.unit==='%'?`${c.value}%`:`KES ${new Intl.NumberFormat('en',{notation:'compact',maximumFractionDigits:1}).format(c.value)}`;return `<strong>${esc(v)}</strong><p>${esc(c.period)} · ${esc(c.state.replaceAll('_',' '))}</p><a href="${esc(c.source_url)}" target="_blank" rel="noopener noreferrer">Source ↗</a>`;})+`<p>${esc(row.limitation)}</p><small>Inventory reviewed ${esc(evidence.as_of)}. ${esc(evidence.basis)}</small>`;
 }
 host.querySelector('#matrix-metric').onchange=matrix;matrix();
 host.querySelectorAll('[data-bank-step]').forEach(b=>b.onclick=()=>{step=Number(b.dataset.bankStep);render(true);});
 host.querySelector('#bank-back').onclick=()=>{step--;render(true);};host.querySelector('#bank-next').onclick=()=>{step++;render(true);};
 focus.onchange=horizon.onchange=()=>{document.getElementById('reading-focus').value=focus.value;document.getElementById('reading-horizon').value=horizon.value;render();};
 host.querySelector('#bank-reset').onclick=()=>{focus.value='business';horizon.value='long';step=0;focus.onchange();};render();
};
