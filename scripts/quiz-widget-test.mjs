// DOM-level tests of the actual self-contained widget, with a deterministic
// MCP Apps parent. No internet, account, database, analytics or real answers.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { JSDOM } from 'jsdom';
import { QUIZ_HTML, QUIZ_QUESTIONS, QUIZ_OPTIONS } from '../lib/attachment-quiz.ts';

const HOST = 'https://chatgpt.example';
const tick = () => new Promise(resolve => setTimeout(resolve, 0));
const expected = value => value === null ? null : Math.round(value / 12 * 1000) / 10;
async function setup(t, { scoreError = false, reportError = false } = {}) {
  const calls = [];
  const parent = new JSDOM('', { url: HOST }).window;
  const dom = new JSDOM(QUIZ_HTML, {
    runScripts: 'dangerously',
    url: 'https://widget.example',
    beforeParse(child) {
      Object.defineProperty(child, 'parent', { value: parent });
      parent.postMessage = (request, targetOrigin) => {
        calls.push({ ...request, targetOrigin });
        if (!Object.hasOwn(request, 'id')) return;
        const method = request.method;
        let result = {}, error;
        if (method === 'ui/initialize') result = { protocolVersion: '2026-01-26', hostCapabilities: {} };
        else if (method === 'tools/call') {
          assert.equal(request.params.name, 'score_attachment_reflection');
          assert.deepEqual(Object.keys(request.params.arguments).sort(), ['anxietyTotal', 'avoidanceTotal']);
          const { anxietyTotal, avoidanceTotal } = request.params.arguments;
          if (scoreError) error = { code: -32000, message: 'test error' };
          else result = { structuredContent: { anxiety: expected(anxietyTotal), avoidance: expected(avoidanceTotal), scaleMaximum: 100, disclaimer: 'Educational' } };
        } else if (method === 'ui/message') {
          if (reportError) error = { code: -32000, message: 'test error' };
          else result = {};
        } else throw new Error('Unexpected request: ' + method);
        queueMicrotask(() => child.dispatchEvent(new child.MessageEvent('message', {
          source: parent, origin: HOST, data: { jsonrpc: '2.0', id: request.id, ...(error ? { error } : { result }) },
        })));
      };
    },
  });
  t.after(() => { dom.window.close(); parent.close(); });
  const d = dom.window.document;
  const action = name => d.querySelector('button[data-action="' + name + '"]');
  const click = name => { assert.ok(action(name), 'Visible action: ' + name); action(name).click(); };
  const choose = index => {
    const option = d.querySelector('input[name="answer"][value="' + index + '"]');
    assert.ok(option); option.click(); assert.equal(option.checked, true); assert.equal(action('next').disabled, false);
  };
  async function answer(values) {
    const seen=new Set();
    for(let n=0;n<8;n++){
      const i=QUIZ_QUESTIONS.indexOf(d.querySelector('#step-title').textContent);
      assert.ok(i>=0&&!seen.has(i));seen.add(i);
      if(values[i]===null)click('skip');
      else{choose(values[i]);click('next');click('omit')}
    }
    assert.equal(d.querySelector('#step-title').textContent, 'Review your answers');
  }
  await tick();
  return { d, calls, action, click, choose, answer };
}
test('eight clickable questions, no default selection, back, edit, private totals and user-initiated report', async t => {
  const {d,calls,action,click,choose,answer}=await setup(t);
  assert.equal(d.querySelectorAll('input[type=radio]').length,4);
  assert.equal(d.querySelector('input:checked'),null);
  assert.ok(action('next').disabled);
  assert.ok(action('back').disabled);
  assert.deepEqual(calls.map(x=>x.method), ['ui/initialize', 'ui/notifications/initialized', 'ui/notifications/size-changed']);
  assert.equal(calls[1].targetOrigin,HOST);
  choose(2); click('next'); click('omit'); click('back');
  assert.equal(d.querySelector('input:checked').value,'2');
  await answer([2,0,2,1,2,1,1,0]);
  assert.equal(d.querySelectorAll('.review li').length,8);
  assert.equal(d.querySelector('#progressTrack').getAttribute('aria-valuenow'),'8');
  d.querySelector('button[data-index="0"]').click();
  choose(3); click('next'); click('omit');
  d.querySelector('button[data-index="0"]').click();
  choose(2); click('next'); click('omit');
  assert.equal(calls.filter(x=>x.method==='tools/call'||x.method==='ui/message').length,0);
  click('score'); await tick();
  const scoring=calls.find(x=>x.method==='tools/call');
  assert.equal(scoring.targetOrigin, HOST);
  assert.equal(scoring.params.arguments.anxietyTotal,7);
  assert.equal(scoring.params.arguments.avoidanceTotal,2);
  assert.match(d.querySelector('#screen').textContent,/58 \/ 100/);
  assert.match(d.querySelector('#screen').textContent,/17 \/ 100/);
  assert.ok(d.querySelector('.dot'));
  assert.equal(calls.filter(x=>x.method==='ui/message').length,0);
  click('report'); await tick();
  const report=calls.find(x=>x.method==='ui/message');
  assert.equal(report.params.role,'user');
  assert.equal(report.params.content[0].type,'text');
  assert.match(report.params.content[0].text,/I worry that my partner will lose interest in me\. — Often/);
  assert.match(report.params.content[0].text,/Attachment anxiety: 58\.3; avoidance: 16\.7/);
  assert.match(report.params.content[0].text,/do not save anything unless I explicitly approve/);
  assert.ok(action('report').disabled);
  click('report'); await tick();
  assert.equal(calls.filter(x=>x.method==='ui/message').length,1);
  assert.equal(calls.filter(x=>x.method==='tools/call').length,1);
});
test('skip preserves incomplete scale and never substitutes zero',async t=>{
  const {d,calls,click,answer}=await setup(t);
  await answer([2,0,2,1,null,1,1,0]);
  click('score'); await tick();
  const args=calls.find(x=>x.method==='tools/call').params.arguments;
  assert.equal(args.anxietyTotal,null);assert.equal(args.avoidanceTotal,2);
  assert.match(d.querySelector('#screen').textContent,/Incomplete/);
  assert.match(d.querySelector('#screen').textContent,/17 \/ 100/);
  assert.equal(d.querySelector('.dot'),null);
  click('report'); await tick();
  assert.match(calls.find(x=>x.method==='ui/message').params.content[0].text,/Skipped/);
  assert.match(calls.find(x=>x.method==='ui/message').params.content[0].text,/anxiety: incomplete/);
});
test('all-zero answers are scored, not treated as missing; restart clears answers',async t=>{
  const {d,click,answer}=await setup(t);
  await answer(Array(8).fill(0));click('score');await tick();
  assert.equal(d.querySelectorAll('.score strong')[0].textContent,'0 / 100');
  assert.equal(d.querySelectorAll('.score strong')[1].textContent,'0 / 100');
  click('review');click('restart');click('cancel');click('restart');click('discard');
  assert.equal(d.querySelector('input:checked'),null);
  assert.equal(d.querySelector('#progressTrack').getAttribute('aria-valuenow'),'0');
});
test('score error is clearly labeled local; declined report does not claim success',async t=>{
  const {d,calls,action,click,answer}=await setup(t,{scoreError:true,reportError:true});
  await answer(Array(8).fill(3));click('score');await tick();
  assert.match(d.querySelector('#screen').textContent,/Calculated locally/);
  assert.equal(d.querySelectorAll('.score strong')[0].textContent,'100 / 100');
  click('report');await tick();
  assert.match(d.querySelector('#status').textContent,/could not be confirmed/);
  assert.equal(action('report').disabled,false);
  assert.match(calls.find(x=>x.method==='ui/message').params.content[0].text,/calculated locally/);
});
test('static questionnaire and radio labels match the existing skill',()=>{
  assert.equal(QUIZ_QUESTIONS.length,8);
  assert.deepEqual(QUIZ_OPTIONS,['Rarely or never','Sometimes','Often','Almost always']);
  assert.ok(QUIZ_HTML.includes('no right or wrong answers'));
  assert.ok(!/<script[^>]+src=|<link[^>]+href=|navigator.sendBeacon|localStorage|sessionStorage/.test(QUIZ_HTML));
});

test('frequency and context both route to different questions',async t=>{
  async function path(value,option){
    const {d,choose,click}=await setup(t);
    choose(value);click('next');
    const probe=d.querySelector('#step-title').textContent;
    d.querySelectorAll('[data-action=context]')[option].click();
    return [probe,d.querySelector('#step-title').textContent];
  }
  const low=await path(0,0),high=await path(2,0),other=await path(2,1);
  assert.notEqual(low[0],high[0]);
  assert.notEqual(low[1],high[1]);
  assert.notEqual(high[1],other[1]);
});

test('all 30 days, private edits, context sharing and changed-answer invalidation',async t=>{
 const {d,choose,click,calls}=await setup(t);
 const type=(el,value)=>{el.value=value;el.dispatchEvent(new d.defaultView.Event('input',{bubbles:true}))};
 for(let n=0;n<8;n++){choose(2);click('next');click('context')}
 click('score');await tick();
 assert.match(d.querySelector('#manual').value,/clear check-in/);
 type(d.querySelector('#manual'),'private guide');
 click('plan');
 const seen=new Set();
 for(let w=0;w<5;w++){
   d.querySelectorAll('[data-action=week]')[w].click();
   for(const box of d.querySelectorAll('[data-day]')){seen.add(box.dataset.day);box.click()}
 }
 assert.equal(seen.size,30);
 assert.match(d.querySelector('#count').textContent,/30 of 30/);
 type(d.querySelector('textarea'),'private note');
 click('result');assert.equal(d.querySelector('#manual').value,'private guide');
 click('plan');assert.equal(d.querySelector('textarea').value,'private note');
 click('result');assert.equal(calls.filter(c=>c.method==='ui/message').length,0);
 click('report');await tick();
 const msg=calls.find(c=>c.method==='ui/message').params.content[0].text;
 assert.match(msg,/A clear check-in/);assert.doesNotMatch(msg,/private note|private guide/);
 click('review');click('edit');choose(1);click('next');click('omit');click('score');await tick();
 click('plan');assert.match(d.querySelector('#count').textContent,/^0 of 30/);
});

test('personalized chapters and one plan across report and chat',async t=>{
 const {d,choose,click,calls}=await setup(t);
 for(let i=0;i<8;i++){
   const id=QUIZ_QUESTIONS.indexOf(d.querySelector('#step-title').textContent);
   choose([2,0,3,1,2,1,2,0][id]);click('next');
   d.querySelectorAll('[data-action=context]')[[0,1,2,1,0,0,2,2][id]].click()
 }
 click('score');await tick();
 assert.match(d.querySelector('.story').textContent,/Space with a way back/);
 click('nextStory');assert.ok(d.querySelector('.story .dot'));
 click('nextStory');assert.equal(d.querySelectorAll('.signal').length,8);
 click('nextStory');assert.match(d.querySelector('.story').textContent,/dinner/);
 click('nextStory');click('plan');d.querySelector('[data-day]').click();click('result');
 assert.match(d.querySelector('#screen').textContent,/1 of 30/);
 click('report');await tick();
 assert.match(calls.find(c=>c.method==='ui/message').params.content[0].text,/only tracker/);
});
test('browser speech requires an explicit start and a confirmed option',t=>{
 let runs=0;
 const dom=new JSDOM(QUIZ_HTML,{runScripts:'dangerously',beforeParse(w){
 w.SpeechRecognition=class{abort(){} start(){runs++;this.onresult({results:[[{transcript:'Often'}]]})}};
 }});
 t.after(()=>dom.window.close());const d=dom.window.document;
 const tap=text=>Array.from(d.querySelectorAll('button')).find(b=>b.textContent===text).click();
 assert.equal(runs,0);tap('Speak one answer');assert.equal(runs,1);
 assert.equal(d.querySelector('input:checked'),null);
 tap('Confirm “Often”');assert.match(d.querySelector('#progress').textContent,/follow-up/);
});

test('progress share sends only a snapshot after an explicit click',async t=>{
 const {d,click,answer,calls}=await setup(t);
 await answer(Array(8).fill(2));click('score');await tick();click('plan');
 d.querySelector('[data-day]').click();
 assert.equal(calls.filter(c=>c.method==='ui/message').length,0);
 click('snapshot');await tick();
 const msg=calls.find(c=>c.method==='ui/message').params.content[0].text;
 assert.match(msg,/Completed days: 1\./);assert.doesNotMatch(msg,/anxiety|avoidance|Often|recovery code/i);
});

test('safety pause hides responses, preserves choices and sends no data',async t=>{
  const {d,choose,calls}=await setup(t);
  assert.match(d.querySelector('.intro').textContent,/Ages 13\+.*fictional/);
  choose(1);
  const safety=d.querySelector('#safety');
  assert.match(safety.textContent,/trusted adult/);
  assert.match(safety.textContent,/under 13/);
  safety.open=true;await tick();
  assert.equal(d.querySelector('#activity').hidden,true);
  safety.open=false;await tick();
  assert.equal(d.querySelector('#activity').hidden,false);
  assert.equal(d.querySelector('input:checked').value,'1');
  assert.ok(!calls.some(c=>['ui/message','tools/call'].includes(c.method)));
});

test('pausing browser speech aborts capture and ignores late transcripts',async t=>{
  let active,stopped=false;
  const dom=new JSDOM(QUIZ_HTML,{runScripts:'dangerously',beforeParse(w){
    w.SpeechRecognition=class{start(){active=this} abort(){stopped=true}};
  }});
  t.after(()=>dom.window.close());
  const d=dom.window.document;
  Array.from(d.querySelectorAll('button')).find(b=>b.textContent==='Speak one answer').click();
  d.querySelector('#safety').open=true;await tick();
  assert.ok(stopped);
  active.onresult({results:[[{transcript:'Often'}]]});
  d.querySelector('#safety').open=false;await tick();
  assert.doesNotMatch(d.querySelector('#speech').textContent,/Confirm “Often”/);
  assert.equal(d.querySelector('input:checked'),null);
});
