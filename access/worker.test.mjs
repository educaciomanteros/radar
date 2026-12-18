import {generateKeyPair,SignJWT} from 'jose';
import {handler} from './worker.mjs';
import assert from 'node:assert/strict';
import test from 'node:test';
import policy from './google-access.json' with {type:'json'};
const {privateKey,publicKey}=await generateKeyPair('RS256');
const run=handler(()=>publicKey);
const env={ACCESS_TEAM:'test',ACCESS_AUD:'radar',ASSETS:{fetch:async()=>new Response('private')}};
const token=(extra={},key=privateKey)=>new SignJWT({type:'app',email:policy.allowed_emails[0],iss:'https://test.cloudflareaccess.com',aud:['radar'],sub:'test',exp:Math.floor(Date.now()/1000)+120,...extra}).setProtectedHeader({alg:'RS256'}).setIssuedAt().sign(key);
const req=(value,path='/',method='GET')=>new Request('https://example.org'+path,{method,headers:value?{'Cf-Access-Jwt-Assertion':value}:{}});
test('Sense accés directe als fitxers',async()=>{
 for(const path of ['/','/economia/data.json','/matriu/','/app.js','/universitats/data.json'])assert.equal((await run(req(null,path),env)).status,403);
});
test('Denegació per defecte, signatura, origen, aplicació, correu i caducitat',async()=>{
 for(const value of ['invalid',await token({},(await generateKeyPair('RS256')).privateKey),...await Promise.all([{email:'other@example.org'},{aud:'wrong'},{iss:'https://example.org'},{exp:1},{email_verified:false},{type:'org'}].map(e=>token(e)))])assert.equal((await run(req(value),env)).status,403);
 assert.equal((await run(req(await token()),{})).status,403);
 assert.equal((await run(req(await token(),'/','POST'),env)).status,403);
});
test('Tres comptes autoritzats i resposta sense memòria cau',async()=>{
 assert.equal(policy.allowed_emails.length,3);
 for(const email of policy.allowed_emails){
 const res=await run(req(await token({email})),env);assert.equal(res.status,200);assert.equal(await res.text(),'private');assert.match(res.headers.get('Cache-Control'),/no-store/);
 }
});
