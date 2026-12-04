import type { analyze } from '../../experiments/analyze';

export type Run = ReturnType<typeof analyze>;
export type Format = 'json' | 'csv' | 'md';
export function serializeRun(run: Run, format: Format): string {
  if (format === 'json') return JSON.stringify(run,null,2);
  const fields = ['scenario','mode','expectedFeasible','feasible','expectedIds','ids','expectedCount','count','expectedEnd','end','expectedWaiting','waiting','earliestTicketArrival','arrival','late','reason','reachabilityCorrect','optimal','runtimeMs'] as const;
  const cells = run.rows.map(row => fields.map(key => {
    const value = row[key];
    return Array.isArray(value) ? value.join(' → ') : String(value ?? '');
  }));
  if (format === 'csv') return [fields,...cells].map(row=>row.map(v=>'"'+v.replace(/"/g,'""')+'"').join(',')).join('\r\n')+'\r\n';
  return '# SAPAR · Test Lab\n\n'+[fields,fields.map(()=>'---'),...cells].map(row=>'| '+row.map(v=>v.replace(/\|/g,'\\|')).join(' | ')+' |').join('\n')+'\n';
}
