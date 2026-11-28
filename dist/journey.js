(() => {
  const focus = document.getElementById('reading-focus');
  const horizon = document.getElementById('reading-horizon');
  const prompts = {
    business: {long: 'Can profits keep growing if more borrowers struggle to repay?', near: 'Do the next results show profit growth keeping pace with credit costs?'},
    income: {long: 'Can profits support dividends while the bank keeps enough protection against losses?', near: 'Which dividends are declared and verified, and what remains uncertain?'},
    value: {long: 'Which assumptions about future profits make the biggest difference to what the shares might be worth?', near: 'What can a valuation range tell you when there is no dated share price to compare it with?'}
  };
  let company = null;
  const names = {business:'How strong is the business?',income:'Can dividends last?',value:'What might it be worth?'};
  const esc = value => String(value ?? 'Not recorded').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function personalize() {
    if (!company) return;
    if (['EQTY','KCB'].includes(company.identity.ticker)) { window.renderPilotReader(company, focus, horizon); return; }
    if (company.identity.ticker === 'NCBA') { window.renderNcbaReader(company, focus, horizon); return; }
    const page = document.getElementById('company-page');
    let panel = document.getElementById('personalized-overview');
    if (!panel) {panel=document.createElement('section');panel.id='personalized-overview';panel.className='panel';page.querySelector('.company-hero').after(panel);}
    const r=company.research, layer=r.decision_layer || {}, income=company.income_return || {};
    const kind=focus.value, near=horizon.value==='near';
    const metrics=Object.entries(r.fundamentals.metrics || {}).filter(([key]) => kind==='business' ? /profit|growth|npl|capital|return_on/.test(key) : kind==='income' ? /profit|capital|cash|earnings/.test(key) : /book_value|return_on|earnings/.test(key)).slice(0,4);
    const message=kind==='income' ? `Dividend coverage: ${(income.coverage_status || 'not assessed').replaceAll('_',' ')}. ${income.verified_cash_event_count || 0} verified cash events in this profile. An incomplete record cannot establish dividend reliability.` : kind==='value' ? `${r.valuation.label || r.valuation.state}. ${r.valuation.limitations || 'Review the model assumptions and dated sources.'}` : (layer.current_view?.conclusion || 'Read the operating evidence and its limitations before forming a view.');
    const lens=layer.investor_lenses?.[kind==='income'?'Income':kind==='value'?'Value':'Risk'];
    const next=kind==='income' ? (near?'Verify the latest declaration, eligibility and payment status.':'Build a multi-period payout record and compare dividends with recurring earnings and capital needs.') : kind==='value' ? (near?'Check input dates, approved assumptions and a comparable price before interpreting any gap.':'Test the range against sustainable returns, required returns and slower growth.') : (near?'Compare the next reporting period with like-for-like earnings, risk and funding measures.':'Look for evidence that returns and financial strength persist through a weaker cycle.');
    const takeaway=kind==='income' ? (income.coverage_status==='not_assessed' ? 'Dividend reliability is not yet established in this profile.' : 'Use the verified payout record alongside earnings and capital needs.') : kind==='value' ? (r.valuation.label || 'Check the valuation assumptions before judging the price.') : (layer.current_view?.label || 'The business case needs further evidence.');
    const question=kind==='income'?'Can the company keep paying without weakening its finances?':kind==='value'?'Which assumptions would have to hold for this value to make sense?':near?'Is the next update strengthening or weakening the business case?':'Can the business sustain its performance through harder conditions?';
    panel.innerHTML=`<p class="eyebrow">${esc(names[kind])} · ${near?'next 12 months':'3+ years'}</p><h2>${esc(takeaway)}</h2><p><strong>Ask yourself</strong><br>${question}</p><p><strong>Next step</strong><br>${next}</p><details><summary>Why this matters</summary><p>${esc(message)}</p><p>${esc(lens || 'Company-specific guidance remains incomplete.')}</p></details><details><summary>See the key figures</summary><div class="metric-grid">${metrics.map(([key,value])=>`<div class="metric"><span>${esc(key.replaceAll('_',' '))}</span><strong>${esc(typeof value==='number'?value.toLocaleString():value)}</strong></div>`).join('') || '<p>No matching metrics recorded.</p>'}</div><small>Source units; percentage fields are percentages. Currency: ${esc(r.fundamentals.currency)}. Period: ${esc(r.fundamentals.period)}. Figures alone do not settle the question.</small></details><details><summary>Check risks and missing evidence</summary><ul>${(company.warnings || []).map(x=>`<li>${esc(x)}</li>`).join('')}</ul><ul>${(layer.invalidation_tests || []).map(x=>`<li>${esc(x)}</li>`).join('')}</ul></details><p><a href="#home">Change my focus</a></p>`;
    page.querySelectorAll('.company-disclosure,.decision-evidence-disclosure,.story-lens').forEach(d=>d.open=false);
    [['.company-story','Explore the company story'],['.decision-layer','Review the full research case']].forEach(([selector,title])=>{
      const section=page.querySelector(selector);
      if(section && !section.parentElement.classList.contains('guided-detail')){
        const wrapper=document.createElement('details');wrapper.className='guided-detail panel';
        const summary=document.createElement('summary');summary.textContent=title;
        section.before(wrapper);wrapper.append(summary,section);
      }
    });

  }
  window.addEventListener('company-rendered', e => {company=e.detail;update();});
  function update() {
    personalize();
    const question = prompts[focus.value][horizon.value];
    document.getElementById('reading-result').textContent = question;
    const target = document.getElementById('story-question');
    if (target) target.textContent = question;
    document.querySelectorAll('.story-lens').forEach(panel => { panel.open = false; });
  }
  focus.addEventListener('change', update);
  horizon.addEventListener('change', update);
  document.getElementById('reading-reset').addEventListener('click', () => {focus.value='business';horizon.value='long';update();});

  update();
})();
