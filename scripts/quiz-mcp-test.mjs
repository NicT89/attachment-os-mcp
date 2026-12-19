// Stateless contract tests against either a fresh built server (default)
// or an explicitly provided local/staging base URL. Never touches the DB.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { readFileSync } from 'node:fs';
import { once } from 'node:events';

const version=JSON.parse(readFileSync(new URL('../package.json',import.meta.url))).version;
let child, base=process.argv[2], id=0, sessionId, protocolVersion;
async function rpc(method,params){
  const headers={'content-type':'application/json',accept:'application/json, text/event-stream'};
  if(sessionId)headers['mcp-session-id']=sessionId;
  if(protocolVersion)headers['mcp-protocol-version']=protocolVersion;
  const r=await fetch(base+'/api/mcp',{method:'POST',headers,body:JSON.stringify({jsonrpc:'2.0',id:++id,method,params})});
  sessionId=r.headers.get('mcp-session-id')||sessionId;
  assert.equal(r.ok,true,method+' HTTP '+r.status);
  const text=await r.text();
  const data=text.split('\n').filter(line=>line.startsWith('data:')).map(line=>line.slice(5)).pop()||text;
  return JSON.parse(data);
}
const checks=[];
function check(name,condition){assert.ok(condition,name);checks.push(name);console.log('PASS  '+name);}
try{
  if(!base){
    const probe=createServer();probe.listen(0,'127.0.0.1');await once(probe,'listening');
    const port=probe.address().port;await new Promise(resolve=>probe.close(resolve));
    base='http://127.0.0.1:'+port;
    const env={...process.env,APP_URL:base,NEXT_TELEMETRY_DISABLED:'1'};
    delete env.DATABASE_URL;delete env.DATABASE_URL_UNPOOLED;
    child=spawn(process.execPath,['node_modules/next/dist/bin/next','start','-H','127.0.0.1','-p',String(port)],{env,stdio:['ignore','ignore','inherit']});
    let ready=false;
    for(let i=0;i<80;i++){
      if(child.exitCode!==null)throw Error('Next server exited');
      try{const response=await fetch(base);if(response.ok){ready=true;break;}}catch{}
      await new Promise(resolve=>setTimeout(resolve,250));
    }
    assert.ok(ready,'Built Next server becomes ready');
  }
  base=base.replace(/\/$/,'');
  const init=await rpc('initialize',{protocolVersion:'2025-06-18',capabilities:{},clientInfo:{name:'quiz-contract-test',version:'1'}});
  protocolVersion=init.result?.protocolVersion;
  check('server version '+version,init.result?.serverInfo?.version===version);
  const list=(await rpc('tools/list',{})).result?.tools;
  check('all seven tools and output schemas are discoverable',list?.length===7&&list.every(x=>x.outputSchema));
  check('every tool declares readOnlyHint, destructiveHint and openWorldHint as booleans',list.every(x=>['readOnlyHint','destructiveHint','openWorldHint'].every(k=>typeof x.annotations?.[k]==='boolean')));
  const quiz=list.find(t=>t.name==='open_attachment_quiz'),score=list.find(t=>t.name==='score_attachment_reflection');
  const uri=quiz?._meta?.ui?.resourceUri;
  check('quiz advertises the UI resource and read-only annotation',uri?.startsWith('ui://')&&quiz.annotations?.readOnlyHint===true);
  check('existing score tool is accessible to the component',score?._meta?.ui?.visibility?.includes('app')&&score?._meta?.['openai/widgetAccessible']===true);
  const resources=(await rpc('resources/list',{})).result?.resources;
  check('resources/list advertises the quiz HTML',resources?.some(x=>x.uri===uri&&x.mimeType==='text/html;profile=mcp-app'));
  const resource=(await rpc('resources/read',{uri})).result?.contents?.[0];
  check('UI resource reads correctly',resource?.uri===uri&&resource?.mimeType==='text/html;profile=mcp-app'&&resource.text?.includes('Open my 30-day plan')&&resource.text.includes('Share answers with ChatGPT'));
  check('UI connects only to its first-party origin',resource?._meta?.ui?.csp?.connectDomains?.join()===new URL(base).origin&&resource?._meta?.ui?.csp?.resourceDomains?.length===0&&resource?._meta?.ui?.domain===new URL(base).origin);
  const opened=(await rpc('tools/call',{name:'open_attachment_quiz',arguments:{}})).result;
  check('start returns eight questions, four options, and skip without sign-in',!opened?.isError&&opened?.structuredContent?.questions?.length===8&&opened?.structuredContent?.options?.length===4&&opened?.structuredContent?.canSkip===true);
  check('quiz response contains no keys or personal data',Object.keys(opened.structuredContent).sort().join() === 'canSkip,notice,options,questions');
  const run=async args=>(await rpc('tools/call',{name:'score_attachment_reflection',arguments:args}));
  check('age guidance and privacy available without the widget', opened.structuredContent.notice.includes('13 and up') && opened.structuredContent.notice.includes('identifying details'));
  check('safety controls in the served widget',resource.text.includes('Pause for safety and privacy')&&resource.text.includes('practice alone'));
  const privacy=await (await fetch(base+'/privacy')).text();
  check('policy covers sharing, expiry, speech and deletion',['45 days','Share completed days','speech provider','Remove saved plan','under 13'].every(x=>privacy.includes(x)));
  const demo=(await run({anxietyTotal:6,avoidanceTotal:9})).result.structuredContent;
  check('marketplace example scores 50 and 75',demo.anxiety===50&&demo.avoidance===75);
  const example=(await run({anxietyTotal:7,avoidanceTotal:2})).result?.structuredContent;
  check('example scores 58.3 and 16.7',example?.anxiety===58.3&&example?.avoidance===16.7&&example?.scaleMaximum===100);
  const incomplete=(await run({anxietyTotal:null,avoidanceTotal:0})).result?.structuredContent;
  check('incomplete scale stays null; zero remains zero',incomplete?.anxiety===null&&incomplete?.avoidance===0);
  const max=(await run({anxietyTotal:12,avoidanceTotal:12})).result?.structuredContent;
  check('maximum totals normalize to 100',max?.anxiety===100&&max?.avoidance===100);
  const invalid=await run({anxietyTotal:13,avoidanceTotal:2});
  check('invalid totals rejected',invalid.error||invalid.result?.isError);
  const raw=await run({anxietyTotal:7,avoidanceTotal:2,answers:[2,0,2,1,2,1,1,0]});
  check('scoring rejects raw-answer input',raw.error||raw.result?.isError);
  console.log('ALL PASSED ('+checks.length+' checks)');
}finally{
  if(child&&child.exitCode===null){child.kill('SIGTERM');await once(child,'exit');}
}
