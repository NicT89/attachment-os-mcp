// Run only against localhost backed by a disposable Neon branch.
import assert from 'node:assert/strict';
import {neon} from '@neondatabase/serverless';
import {createHash} from 'node:crypto';
const base='http://localhost:3124';
assert.equal(process.env.ALLOW_STAGING_DB_TESTS,'1');
assert.ok(process.env.NEON_BRANCH_ID && process.env.NEON_BRANCH_ID!== 'br-long-frog-bbzgu2ji');
const sql=neon(process.env.DATABASE_URL);
async function req(input,status=200,origin=base){
 const res=await fetch(base+'/api/plan',{method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify(input)});
 assert.equal(res.status,status);
 if(status!==403)assert.match(res.headers.get('cache-control'),/no-store/);
 return status<300?res.json():null;
}
const payload={action:'create',practices:[2,9],completed:0};
await req(payload,400);
payload.consent=true;
await req({...payload,notes:'no'},400);
await req(payload,403,'https://example.invalid');
const {code}=await req(payload,201,'https://mcp-endpoint-example.web-sandbox.oaiusercontent.com');
const other=await req({...payload,practices:[]},201);
await req({action:'read',code:'x'.repeat(43)},404);
await req({action:'mark',code,day:30,checked:true},400);
await Promise.all([0,29].map(day=>req({action:'mark',code,day,checked:true})));
assert.deepEqual(await req({action:'read',code}),{practices:[2,9],completed:1+(1<<29)});
assert.equal((await req({action:'read',code:other.code})).completed,0);
assert.equal((await req({action:'mark',code,day:0,checked:false})).completed,1<<29);
await req({action:'delete',code},400);
await req({action:'delete',code,confirmed:true});
await req({action:'read',code},404);
const hash=createHash('sha256').update(other.code).digest('hex');
await sql`update practice_plans set expires_at=now()-interval '1 minute' where key_hash=${hash}`;
await req({action:'read',code:other.code},404);
await req({action:'mark',code:other.code,day:2,checked:true},404);
await req({action:'delete',code:other.code,confirmed:true});
console.log('ALL PASSED plan consent, minimization, isolation, concurrent changes, removal and expiration');
