import {t} from './copy.mjs?v=utc-69';
import {formatRaw} from './data.mjs?v=utc-69';

function reconciliationStatus(bundle) {
  const r=bundle.historyReconciliation;
  if(!r) return {state:'unavailable',text:t('about.dynamic.operations.reconciliation.unavailable')};
  if(r.status==='matched') return {state:'matched',text:t('about.dynamic.operations.reconciliation.matched')};
  if(r.status==='pending') return {state:'pending',text:t('about.dynamic.operations.reconciliation.pending',{amount:formatRaw(r.differenceRaw)})};
  if(r.status==='mismatch') return {state:'mismatch',text:t('about.dynamic.operations.reconciliation.mismatch',{amount:formatRaw(r.differenceRaw)})};
  if(r.status==='different-as-of') return {state:'pending',text:t('about.dynamic.operations.reconciliation.differentDate')};
  return {state:'unavailable',text:t('about.dynamic.operations.reconciliation.noSupply')};
}

export function historyStatus(bundle) {
  const result=reconciliationStatus(bundle),entry=bundle.updateResults?.history;
  if(entry?.status==='failed')return {state:'pending',text:t('about.dynamic.operations.reconciliation.failed',{result:result.text})};
  if(entry?.status==='partial')return {state:'pending',text:t('about.dynamic.operations.reconciliation.partial',{result:result.text})};
  return result;
}
