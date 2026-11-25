(() => {
  const focus = document.getElementById('reading-focus');
  const horizon = document.getElementById('reading-horizon');
  const prompts = {
    business: {long: 'Can earnings growth endure without a persistent rise in loan losses?', near: 'Do the next results show profit growth keeping pace with credit costs?'},
    income: {long: 'Can recurring earnings and capital support distributions through a weaker credit cycle?', near: 'Which dividends are declared and verified, and what remains uncertain?'},
    value: {long: 'What returns and growth must persist for the valuation assumptions to hold?', near: 'How sensitive is the scenario to credit costs and the dated reference price?'}
  };
  function update() {
    const question = prompts[focus.value][horizon.value];
    document.getElementById('reading-result').textContent = question;
    const target = document.getElementById('story-question');
    if (target) target.textContent = question;
    document.querySelectorAll('.story-lens').forEach(panel => { panel.open = panel.dataset.lens === focus.value; });
  }
  focus.addEventListener('change', update);
  horizon.addEventListener('change', update);
  document.getElementById('reading-reset').addEventListener('click', () => {focus.value='business';horizon.value='long';update();});
  new MutationObserver(update).observe(document.getElementById('company-page'), {childList:true});
  update();
})();
