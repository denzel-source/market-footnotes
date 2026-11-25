(() => {
  const focus = document.getElementById('reading-focus');
  const horizon = document.getElementById('reading-horizon');
  const prompts = {
    business: {long: 'Can earnings growth endure without a persistent rise in loan losses?', near: 'Do the next results show profit growth keeping pace with credit costs?'},
    income: {long: 'Can recurring earnings and capital support distributions through a weaker credit cycle?', near: 'Which dividends are declared and verified, and what remains uncertain?'},
    value: {long: 'What returns and growth must persist for the valuation assumptions to hold?', near: 'How sensitive is the scenario to credit costs and the dated reference price?'}
  };
  let company = null;
  const names = {business:'Business resilience',income:'Dividend durability',value:'Valuation assumptions'};
  const esc = value => String(value ?? 'Not recorded').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function personalize() {
    if (!company) return;
    const page = document.getElementById('company-page');
    let panel = document.getElementById('personalized-overview');
    if (!panel) {panel=document.createElement('section');panel.id='personalized-overview';panel.className='panel';page.querySelector('.company-hero').after(panel);}
    const r=company.research, layer=r.decision_layer || {}, income=company.income_return || {};
    const kind=focus.value, near=horizon.value==='near';
    const metrics=Object.entries(r.fundamentals.metrics || {}).filter(([key]) => kind==='business' ? /profit|growth|npl|capital|return_on/.test(key) : kind==='income' ? /profit|capital|cash|earnings/.test(key) : /book_value|return_on|earnings/.test(key)).slice(0,4);
    const message=kind==='income' ? `Dividend coverage: ${(income.coverage_status || 'not assessed').replaceAll('_',' ')}. ${income.verified_cash_event_count || 0} verified cash events in this profile. An incomplete record cannot establish dividend reliability.` : kind==='value' ? `${r.valuation.label || r.valuation.state}. ${r.valuation.limitations || 'Review the model assumptions and dated sources.'}` : (layer.current_view?.conclusion || 'Read the operating evidence and its limitations before forming a view.');
    const lens=layer.investor_lenses?.[kind==='income'?'Income':kind==='value'?'Value':'Risk'];
    const next=kind==='income' ? (near?'Verify the latest declaration, eligibility and payment status.':'Build a multi-period payout record and compare distributions with recurring earnings and capital needs.') : kind==='value' ? (near?'Check input dates, approved assumptions and a comparable price before interpreting any gap.':'Test the range against sustainable returns, required returns and slower growth.') : (near?'Compare the next reporting period with like-for-like earnings, risk and funding measures.':'Look for evidence that returns and financial strength persist through a weaker cycle.');
    panel.innerHTML=`<p class="eyebrow">Your research view · ${esc(company.identity.ticker)}</p><h2>${names[kind]} · ${near?'next 12 months':'3+ years'}</h2><p>${esc(message)}</p><p>${esc(lens || 'Company-specific guidance for this lens remains incomplete.')}</p><h3>Evidence to inspect first</h3><div class="metric-grid">${metrics.map(([key,value])=>`<div class="metric"><span>${esc(key.replaceAll('_',' '))}</span><strong>${esc(typeof value==='number'?value.toLocaleString():value)}</strong></div>`).join('') || '<p>No matching metrics recorded.</p>'}</div><small>Reported values in source units; percentage fields are percentages. Currency: ${esc(r.fundamentals.currency)}. Period: ${esc(r.fundamentals.period)}. These metrics alone do not settle the selected question.</small><h3>Your next check</h3><p>${next}</p><details><summary>Risks that still matter in every view</summary><ul>${(company.warnings || []).map(x=>`<li>${esc(x)}</li>`).join('')}</ul><ul>${(layer.invalidation_tests || []).map(x=>`<li>${esc(x)}</li>`).join('')}</ul></details><button type="button" id="expand-research">Open full supporting research</button><p><a href="#home">Change focus or horizon</a></p>`;
    const disclosures=[...page.querySelectorAll('.company-disclosure')];
    disclosures.forEach(d=>{const title=d.querySelector('summary').textContent;d.open=kind==='income'?title.includes('Income return'):kind==='value'?title.includes('Valuation'):title.includes('Verified fundamentals');});
    page.querySelectorAll('.decision-evidence-disclosure').forEach(d=>d.open=false);
    panel.querySelector('#expand-research').addEventListener('click',()=>page.querySelectorAll('.company-disclosure,.decision-evidence-disclosure').forEach(d=>d.open=true));
  }
  window.addEventListener('company-rendered', e => {company=e.detail;update();});
  function update() {
    personalize();
    const question = prompts[focus.value][horizon.value];
    document.getElementById('reading-result').textContent = question;
    const target = document.getElementById('story-question');
    if (target) target.textContent = question;
    document.querySelectorAll('.story-lens').forEach(panel => { panel.open = panel.dataset.lens === focus.value; });
  }
  focus.addEventListener('change', update);
  horizon.addEventListener('change', update);
  document.getElementById('reading-reset').addEventListener('click', () => {focus.value='business';horizon.value='long';update();});

  update();
})();
