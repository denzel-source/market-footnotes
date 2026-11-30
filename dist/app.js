const money = new Intl.NumberFormat('en-KE', { maximumFractionDigits: 2 });
const compact = new Intl.NumberFormat('en-KE', { notation: 'compact', maximumFractionDigits: 1 });
let indexData = null;
const cache = new Map();
const GA_MEASUREMENT_ID = 'G-6GSN8RJFT2';
const LEGACY_ANALYTICS_CONSENT_KEY = 'nse-research-lab.analytics-consent';
const PREVIOUS_ANALYTICS_CONSENT_KEY = 'market-footnotes.analytics-consent.v2';
const ANALYTICS_CONSENT_KEY = 'market-footnotes.google-consent.v3';
const BASIC_TRAFFIC_KEY = 'market-footnotes.basic-traffic';
let sessionBasicTraffic = null;
let vercelAnalyticsLoaded = false;
let vercelAnalyticsLoading = false;
let lastVercelPath = '';
let sessionAnalyticsConsent = null;
let analyticsLoaded = false;
let previousPageLocation = '';
const $ = (selector) => document.querySelector(selector);

function analyticsConsent() {
  if (sessionAnalyticsConsent) return sessionAnalyticsConsent;
  try {
    const current = localStorage.getItem(ANALYTICS_CONSENT_KEY);
    if (current) return current;
    // Preserve earlier refusals; ask earlier GA-only consenters about the new provider.
    return localStorage.getItem(PREVIOUS_ANALYTICS_CONSENT_KEY) || (localStorage.getItem(LEGACY_ANALYTICS_CONSENT_KEY) === 'denied' ? 'denied' : null);
  } catch { return null; }
}

// Basic, cookie-free traffic: one root page view per document load, no reading trail.
function basicTrafficEnabled() {
  if (sessionBasicTraffic !== null) return sessionBasicTraffic;
  try {
    const choice = localStorage.getItem(BASIC_TRAFFIC_KEY);
    if (choice !== null) return choice === 'enabled';
    return ![PREVIOUS_ANALYTICS_CONSENT_KEY, LEGACY_ANALYTICS_CONSENT_KEY]
      .some(key => localStorage.getItem(key) === 'denied');
  } catch { return true; }
}
function updateBasicTrafficButton() {
  $('#basic-traffic-choice').textContent = basicTrafficEnabled()
    ? 'Turn off basic visit counting' : 'Turn on basic visit counting';
}
function toggleBasicTraffic() {
  sessionBasicTraffic = !basicTrafficEnabled();
  try { localStorage.setItem(BASIC_TRAFFIC_KEY, sessionBasicTraffic ? 'enabled' : 'disabled'); } catch {}
  if (sessionBasicTraffic) startVercelAnalytics();
  updateBasicTrafficButton();
}
function vercelPagePath() { return '/'; }
function sendVercelPageView() {
  if (!vercelAnalyticsLoaded || !basicTrafficEnabled()) return;
  const path = vercelPagePath();
  if (lastVercelPath === path) return;
  lastVercelPath = path;
  window.va('pageview', {path, route:path});
}
function startVercelAnalytics() {
  if (!basicTrafficEnabled()) return;
  if (vercelAnalyticsLoaded) { sendVercelPageView(); return; }
  if (vercelAnalyticsLoading) return;
  vercelAnalyticsLoading = true;
  window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
  window.va('beforeSend', event => {
    if (!basicTrafficEnabled() || event.type !== 'pageview') return null;
    return {...event, url:window.location.origin + '/'};
  });
  const script = document.createElement('script');
  script.src = '/_vercel/insights/script.js';
  script.defer = true;
  script.dataset.disableAutoTrack = '1';
  script.onload = () => { vercelAnalyticsLoaded = true; sendVercelPageView(); };
  script.onerror = () => { vercelAnalyticsLoading = false; script.remove(); };
  document.head.appendChild(script);
}

function sendAnalyticsPageView() {
  if (!analyticsLoaded || analyticsConsent() !== 'granted' || typeof window.gtag !== 'function') return;
  const pageLocation = window.location.href;
  const pagePath = `${window.location.pathname}${window.location.search}${window.location.hash}` || '/';
  const params = { page_title: document.title, page_location: pageLocation, page_path: pagePath };
  if (previousPageLocation) params.page_referrer = previousPageLocation;
  window.gtag('event', 'page_view', params);
  previousPageLocation = pageLocation;
}

function startAnalytics() {
  if (analyticsLoaded) {
    window.gtag?.('consent', 'update', {analytics_storage:'granted'});
    window[`ga-disable-${GA_MEASUREMENT_ID}`] = false;
    sendAnalyticsPageView();
    return;
  }
  analyticsLoaded = true;
  window[`ga-disable-${GA_MEASUREMENT_ID}`] = false;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function(){ window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
  window.gtag('config', GA_MEASUREMENT_ID, { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false });
  const tag = document.createElement('script');
  tag.async = true;
  tag.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
  document.head.appendChild(tag);
  sendAnalyticsPageView();
}

function clearAnalyticsCookies() {
  document.cookie.split(';').map(cookie => cookie.trim().split('=')[0]).filter(name => /^_ga(?:_|$)/.test(name)).forEach(name => {
    document.cookie = `${name}=; Max-Age=0; path=/; SameSite=Lax`;
    document.cookie = `${name}=; Max-Age=0; path=/; domain=${window.location.hostname}; SameSite=Lax`;
  });
}

function setAnalyticsConsent(choice) {
  sessionAnalyticsConsent = choice;
  try { localStorage.setItem(ANALYTICS_CONSENT_KEY, choice); } catch {}
  $('#analytics-consent').hidden = true;
  if (choice === 'granted') startAnalytics();
  else {
    window[`ga-disable-${GA_MEASUREMENT_ID}`] = true;
    clearAnalyticsCookies();
    window.gtag?.('consent', 'update', {analytics_storage:'denied'});
  }
}

function showAnalyticsConsent() {
  $('#analytics-consent').hidden = false;
}

startVercelAnalytics();
updateBasicTrafficButton();
$('#basic-traffic-choice').addEventListener('click', toggleBasicTraffic);
if (analyticsConsent() === 'granted') startAnalytics();
else if (analyticsConsent() !== 'denied') showAnalyticsConsent();
$('#analytics-accept').addEventListener('click', () => setAnalyticsConsent('granted'));
$('#analytics-reject').addEventListener('click', () => setAnalyticsConsent('denied'));
$('#privacy-choices').addEventListener('click', showAnalyticsConsent);
$('.analytics-consent a[href="#privacy-notice"]').addEventListener('click', () => { $('#privacy-notice').open = true; });
document.addEventListener('click', event => {
  const anchor = event.target instanceof Element ? event.target.closest('a[href^="https://forms.gle/uE35e9rHM5a6S6NP6"]') : null;
  if (!anchor || !analyticsLoaded || analyticsConsent() !== 'granted' || typeof window.gtag !== 'function') return;
  window.gtag('event', 'feedback_form_click', { link_url: anchor.href, source_page: window.location.hash.slice(1) || 'HOME' });
});

const escapeHtml = (value = '') => String(value).replace(/[&<>'"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
const label = key => ({
  operating_income: 'Total operating income', customer_loans: 'Net customer loans and advances', gross_npl: 'Gross non-performing loans',
  npl_coverage_pct: 'NPL coverage', return_on_equity_pct: 'Return on equity', revenue_growth_pct: 'Revenue growth',
  earnings_growth_pct: 'Earnings growth', net_margin_pct: 'Net margin', gross_margin_pct: 'Gross margin',
  cash_conversion_pct: 'PAT / operating cash flow (legacy inverse)',
  operating_cash_flow_to_net_income_pct: 'Operating cash flow / net income',
  book_value_per_share: 'Book value per share', tangible_book_value_per_share: 'Tangible book value per share',
  earnings_per_share: 'Earnings per share', dividend_per_share: 'Dividend per share',
  fy_total_dividend_per_share: 'Full-year dividend per share', net_debt_to_ebitda: 'Net debt to EBITDA',
  net_debt_to_operating_cash_flow_proxy: 'Net debt to operating cash flow (proxy)',
  net_debt_to_operating_profit_proxy: 'Net debt to operating profit (proxy)'
}[key] || key.replace(/_pct$/, '').replaceAll('_',' ').replace(/\b\w/g, char => char.toUpperCase()));
const sectorTone = sector => ({
  'Banking': 'banking',
  'Energy & Utilities': 'energy',
  'Consumer Staples': 'staples',
  'Agriculture': 'agriculture',
  'Telecommunication': 'telecom',
  'Industrials & Materials': 'industrials',
  'Financial Infrastructure': 'financial-infrastructure'
}[sector] || 'banking');
const formatValue = (key, value, currency = 'KES') => {
  if (value === null || value === undefined) return 'Not available';
  if (key.includes('pct')) return `${money.format(value)}%`;
  if (['book_value_per_share','tangible_book_value_per_share','earnings_per_share','dividend_per_share','fy_total_dividend_per_share'].includes(key)) return `${currency} ${money.format(value)}/share`;
  if (['net_debt_to_ebitda','net_debt_to_operating_cash_flow_proxy','net_debt_to_operating_profit_proxy'].includes(key)) return `${money.format(value)}×${key.endsWith('_proxy') ? ' (proxy)' : ''}`;
  if (['revenue','operating_income','net_interest_income','profit_before_tax','profit_after_tax','profit_attributable','profit_attributable_to_owners','common_equity','operating_cash_flow','prior_period_operating_cash_flow','gross_npl','gross_loans_and_advances','capital_expenditure','cash_after_capex','cash_or_investable_funds','net_debt','customer_loans','customer_deposits','total_assets','interest_expense','operating_expenses','impairment_charges'].includes(key)) return `${currency} ${compact.format(value)}`;
  return money.format(value);
};

const formatDate = value => {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return 'Date not stated';
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${value}T00:00:00Z`));
};
const publicationLabel = state => ({ publish: 'Published', publish_with_warning: 'Published · open checks', withhold: 'Withheld', blocked: 'Blocked' }[state] || String(state || 'Status pending').replaceAll('_',' '));

async function loadCompany(ticker) {
  if (!cache.has(ticker)) cache.set(ticker, fetch(`data/${ticker}.json`).then(response => {
    if (!response.ok) throw new Error(`Unable to load ${ticker}`);
    return response.json();
  }));
  return cache.get(ticker);
}

function showView(name) {
  for (const id of ['home','screener','company','banking','sectors','methodology']) $(`#${id}-view`).classList.toggle('hidden', id !== name);
  window.scrollTo({ top: 0, behavior: 'instant' });
}

const qualityLenses = {
  all: { label: 'All quality evidence' },
  growth: { label: 'Growth', test: text => /growth|revenue resilience/.test(text) },
  returns: { label: 'Returns on capital', test: text => /return on|roic/.test(text) },
  profitability: { label: 'Profitability', test: text => /margin/.test(text) },
  cash: { label: 'Cash generation', test: text => /cash conversion|cash flow.*net income|operating cash flow to net income/.test(text) },
  resilience: { label: 'Balance-sheet resilience', test: text => /asset quality|balance-sheet|capital|funding|liquidity|leverage|net debt/.test(text) }
};

const qualityStates = {
  all: 'All evidence states',
  pass: 'Current passes',
  review: 'Open review items',
  fail: 'Current fails',
  not_applicable: 'Not applicable / substituted'
};

function qualityLens(item) {
  const text = `${item.characteristic || ''} ${item.sector_equivalent || ''}`.toLowerCase();
  return Object.entries(qualityLenses).find(([key, config]) => key !== 'all' && config.test(text))?.[0] || 'other';
}

function qualityValue(item) {
  if (item.value === null || item.value === undefined) return 'No standardized value';
  return `${money.format(item.value)}${escapeHtml(item.unit || '')}`;
}

function screenerCard(data, matchedItems) {
  const { identity, research, income_return: income } = data;
  const counts = research.quality_assessment.reduce((result, item) => {
    result[item.state] = (result[item.state] || 0) + 1;
    return result;
  }, {});
  const reasons = matchedItems.slice(0, 3);
  const hiddenCount = Math.max(0, matchedItems.length - reasons.length);
  const valuation = research.valuation;
  const range = valuation.scenario
    ? `${escapeHtml(valuation.currency)} ${money.format(valuation.scenario.low)}–${money.format(valuation.scenario.high)}`
    : 'No range published';
  return `<article class="screener-card tone-${sectorTone(identity.sector)}">
    <div class="screener-card-head">
      <div><span class="screener-ticker">${escapeHtml(identity.ticker)}</span><p>${escapeHtml(identity.sector)}</p></div>
      <div class="screener-state-counts" aria-label="Quality evidence state counts">
        <span class="pass">${counts.pass || 0} pass</span><span class="review">${counts.review || 0} review</span>${counts.fail ? `<span class="fail">${counts.fail} fail</span>` : ''}
      </div>
    </div>
    <h2>${escapeHtml(identity.company)}</h2>
    <p class="screener-view-label"><strong>Current view</strong>${escapeHtml(research.decision_layer?.current_view?.label || 'Interpretation layer pending')}</p>
    <div class="match-reasons">
      <p class="eyebrow">Why this profile matched</p>
      ${reasons.map(item => `<div class="match-reason"><div><h3>${escapeHtml(item.characteristic)}</h3><p>${escapeHtml(item.explanation)}${item.sector_equivalent ? ` <span>Equivalent: ${escapeHtml(item.sector_equivalent)}.</span>` : ''}</p></div><div><strong>${qualityValue(item)}</strong><span class="quality-state ${escapeHtml(item.state)}">${escapeHtml(item.state.replaceAll('_', ' '))}</span></div></div>`).join('')}
      ${hiddenCount ? `<p class="more-matches">+ ${hiddenCount} more matching evidence item${hiddenCount === 1 ? '' : 's'} on the company page</p>` : ''}
    </div>
    <div class="screener-card-foot"><div><span>Candidate valuation</span><strong>${range}</strong></div><div><span>Total-return status</span><strong>${income.total_return_eligible ? 'Eligible on current records' : 'Not yet eligible'}</strong></div></div>
    <a href="#${escapeHtml(identity.ticker)}">Open ${escapeHtml(identity.ticker)} research →</a>
  </article>`;
}

async function renderScreener() {
  const companies = await Promise.all(indexData.companies.map(item => loadCompany(item.ticker)));
  const sectors = [...new Set(companies.map(data => data.identity.sector))].sort();
  $('#screener-page').innerHTML = `<header class="screener-hero"><div><p class="eyebrow">Evidence-led quality screener</p><h1>Ask a narrower question.</h1><p>Use the current research states to find relevant profiles. A match is a route into the evidence—not a score, ranking or recommendation.</p></div><div class="screener-hero-note"><strong>${companies.length}</strong><span>company profiles</span><p>Sector equivalents remain visible. Missing or not-applicable measures are never silently treated as failures.</p></div></header>
    <section class="screener-questions" aria-label="Suggested screener questions"><span>Start with a question</span><button type="button" data-screener-preset="pass">Where are the current passes?</button><button type="button" data-screener-preset="review">What still needs review?</button><button type="button" data-screener-preset="income">Which profiles are total-return eligible?</button><button type="button" data-screener-preset="reset">Show the full research set</button></section>
    <section class="screener-workspace">
      <form id="screener-controls" class="screener-controls" aria-label="Quality screener filters">
        <div class="screener-control screener-search"><label for="screener-query">Company or evidence</label><input id="screener-query" type="search" placeholder="Ticker, company or evidence term"></div>
        <div class="screener-control"><label for="screener-sector">Sector</label><select id="screener-sector"><option value="all">All sectors</option>${sectors.map(sector => `<option value="${escapeHtml(sector)}">${escapeHtml(sector)}</option>`).join('')}</select></div>
        <div class="screener-control"><label for="screener-lens">Quality lens</label><select id="screener-lens">${Object.entries(qualityLenses).map(([value, config]) => `<option value="${value}">${escapeHtml(config.label)}</option>`).join('')}</select></div>
        <div class="screener-control"><label for="screener-state">Evidence state</label><select id="screener-state">${Object.entries(qualityStates).map(([value, text]) => `<option value="${value}">${escapeHtml(text)}</option>`).join('')}</select></div>
        <div class="screener-control"><label for="screener-income">Income-return readiness</label><select id="screener-income"><option value="all">All profiles</option><option value="eligible">Eligible on current records</option><option value="incomplete">History incomplete / not eligible</option></select></div>
        <button id="screener-reset" class="screener-reset" type="reset">Clear filters</button>
      </form>
      <div class="screener-results-head"><div><p class="eyebrow">Matching profiles</p><h2 id="screener-result-count">${companies.length} companies</h2></div><p id="screener-result-note">Showing the full research set. Open a company to inspect definitions, sources and limitations.</p></div>
      <div id="screener-results" class="screener-results"></div>
    </section>`;

  const controls = $('#screener-controls');
  const query = $('#screener-query');
  const sector = $('#screener-sector');
  const lens = $('#screener-lens');
  const state = $('#screener-state');
  const income = $('#screener-income');
  const update = () => {
    const term = query.value.trim().toLowerCase();
    const matches = companies.map(data => {
      const items = data.research.quality_assessment;
      const lensItems = lens.value === 'all' ? items : items.filter(item => qualityLens(item) === lens.value);
      const stateItems = state.value === 'all' ? lensItems : lensItems.filter(item => item.state === state.value);
      const searchable = [data.identity.ticker, data.identity.company, data.identity.sector, ...items.flatMap(item => [item.characteristic, item.sector_equivalent, item.explanation])].filter(Boolean).join(' ').toLowerCase();
      const sectorMatch = sector.value === 'all' || data.identity.sector === sector.value;
      const evidenceMatch = lens.value === 'all' && state.value === 'all' ? true : stateItems.length > 0;
      const incomeMatch = income.value === 'all' || (income.value === 'eligible' ? data.income_return.total_return_eligible : !data.income_return.total_return_eligible);
      return { data, items: stateItems, include: (!term || searchable.includes(term)) && sectorMatch && evidenceMatch && incomeMatch };
    }).filter(item => item.include).sort((a, b) => a.data.identity.company.localeCompare(b.data.identity.company));
    $('#screener-result-count').textContent = `${matches.length} ${matches.length === 1 ? 'company' : 'companies'}`;
    const active = [];
    if (sector.value !== 'all') active.push(sector.value);
    if (lens.value !== 'all') active.push(qualityLenses[lens.value].label);
    if (state.value !== 'all') active.push(qualityStates[state.value]);
    if (income.value !== 'all') active.push(income.options[income.selectedIndex].text);
    if (term) active.push(`“${query.value.trim()}”`);
    $('#screener-result-note').textContent = active.length ? `Filters: ${active.join(' · ')}. Matches explain the relevant evidence state; they are not ranked.` : 'Showing the full research set. Open a company to inspect definitions, sources and limitations.';
    $('#screener-results').innerHTML = matches.length
      ? matches.map(({ data, items }) => screenerCard(data, items.length ? items : data.research.quality_assessment)).join('')
      : '<div class="screener-empty"><h3>No profile matches these filters.</h3><p>Try a wider quality lens or include review items. Missing evidence is intentionally not converted into a fail.</p></div>';
  };
  controls.addEventListener('input', update);
  controls.addEventListener('reset', () => window.setTimeout(update, 0));
  document.querySelectorAll('[data-screener-preset]').forEach(button => button.addEventListener('click', () => {
    controls.reset();
    const preset = button.dataset.screenerPreset;
    if (preset === 'pass' || preset === 'review') state.value = preset;
    if (preset === 'income') income.value = 'eligible';
    update();
    $('#screener-results').scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  }));
  update();
  showView('screener');
}

function comparisonValue(value, unit = '') {
  if (value === null || value === undefined) return '<span class="comparison-missing">Not available</span>';
  return `${money.format(value)}${escapeHtml(unit)}`;
}

function evidenceList(items, tone) {
  return items.map(item => `<article class="evidence-item ${tone}">
    <div class="evidence-marker" aria-hidden="true"></div>
    <div><h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.finding)}</p><span>${escapeHtml((item.evidence_state || 'evidence state not stated').replaceAll('_',' '))}</span>${sourceLinks(item.source_refs || [])}</div>
  </article>`).join('');
}

function sourceLinks(refs) {
  const safeRefs = (refs || []).filter(ref => ref?.url && /^https?:\/\//i.test(ref.url));
  if (!safeRefs.length) return '';
  return `<div class="evidence-sources">${safeRefs.map(ref => `<a class="source-link" href="${escapeHtml(ref.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(ref.title || 'View source')} ↗</a>`).join('')}</div>`;
}

function decisionLayerHtml(layer) {
  if (!layer || layer.status !== 'active') return `<section class="panel insight-pending"><p class="eyebrow">Research thesis</p><h2>Interpretation layer pending</h2><p class="panel-intro">The verified evidence is available below. A structured research question, competing evidence and invalidation tests have not yet been published for this company.</p></section>`;
  const lenses = Object.entries(layer.investor_lenses || {});
  return `<section class="decision-layer" aria-labelledby="decision-question">
    <div class="decision-heading">
      <div><p class="eyebrow">The question that matters</p><h2 id="decision-question">${escapeHtml(layer.research_question)}</h2></div>
      <div class="view-stamp"><span>Current research view</span><strong>${escapeHtml(layer.current_view.label)}</strong><small>${escapeHtml(layer.current_view.confidence.replaceAll('_',' '))} confidence · ${escapeHtml(layer.as_of)}</small></div>
    </div>
    <p class="research-conclusion">${escapeHtml(layer.current_view.conclusion)}</p>
    <details class="decision-evidence-disclosure" open><summary>Evidence, risks and next steps</summary><div class="decision-evidence-content">
    <div class="evidence-columns">
      <div><p class="column-label supports">Evidence supporting the view</p>${evidenceList(layer.evidence_for, 'supports')}</div>
      <div><p class="column-label challenges">Evidence challenging the view</p>${evidenceList(layer.evidence_against, 'challenges')}</div>
    </div>
    <div class="decision-followups">
      <div><p class="eyebrow">What to watch next</p><ol>${layer.watch_items.map(item => `<li>${escapeHtml(item)}</li>`).join('')}</ol></div>
      <div><p class="eyebrow">What would weaken this view</p><ul>${layer.invalidation_tests.map(item => `<li>${escapeHtml(item)}</li>`).join('')}</ul></div>
    </div>
    <div class="lens-strip"><p class="eyebrow">Read it through your lens</p><div>${lenses.map(([name,copy]) => `<button class="lens-button" type="button" data-lens-copy="${escapeHtml(copy)}"><strong>${escapeHtml(name)}</strong><span>Test this lens</span></button>`).join('')}</div><p class="lens-output" aria-live="polite">Choose a lens to see what the available evidence can—and cannot—support.</p></div>
    <div class="judgement-box"><div><p class="eyebrow">Challenge your judgement</p><h3>${escapeHtml(layer.judgement_prompt.question)}</h3></div><div class="judgement-options">${layer.judgement_prompt.options.map(option => `<button type="button" data-judgement-response="${escapeHtml(option.response)}">${escapeHtml(option.label)}</button>`).join('')}</div><p class="judgement-response" aria-live="polite">Select the evidence you would prioritize before reading the conclusion as settled.</p></div>
    </div></details>
  </section>`;
}

function bindDecisionInteractions() {
  document.querySelectorAll('.lens-button').forEach(button => button.addEventListener('click', () => {
    document.querySelectorAll('.lens-button').forEach(item => item.classList.remove('active'));
    button.classList.add('active');
    $('.lens-output').textContent = button.dataset.lensCopy;
  }));
  document.querySelectorAll('[data-judgement-response]').forEach(button => button.addEventListener('click', () => {
    document.querySelectorAll('[data-judgement-response]').forEach(item => item.classList.remove('active'));
    button.classList.add('active');
    $('.judgement-response').textContent = button.dataset.judgementResponse;
  }));
}

const sectorComparisons = {
  banking: {
    route: 'banking',
    eyebrow: 'Banking sector · evidence comparison',
    tableLabel: 'Reviewed banking counter comparison',
    decisionHeading: 'What standard must the evidence clear before comparing banks?',
    title: 'Ten reviewed bank counters',
    tickers: ['EQTY', 'ABSA', 'COOP', 'KCB', 'NCBA', 'FMLY', 'IMH', 'DTK', 'SBIC', 'SCBK'],
    tickerSets: [
      { label: 'Current profiles · 1–4', tickers: ['EQTY', 'ABSA', 'COOP', 'KCB'] },
      { label: 'Additional profiles · 5–7', tickers: ['NCBA', 'FMLY', 'IMH'] },
      { label: 'Additional profiles · 8–10', tickers: ['DTK', 'SBIC', 'SCBK'] }
    ],
    compactRows: [
      { label: 'Return on equity', get: d => d.research.fundamentals.metrics.return_on_equity_pct, unit: '%' },
      { label: 'Valuation status', get: d => d.research.valuation.label || d.research.valuation.state, text: true },
      { label: 'Income history', get: d => d.income_return.coverage_status, text: true }
    ],
    question: 'What do the reviewed bank profiles support today, and where do period or evidence gaps stop a fair comparison?',
    currentRead: 'The research set now covers ten reviewed counters. KCB’s profile now reflects official H1 2026 operating evidence; reporting definitions, risk disclosures and model inputs still vary. The comparison views are navigation chunks, not bank tiers or an overall ranking.',
    currentReadLimit: 'Treat each measure separately. Missing figures are not negative evidence. Reported ROE and NPL definitions must be matched before ranking; the working common-assumption valuation outputs remain unapproved.',
    warning: 'The ten-counter research workbook includes Family Bank, which was missing from the first Site expansion list. KCB’s profile now uses H1 2026 operating results. KCB now shows a candidate range using FY2025 BVPS and a provisional internal-proxy beta; it is not approved. Other bank ranges remain withheld, and market-price comparisons remain unavailable while review gates are open.',
    rows: [
      { label: 'Latest published period', get: d => d.research.fundamentals.period, text: true },
      { label: 'Return on equity', get: d => d.research.fundamentals.metrics.return_on_equity_pct, unit: '%' },
      { label: 'Profit after tax', get: d => d.research.fundamentals.metrics.profit_after_tax, prefix: 'KES ', compact: true },
      { label: 'Tangible book value per share', get: d => d.research.fundamentals.metrics.tangible_book_value_per_share, prefix: 'KES ' },
      { label: 'Gross NPL ratio', get: d => d.research.fundamentals.metrics.gross_npl_ratio_pct, unit: '%' },
      { label: 'Valuation publication state', get: d => d.research.valuation.label || d.research.valuation.state, text: true },
      { label: 'Valuation status', get: d => d.research.valuation.state, text: true },
      { label: 'Verified ordinary cash events', get: d => d.income_return.verified_cash_event_count },
      { label: 'Dividend-history coverage', get: d => d.income_return.coverage_status, text: true }
    ],
    lenses: [
      {
        id: 'profitability', label: 'Profitability', state: 'Compare with period labels', tone: 'caution',
        finding: 'Ten reviewed counters now have banking profiles, including new H1 2026 source records for NCBA, Family Bank, I&M, DTB, Stanbic and Standard Chartered.',
        support: 'Reported and reviewed ROE values are shown with their source period on each company page.',
        limit: 'Calculation bases and reporting periods are not fully matched. A value above the 15% review guide is a screening signal, not an investment verdict.',
        next: 'Align H1 2026 ROE definitions and verify persistence against asset quality, capital and funding evidence.'
      },
      {
        id: 'asset-quality', label: 'Asset quality', state: 'Incomplete across the set', tone: 'caution',
        finding: 'The new profiles publish gross NPL ratios where the reviewed issuer evidence supports them; other banks remain blank until a comparable ratio is confirmed.',
        support: 'NCBA and DTB H1 2026 disclosures provide a gross NPL measure, while EQTY and Co-op already have sourced ratios.',
        limit: 'A missing ratio is not evidence of weaker asset quality. Gross-loan denominators, coverage and stage definitions need to match.',
        next: 'Complete a source-matched table of gross NPL, coverage and loan balances before making a sector-level claim.'
      },
      {
        id: 'income', label: 'Income record', state: 'Coverage not assessed for new counters', tone: 'caution',
        finding: 'The new company pages show no verified dividend timeline yet; their history is marked not assessed rather than complete or zero.',
        support: 'The existing EQTY profile retains its independently reviewed event coverage.',
        limit: 'An issuer’s current interim dividend announcement does not establish a complete multi-year record or total-return eligibility.',
        next: 'Verify ordinary dividends and structural actions against issuer, NSE or CMA records before enabling return comparisons.'
      },
      {
        id: 'valuation', label: 'Valuation', state: 'Working outputs withheld', tone: 'blocked',
        finding: 'The banking review workbook contains common-assumption valuation work, but it explicitly marks those outputs as unapproved.',
        support: 'The model work provides a consistent internal review framework for assumptions and arithmetic.',
        limit: 'Proxy betas use price history and remain provisional; KCB’s BVPS-based scenario is labeled candidate-only; it uses a provisional proxy beta and is not approved. Other bank ranges remain withheld.',
        next: 'Verify KCB’s H1 TBVPS, resolve the proxy-beta and publication-rights gates, and keep other bank ranges withheld until their reviews are approved.'
      }
    ],
    gates: [
      { label: 'I require matched periods', response: 'Compare only measures whose dates and definitions match. The table keeps period and missing-data cues visible.' },
      { label: 'I require complete risk evidence', response: 'Do not treat absent NPL, coverage, capital or funding metrics as a fail. Wait for source-matched disclosures.' },
      { label: 'I require approved value', response: 'KCB’s candidate range uses FY2025 BVPS rather than TBVPS and a provisional internal-proxy beta; it is not approved. Other bank ranges remain withheld, with no current-price comparison.' }
    ],
    nextProofsByView: [
    [
      { ticker: 'COOP', eyebrow: 'Co-op next proof point', title: 'Test growth quality and valuation', copy: 'The H1 figures are now issuer-verified. Next, match asset-quality definitions across banks, complete dividend history and review normalized ROE and cost-of-equity inputs for P/TBV.' },
      { ticker: 'ABSA', eyebrow: 'Absa next proof point', title: 'Complete bank risk measures', copy: 'Transcribe the H1 gross NPL, capital adequacy and liquidity ratios, then review the justified P/TBV assumptions.' },
      { ticker: 'KCB', eyebrow: 'KCB next proof point', title: 'Resolve the disagreement', copy: 'Verify H1 tangible book value per share, resolve the proxy beta and publication-rights gates, and compare the BVPS-based candidate range with an updated TBVPS case.' },
      { ticker: 'EQTY', eyebrow: 'EQTY next proof point', title: 'Test persistence', copy: 'Test whether profitability and disclosed asset quality remain resilient in the next results while the candidate valuation inputs are reviewed.' }
    ],
    [
      { ticker: 'NCBA', eyebrow: 'NCBA next proof point', title: 'Keep transaction and bank evidence separate', copy: 'Complete the standalone bank review, source the beta and retain the Nedbank transaction only as a separate, unapproved overlay.' },
      { ticker: 'FMLY', eyebrow: 'Family Bank next proof point', title: 'Build a longer evidence history', copy: 'Its recent listing leaves a short trading record. Reconcile the public ROE calculation and add source-matched risk and dividend coverage before comparing it.' },
      { ticker: 'IMH', eyebrow: 'I&M next proof point', title: 'Check returns against credit risk', copy: 'Match H1 return measures and asset-quality definitions, then replace the provisional thin-trading beta before valuation work is published.' }
    ],
    [
      { ticker: 'DTK', eyebrow: 'DTB next proof point', title: 'Track risk-adjusted growth', copy: 'The reviewed H1 ROE is below the model cost of equity. Compare profit growth with credit provisions, NPL coverage and funding resilience.' },
      { ticker: 'SBIC', eyebrow: 'Stanbic next proof point', title: 'Resolve beta confidence', copy: 'The review flags low correlation in the internal beta proxy. Keep valuation unpublished until an official-index measure is available.' },
      { ticker: 'SCBK', eyebrow: 'Standard Chartered next proof point', title: 'Reconcile the return basis', copy: 'Match the H1 ROE definition to peer disclosures and retain the provisional beta warning before any valuation comparison.' }
    ]
    ]
  }
  ,
  energy: {
    route: 'energy',
    eyebrow: 'Energy & utilities · evidence comparison',
    tableLabel: 'KenGen and Kenya Power energy comparison',
    decisionHeading: 'What standard must the evidence clear before you compare these utilities?',
    title: 'KenGen and Kenya Power',
    tickers: ['KEGN', 'KPLC'],
    compactRows: [
      { label: 'Net margin', get: d => d.research.fundamentals.metrics.net_margin_pct, unit: '%' },
      { label: 'Cash after capex', get: d => d.research.fundamentals.metrics.cash_after_capex, prefix: 'KES ', compact: true },
      { label: 'Valuation state', get: d => d.research.valuation.label || d.research.valuation.state, text: true }
    ],
    question: 'Which utility shows stronger operating evidence today—and what remains too uncertain to rank?',
    currentRead: 'KenGen leads on margin and cash after capex; Kenya Power reports higher ROE and a lower leverage proxy.',
    currentReadLimit: 'These are operating comparisons, not investment rankings. Both companies report FY2026 results for the year ended 30 June 2026, but generation and distribution have different economics.',
    warning: 'Both valuation ranges remain candidate-only. Net debt / operating cash flow is an explicitly labelled proxy, not net debt / EBITDA or a debt-service ratio. Dividend-history coverage is incomplete for both; total-return eligibility remains off.',
    rows: [
      { label: 'Latest reported period', get: d => `${d.research.fundamentals.period} · year ended ${d.research.fundamentals.period_end}`, text: true },
      { label: 'Revenue', get: d => d.research.fundamentals.metrics.revenue, prefix: 'KES ', compact: true },
      { label: 'Profit after tax', get: d => d.research.fundamentals.metrics.profit_after_tax, prefix: 'KES ', compact: true },
      { label: 'Return on equity', get: d => d.research.fundamentals.metrics.return_on_equity_pct, unit: '%' },
      { label: 'Net margin', get: d => d.research.fundamentals.metrics.net_margin_pct, unit: '%' },
      { label: 'Operating cash flow', get: d => d.research.fundamentals.metrics.operating_cash_flow, prefix: 'KES ', compact: true },
      { label: 'Investment expenditure', get: d => d.research.fundamentals.metrics.capital_expenditure, prefix: 'KES ', compact: true },
      { label: 'Cash after investment expenditure', get: d => d.research.fundamentals.metrics.cash_after_capex, prefix: 'KES ', compact: true },
      { label: 'Net debt / operating cash flow proxy', get: d => d.research.fundamentals.metrics.net_debt_to_operating_cash_flow_proxy, unit: '×' },
      { label: 'FY2025/26 total ordinary dividend', get: d => d.research.fundamentals.metrics.fy_total_dividend_per_share, unit: ' KES/share' },
      { label: 'Candidate valuation range', get: d => d.research.valuation.scenario, range: true },
      { label: 'Valuation state', get: d => d.research.valuation.label, text: true },
      { label: 'Verified dividend events', get: d => d.income_return.verified_cash_event_count },
      { label: 'Dividend-history coverage', get: d => d.income_return.coverage_status, text: true }
    ],
    lenses: [
      { id: 'profitability', label: 'Profitability', state: 'Different measures lead', tone: 'caution', finding: 'KPLC reports higher ROE (20.73%); KenGen reports higher net margin (17.34%).', support: 'The same FY end makes these reported measures period-aligned.', limit: 'The business models differ: a generator and a national distributor do not earn or reinvest capital in the same way. Neither ratio alone identifies the stronger business.', next: 'Compare matched multi-year trends and understand each company’s capital base and one-off effects.' },
      { id: 'cash', label: 'Cash & leverage', state: 'Directional proxy only', tone: 'usable', finding: 'KenGen has about KES 14.49bn after investment expenditure; KPLC about KES 10.22bn. KPLC’s net-debt/operating-cash proxy is lower (1.91× vs 2.34×).', support: 'The figures show cash remaining after the stated investment expenditure and a simple scale comparison for net debt.', limit: 'The proxy is not EBITDA leverage or a debt-service test; cash timing, working capital, debt maturities and project funding also matter.', next: 'Review cash-flow notes, debt maturity schedules, receivables and committed capex before treating the proxy as a resilience ranking.' },
      { id: 'income', label: 'Income', state: 'Event amounts verified', tone: 'usable', finding: 'KenGen’s FY2026 final is KES 0.75/share. KPLC’s FY2025/26 total is KES 1.50/share, including a KES 1.20 final.', support: 'Issuer/NSE evidence supports the stated ordinary-share distributions and their key dates.', limit: 'One verified event record per company does not prove a complete history or establish future payout capacity. Neither company is currently eligible for full historical total-return claims.', next: 'Complete the full ordinary-dividend window and compare distributions with multi-year cash after capex.' },
      { id: 'valuation', label: 'Valuation', state: 'Not decision-grade', tone: 'blocked', finding: 'KenGen’s KES 13.19–21.25 and KPLC’s KES 26.88–55.16 ranges are both provisional.', support: 'The scenarios identify assumptions worth reviewing and create explicit evidence gates.', limit: 'KenGen still needs project-level returns and approved discount assumptions. KPLC still needs receivables ageing, tariff-recovery and capex-funding evidence.', next: 'Resolve the company-specific evidence gates and approve assumptions before using either range as fair value.' }
    ],
    gates: [
      { label: 'I need comparable economics', response: 'The common FY end permits a period-aligned snapshot, but generation and distribution economics remain different. Do not collapse the metrics into a single winner.' },
      { label: 'I need cash resilience', response: 'KenGen has higher cash after investment expenditure; KPLC has the lower net-debt/operating-cash-flow proxy. The next proof is cash timing, debt maturities and working-capital recovery.' },
      { label: 'I need approved valuation', response: 'Neither company clears that gate. Keep both ranges candidate-only until their distinct assumptions and missing evidence are resolved.' }
    ],
    nextProofs: [
      { ticker: 'KEGN', eyebrow: 'KenGen next proof point', title: 'Connect projects to returns', copy: 'Review commissioning milestones and project-level cash returns, then approve the discount-rate and terminal assumptions behind the candidate range.' },
      { ticker: 'KPLC', eyebrow: 'Kenya Power next proof point', title: 'Trace earnings into cash', copy: 'Obtain audited receivables ageing, tariff-recovery evidence and capex-funding detail to test whether reported profitability converts into resilient cash.' }
    ]
  },
  staples: {
    route: 'staples',
    eyebrow: 'Consumer staples · evidence comparison',
    tableLabel: 'EABL and BAT evidence comparison',
    decisionHeading: 'What must be comparable before you rank these companies?',
    title: 'EABL and BAT',
    tickers: ['EABL', 'BAT'],
    question: 'Where do growth, margins and cash conversion tell different stories across these two consumer staples companies?',
    currentRead: 'EABL reports stronger FY2026 growth and cash coverage; BAT reports the wider FY2025 margin.',
    currentReadLimit: 'This is a directional evidence comparison, not an investment ranking. Reporting periods differ: EABL is FY2026, BAT is FY2025. Their products and market economics also differ.',
    warning: 'EABL FY2026 growth, ROE and operating-cash coverage are strong, but net debt remains material. BAT FY2025 revenue declined while its margin and operating-cash coverage remained strong. Valuations remain assumption-pending; leverage measures use different bases.',
    rows: [
      { label: 'Latest reported period', get: d => `${d.research.fundamentals.period} ended ${d.research.fundamentals.period_end}`, text: true },
      { label: 'Revenue growth', get: d => d.research.fundamentals.metrics.revenue_growth_pct, unit: '%' },
      { label: 'Earnings growth', get: d => d.research.fundamentals.metrics.earnings_growth_pct, unit: '%' },
      { label: 'Return on equity', get: d => d.research.fundamentals.metrics.return_on_equity_pct, unit: '%' },
      { label: 'Net margin', get: d => d.research.fundamentals.metrics.net_margin_pct, unit: '%' },
      { label: 'Operating cash flow / net income', get: d => d.research.fundamentals.metrics.operating_cash_flow_to_net_income_pct ?? d.research.fundamentals.metrics.cash_conversion_pct, unit: '%' },
      { label: 'Candidate valuation range', get: d => d.research.valuation.scenario, range: true },
      { label: 'Valuation state', get: d => d.research.valuation.state || d.research.valuation.label, text: true },
      { label: 'Income-history coverage', get: d => d.income_return.coverage_status, text: true }
    ],
    compactRows: [
      { label: 'Revenue growth', get: d => d.research.fundamentals.metrics.revenue_growth_pct, unit: '%' },
      { label: 'Net margin', get: d => d.research.fundamentals.metrics.net_margin_pct, unit: '%' },
      { label: 'Operating cash flow / net income', get: d => d.research.fundamentals.metrics.operating_cash_flow_to_net_income_pct ?? d.research.fundamentals.metrics.cash_conversion_pct, unit: '%' }
    ],
    lenses: [
      { id: 'growth', label: 'Growth', state: 'EABL leads on reported growth', tone: 'usable', finding: 'EABL reports 13% revenue growth and 59% EPS growth for FY2026; BAT FY2025 revenue declined 9.81% while earnings grew 17%.', support: 'Both records retain issuer-source lineage and the stated fiscal periods.', limit: 'Periods differ and EABL’s earnings growth partly reflects lower finance costs; this is not a matched-period trend.', next: 'Compare the next matched reporting window and separate volume, pricing, product mix and finance-cost effects.' },
      { id: 'margin', label: 'Margins', state: 'BAT leads on FY2025 margin', tone: 'caution', finding: 'BAT FY2025 group net margin is 22.62%; EABL FY2026 group margin is 12.49%.', support: 'Both are calculated as group profit after tax divided by group revenue.', limit: 'Different fiscal periods and product economics constrain direct ranking.', next: 'Track multi-year margins and changes in excise, input costs, pricing and mix.' },
      { id: 'cash', label: 'Cash coverage', state: 'Both above the general guide', tone: 'usable', finding: 'Operating cash flow was 153.97% of net income for EABL and 126.45% for BAT.', support: 'The common group-consistent ratio shows that operating cash covered reported profit in both periods.', limit: 'One-period coverage can be affected by working capital and timing; it does not identify the cause by itself or show cash attributable to owners.', next: 'Review receivables, inventory, payables, tax, debt service and cash-flow movements over several periods.' },
      { id: 'valuation', label: 'Valuation', state: 'Assumptions pending', tone: 'blocked', finding: 'Both reviewed ranges remain conditional on assumption approval.', support: 'The EABL owner-cash model makes debt repayment and non-controlling interests explicit; BAT uses normalized cash and a distribution cross-check.', limit: 'Different methods and periods do not support a simple range-to-range ranking.', next: 'Approve each company’s cost of equity and long-run assumptions independently.' }
    ],
    gates: [
      { label: 'I need matched periods', response: 'Keep the current comparison directional. Wait for matched fiscal periods before ranking growth or returns.' },
      { label: 'I prioritize cash coverage', response: 'Both clear the general 90% guide for the displayed year; test whether coverage persists after working-capital and debt-service effects.' },
      { label: 'I need approved valuation', response: 'Neither range clears this gate. Keep both as sensitivity aids until company-specific assumptions are approved.' }
    ],
    nextProofs: [
      { ticker: 'EABL', eyebrow: 'EABL next proof point', title: 'Follow cash through the balance sheet', copy: 'Monitor working capital, debt repayment and the share of group cash attributable to EABL owners.' },
      { ticker: 'BAT', eyebrow: 'BAT next proof point', title: 'Test revenue recovery', copy: 'Check whether H1 revenue recovery persists and whether cash conversion improves without relying on timing effects.' }
    ]
  },
  agriculture: {
    route: 'agriculture',
    eyebrow: 'Agriculture · evidence comparison',
    tableLabel: 'Kakuzi and Kapchorua evidence comparison',
    decisionHeading: 'What needs to be reconciled before these agricultural businesses can be ranked?',
    title: 'KUKZ and KAPC',
    tickers: ['KUKZ', 'KAPC'],
    compactRows: [
      { label: 'Revenue growth', get: d => d.research.fundamentals.metrics.revenue_growth_pct, unit: '%' },
      { label: 'Net margin', get: d => d.research.fundamentals.metrics.net_margin_pct, unit: '%' },
      { label: 'Operating cash flow / net income', get: d => d.research.fundamentals.metrics.operating_cash_flow_to_net_income_pct ?? d.research.fundamentals.metrics.cash_conversion_pct, unit: '%' }
    ],
    question: 'What can a shared Agriculture label tell us when one company is diversified across crops and the other focuses on tea?',
    currentRead: 'Both displayed full-year records show operating cash above profit; Kakuzi’s later H1 cash reversal and profit warning still matter, while Kapchorua’s FY2026 line reconciliation remains pending.',
    currentReadLimit: 'This is a cautious evidence comparison, not a matched-period ranking. KUKZ uses an audited FY2025 base plus an H1 2026 update; KAPC displays reviewed FY2026 workbook figures that still need line-by-line reconciliation to its published annual report. Crop mix and fiscal year-end differ.',
    warning: 'Kakuzi’s 21 October 2026 update expects net earnings significantly below FY2025 because of the macadamia downturn and a lower crop. Kapchorua’s FY2026 report has been published and adopted at the AGM, but the figures in this public record remain candidate values pending reconciliation. Neither valuation is approved.',
    rows: [
      { label: 'Latest displayed period', get: d => `${d.research.fundamentals.period} ended ${d.research.fundamentals.period_end}`, text: true },
      { label: 'Revenue growth', get: d => d.research.fundamentals.metrics.revenue_growth_pct, unit: '%' },
      { label: 'Earnings growth', get: d => d.research.fundamentals.metrics.earnings_growth_pct, unit: '%' },
      { label: 'Return on equity', get: d => d.research.fundamentals.metrics.return_on_equity_pct, unit: '%' },
      { label: 'Net margin', get: d => d.research.fundamentals.metrics.net_margin_pct, unit: '%' },
      { label: 'Operating cash flow / net income', get: d => d.research.fundamentals.metrics.operating_cash_flow_to_net_income_pct ?? d.research.fundamentals.metrics.cash_conversion_pct, unit: '%' },
      { label: 'Candidate valuation range', get: d => d.research.valuation.scenario, range: true },
      { label: 'Valuation state', get: d => d.research.valuation.state, text: true },
      { label: 'Income-history coverage', get: d => d.income_return.coverage_status, text: true }
    ],
    lenses: [
      { id: 'periods', label: 'Period and quality', state: 'Reconcile before ranking', tone: 'blocked', finding: 'KUKZ’s displayed FY2025 figures are audited; KAPC’s FY2026 workbook figures are still pending reconciliation to its published annual report.', support: 'The source status is explicit, and KAPC’s AGM polling confirms adoption of the audited year ended 31 March 2026.', limit: 'A shared sector label does not make fiscal periods, data states or crop economics comparable.', next: 'Reconcile KAPC’s FY2026 revenue, profit, cash flow and equity directly to the report before ranking.' },
      { id: 'cash', label: 'Cash coverage', state: 'Full-year coverage strong; later evidence mixed', tone: 'caution', finding: 'Operating cash flow was 220.13% of PAT for KUKZ and 214.16% for KAPC; KAPC’s figure remains pending line-by-line reconciliation.', support: 'Both displayed full-year ratios show operating cash above reported profit.', limit: 'KUKZ’s later H1 2026 operating cash flow turned negative, and the KAPC base needs reconciliation; one-year ratios are not a resilience score.', next: 'Review working capital, crop cycles, capital spending and cash timing across matched periods.' },
      { id: 'earnings', label: 'Earnings', state: 'Different risk signals', tone: 'caution', finding: 'Kakuzi’s H1 profit fell sharply and its October warning expects FY2026 net earnings significantly below FY2025; Kapchorua’s displayed FY2026 profit growth needs audited-line reconciliation.', support: 'The issuer documents make current crop and data risks visible.', limit: 'Kakuzi’s full-year FY2026 results are not yet available, and KAPC’s metrics are not yet reconciled.', next: 'Read the next primary filing for each company before concluding whether the difference is cyclical or structural.' },
      { id: 'valuation', label: 'Valuation', state: 'Candidate only', tone: 'blocked', finding: 'Both candidate ranges rely on anchors that need further evidence.', support: 'They show where assumptions and asset-value questions affect the model.', limit: 'KUKZ needs independent land and bearer-plant values; KAPC needs reconciled audited book value and normalized cash.', next: 'Resolve the company-specific evidence gates and approve assumptions separately.' }
    ],
    gates: [
      { label: 'I require reconciled data', response: 'Keep KAPC’s FY2026 metrics in review state and do not rank it against KUKZ until the annual-report lines are reconciled.' },
      { label: 'I prioritize current trading', response: 'KUKZ’s H1 2026 result and 21 October warning deserve attention; its full-year outcome is still pending.' },
      { label: 'I need approved value', response: 'Neither range clears that gate. Keep both candidate ranges as review aids.' }
    ],
    nextProofs: [
      { ticker: 'KUKZ', eyebrow: 'Kakuzi next proof point', title: 'Trace the crop shock', copy: 'Separate crop volume, market prices, shipping, product mix and working capital in the next audited results.' },
      { ticker: 'KAPC', eyebrow: 'Kapchorua next proof point', title: 'Reconcile FY2026', copy: 'Match the reviewed workbook figures to the annual report before refreshing quality measures or the valuation anchor.' }
    ]
  }

  ,industrials: {
    route: 'industrials',
    eyebrow: 'Industrials & materials · evidence comparison',
    tableLabel: 'CRWN, BOC, CARB and CGEN evidence comparison',
    decisionHeading: 'What must be understood before these industrial businesses can be compared?',
    title: 'CRWN, BOC, CARB and CGEN',
    tickers: ['CRWN','BOC','CARB','CGEN'],
    compactRows: [
      { label: 'Revenue growth', get: d => d.research.fundamentals.metrics.revenue_growth_pct, unit: '%' },
      { label: 'Net margin', get: d => d.research.fundamentals.metrics.net_margin_pct, unit: '%' },
      { label: 'Operating cash flow / net income', get: d => d.research.fundamentals.metrics.operating_cash_flow_to_net_income_pct ?? d.research.fundamentals.metrics.cash_conversion_pct, unit: '%' }
    ],
    question: 'Do the reported growth and margin figures describe stronger operating businesses, or do business mix and accounting contributions change the interpretation?',
    currentRead: 'Four company profiles now provide context, but they do not form a matched peer ranking.',
    currentReadLimit: 'CRWN, BOC and CARB show H1 2026 operating evidence, while CGEN uses FY2025 audited evidence. The businesses also differ in paint, industrial gas, carbon dioxide and equipment distribution. Use this view to inspect evidence gaps, not to rank investment quality.',
    warning: 'CGEN’s FY2025 profit included a large equity-accounted associate contribution, and its H1 2026 issuer release has a period mismatch in the printed statement table. Crown’s reviewed FCFF range normalizes working capital after a large FY2025 related-party balance collection. BOC and CARB retain company-specific cash or source limitations. Valuation ranges are not approved fair values.',
    rows: [
      { label: 'Latest displayed period', get: d => `${d.research.fundamentals.period} · ${d.research.fundamentals.period_end}`, text: true },
      { label: 'Revenue growth', get: d => d.research.fundamentals.metrics.revenue_growth_pct, unit: '%' },
      { label: 'Earnings growth', get: d => d.research.fundamentals.metrics.earnings_growth_pct, unit: '%' },
      { label: 'Return on equity', get: d => d.research.fundamentals.metrics.return_on_equity_pct, unit: '%' },
      { label: 'Net margin', get: d => d.research.fundamentals.metrics.net_margin_pct, unit: '%' },
      { label: 'Operating cash flow / net income', get: d => d.research.fundamentals.metrics.operating_cash_flow_to_net_income_pct ?? d.research.fundamentals.metrics.cash_conversion_pct, unit: '%' },
      { label: 'Net debt / EBITDA', get: d => d.research.fundamentals.metrics.net_debt_to_ebitda, unit: '×' },
      { label: 'Candidate valuation range', get: d => d.research.valuation.scenario, range: true },
      { label: 'Valuation status', get: d => d.research.valuation.label, text: true },
      { label: 'Income-history coverage', get: d => d.income_return.coverage_status, text: true }
    ],
    lenses: [
      { id:'growth',label:'Growth',state:'Growth needs source and mix context',tone:'caution',finding:'CGEN’s audited FY2025 revenue grew 21%, while its profit growth was heavily affected by associate earnings.',support:'The displayed ratios retain company-specific periods and published source states.',limit:'The reporting periods differ and a business’s revenue growth does not show whether incremental profit came from core operations.',next:'Use matched audited periods and separate operating profit from associate, investment and other non-core contributions.' },
      { id:'cash',label:'Cash coverage',state:'Coverage splits the group',tone:'caution',finding:'Operating cash covered net income by 235.42% at BOC and 140.12% at CRWN, versus 62.77% at CARB and 48.46% at CGEN.',support:'A consistent OCF-to-net-income direction makes the four records readable without implying a ranking.',limit:'Periods differ, and working capital, tax, capex and equity-accounted earnings affect the relationship differently across these businesses.',next:'Reconcile cash-flow statements and working-capital movements over several matched reporting periods.' },
      { id:'valuation',label:'Valuation',state:'Candidate only',tone:'blocked',finding:'Available scenarios have not all cleared peer and assumption review.',support:'A candidate range can show which assumptions are decision-sensitive.',limit:'Methods, reporting periods and business models differ, so ranges should not be compared as a league table.',next:'Review each company’s inputs separately and establish comparable peers before drawing valuation conclusions.' }
    ],
    gates: [
      { label:'I need matched periods',response:'Keep the view directional until periods and definitions are aligned; do not rank the four companies.' },
      { label:'I prioritize cash evidence',response:'Ask for cash-flow and working-capital reconciliation across matched periods before relying on headline earnings.' },
      { label:'I need approved value',response:'Treat each displayed scenario as provisional until the company-specific inputs and peer evidence are approved.' }
    ],
    nextProofs: [
      { ticker:'CGEN',eyebrow:'CGEN next proof point',title:'Resolve the H1 statement mismatch',copy:'Obtain a corrected interim statement and separate Watu associate earnings from the operating businesses.' },
      { ticker:'BOC',eyebrow:'BOC next proof point',title:'Complete the operating evidence',copy:'Verify the interim source and complete cash flow, capex and return measures before deepening the case.' }
    ]
  }

};

async function renderSectorComparison(config) {
  const rows = config.rows;
  const groups = config.tickerSets || [{ label: config.title, tickers: config.tickers }];
  const cell = (row, data) => {
    const value = row.get(data);
    if (row.range && value) return `<strong>${escapeHtml(data.research.valuation.currency)} ${money.format(value.low)}–${money.format(value.high)}</strong><small>Base ${money.format(value.base)}</small>`;
    if (row.text) return `<strong>${escapeHtml(String(value).replaceAll('_',' '))}</strong>`;
    if (value === null || value === undefined) return comparisonValue(value);
    const shown = row.compact ? compact.format(value) : money.format(value);
    return `<strong>${escapeHtml(row.prefix || '')}${shown}${escapeHtml(row.unit || '')}</strong>`;
  };
  $('#banking-page').innerHTML = `
    <header class="comparison-hero tone-${escapeHtml(config.route)}"><p class="eyebrow">${escapeHtml(config.eyebrow)}</p><h1>${escapeHtml(config.title)}</h1><p>${escapeHtml(config.question)}</p></header>
    <section class="sector-verdict" aria-label="Current sector conclusion"><div><p class="eyebrow">What the evidence supports today</p><h2>${escapeHtml(config.currentRead)}</h2></div><p>${escapeHtml(config.currentReadLimit)}</p></section>
    <section class="comparison-warning"><strong>Comparison limit</strong><span>${escapeHtml(config.warning)}</span></section>
    <section class="lens-explorer" aria-labelledby="lens-heading">
      <div class="lens-explorer-heading"><div><p class="eyebrow">Comparison lens</p><h2 id="lens-heading">Change the question, change the responsible conclusion</h2></div><p>Select a lens to separate the current finding from its limitation and the next evidence required.</p></div>
      <div class="sector-lens-tabs" role="tablist">${config.lenses.map((lens,index) => `<button type="button" role="tab" aria-selected="${index === 0}" class="sector-lens-tab${index === 0 ? ' active' : ''}" data-sector-lens="${escapeHtml(lens.id)}">${escapeHtml(lens.label)}<small>${escapeHtml(lens.state)}</small></button>`).join('')}</div>
      <div class="sector-lens-output" aria-live="polite"></div>
    </section>
    ${groups.length > 1 ? `<section class="comparison-set-picker" aria-label="Choose a compact company view"><p class="eyebrow">Compact company views</p><div>${groups.map((group,index) => `<button type="button" class="comparison-set-button${index===0?' active':''}" data-comparison-set="${index}" aria-pressed="${index===0}">${escapeHtml(group.label)}</button>`).join('')}</div><p class="comparison-set-note">These views keep the table readable. They are navigation groups, not peer tiers or rankings.</p></section>` : ''}
    <p class="comparison-set-status" aria-live="polite"></p>
    <section class="comparison-table" aria-label="${escapeHtml(config.tableLabel || config.title)}"></section>
    <section class="sector-debate">
      <div class="sector-debate-heading"><p class="eyebrow">Your decision gate</p><h2>${escapeHtml(config.decisionHeading || 'What standard must the evidence clear before you compare these companies?')}</h2></div>
      <div class="sector-challenge"><div><p class="eyebrow">Set the minimum</p><h3>Choose the condition you would refuse to overlook.</h3></div><div class="sector-options">${config.gates.map(gate => `<button type="button" data-sector-response="${escapeHtml(gate.response)}">${escapeHtml(gate.label)}</button>`).join('')}</div><p class="sector-response" aria-live="polite">Your standard determines whether the current evidence supports a directional comparison—or no ranking at all.</p></div>
      <div class="comparison-notes"></div>
    </section>`;
  const renderGroup = async index => {
    const group = groups[index];
    const companies = await Promise.all(group.tickers.map(loadCompany));
    $('.comparison-set-status').textContent = `${group.label} · ${group.tickers.length} profiles shown`;
    $('.comparison-table').style.setProperty('--comparison-count', companies.length);
    $('.comparison-table').innerHTML = `
      <div class="comparison-row comparison-head"><span>Evidence table</span>${companies.map(d => `<span><b>${escapeHtml(d.identity.ticker)}</b><small>${escapeHtml(d.identity.company)}</small></span>`).join('')}</div>
      ${rows.map(row => `<div class="comparison-row"><span>${escapeHtml(row.label)}</span>${companies.map(d => `<span>${cell(row,d)}</span>`).join('')}</div>`).join('')}`;
    const proofGroups = config.nextProofsByView || [config.nextProofs || []];
    const proofs = proofGroups[index] || [];
    $('.comparison-notes').innerHTML = proofs.map(item => `<article><p class="eyebrow">${escapeHtml(item.eyebrow)}</p><h2>${escapeHtml(item.title)}</h2><p>${escapeHtml(item.copy)}</p><a href="#${escapeHtml(item.ticker)}">Open ${escapeHtml(item.ticker)} thesis →</a></article>`).join('');
  };
  document.querySelectorAll('[data-comparison-set]').forEach(button => button.addEventListener('click', async () => {
    document.querySelectorAll('[data-comparison-set]').forEach(item => { const selected=item===button; item.classList.toggle('active',selected); item.setAttribute('aria-pressed',String(selected)); });
    await renderGroup(Number(button.dataset.comparisonSet));
  }));
  const renderLens = id => {
    const lens = config.lenses.find(item => item.id === id) || config.lenses[0];
    $('.sector-lens-output').innerHTML = `<div class="lens-finding ${escapeHtml(lens.tone)}"><span>${escapeHtml(lens.state)}</span><h3>${escapeHtml(lens.finding)}</h3></div><div class="lens-reasoning"><article><span>What it supports</span><p>${escapeHtml(lens.support)}</p></article><article><span>What it cannot prove</span><p>${escapeHtml(lens.limit)}</p></article><article><span>Next proof required</span><p>${escapeHtml(lens.next)}</p></article></div>`;
  };
  document.querySelectorAll('[data-sector-lens]').forEach(button => button.addEventListener('click', () => {
    document.querySelectorAll('[data-sector-lens]').forEach(item => { item.classList.remove('active'); item.setAttribute('aria-selected','false'); });
    button.classList.add('active');
    button.setAttribute('aria-selected','true');
    renderLens(button.dataset.sectorLens);
  }));
  renderLens(config.lenses[0].id);
  document.querySelectorAll('[data-sector-response]').forEach(button => button.addEventListener('click', () => {
    document.querySelectorAll('[data-sector-response]').forEach(item => item.classList.remove('active'));
    button.classList.add('active');
    $('.sector-response').textContent = button.dataset.sectorResponse;
  }));
  await renderGroup(0);
  showView('banking');
}

const industrialPeerGroups = {
  gases: {
    title: 'Gases & CO₂ operations',
    tickers: ['BOC','CARB'],
    badge: 'Potential peer pair · directional only',
    description: 'Both companies have gas operations, but CARB is an investment holding company and its reported earnings include investment effects. Compare operating evidence carefully.',
    periodNote: 'Both figures are six-month results, but BOC reports to 30 June and CARB to 31 January. Their seasons and evidence sources do not line up closely enough for a ranking.',
    notes: [
      { ticker:'BOC', title:'Project mix affected growth', copy:'Revenue fell 17.2% and profit fell 39.8%. The prior-year period included customer engineering projects that did not recur. The issuer announcement is available; direct results-PDF review is pending.' },
      { ticker:'CARB', title:'Reported profit includes investment effects', copy:'Revenue rose 3.8%, while operating profit fell 2.2%. Reported profit rose 6.9% alongside larger investment revaluation gains. The H1 PDF still needs direct review.' }
    ]
  },
  coatings: {
    title: 'Paints & coatings',
    tickers: ['CRWN'],
    badge: 'One profile · no peer rank yet',
    description: 'Crown Paints covers decorative, industrial, automotive, wood, floor and protective coatings. Keep it as a company snapshot until a close coatings peer has reviewed data.',
    periodNote: 'The current profile uses unaudited H1 2026 results. This card shows a few useful indicators; it does not score Crown against unrelated businesses.',
    notes: [{ ticker:'CRWN', title:'Growth with cash and valuation follow-up', copy:'H1 revenue rose 13.1% and profit rose 11.2%, while operating cash flow fell. The reviewed KES 36.97–54.08 FCFF range normalizes working capital and remains subject to assumption approval.' }]
  },
  diversified: {
    title: 'Diversified distribution & services',
    tickers: ['CGEN'],
    badge: 'One profile · diversified group',
    description: 'Car & General combines consumer and equipment distribution with poultry, property and finance-related businesses. Its group totals need segment context.',
    periodNote: 'The current profile uses audited FY2025 results. A comparison needs a similarly diversified peer and a consistent treatment of associate earnings.',
    notes: [{ ticker:'CGEN', title:'Headline earnings growth needs context', copy:'Revenue rose 21.0%, while profit rose 365.3%. KES 1.694bn of FY2025 profit came from associates, so the headline growth rate is not a clean measure of operating-business growth.' }]
  }
};

async function renderIndustrialComparison() {
  const companies = Object.fromEntries(await Promise.all(['BOC','CARB','CRWN','CGEN'].map(async ticker => [ticker, await loadCompany(ticker)])));
  const groupCards = [
    { id:'gases', number:'01', eyebrow:'Potential peer pair', title:'Gases & CO₂ operations', members:'BOC · CARB', count:'2 profiles', summary:'Related product markets, with different reporting dates and investment exposure.' },
    { id:'coatings', number:'02', eyebrow:'Standalone profile', title:'Paints & coatings', members:'CRWN', count:'1 profile', summary:'A focused coatings business; waiting for a close, reviewed peer.' },
    { id:'diversified', number:'03', eyebrow:'Standalone profile', title:'Diversified distribution & services', members:'CGEN', count:'1 profile', summary:'Several business lines need segment context before peer selection.' }
  ];
  $('#banking-page').innerHTML = `
    <div class="industrial-page tone-industrials">
      <header class="comparison-hero"><p class="eyebrow">Industrials & materials · grouped by business model</p><h1>Compare closer peers</h1><p>Start with how each company makes money. Open a group for a short evidence view; ranking stays within groups where periods and measures can be matched.</p></header>
      <section class="industrial-rank-guide" aria-label="Ranking order"><span class="eyebrow">Ranking order</span><div><strong>1 · Peer fit</strong><span>Are the businesses and periods comparable?</span></div><div><strong>2 · Evidence quality</strong><span>Are key figures checked to primary sources?</span></div><div><strong>3 · Measure-by-measure</strong><span>Rank only shared, well-defined measures.</span></div></section>
      <section class="industrial-groups" aria-labelledby="industrial-groups-heading"><div class="industrial-section-heading"><div><p class="eyebrow">Sector map</p><h2 id="industrial-groups-heading">Three business models, three focused views</h2></div><p>One group has a possible peer pair. The other profiles remain visible on their own until a close comparison is available.</p></div>
        <div class="industrial-group-grid">${groupCards.map((group,index) => { const groupSize=industrialPeerGroups[group.id].tickers.length; const countLabel=`${groupSize} ${groupSize===1?'profile':'profiles'}`; return `<button type="button" class="industrial-group-card${index===0?' active':''}" data-industrial-group="${group.id}" aria-pressed="${index===0}"><span class="industrial-card-number">${group.number}</span><span class="industrial-card-eyebrow">${group.eyebrow}</span><h3>${group.title}</h3><span class="industrial-card-members">${group.members}</span><span class="industrial-card-count">${countLabel} · ${groupSize>1?'directional only':'not ranked'}</span><p>${group.summary}</p><span class="industrial-card-action">Open this view →</span></button>`; }).join('')}</div>
      </section>
      <section class="industrial-detail" id="industrial-detail" aria-live="polite"></section>
      <p class="industrial-footer-note">A company without a matched peer remains part of the sector coverage. No overall Industrials ranking is published.</p>
    </div>`;

  const metric = (ticker,key) => companies[ticker].research.fundamentals.metrics[key];
  const period = ticker => `${companies[ticker].research.fundamentals.period} · ends ${companies[ticker].research.fundamentals.period_end}`;
  const displayPct = value => value === null || value === undefined ? 'Not available' : `${money.format(value)}%`;
  const renderDetail = id => {
    const group = industrialPeerGroups[id];
    const active = document.querySelector(`[data-industrial-group="${id}"]`);
    document.querySelectorAll('[data-industrial-group]').forEach(button => { const selected=button===active; button.classList.toggle('active',selected); button.setAttribute('aria-pressed',String(selected)); });
    const isPair = group.tickers.length > 1;
    const cards = group.tickers.map(ticker => {
      const d=companies[ticker], m=d.research.fundamentals.metrics;
      const primary = id==='gases' ? [
        ['Revenue growth',m.revenue_growth_pct],['Gross margin',m.gross_margin_pct]
      ] : id==='coatings' ? [['Revenue growth',m.revenue_growth_pct],['Earnings growth',m.earnings_growth_pct]] : [['Revenue growth',m.revenue_growth_pct],['Net debt / EBITDA',m.net_debt_to_ebitda]];
      return `<article class="industrial-company-card"><div class="industrial-company-heading"><div><span class="industrial-company-ticker">${escapeHtml(ticker)}</span><h3>${escapeHtml(d.identity.company)}</h3></div><span class="industrial-company-period">${escapeHtml(period(ticker))}</span></div><div class="industrial-company-metrics">${primary.map(([label,value])=>`<div><span>${escapeHtml(label)}</span><strong>${value===null||value===undefined?'Not available':escapeHtml(label.includes('EBITDA')?`${money.format(value)}×`:displayPct(value))}</strong></div>`).join('')}</div><p>${escapeHtml(d.warnings[0] || '')}</p><a href="#${escapeHtml(ticker)}">Open ${escapeHtml(ticker)} company page →</a></article>`;
    }).join('');
    const measures = isPair ? `<div class="industrial-shared-measures"><p class="eyebrow">Shared headline measures · shown for context</p><div class="industrial-measure-row industrial-measure-head"><span>Measure</span>${group.tickers.map(t=>`<span>${t}</span>`).join('')}</div>
      <div class="industrial-measure-row"><span>H1 revenue growth<small>Both six-month periods; different end dates</small></span>${group.tickers.map(t=>`<strong>${displayPct(metric(t,'revenue_growth_pct'))}</strong>`).join('')}</div>
      <div class="industrial-measure-row"><span>H1 gross margin<small>Business mix and reporting need review</small></span>${group.tickers.map(t=>`<strong>${displayPct(metric(t,'gross_margin_pct'))}</strong>`).join('')}</div>
      </div>` : '';
    $('#industrial-detail').innerHTML = `<div class="industrial-detail-heading"><div><p class="eyebrow">${escapeHtml(group.badge)}</p><h2>${escapeHtml(group.title)}</h2><p>${escapeHtml(group.description)}</p></div>${isPair?'<span class="industrial-rank-pill">Directional · not ranked</span>':'<span class="industrial-rank-pill">No peer rank</span>'}</div>
      ${isPair?`<div class="industrial-comparison-limit"><strong>Why this pair is not ranked yet</strong><p>${escapeHtml(group.periodNote)}</p></div>`:`<div class="industrial-comparison-limit"><strong>Peer coverage</strong><p>${escapeHtml(group.periodNote)}</p></div>`}
      ${measures}<div class="industrial-company-grid">${cards}</div>
      <div class="industrial-notes-grid">${group.notes.map(note=>`<article><span class="eyebrow">${escapeHtml(note.ticker)} · evidence note</span><h3>${escapeHtml(note.title)}</h3><p>${escapeHtml(note.copy)}</p></article>`).join('')}</div>`;
  };
  document.querySelectorAll('[data-industrial-group]').forEach(button => button.addEventListener('click',()=>renderDetail(button.dataset.industrialGroup)));
  renderDetail('gases');
  showView('banking');
}

async function renderBankingComparison() {
  const companies = await Promise.all(['NCBA','EQTY','KCB','COOP','ABSA'].map(loadCompany));
  const evidenceResponse = await fetch('data/banking-evidence.json');
  if (!evidenceResponse.ok) throw new Error('Comparison evidence could not be loaded. Please retry.');
  const evidence = await evidenceResponse.json();
  window.renderBankingReader(companies, () => renderSectorComparison(sectorComparisons.banking), evidence);
  showView('banking');
}

function renderCards() {
  $('#company-count').textContent = String(indexData.companies.length);
  $('#sector-count').textContent = new Set(indexData.companies.map(c => c.sector)).size;
  let activeIndex = 0;
  let autoplayTimer = null;
  const carousel = document.querySelector('.company-carousel');
  const playButton = $('#carousel-play');
  const progress = $('#carousel-progress');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stopAutoplay = () => {
    if (autoplayTimer) window.clearInterval(autoplayTimer);
    autoplayTimer = null;
    playButton.textContent = reducedMotion ? 'Auto off' : 'Play';
    playButton.setAttribute('aria-pressed', 'false');
    playButton.setAttribute('aria-label', reducedMotion ? 'Automatic slideshow disabled by your reduced-motion setting' : 'Play company slideshow');
  };
  if (reducedMotion) {
    playButton.disabled = true;
    playButton.textContent = 'Auto off';
    playButton.setAttribute('aria-label', 'Automatic slideshow disabled by your reduced-motion setting');
  }
  const renderActive = () => {
  const company = indexData.companies[activeIndex];
  $('#company-cards').innerHTML = `
    <button class="company-card tone-${sectorTone(company.sector)}" data-ticker="${escapeHtml(company.ticker)}" type="button">
      <div class="card-top"><span class="ticker">${escapeHtml(company.ticker)}</span><span class="status-chip">Research guide</span></div>
      <h3>${escapeHtml(company.company)}</h3><p class="company-sector-label">${escapeHtml(company.sector)}</p>
      <p class="card-thesis"><span>The story</span>${escapeHtml(({COOP:'Profits rose as loan losses fell.',ABSA:'Funding got cheaper. Can profit keep growing?',SCOM:'M-PESA keeps growing. Can Ethiopia cover its costs?',NCBA:'A bigger dividend, with rising expected loan losses.',EQTY:'Strong profitability. Can it last as lending risks change?',KCB:'Improving loan quality, with more problem loans still to resolve.'})[company.ticker] || 'Explore the business, its risks and the evidence.')}</p>
      <div class="card-foot"><span>Explore estimates and assumptions</span><span>Open research →</span></div>
    </button>`;
  $('#carousel-position').textContent = `${activeIndex + 1} of ${indexData.companies.length}`;
  progress.setAttribute('aria-valuemax', String(indexData.companies.length));
  progress.setAttribute('aria-valuenow', String(activeIndex + 1));
  $('#carousel-progress-fill').style.width = `${((activeIndex + 1) / indexData.companies.length) * 100}%`;
  const card = document.querySelector('.company-card');
  card.addEventListener('click', () => { stopAutoplay(); location.hash = company.ticker; });
  card.addEventListener('pointerenter', stopAutoplay);
  };
  const move = direction => {
    activeIndex = (activeIndex + direction + indexData.companies.length) % indexData.companies.length;
    renderActive();
  };
  $('#company-prev').addEventListener('click', () => { stopAutoplay(); move(-1); });
  $('#company-next').addEventListener('click', () => { stopAutoplay(); move(1); });
  playButton.addEventListener('click', () => {
    if (autoplayTimer) { stopAutoplay(); return; }
    if (reducedMotion) return;
    playButton.textContent = 'Pause';
    playButton.setAttribute('aria-pressed', 'true');
    playButton.setAttribute('aria-label', 'Pause company slideshow');
    autoplayTimer = window.setInterval(() => move(1), 7000);
  });
  carousel.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') { event.preventDefault(); stopAutoplay(); move(-1); }
    if (event.key === 'ArrowRight') { event.preventDefault(); stopAutoplay(); move(1); }
    if (event.key === 'Escape') stopAutoplay();
  });
  let touchStartX = null;
  carousel.addEventListener('touchstart', event => { stopAutoplay(); touchStartX = event.changedTouches[0].clientX; }, {passive:true});
  carousel.addEventListener('touchend', event => {
    if (touchStartX === null) return;
    const delta = event.changedTouches[0].clientX - touchStartX;
    if (Math.abs(delta) > 45) move(delta < 0 ? 1 : -1);
    touchStartX = null;
  }, {passive:true});
  carousel.addEventListener('focusin', event => { if (event.target.closest('.company-card')) stopAutoplay(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopAutoplay(); });
  renderActive();
}

async function embeddedSectorHtml(config, current, peers) {
  if (!config && current.identity.ticker === 'TOTL') return `<section class="embedded-sector standalone"><p class="eyebrow">Sector context</p><p>TOTL is shown as a standalone fuel-marketing company; the current comparison set covers electricity generation and distribution, which have different economics.</p></section>`;
  if (config?.route === 'banking') return `<details class="embedded-sector tone-banking"><summary><span><small>Banking · ten reviewed counters</small>Compact comparison views</span><span class="embedded-summary-tickers">10 profiles</span></summary><div class="embedded-sector-body"><p>Bank comparisons are split into small navigation views to keep the evidence readable. The views are not peer tiers or rankings; compare only measures with matched periods and definitions.</p><a class="embedded-full-link" href="#BANKING">Open the full banking comparison →</a></div></details>`;
  if (config?.route === 'industrials') {
    const groups = {
      BOC: { title:'Gases & CO₂ operations', peers:'BOC · CARB', status:'Potential peer pair · directional only', note:'Reporting dates and source verification differ; the pair is not ranked.' },
      CARB: { title:'Gases & CO₂ operations', peers:'BOC · CARB', status:'Potential peer pair · directional only', note:'Reporting dates and source verification differ; the pair is not ranked.' },
      CRWN: { title:'Paints & coatings', peers:'CRWN', status:'Standalone · no peer rank yet', note:'A close, reviewed coatings peer has not been added.' },
      CGEN: { title:'Diversified distribution & services', peers:'CGEN', status:'Standalone · diversified group', note:'Group totals need segment context and a suitably diversified peer.' }
    };
    const group=groups[current.identity.ticker];
    return `<details class="embedded-sector tone-industrials"><summary><span><small>Industrials & materials · ${escapeHtml(group.status)}</small>${escapeHtml(group.title)}</span><span class="embedded-summary-tickers">${escapeHtml(group.peers)}</span></summary><div class="embedded-sector-body"><p>${escapeHtml(group.note)}</p><a class="embedded-full-link" href="#INDUSTRIALS">Open the grouped Industrials view →</a></div></details>`;
  }
  if (!config) {
    const sectorItems = indexData.companies.filter(item => item.sector === current.identity.sector);
    const copy = sectorItems.length < 2
      ? 'This is the first company profile in this sector. A comparison will appear here when another company has matched, reviewed information; no sector ranking is implied yet.'
      : `There are currently ${sectorItems.length} company profiles in this sector. They are not yet a matched peer set; reporting periods, business models and metric definitions still need review. No sector ranking is implied.`;
    return `<section class="embedded-sector standalone"><p class="eyebrow">${escapeHtml(current.identity.sector)} · coverage in progress</p><p>${escapeHtml(copy)}</p></section>`;
  }
  const rows = config.compactRows || config.rows.slice(1,4);
  const all = [current, ...peers];
  const valueHtml = (row, data) => {
    const value = row.get(data);
    if (row.range && value) return `<strong>${escapeHtml(data.research.valuation.currency)} ${money.format(value.low)}–${money.format(value.high)}</strong><small>Base ${money.format(value.base)}</small>`;
    if (row.text) return `<strong>${escapeHtml(String(value ?? 'Not available').replaceAll('_',' '))}</strong>`;
    if (value === null || value === undefined) return '<span class="comparison-missing">Not available</span>';
    return `<strong>${escapeHtml(row.prefix || '')}${escapeHtml(row.compact ? compact.format(value) : money.format(value))}${escapeHtml(row.unit || '')}</strong>`;
  };
  return `<details class="embedded-sector tone-${escapeHtml(config.route)}"><summary><span><small>${escapeHtml(config.eyebrow)}</small>Compare within the sector</span><span class="embedded-summary-tickers">${config.tickers.map(escapeHtml).join(' · ')}</span></summary><div class="embedded-sector-body"><p>${escapeHtml(config.currentRead)}</p><div class="embedded-comparison-table"><div class="embedded-comparison-row embedded-comparison-head"><span>Measure</span>${all.map(d => `<span>${escapeHtml(d.identity.ticker)}</span>`).join('')}</div>${rows.map(row => `<div class="embedded-comparison-row"><span>${escapeHtml(row.label)}</span>${all.map(d => `<span>${valueHtml(row,d)}</span>`).join('')}</div>`).join('')}</div><p class="embedded-limit">${escapeHtml(config.currentReadLimit)}</p><a class="embedded-full-link" href="#${escapeHtml(config.route)}">Open the full ${escapeHtml(config.title)} comparison →</a></div></details>`;
}

function valuationHtml(valuation) {
  const priceContext = valuation.market_price_withheld
    ? valuation.scenario
      ? '<p class="valuation-context">These are valuation scenarios, not a price target or expected return. Market prices are withheld pending publication-rights clearance, so no current-price comparison is shown.</p>'
      : '<p class="valuation-context">No current-price comparison is shown because market prices are withheld pending publication-rights clearance.</p>'
    : '';
  const currentView = valuation.current_view && valuation.reference_price ? `<div class="valuation-recommendation">
    <div><span>Reference price</span><strong>${escapeHtml(valuation.currency)} ${money.format(valuation.reference_price.price)}</strong><small>${escapeHtml(valuation.reference_price.delayed ? 'Delayed' : 'Point-in-time')} · ${escapeHtml(String(valuation.reference_price.as_of).slice(0,10))}</small></div>
    <div><span>Base fair value</span><strong>${escapeHtml(valuation.currency)} ${money.format(valuation.scenario.base)}</strong><small>${valuation.current_view.gap_to_base_fair_value_pct > 0 ? '+' : ''}${money.format(valuation.current_view.gap_to_base_fair_value_pct)}% to base</small></div>
    <div class="recommendation-view"><span>Current valuation view</span><strong>${escapeHtml(valuation.current_view.label)}</strong></div>
    <p><b>Current view:</b> ${escapeHtml(valuation.current_view.summary)}</p>
    <p><b>Likely explanations:</b> ${escapeHtml(valuation.current_view.likely_explanations)}</p>
  </div>` : '';
  if (!valuation.scenario) return `<div class="valuation-box pending"><span class="valuation-label">${escapeHtml(valuation.label)}</span><h3>No scenario published</h3><p>${escapeHtml(valuation.limitations)}</p>${priceContext}</div>`;
  return `<div class="valuation-box"><span class="valuation-label">${escapeHtml(valuation.label)}</span><div class="valuation-range">
    ${['low','base','high'].map(key => `<div><span>${key}</span><strong>${escapeHtml(valuation.currency)} ${money.format(valuation.scenario[key])}</strong></div>`).join('')}
  </div>${currentView}<p>${escapeHtml(valuation.limitations)}</p>${priceContext}</div>`;
}

async function renderRecommendationSnapshot() {
  const host = $('#recommendation-table');
  if (!host) return;
  const companies = await Promise.all(['SCOM','CARB'].map(loadCompany));
  const rows = companies.map(data => {
    const valuation = data.research.valuation;
    const currentView = valuation.current_view;
    const price = valuation.reference_price;
    if (!currentView || !price) return '';
    const gap = currentView.gap_to_base_fair_value_pct;
    return `<a class="recommendation-row" href="#${escapeHtml(data.identity.ticker)}">
      <span data-label="Counter"><strong>${escapeHtml(data.identity.company.replace(' PLC','').replace(' Investments',''))}</strong><small>${escapeHtml(data.identity.ticker)}</small></span>
      <span data-label="Reference price"><strong>${escapeHtml(valuation.currency)} ${money.format(price.price)}</strong><small>${escapeHtml(String(price.as_of).slice(0,10))}</small></span>
      <span data-label="Base fair value"><strong>${escapeHtml(valuation.currency)} ${money.format(valuation.scenario.base)}</strong><small>${escapeHtml(valuation.display_method || valuation.method.replaceAll('_',' '))}</small></span>
      <span data-label="Return to fair value"><strong class="recommendation-gap ${gap < 0 ? 'negative' : 'positive'}">${gap > 0 ? '+' : ''}${money.format(gap)}%</strong></span>
      <span data-label="Current view"><strong>${escapeHtml(currentView.label)}</strong><small>${escapeHtml(currentView.summary)}</small></span>
      <span data-label="Likely explanations">${escapeHtml(currentView.likely_explanations)}</span>
    </a>`;
  }).join('');
  host.innerHTML = `<div class="recommendation-head"><span>Counter</span><span>Reference price</span><span>Base fair value</span><span>Gap to base value</span><span>Current view</span><span>Likely explanations</span></div>${rows}`;
}

function qualityHtml(items) {
  return items.map(item => `<article class="quality-item"><div><h3>${escapeHtml(item.characteristic)}</h3><p>${escapeHtml(item.explanation)}${item.sector_equivalent ? ` Equivalent: ${escapeHtml(item.sector_equivalent)}.` : ''}</p></div><div class="quality-value"><strong>${item.value === null ? '—' : `${money.format(item.value)}${escapeHtml(item.unit)}`}</strong><span class="quality-state ${escapeHtml(item.state)}">${escapeHtml(item.state.replaceAll('_',' '))}</span></div></article>`).join('');
}

function eventsHtml(events) {
  if (!events.length) return '<p class="panel-intro">No verified events are currently published.</p>';
  return events.slice().reverse().map(event => `<article class="event"><time>${escapeHtml(event.payment_date || event.announcement_date || 'Date pending')}</time><h3>${escapeHtml(event.name)}</h3><p>${event.amount_per_share === null ? escapeHtml(event.return_treatment || '') : `${escapeHtml(event.currency || '')} ${money.format(event.amount_per_share)} per share`}</p></article>`).join('');
}

function coverageLabel(income) {
  if (income.coverage_start && income.coverage_end) return `${escapeHtml(income.coverage_start)} to ${escapeHtml(income.coverage_end)}`;
  return 'Coverage dates pending';
}

function collectSourceRefs(source, layer) {
  const fundamentals = source?.approved_references || (source?.url ? [source] : []);
  const evidence = ['evidence_for','evidence_against'].flatMap(group => (layer?.[group] || []).flatMap(item => item.source_refs || []));
  const refs = [...fundamentals, ...evidence].filter(ref => ref?.url && /^https?:\/\//i.test(ref.url));
  return [...new Map(refs.map(ref => [ref.url, ref])).values()];
}

function sourceHtml(source, layer) {
  const refs = collectSourceRefs(source, layer);
  if (!refs.length) return '<p class="panel-intro">No public source links are available for this profile yet.</p>';
  return refs.map(ref => `<p><a class="source-link" href="${escapeHtml(ref.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(ref.title || ref.url)} ↗</a></p>`).join('');
}

function payoutReviewHtml(data) {
  const review=data.income_return?.payout_review;
  if(!review)return '';
  return `<details class="panel"><summary>Dividends in relation to earnings</summary><p>${escapeHtml(review.summary)}</p><div class="bank-pilot-cards">${review.records.map(r=>`<article><h3>FY${r.financial_year}</h3><p>Dividend: KES ${r.dividend_per_share.toFixed(2)} per share</p><p>Reported earnings: KES ${r.reported_eps.toFixed(2)} per share</p><p>About KES ${Math.round(r.calculated_payout_pct)} in dividends per KES 100 of reported earnings</p><a href="${escapeHtml(r.source_url)}" target="_blank" rel="noopener noreferrer">Annual report ↗</a></article>`).join('')}</div><p>${escapeHtml(review.basis)}</p>${review.payment_confirmation?`<p>The annual report confirms the FY2025 interim dividend of KES 2.50 was paid on 2 October 2025.</p>`:''}</details>`;
}

async function renderCompany(ticker) {
  const data = await loadCompany(ticker);
  if (location.hash.slice(1).toUpperCase() !== ticker) return;
  if (['EQTY','KCB','NCBA'].includes(ticker)) {
    showView('company');
    document.title = `${ticker} · Market Footnotes`;
    window.dispatchEvent(new CustomEvent('company-rendered', {detail:data}));
    return;
  }
  const { identity, research, income_return: income } = data;
  const f = research.fundamentals;
  const warnings = data.warnings || [];
  const leadingWarning = warnings[0] || 'No open checks are listed for this profile.';
  const sectorConfig = Object.values(sectorComparisons).find(config => config.tickers.includes(ticker));
  const sectorPeers = sectorConfig && !['industrials','banking'].includes(sectorConfig.route) ? await Promise.all(sectorConfig.tickers.filter(item => item !== ticker).map(loadCompany)) : [];
  const sectorContext = await embeddedSectorHtml(sectorConfig, data, sectorPeers);
  $('#company-page').innerHTML = `
    <header class="company-hero tone-${sectorTone(identity.sector)}"><div><p class="eyebrow">${escapeHtml(identity.sector)} · ${escapeHtml(f.period || 'Period not stated')}</p><h1>${escapeHtml(identity.ticker)}</h1><p class="company-name">${escapeHtml(identity.company)}</p><p class="company-date">Financial period ended ${escapeHtml(formatDate(f.period_end))} · profile updated ${escapeHtml(formatDate(data.publication_as_of))}</p></div><div class="research-banner"><strong>${escapeHtml(publicationLabel(data.publication_state))}</strong><p class="research-key-caveat"><span>Key caveat</span>${escapeHtml(leadingWarning)}</p><details class="research-warning-list"><summary>All open checks (${warnings.length})</summary><ul>${warnings.map(warning => `<li>${escapeHtml(warning)}</li>`).join('')}</ul></details></div></header>
    ${ticker === 'NCBA' ? `<section class="panel company-story"><p class="eyebrow">The company story · pilot</p><h2>Growing earnings, a tougher credit test</h2><p>NCBA is a banking group. Its lending business earns income from borrowers, but some loans may not be repaid. That makes the quality of growth as important as the growth itself.</p><p>The existing H1 2026 profile reports profit growth of 12.2%, alongside credit-loss provisions of KES 5.2bn, up from KES 3.2bn. The question is whether stronger earnings can keep absorbing those costs.</p><h3>Three questions for your judgement</h3><p>Choose a focus on the homepage to open its guide below. Each lens tests a different part of the case; strength in one does not settle the others.</p>
<details class="story-lens" data-lens="business"><summary>1. Business resilience · can growth endure?</summary><p><strong>Evidence:</strong> The H1 2026 profile reports 12.2% profit growth, a 10.5% non-performing-loan ratio and 21.7% capital adequacy. Credit-loss provisions rose to KES 5.2bn from KES 3.2bn.</p><p><strong>Interpretation:</strong> Earnings growth is encouraging, but higher provisions make loan quality a separate test. Capital provides a buffer; one period cannot establish resilience.</p><p><strong>Next 12 months:</strong> Compare loan losses, bad loans and coverage on matched reporting periods.</p><p><strong>Longer term:</strong> Test whether recurring income and funding can sustain returns through a weaker credit cycle.</p><p><strong>What changes the view:</strong> Persistent worsening in loan losses without better coverage weakens the case; sustained improvement with stable capital strengthens it.</p></details>
<details class="story-lens" data-lens="income"><summary>2. Dividend durability · can distributions be sustained?</summary><p><strong>Evidence gap:</strong> This profile has not assessed dividend history. Zero verified events means incomplete research, not that NCBA paid no dividends.</p><p><strong>Interpretation:</strong> Profit growth alone cannot establish dependable income. Distributions also depend on capital needs, payout decisions and earnings quality.</p><p><strong>Next 12 months:</strong> Verify declared amounts, eligibility dates and payment status against issuer notices.</p><p><strong>Longer term:</strong> Compare recurring earnings, payout history and capital retained across several periods.</p><p><strong>What changes the view:</strong> A verified, sustainable payout record would strengthen the income case; pressure on capital or distributions unsupported by recurring earnings would weaken it. Income judgement remains incomplete.</p></details>
<details class="story-lens" data-lens="value"><summary>3. Valuation · what assumptions support the price?</summary><p><strong>Evidence:</strong> The existing standalone valuation is a candidate dated 7 October 2026. Beta, the equity risk premium, the risk-free-rate source and terminal growth remain unapproved; the transaction is excluded.</p><p><strong>Interpretation:</strong> A candidate model is a set of assumptions, not evidence that the shares are cheap. No price-gap conclusion is supported here.</p><p><strong>Next 12 months:</strong> Validate inputs and a dated market reference before comparing price with scenarios.</p><p><strong>Longer term:</strong> Test sustainable returns against the return investors require, and vary growth and credit-cost assumptions.</p><p><strong>What changes the view:</strong> Verified inputs and sensitivity tests may support a range; small assumption changes causing large value changes reduce confidence. Assess ownership changes separately rather than assuming benefits.</p></details>
<h3>Your reading question</h3><p id="story-question" aria-live="polite"></p><a href="#home">Change your research focus →</a><details><summary>Three terms in plain language</summary><p><strong>Provisions:</strong> an expense recognising expected loan losses; not necessarily cash lost in this period.</p><p><strong>Return on equity:</strong> profit relative to shareholders’ equity. Read it alongside risk and capital strength.</p><p><strong>Fair-value scenario:</strong> an estimate based on assumptions, not a price prediction or guarantee.</p></details><p class="muted">Based on the existing profile, not a fresh filing review. Read the dated evidence and source links below.</p></section>` : ''}
    ${decisionLayerHtml(research.decision_layer)}
    ${sectorContext}
    ${payoutReviewHtml(data)}
    <div class="content-grid"><div>
      <details class="panel company-disclosure" open><summary><span class="eyebrow">Verified fundamentals</span><h2>${escapeHtml(f.period)} snapshot</h2></summary><div class="disclosure-content"><p class="panel-intro">Reported period ending ${escapeHtml(f.period_end)} · ${escapeHtml(f.verification_status.replaceAll('_',' '))}</p><div class="metric-grid">${Object.entries(f.metrics).map(([key,value]) => `<div class="metric"><span>${escapeHtml(label(key))}</span><strong>${formatValue(key,value,f.currency)}</strong></div>`).join('')}</div></div></details>
      <details class="panel company-disclosure" open><summary><span class="eyebrow">Quality characteristics</span><h2>What the evidence says</h2></summary><div class="disclosure-content"><p class="panel-intro">Sector equivalents are stated explicitly; missing measures remain visible.</p><div class="quality-list">${qualityHtml(research.quality_assessment)}</div></div></details>
      <details class="panel company-disclosure" open><summary><span class="eyebrow">Income return</span><h2>Verified corporate actions</h2></summary><div class="disclosure-content"><div class="coverage-card"><strong>${income.verified_cash_event_count ?? income.verified_event_count} cash events</strong><span>${coverageLabel(income)} · ${escapeHtml(income.coverage_status.replaceAll('_',' '))}</span></div><div class="structural-card"><div><strong>Price-series adjustments</strong><span>${escapeHtml(income.structural_actions.coverage_status.replaceAll('_',' '))}</span></div><p>${escapeHtml(income.structural_actions.note)}</p></div><div class="timeline">${eventsHtml(income.events)}</div></div></details>
    </div><aside>
      <details class="panel company-disclosure" open><summary><span class="eyebrow">Valuation</span><h2>Scenario state</h2></summary><div class="disclosure-content">${valuationHtml(research.valuation)}</div></details>
      <details class="panel company-disclosure" open><summary><span class="eyebrow">Sources</span><h2>Trace the facts</h2></summary><div class="disclosure-content">${sourceHtml(f.source, research.decision_layer)}</div></details>
      <div class="rights-note"><strong>Why there is no price chart</strong><br>Raw market history and technical indicators are withheld pending publication-rights clearance. Any displayed reference price is dated, delayed and source-labelled.</div>
    </aside></div>
    <section class="profile-feedback" aria-label="Feedback on this company page"><div><p class="eyebrow">Help improve this profile</p><p>What was useful, unclear or missing as you reviewed ${escapeHtml(identity.ticker)}?</p></div><a href="https://forms.gle/uE35e9rHM5a6S6NP6" target="_blank" rel="noopener noreferrer">Share feedback ↗</a></section>`;
  const mobileView = window.matchMedia('(max-width: 800px)').matches;
  document.querySelectorAll('#company-page .company-disclosure, #company-page .decision-evidence-disclosure').forEach(disclosure => { disclosure.open = !mobileView; });
  bindDecisionInteractions();
  showView('company');
  window.dispatchEvent(new CustomEvent('company-rendered', {detail:data}));
}


function renderSafaricomPilot() {
  const host = $('#company-page'), focus = $('#reading-focus'), horizon = $('#reading-horizon');
  const questions = {
    business: {near:'Does M-PESA keep growing without Kenya’s margins slipping?',long:'Can Ethiopia cover its operating costs without relying on favourable currency movements?'},
    income: {near:'After network spending, is there enough cash to support a dividend near KES 2 per share?',long:'Can Kenya’s cash generation fund both dividends and the network build-out in Ethiopia?'},
    value: {near:'Is Ethiopia’s improvement coming from stronger operations or smaller currency losses?',long:'How much of Safaricom’s value depends on Ethiopia producing cash after network spending?'}
  };
  const source='https://mwangocapital.com/wp-content/uploads/2026/11/Safaricom-PLC-HY27-Financials.pdf';
  const sections=[
    '<h2>M-PESA keeps growing. Can Ethiopia cover its costs?</h2><p>Safaricom earns money from mobile and internet services and M-PESA. Kenya is the larger business; Ethiopia is still building its network and customer base.</p><p><strong>New ownership:</strong> Vodacom says its effective stake rose to a controlling 55% on 30 June 2026 and it began including Safaricom in its group accounts. A legal challenge remains open. <a href="https://vodacom.com/pdf/sens/2026/stay-order-application-safaricom-16102026.pdf">Ownership and court update</a> · <a href="'+source+'">Safaricom results booklet</a>.</p>',
    '<h2>Four numbers that matter</h2><div class="reader-numbers"><article><h3>Group service revenue</h3><strong>KES 226.06bn</strong><p>Up 13.1%. For every KES 100 earned from services a year earlier, Safaricom earned about KES 113 this time.</p></article><article><h3>M-PESA in Kenya</h3><strong>46.3%</strong><p>About KES 46 in every KES 100 of Kenya service revenue came from M-PESA. Calculated as KES 100.07bn divided by KES 215.96bn.</p></article><article><h3>Group operating profit margin</h3><strong>39.0%</strong><p>About KES 39 in every KES 100 of group revenue remained as operating profit after depreciation and amortisation, up from KES 32 a year earlier. Before those costs, the EBITDA margin was 55.3%.</p></article><article><h3>Annual dividend payout</h3><strong>About 80%</strong><p>For the year to March 2026, about KES 80 in every KES 100 of group profit attributable to owners went to dividends. KES 2.00 per share, up from KES 1.20.</p></article></div><p>Operating figures are for the six months to September 2026. The dividend is a full-year figure. No like-for-like telecom benchmark is shown.</p>',
    '<h2>The good news and the worry</h2><div class="reader-balance"><article><h3>The good news</h3><p>Kenya’s M-PESA revenue rose 13.6%.</p></article><article><h3>The worry</h3><p>Ethiopia’s reported operating earnings before financing, tax and depreciation were still negative: a margin of −3.9%.</p></article></div><p><strong>Stronger case:</strong> Ethiopia covers its running costs even when currencies move against it. <strong>Weaker case:</strong> Ethiopia’s losses widen while Kenya’s margins fall.</p>',
    '<h2>What we don’t know yet</h2><ul><li>Can Ethiopia turn customer growth into cash after network spending?</li><li>Can the dividend hold up if Safaricom has to reinvest more?</li><li>How might Vodacom’s control change where Safaricom invests or how much it pays out?</li></ul>',
    '<h2>Read it your way</h2><div class="journey-controls"><label>Focus<select id="scom-focus"><option value="business">How strong is the business?</option><option value="income">Can dividends last?</option><option value="value">What might it be worth?</option></select></label><label>Horizon<select id="scom-horizon"><option value="long">3+ years</option><option value="near">Next 12 months</option></select></label></div><p id="scom-question" aria-live="polite"></p><details><summary>FY2026 ordinary dividends</summary><ul><li>KES 0.85 interim: register closed 25 February 2026; scheduled payment 31 March 2026.</li><li>KES 1.15 final: paid, as recorded in Safaricom’s half-year accounts. Register closed 4 August 2026; scheduled payment was on or about 4 September 2026. The accounts do not give an exact receipt date.</li></ul><p>The interim date is the published schedule. Payout is based on reported profit, which can include one-off gains.</p><p><a href="https://mwangocapital.com/wp-content/uploads/2026/04/Capital-Markets-Authority-CMA-Quarterly-Statistics.pdf">CMA interim dividend bulletin</a> · <a href="https://www.publicnow.com/view/F3E67EAAFFC078D762CCA77DE2601E0FFEA44C91">Safaricom AGM statement</a></p></details><details><summary>Words used here</summary><dl><dt>Service revenue</dt><dd>Money earned from services such as calls, data and M-PESA, excluding handset sales.</dd><dt>M-PESA</dt><dd>Safaricom’s mobile money service for sending, receiving and paying money.</dd><dt>Operating profit margin</dt><dd>The share of revenue left after operating costs, including depreciation and amortisation, but before financing costs and tax.</dd></dl></details><details open><summary>What the shares cost at FY2026 year-end</summary><dl><dt>Closing price · 31 March 2026</dt><dd>KES 27.50</dd><dt>FY2026 dividend yield at that price</dt><dd>7.27% (KES 2.00 ÷ KES 27.50, before tax)</dd><dt>FY2026 price-to-earnings ratio</dt><dd>11.51×, as reported by Safaricom</dd></dl><p>Historical reference only: neither a current quote nor a forecast of future dividends. No valuation range is shown.</p><p><a href="https://www.aib-axysafrica.com/api/research/files/1774966998376-Daily_Market_Watch_31st_March_2026.pdf">AIB-AXYS closing-price commentary</a> · <a href="https://docs.publicnow.com/viewDoc?filename=33864%5CEXT%5C59892D6AFAB73C19EC695A433453CD7C82C1A1DA_A93AF5154F30F1DC47683BBE0E59E54A6003F7B0.PDF">Safaricom FY2026 annual report</a></p></details>'
  ];
  host.innerHTML='<header class="reader-header"><p class="eyebrow">Telecoms · Preview</p><h1>Safaricom</h1><p>Six months to 30 September 2026 · Unaudited operating results</p></header><section class="panel ncba-reader"><nav class="reader-steps" aria-label="Reading sections">'+['The story','Four numbers','Good news and worry','Know the gaps','Read it your way'].map((label,i)=>'<button type="button" data-scom-step="'+i+'">'+(i+1)+'. '+label+'</button>').join('')+'</nav><div id="scom-content"></div><div class="reader-controls"><button type="button" id="scom-back">← Back</button><button type="button" id="scom-next">Next →</button></div></section><p><a href="'+source+'">Safaricom half-year results booklet</a></p>';
  let step=0;
  function render(move=false){
    const body=$('#scom-content');body.innerHTML=sections[step];
    host.querySelectorAll('[data-scom-step]').forEach(b=>{if(+b.dataset.scomStep===step)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');});
    $('#scom-back').disabled=step===0;$('#scom-next').disabled=step===4;
    if(step===4){const f=$('#scom-focus'),h=$('#scom-horizon');f.value=focus.value;h.value=horizon.value;
      const update=()=>{$('#scom-question').textContent=questions[f.value][h.value];};update();
      f.onchange=()=>{focus.value=f.value;update();};h.onchange=()=>{horizon.value=h.value;update();};
    }
    if(move){const heading=body.querySelector('h2');heading.tabIndex=-1;heading.focus();}
  }
  host.querySelectorAll('[data-scom-step]').forEach(b=>b.onclick=()=>{step=+b.dataset.scomStep;render(true);});
  $('#scom-back').onclick=()=>{if(step>0){step--;render(true);}};$('#scom-next').onclick=()=>{if(step<4){step++;render(true);}};render();showView('company');
  document.title='Safaricom · Market Footnotes preview';
}


const newBankProfiles={"COOP":{"name":"Co-operative Bank of Kenya","story":"Profits rose as loan losses fell. Can both trends last as lending expands?","roe":"22.02%","bad":"13.9%","cap":"22.9%","payout":"49.6%","dps":"KES 2.50","eps":"KES 5.04","good":"Group profit after tax rose 28% to KES 18.0bn, and loan-loss charges fell 17.5%.","risk":"Loans grew 18.1%. If more of those borrowers fall behind, loan-loss charges could rise again.","gap":"How well will the loans added during this expansion hold up if borrowers face tougher conditions?","div":"KES 1.50 interim: register closed 25 November 2026; scheduled payment 4 December 2026.","source":"https://www.co-opbank.co.ke/wp-content/uploads/2026/08/H1-2026-Investor-Presentation.pdf","divSource":"https://www.co-opbank.co.ke/wp-content/uploads/2026/11/Press-Release-Coop-Bank-Q3-2026-Financials.pdf","fy":"https://www.co-opbank.co.ke/wp-content/uploads/2026/03/CO-OP-Bank-Financials-2025.pdf","qs":[["Can Co-op keep earning strong returns after the loans made during this expansion go through a weaker cycle?","Will loan-loss charges stay lower after lending grew 18.1%?"],["Can Co-op sustain higher dividends while keeping enough capital to expand lending?","Will full-year profit grow enough to support the higher interim payout?"],["What happens to the value case if return on equity settles below its reported 22%?","How much of the profit improvement would remain if loan-loss charges returned to last year’s level?"]]},"ABSA":{"name":"Absa Bank Kenya","story":"Funding got cheaper. Can profit keep growing when that benefit fades?","roe":"21.7%","bad":"10.1%","cap":"19.4% (bank only)","payout":"48.6%","dps":"KES 2.05","eps":"KES 4.22","good":"Interest expense fell 18%, and group profit after tax was about KES 10.5bn.","risk":"Operating expenses rose 6%. If funding costs rebound too, profit could come under pressure.","gap":"How much of the improvement can Absa keep if deposits become more expensive again?","div":"KES 0.50 interim: register closed 18 September 2026; payable on or about 15 October 2026.","source":"https://www.absabank.co.ke/content/dam/kenya/absa/pdf/Investor-Relations/Financial-Results/abk-investor-briefing-2026.pdf","divSource":"https://www.absabank.co.ke/content/dam/kenya/absa/pdf/Investor-Relations/Financial-Results/unaudited-results-for-period-ended-30-June-2026.pdf","fy":"https://www.absabank.co.ke/content/dam/kenya/absa/pdf/Investor-Relations/Financial-Results/unaudited-results-for-period-ended-30-June-2026.pdf","qs":[["Can Absa keep lending profitably when deposits become more expensive and loan losses rise?","Can Absa grow profit if interest expense stops falling?"],["Can ordinary dividends hold up through a cycle of higher funding and loan-loss costs?","Does full-year profit support a larger payout after the KES 0.50 interim?"],["Can Absa keep earning enough to justify a value above net assets per share through a full lending cycle?","How much does the profit outlook change if operating costs keep rising and funding costs stop falling?"]]}};
function renderNewBank(ticker){
 const d=newBankProfiles[ticker],host=$('#company-page'),homeFocus=$('#reading-focus'),homeHorizon=$('#reading-horizon');
 const titles=['The story','Four numbers','Good news and worry','Know the gaps','Read it your way'];
 const pages=[
 '<h2>'+d.story+'</h2><p>Like other banks, '+d.name+' earns money from lending and banking services. Its profits depend on the cost of funding and how well borrowers repay.</p>',
 '<h2>Four numbers that matter</h2><div class="reader-numbers">'+[['Return on equity',d.roe,'Annualised profit relative to shareholders’ money.'],['Gross bad-loan ratio',d.bad,'The share of gross loans classified as troubled, not the amount permanently lost.'],['Total capital adequacy',d.cap,'Capital available to absorb losses relative to exposures adjusted for risk.'+(ticker==='ABSA'?' This is a bank-only figure, not a group ratio.':'')],['Ordinary dividend payout',d.payout,'FY2025: '+d.dps+' in dividends divided by '+d.eps+' in reported earnings per share.']].map(([label,v,n])=>'<article><h3>'+label+'</h3><strong>'+v+'</strong><p>'+n+'</p></article>').join('')+'</div><p><a href="'+d.source+'">Half-year source</a> · <a href="'+d.fy+'">FY2025 earnings source</a></p>',
 '<h2>The good news and the worry</h2><div class="reader-balance"><article><h3>The good news</h3><p>'+d.good+'</p></article><article><h3>The worry</h3><p>'+d.risk+'</p></article></div>',
 '<h2>What we don’t know yet</h2><p>'+d.gap+'</p><p>No dated share price or comparable valuation range is shown in this preview.</p>',
 '<h2>Read it your way</h2><div class="journey-controls"><label>Focus<select id="new-bank-focus"><option value="business">How strong is the business?</option><option value="income">Can dividends last?</option><option value="value">What might it be worth?</option></select></label><label>Horizon<select id="new-bank-horizon"><option value="long">3+ years</option><option value="near">Next 12 months</option></select></label></div><p id="new-bank-question" aria-live="polite"></p><details><summary>Latest dividend on this profile</summary><p>'+d.div+'</p><a href="'+d.divSource+'">Dividend source ↗</a></details>'
 ];
 host.innerHTML='<header class="reader-header"><p class="eyebrow">Banking · Preview</p><h1>'+d.name+'</h1><p>Six months to 30 June 2026 · Unaudited</p></header><section class="panel ncba-reader"><nav class="reader-steps" aria-label="Reading sections">'+titles.map((t,i)=>'<button type="button" data-new-step="'+i+'">'+(i+1)+'. '+t+'</button>').join('')+'</nav><p id="new-bank-progress" role="status"></p><div id="new-bank-copy"></div><div class="reader-controls"><button id="new-bank-back" type="button">← Back</button><button id="new-bank-next" type="button">Next →</button></div></section><p><a href="#banking">Compare the banks →</a></p>';
 let step=0;
 function render(move=false){const body=$('#new-bank-copy');body.innerHTML=pages[step];$('#new-bank-progress').textContent=(step+1)+' of 5';$('#new-bank-back').disabled=step===0;$('#new-bank-next').disabled=step===4;
 host.querySelectorAll('[data-new-step]').forEach(b=>{if(+b.dataset.newStep===step)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');});
 if(step===4){const f=$('#new-bank-focus'),h=$('#new-bank-horizon');f.value=homeFocus.value;h.value=homeHorizon.value;const update=()=>{$('#new-bank-question').textContent=d.qs[['business','income','value'].indexOf(f.value)][h.value==='near'?1:0];};f.onchange=()=>{homeFocus.value=f.value;update();};h.onchange=()=>{homeHorizon.value=h.value;update();};update();}
 if(move){const title=body.querySelector('h2');title.tabIndex=-1;title.focus();}
 }
 host.querySelectorAll('[data-new-step]').forEach(b=>b.onclick=()=>{step=+b.dataset.newStep;render(true);});$('#new-bank-back').onclick=()=>{if(step>0){step--;render(true);}};$('#new-bank-next').onclick=()=>{if(step<4){step++;render(true);}};render();showView('company');document.title=d.name+' · Market Footnotes preview';
}

async function route() {
  const routeName = location.hash.slice(1).toUpperCase();
  document.title = ({BANKING:'Banking comparison',SCREENER:'Pilot screener',METHODOLOGY:'Methodology'}[routeName] || 'Research') + ' · Market Footnotes';
  if (['ENERGY','STAPLES','AGRICULTURE','INDUSTRIALS'].includes(routeName)) return showView('home');
  if (routeName === 'SECTORS') {
    const groups = new Map();
    for (const c of indexData.companies) { if (!groups.has(c.sector)) groups.set(c.sector, []); groups.get(c.sector).push(c); }
    $('#sector-directory').innerHTML = Array.from(groups, ([sector, companies]) => '<article class="panel"><h2>'+escapeHtml(sector)+'</h2><ul>'+companies.map(c => '<li><a href="#'+encodeURIComponent(c.ticker)+'">'+escapeHtml(c.company)+'</a></li>').join('')+'</ul>'+(sector==='Banking'?'<a href="#banking">Compare the banks →</a>':'')+'</article>').join('');
    document.title='Sectors · Market Footnotes'; return showView('sectors');
  }
  if (Object.hasOwn(newBankProfiles,routeName)) return renderNewBank(routeName);
  if (routeName === 'SCOM') return renderSafaricomPilot();
  if (!routeName || routeName === 'HOME') return showView('home');
  if (routeName === 'SCREENER') { location.replace('#banking'); return; }
  if (routeName === 'BANKING') {
    try { await renderBankingComparison(); } catch (error) { $('#banking-page').innerHTML = `<p>${escapeHtml(error.message)}</p>`; showView('banking'); }
    return;
  }
  if (routeName === 'ENERGY') {
    try { await renderSectorComparison(sectorComparisons.energy); } catch (error) { $('#banking-page').innerHTML = `<p>${escapeHtml(error.message)}</p>`; showView('banking'); }
    return;
  }
  if (routeName === 'STAPLES') {
    try { await renderSectorComparison(sectorComparisons.staples); } catch (error) { $('#banking-page').innerHTML = `<p>${escapeHtml(error.message)}</p>`; showView('banking'); }
    return;
  }
  if (routeName === 'AGRICULTURE') {
    try { await renderSectorComparison(sectorComparisons.agriculture); } catch (error) { $('#banking-page').innerHTML = `<p>${escapeHtml(error.message)}</p>`; showView('banking'); }
    return;
  }
  if (routeName === 'INDUSTRIALS') {
    try { await renderIndustrialComparison(); } catch (error) { $('#banking-page').innerHTML = `<p>${escapeHtml(error.message)}</p>`; showView('banking'); }
    return;
  }
  if (routeName === 'METHODOLOGY') return showView('methodology');
  if (indexData.companies.some(company => company.ticker === routeName)) {
    $('#company-page').innerHTML = '<p role="status">Loading company profile…</p>'; showView('company');
    try { await renderCompany(routeName); } catch (error) { $('#company-page').innerHTML = `<p>${escapeHtml(error.message)}</p>`; showView('company'); }
  } else showView('home');
}

$('#back-button').addEventListener('click', () => location.hash = 'home');
document.querySelectorAll('[data-home]').forEach(button => button.addEventListener('click', () => location.hash = 'home'));
window.addEventListener('hashchange', route);
window.addEventListener('hashchange', sendAnalyticsPageView);

fetch('data/index.json').then(response => response.json()).then(data => { indexData = data; renderCards(); renderRecommendationSnapshot().catch(() => { const host=$('#recommendation-table'); if (host) host.innerHTML='<p class="recommendation-loading">The reviewed views could not be loaded.</p>'; }); route(); });
