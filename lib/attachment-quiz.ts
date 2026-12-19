// Single source for the quiz and its non-widget fallback. No user/session data.
export const QUIZ_URI = 'ui://attachment-os/quiz-v1.html';
export const QUIZ_MIME = 'text/html;profile=mcp-app';
export const QUIZ_QUESTIONS = [
  'I worry that my partner will lose interest in me.',
  'I feel uncomfortable depending emotionally on someone.',
  'I need frequent reassurance that my partner loves me.',
  'I tend to withdraw when someone gets emotionally close.',
  'Small changes in my partner’s behavior make me anxious.',
  'I prefer handling emotional problems alone.',
  'I fear being abandoned during a relationship.',
  'I feel uncomfortable sharing my deepest feelings.',
];
export const QUIZ_OPTIONS = ['Rarely or never', 'Sometimes', 'Often', 'Almost always'];
export const QUIZ_NOTICE = 'Educational reflection only; not a diagnosis or therapy. You may skip any question. No account or profile is created.';

// Self-contained, build-traced HTML: no external scripts, fonts, fetches, storage
// or credentials. Fixed labels and validated numeric results are the only HTML
// interpolations. Individual answers stay in memory until the report button.
export const QUIZ_HTML = String.raw`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Attachment OS — Relationship reflection</title>
<style>
:root{color-scheme:light dark;--bg:#fff9f4;--surface:#fff;--text:#2c1d30;--muted:#645565;--line:#e2d6df;--accent:#9d3d54;--accent-soft:#ffe7e4;--button:#583449;--button-text:#fff;--sage:#367d63;--focus:#91506a;font:16px/1.55 system-ui,-apple-system,BlinkMacSystemFont,sans-serif}
@media(prefers-color-scheme:dark){:root{--bg:#211524;--surface:#302033;--text:#fff4e7;--muted:#decbdc;--line:#69546c;--accent:#ff9989;--accent-soft:#50323e;--button:#ff9989;--button-text:#291828;--sage:#b8d8b1;--focus:#ff9989}}
*{box-sizing:border-box}body{margin:0;background:transparent;color:var(--text)}main{width:100%;max-width:760px;margin:0 auto;padding:clamp(16px,4vw,28px);background:var(--bg);border:1px solid var(--line);border-radius:20px;overflow-wrap:anywhere}
.brand{font-size:.95rem;font-weight:750;letter-spacing:.01em}.brand span{color:var(--accent)}h1,h2,p{margin:0}h1{font-size:1.5rem;line-height:1.2;letter-spacing:-.025em;margin-top:12px}h2{font-size:clamp(1.22rem,3.6vw,1.5rem);line-height:1.35;letter-spacing:-.02em;margin:12px 0 14px}p{color:var(--muted)}.intro{font-size:.95rem;margin-top:8px}.progress-label{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;font-size:.875rem;color:var(--muted);margin-top:22px}.track{height:7px;background:var(--line);border-radius:99px;overflow:hidden;margin:8px 0 18px}.fill{height:100%;background:var(--accent);border-radius:99px}.choices{border:0;margin:0;padding:0;min-width:0}.choice{display:flex;gap:12px;align-items:center;border:1px solid var(--line);background:var(--surface);border-radius:12px;padding:12px 14px;margin:8px 0;cursor:pointer;min-height:50px}.choice:has(input:checked){border:2px solid var(--accent);padding:11px 13px;background:var(--accent-soft)}.choice input{width:20px;height:20px;margin:0;accent-color:var(--accent);flex:none}.choice:focus-within{outline:2px solid var(--focus);outline-offset:2px}
.actions{display:flex;gap:8px;flex-wrap:wrap;align-items:center;justify-content:space-between;margin-top:20px}.right{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end}button{border:1px solid var(--line);border-radius:12px;min-height:44px;padding:9px 15px;font:inherit;font-weight:650;background:var(--surface);color:var(--text);cursor:pointer}button.primary{background:var(--button);color:var(--button-text);border-color:var(--button)}button.ghost{background:transparent;border-color:transparent;color:var(--accent)}button:disabled{opacity:.48;cursor:not-allowed}button:focus-visible{outline:3px solid var(--focus);outline-offset:2px}.quiet{font-size:.875rem;margin-top:14px}.status{margin:12px 0;color:var(--accent);font-weight:600}.status:empty{display:none}.review{list-style:none;padding:0;margin:0;display:grid;gap:8px}.review li{display:flex;align-items:center;justify-content:space-between;gap:12px;border:1px solid var(--line);background:var(--surface);border-radius:12px;padding:12px}.review strong{display:block;font-weight:620;font-size:.93rem}.review small{font-size:.9rem;color:var(--muted)}.review button{flex:none;padding:7px 12px}.scores{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:16px 0}.score{padding:14px;background:var(--surface);border:1px solid var(--line);border-radius:14px}.score strong{display:block;font-size:1.75rem;line-height:1.2;margin:6px 0}.score .track{margin:10px 0 6px}.score .sage{background:var(--sage)}.score p{font-size:.85rem}.map{margin:16px 0;padding:14px 14px 10px;border:1px solid var(--line);background:var(--surface);border-radius:14px}.map-title{font-weight:700;font-size:.95rem}.plot{position:relative;height:158px;margin:10px 8px 26px 38px;border-left:2px solid var(--muted);border-bottom:2px solid var(--muted);background:linear-gradient(to right,transparent calc(50% - 1px),var(--line) calc(50% - 1px),var(--line) calc(50% + 1px),transparent calc(50% + 1px)),linear-gradient(to bottom,transparent calc(50% - 1px),var(--line) calc(50% - 1px),var(--line) calc(50% + 1px),transparent calc(50% + 1px))}.plot .dot{position:absolute;width:16px;height:16px;border:3px solid var(--surface);background:var(--accent);box-shadow:0 0 0 2px var(--accent);border-radius:50%;transform:translate(-50%,50%)}.axis{font-size:.75rem;color:var(--muted);position:absolute}.axis.ytop{top:-4px;left:-31px}.axis.ybottom{bottom:-3px;left:-17px}.axis.xzero{bottom:-23px;left:0}.axis.xmax{bottom:-23px;right:0}.axis.xlabel{bottom:-23px;left:50%;transform:translateX(-50%)}.consent{padding:12px 14px;background:var(--surface);border:1px solid var(--line);border-radius:12px;font-size:.9rem;line-height:1.5}
@media(max-width:360px){main{padding:14px}.scores{grid-template-columns:1fr}.actions,.right{width:100%}.right button{flex:1}.review li{align-items:flex-start}.choice{padding:12px 10px}.choice:has(input:checked){padding:11px 9px}}
@media(prefers-reduced-motion:reduce){*{scroll-behavior:auto}}
</style>
</head>
<body>
<main id="quiz" aria-label="Attachment OS quiz">
  <div class="brand"><span>Attachment</span> OS</div>
  <h1>Relationship reflection</h1>
  <p class="intro">Think about how you tend to feel and behave in romantic relationships. There are no right or wrong answers.</p>
  <div id="progress" class="progress-label"></div>
  <div id="progressTrack" class="track" role="progressbar" aria-label="Questionnaire progress" aria-valuemin="0" aria-valuemax="8" aria-valuenow="0"><div id="progressFill" class="fill" style="width:0%"></div></div>
  <div id="screen"></div>
  <p id="status" class="status" role="status" aria-live="polite"></p>
  <p class="quiet">Educational reflection only, not therapy or a diagnosis. No profile is saved.</p>
  <noscript>JavaScript is required for the interactive component. Ask ChatGPT for the text questionnaire instead.</noscript>
</main>
<script>
'use strict';
const QUESTIONS = ${JSON.stringify(QUIZ_QUESTIONS)};
const OPTIONS = ${JSON.stringify(QUIZ_OPTIONS)};
const $ = id => document.getElementById(id);
const screen = $('screen'), status = $('status');
const state = { answers: Array(8).fill(undefined), index: 0, page: 'quiz', editing: false, busy: false, scores: null, source: '', sent: false };
function setStatus(message) { status.textContent = message; }
function processed() { return state.answers.filter(value => value !== undefined).length; }
function total(parity) {
  const scale = state.answers.filter((_, index) => index % 2 === parity);
  return scale.some(value => value === null || value === undefined) ? null : scale.reduce((sum, value) => sum + value, 0);
}
function totals() { return { anxietyTotal: total(0), avoidanceTotal: total(1) }; }
function normalized(value) { return value === null ? null : Math.round(value / 12 * 1000) / 10; }
function label(value) { return value === null ? 'Skipped' : value === undefined ? 'Not answered' : OPTIONS[value]; }
function progress() {
  $('progress').textContent = state.page === 'quiz' ? 'Question ' + (state.index + 1) + ' of 8 · ' + processed() + ' completed' : processed() + ' of 8 completed';
  $('progressTrack').setAttribute('aria-valuenow', String(processed()));
  $('progressFill').style.width = (processed() / 8 * 100) + '%';
}
function button(action, text, className = '', disabled = false) {
  return '<button type="button" data-action="' + action + '" class="' + className + '"' + (disabled ? ' disabled' : '') + '>' + text + '</button>';
}
function scoreCard(title, value, color) {
  return '<div class="score"><div>' + title + '</div><strong>' + (value === null ? 'Incomplete' : Math.round(value) + ' / 100') + '</strong>' +
    (value === null ? '<p>A skipped item means this scale cannot be scored.</p>' : '<div class="track" aria-hidden="true"><div class="fill '+color+'" style="width:'+value+'%"></div></div><p>Normalized responses, not a percentile.</p>') + '</div>';
}
function scoreMap(a, v) {
  if (a === null || v === null) return '<p class="quiet">Both complete scales are needed to show the attachment map. No attachment category is assigned.</p>';
  // Dot coordinates use the normalized scores; origin is bottom-left.
  return '<div class="map"><div class="map-title">Attachment map · Anxiety (vertical)</div><div class="plot" role="img" aria-label="Attachment anxiety '+Math.round(a)+' out of 100; attachment avoidance '+Math.round(v)+' out of 100"><span class="axis ytop">100</span><span class="axis ybottom">0</span><span class="axis xzero">0</span><span class="axis xmax">100</span><span class="axis xlabel">Avoidance</span><span class="dot" style="left:'+v+'%;bottom:'+a+'%"></span></div></div>';
}
function render(focus = true) {
  progress();
  if (state.page === 'quiz') {
    const q = state.index, selected = state.answers[q];
    screen.innerHTML = '<h2 id="step-title" tabindex="-1">' + QUESTIONS[q] + '</h2><fieldset class="choices" aria-labelledby="step-title">' +
      OPTIONS.map((option, i) => '<label class="choice"><input type="radio" name="answer" value="' + i + '"' + (i === selected ? ' checked' : '') + '><span>' + option + '</span></label>').join('') +
      '</fieldset>' + (selected === null ? '<p class="quiet">This question is currently skipped. Choose an answer to change it.</p>' : '') +
      '<div class="actions">' + button('back',state.editing?'Review':'Back','',q===0&&!state.editing) + '<div class="right">' + button('skip','Skip','ghost') + '<button type="button" id="next" class="primary" data-action="next"' + (selected === undefined||selected === null?' disabled':'') + '>' + (q === 7 || state.editing ? 'Review answers' : 'Next') + '</button></div></div>';
  } else if (state.page === 'review') {
    screen.innerHTML = '<h2 id="step-title" tabindex="-1">Review your answers</h2><p>Change any answer before calculating your results. Skipped items remain unscored.</p><ol class="review">' +
      QUESTIONS.map((question,i)=>'<li><div><strong>'+(i+1)+'. '+question+'</strong><small>'+label(state.answers[i])+'</small></div><button type="button" data-action="edit" data-index="'+i+'" aria-label="Edit question '+(i+1)+'">Edit</button></li>').join('') +
      '</ol><div class="actions">'+button('restart','Restart quiz','ghost',state.busy)+button('score',state.busy?'Calculating…':'Calculate results','primary',state.busy||processed()!==8)+'</div><p class="quiet">Calculating results sends only the two questionnaire totals to Attachment OS, not individual answers.</p>';
  } else {
    const {anxiety:a,avoidance:v}=state.scores;
    screen.innerHTML = '<h2 id="step-title" tabindex="-1">Your attachment reflection</h2><p>'+(state.source==='local'?'Calculated locally in the quiz because the scoring service could not be confirmed.':'Scores calculated from the eight self-reported responses.')+'</p><div class="scores">'+scoreCard('Attachment anxiety',a,'')+scoreCard('Attachment avoidance',v,'sage')+'</div>'+scoreMap(a,v)+
      '<p class="quiet">Scores describe responses, not diagnoses, probabilities or validated clinical measures.</p><p class="consent">Continue to the personalized report to share your selected answers (including skips) and scores with this ChatGPT conversation. ChatGPT conversation history is separate. Saving a profile is a separate optional step.</p><div class="actions">'+button('review','Review answers','ghost',state.busy)+button('report',state.sent?'Report requested':state.busy?'Requesting…':'Continue to personalized report','primary',state.busy||state.sent)+'</div>';
  }
  if (focus) $('step-title')?.focus();
  reportSize();
}
function advance() {
  if (state.editing || state.index === 7) { state.page = 'review'; state.editing = false; }
  else state.index++;
  setStatus(''); render();
}
function reset() {
  Object.assign(state,{answers:Array(8).fill(undefined),index:0,page:'quiz',editing:false,busy:false,scores:null,source:'',sent:false});
  setStatus('');render();
}
screen.addEventListener('change', event => {
  if (state.busy || state.page!=='quiz' || event.target.name!=='answer') return;
  const value=Number(event.target.value);
  if (!Number.isInteger(value)||value<0||value>3) return;
  state.answers[state.index]=value; $('next').disabled=false; progress(); setStatus('');
});
// The bridge follows MCP Apps JSON-RPC with ChatGPT's older API as a fallback
// only if initialization fails. No sensitive information is sent on mount.
let rpcId=0, hostOrigin, bridgeMode='none', lastSize='';
const pending=new Map();
function notify(method,params) {
  window.parent.postMessage({jsonrpc:'2.0',method,params}, hostOrigin&&hostOrigin!=='null'?hostOrigin:'*');
}
function rpc(method,params,timeout=15000) {
  return new Promise((resolve,reject)=>{
    if(window.parent===window) { reject(new Error('No host'));return; }
    const id=++rpcId;
    const timer=setTimeout(()=>{pending.delete(id);reject(new Error('Host did not confirm the request'));},timeout);
    pending.set(id,{resolve,reject,timer,method});
    window.parent.postMessage({jsonrpc:'2.0',id,method,params},hostOrigin&&hostOrigin!=='null'?hostOrigin:'*');
  });
}
window.addEventListener('message',event=>{
  if(event.source!==window.parent || (hostOrigin!==undefined && event.origin!==hostOrigin)) return;
  const m=event.data;
  if(!m || m.jsonrpc!=='2.0')return;
  if(m.method==='ui/resource-teardown'&&Number.isInteger(m.id)) {
    // Nothing to persist; stop holding any responses when the host tears down.
    reset();window.parent.postMessage({jsonrpc:'2.0',id:m.id,result:{}},hostOrigin&&hostOrigin!=='null'?hostOrigin:'*');return;
  }
  if(!Number.isInteger(m.id)||!pending.has(m.id))return;
  const p=pending.get(m.id);pending.delete(m.id);clearTimeout(p.timer);
  if(m.error){p.reject(new Error('Host rejected the request'));return;}
  if(!Object.prototype.hasOwnProperty.call(m,'result')){p.reject(new Error('Invalid host response'));return;}
  if(p.method==='ui/initialize')hostOrigin=event.origin;
  p.resolve(m.result);
});
const bridgeReady=(async()=>{
  try {
    await rpc('ui/initialize',{appInfo:{name:'attachment-os-quiz',version:'1.0.0'},appCapabilities:{},protocolVersion:'2026-01-26'},6000);
    bridgeMode='mcp';notify('ui/notifications/initialized',{});reportSize();
  } catch {
    if(typeof window.openai?.callTool==='function'||typeof window.openai?.sendFollowUpMessage==='function')bridgeMode='legacy';
  }
  return bridgeMode;
})();
function reportSize() {
  const body=$('quiz');if(!body||bridgeMode==='none')return;
  const box=body.getBoundingClientRect(),height=Math.ceil(box.height),width=Math.ceil(box.width);
  const key=width+'x'+height;if(key===lastSize)return;lastSize=key;
  if(bridgeMode==='mcp')notify('ui/notifications/size-changed',{width,height});
  else if(typeof window.openai?.notifyIntrinsicHeight==='function')window.openai.notifyIntrinsicHeight(height);
}
if(typeof ResizeObserver!=='undefined')new ResizeObserver(reportSize).observe($('quiz'));
async function score() {
  if(state.busy||processed()!==8)return;
  state.busy=true;setStatus('');render(false);
  const args=totals();
  const local={anxiety:normalized(args.anxietyTotal),avoidance:normalized(args.avoidanceTotal)};
  try{
    const mode=await bridgeReady;
    const response=mode==='mcp'?await rpc('tools/call',{name:'score_attachment_reflection',arguments:args}):mode==='legacy'&&typeof window.openai?.callTool==='function'?await window.openai.callTool('score_attachment_reflection',args):null;
    const s=response?.structuredContent;
    // Reject unexpected, incomplete, nonnumeric or mismatched values.
    if(response?.isError||!s||s.scaleMaximum!==100||s.anxiety!==local.anxiety||s.avoidance!==local.avoidance)throw new Error('Score was not confirmed');
    state.scores=local;state.source='server';
  }catch{
    state.scores=local;state.source='local';
  }
  state.busy=false;state.page='result';state.sent=false;render();
}
async function report() {
  if(state.busy||state.sent||!state.scores)return;
  state.busy=true;setStatus('');render(false);
  // User explicitly chose the report; only these fixed answers and totals
  // become a new chat message. No profile operation is called here.
  const details=QUESTIONS.map((q,i)=>(i+1)+'. '+q+' — '+label(state.answers[i])).join('\n');
  const summary='I completed the Attachment OS questionnaire and choose to share these answers for my personalized report.\n'+details+'\nAttachment anxiety: '+(state.scores.anxiety??'incomplete')+'; avoidance: '+(state.scores.avoidance??'incomplete')+' (out of 100, '+(state.source==='server'?'server-scored':'calculated locally')+'). Please continue with relevant follow-up questions to refine the interpretation, then create my report and 30-day plan. Keep the original scores unchanged, do not categorize an incomplete scale, and do not save anything unless I explicitly approve.';
  try{
    const mode=await bridgeReady;
    if(mode==='mcp') {
      const r=await rpc('ui/message',{role:'user',content:[{type:'text',text:summary}]});
      if(r?.isError||r?.success===false)throw new Error('Report request declined');
    }else if(mode==='legacy'&&typeof window.openai?.sendFollowUpMessage==='function') {
      await window.openai.sendFollowUpMessage({prompt:summary});
    }else throw new Error('No chat bridge');
    state.sent=true;setStatus('Report requested in ChatGPT. Continue the conversation there.');
  }catch{
    setStatus('The report request could not be confirmed. Check the chat before retrying, or ask ChatGPT for the text questionnaire.');
  }finally{state.busy=false;render(false);}
}
screen.addEventListener('click',event=>{
  const b=event.target.closest('button[data-action]');
  if(!b||b.disabled||state.busy)return;
  switch(b.dataset.action){
    case 'back':
      if(state.editing){state.page='review';state.editing=false;}
      else state.index=Math.max(0,state.index-1);
      setStatus('');render();break;
    case 'next':
      if(state.answers[state.index]!==undefined&&state.answers[state.index]!==null)advance();break;
    case 'skip':state.answers[state.index]=null;advance();break;
    case 'edit':state.index=Number(b.dataset.index);state.page='quiz';state.editing=true;setStatus('');render();break;
    case 'review':state.page='review';state.scores=null;state.sent=false;setStatus('');render();break;
    case 'restart':reset();break;
    case 'score':void score();break;
    case 'report':void report();break;
  }
});
render(false);
</script>
</body></html>`;
