import {createRemoteJWKSet,jwtVerify} from 'jose';
import policy from './google-access.json' with {type:'json'};
const deny = () => new Response('Accés restringit', {status:403,headers:{'Cache-Control':'private, no-store'}});
const keys = new Map();
function remote(issuer) {
  if (!keys.has(issuer)) keys.set(issuer,createRemoteJWKSet(new URL(issuer+'/cdn-cgi/access/certs')));
  return keys.get(issuer);
}
export function handler(getKeys=remote) {
  return async (request,env)=>{
    try{
      const {ACCESS_TEAM:team,ACCESS_AUD:audience}=env;
      const token=request.headers.get('Cf-Access-Jwt-Assertion');
      if(!['GET','HEAD'].includes(request.method)||!token||!audience||!team||!/^[a-z0-9-]+$/.test(team))return deny();
      const issuer='https://'+team+'.cloudflareaccess.com';
      const {payload}=await jwtVerify(token,getKeys(issuer),{issuer,audience,algorithms:['RS256'],requiredClaims:['exp','iat','sub','email']});
      if(payload.type!=='app'||payload.email_verified===false||!policy.allowed_emails.includes(payload.email.toLowerCase()))return deny();
      const response=await env.ASSETS.fetch(request);
      const headers=new Headers(response.headers);
      headers.set('Cache-Control','private, no-store');
      headers.set('X-Robots-Tag','noindex, nofollow');
      headers.set('X-Content-Type-Options','nosniff');
      return new Response(response.body,{status:response.status,headers});
    }catch{return deny()}
  };
}
export default {fetch:handler()};
