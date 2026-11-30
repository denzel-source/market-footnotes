window.renderBankingReader=function(companies,showAll,evidence){
 const host=document.getElementById('banking-page');
 const esc=s=>String(s??'Not recorded').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 let step=0;
 const titles=['Your question','Supporting evidence','Main concern','What is uncertain?','What changes the view?'];
 host.innerHTML=`<header class="reader-header"><p class="eyebrow">Banking · five-company preview</p><h1>Same sector. Different questions.</h1><p>Compare NCBA, Equity, KCB, Co-op and Absa using results from the first half of 2026. No overall winner is implied.</p></header><section class="panel ncba-reader"><div class="journey-controls"><label>Focus<select id="bank-focus"><option value="business">How strong is the business?</option><option value="income">Can dividends last?</option><option value="value">What might it be worth?</option></select></label><label>Horizon<select id="bank-horizon"><option value="long">3+ years</option><option value="near">Next 12 months</option></select></label></div><nav class="reader-steps" aria-label="Comparison sections">${titles.map((t,i)=>`<button data-bank-step="${i}">${i+1}. ${t}</button>`).join('')}</nav><p id="bank-progress" role="status"></p><div id="bank-content"></div><div class="reader-controls"><button id="bank-back">← Back</button><button id="bank-next">Next →</button><button id="bank-reset">Reset</button></div></section><details class="panel"><summary>Compare individual figures</summary><p>One metric at a time. Missing information is not zero.</p><label>Metric<select id="matrix-metric">${evidence.metrics.map(m=>`<option value="${esc(m.key)}">${esc(m.label)}</option>`).join('')}</select></label><div id="matrix-result"></div></details>`;
 const focus=host.querySelector('#bank-focus'),horizon=host.querySelector('#bank-horizon');
 focus.value=document.getElementById('reading-focus').value || 'business';horizon.value=document.getElementById('reading-horizon').value || 'long';
 const cards=fn=>`<div class="bank-pilot-cards">${companies.map(d=>`<article><h3>${esc(({NCBA:'NCBA',EQTY:'Equity',KCB:'KCB',COOP:'Co-op',ABSA:'Absa'})[d.identity.ticker] || d.identity.ticker)}</h3>${fn(d)}</article>`).join('')}</div>`;
 function render(move=false){
  const kind=focus.value,near=horizon.value==='near';
  const prompts={
    business:['Will profits keep growing in the next results while bad loans and loan-loss costs fall?','Can these banks keep earning strong returns through a tougher lending cycle?'],
    income:['Will the next ordinary dividends grow faster or slower than profits?','Can these banks keep paying ordinary dividends through weaker years without relying on one-off gains?'],
    value:['Will the next results show each bank earning more than the return its model assumes investors want?','Can each bank keep earning more than the return investors are assumed to want through a full lending cycle?']
  };
  const refresh={business:'We’ll update the figures when the next results are available.',income:'We’ll add final dividends as banks announce them.',value:'We’ll update net assets per share and rerun the scenarios after the next results.'};
  const pct=(key,t)=>{const v=evidence.metrics.find(m=>m.key===key)?.cells[t]?.value;return v==null?'—':(key==='return_on_equity_pct'&&t==='COOP'?v.toFixed(1):v)+'%';};
  const snapshot=kind==='business'? `<details><summary>First-half 2026 figures</summary><table><thead><tr><th scope="col">Bank</th><th scope="col">Return on equity</th><th scope="col">Bad loans</th><th scope="col">Capital adequacy</th></tr></thead><tbody>${companies.map(d=>{const t=d.identity.ticker;return '<tr><th scope="row">'+esc(({EQTY:'Equity',COOP:'Co-op',ABSA:'Absa'})[t]||t)+'</th>'+['return_on_equity_pct','gross_npl_ratio_pct','capital_adequacy_total_pct'].map(k=>'<td>'+esc(pct(k,t))+'</td>').join('')+'</tr>';}).join('')}</tbody></table></details><details><summary>Kenyan sector context · June 2026</summary><p>CBK reports 14.8% bad loans and 20.0% total capital adequacy. Absa’s bank-only capital ratio is not included in this group table. These are Kenyan sector figures; the banks shown here report group results, including regional operations.</p><a href="https://www.centralbank.go.ke/uploads/banking_sector_reports/307972431_Credit%20Survey%20Report%20for%20the%20Quarter%20ended%20September%202026.pdf">CBK report · section 1.3 ↗</a></details>`:'';
  const path=evidence.decision_paths[kind];
  const field=index=>cards(d=>`<p>${esc(path.companies[d.identity.ticker][index])}</p>`);
  const takeaway={business:'Equity reports the highest return and lowest bad-loan ratio, but Co-op’s faster lending growth and Absa’s lower funding costs raise different questions about how profits will hold up.',income:'The key difference is how much profit each bank can turn into a repeatable dividend without relying on unusual gains.',value:'Only the first three banks have scenario ranges in this comparison. They vary different inputs, so the width of a range does not show how certain it is.'}[kind];
  const views=[
   `<h2>${({business:'Returns through a tough cycle',income:'Dividends and profits',value:'What drives the estimates'})[kind]}</h2><p>${esc(prompts[kind][near?0:1])}</p>`,
   `<h2>What supports the case?</h2><p><strong>The takeaway:</strong> ${takeaway}</p>${field(0)}${snapshot}`,
   `<h2>What is the main concern?</h2>${field(1)}<p>A stronger figure in one area does not settle the whole case.</p>`,
   `<h2>What could change your judgement?</h2>${field(2)}<p>${kind==='value'?'The three models shown start with net assets per share. Look at what each model holds fixed before comparing its low and high cases.':'These gaps limit this particular judgement. They do not erase the evidence already available.'}</p>`,
   `<h2>What would strengthen or weaken the view?</h2>${cards(d=>{const c=path.companies[d.identity.ticker];return `<p><strong>Stronger case:</strong> ${esc(c[3])}</p><p><strong>Weaker case:</strong> ${esc(c[4])}</p><a href="#${esc(d.identity.ticker)}">Explore ${esc(d.identity.ticker)} →</a><p><a href="${esc(d.research.fundamentals.source.url)}" target="_blank" rel="noopener noreferrer">Reporting source ↗</a></p>`;})}<p>${esc(refresh[kind])} <strong>What to look for:</strong> ${esc(({business:['Did the bad-loan ratio and loan-loss costs fall while profits grew?','profits holding up even in a year when more borrowers fall behind.'],income:['Did each bank’s ordinary dividend grow faster or slower than its profit?','ordinary payouts that held up in weaker years without special dividends.'],value:['whether reported return on equity rose or fell relative to the model’s assumed investor return.','a return on equity above the model’s assumed investor return in both good and bad years.']})[kind][near?0:1])}</p>`
  ];
  host.querySelector('#bank-content').innerHTML=`<section class="reader-section">${views[step]}</section>`;
  host.querySelector('#bank-progress').textContent=`${step+1} of 5 · ${titles[step]}`;
  host.querySelector('#bank-back').disabled=step===0;host.querySelector('#bank-next').disabled=step===4;
  host.querySelectorAll('[data-bank-step]').forEach(b=>{if(Number(b.dataset.bankStep)===step)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');});
  if(move){const h=host.querySelector('#bank-content h2');h.tabIndex=-1;h.focus();}
 }
 function matrix(){
  const row=evidence.metrics.find(m=>m.key===host.querySelector('#matrix-metric').value);
  host.querySelector('#matrix-result').innerHTML=cards(d=>{const c=row.cells[d.identity.ticker];const v=c.value===null?'Not yet added':row.unit==='%'?`${c.value}%`:`KES ${new Intl.NumberFormat('en',{notation:'compact',maximumFractionDigits:2}).format(c.value)}`;return `<strong>${esc(v)}</strong><p>${esc(c.period)} · ${c.value===null?'Not yet available':'Reported figure · see comparison limits'}</p><a href="${esc(c.source_url)}" target="_blank" rel="noopener noreferrer">Source ↗</a>`;})+`<p>${esc(row.limitation)}</p><small>Company figures retain their stated reporting dates. Missing information is not zero.</small>`;
 }
 host.querySelector('#matrix-metric').onchange=matrix;matrix();
 host.querySelectorAll('[data-bank-step]').forEach(b=>b.onclick=()=>{step=Number(b.dataset.bankStep);render(true);});
 host.querySelector('#bank-back').onclick=()=>{step--;render(true);};host.querySelector('#bank-next').onclick=()=>{step++;render(true);};
 focus.onchange=horizon.onchange=()=>{document.getElementById('reading-focus').value=focus.value;document.getElementById('reading-horizon').value=horizon.value;render();};
 host.querySelector('#bank-reset').onclick=()=>{focus.value='business';horizon.value='long';step=0;focus.onchange();};render();
};
