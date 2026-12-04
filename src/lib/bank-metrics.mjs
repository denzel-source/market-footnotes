/** Assemble public metrics from the maintained company records. Never silently mix periods. */
export function assembleBankMetrics(definitions, profiles, tickers) {
 return definitions.map(definition => {
  const cells = Object.fromEntries(tickers.map(ticker => {
   const fundamentals = profiles[ticker]?.research?.fundamentals;
   const meta = fundamentals?.metric_metadata?.[definition.key];
   const value = fundamentals?.metrics?.[definition.key];
   if (!meta || meta.period_end !== definition.period_end || fundamentals.period_end !== definition.period_end ||
       meta.unit !== definition.unit || !meta.source_url ||
       !(value === null || (typeof value === 'number' && Number.isFinite(value)))) {
    throw new Error('Review metric period, unit, source or value: ' + ticker + '/' + definition.key);
   }
   return [ticker, {value, state: meta.state, period: meta.period, period_end: meta.period_end, source_url: meta.source_url}];
  }));
  return {...definition, cells};
 });
}
