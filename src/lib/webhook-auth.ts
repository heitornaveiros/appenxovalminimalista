import {timingSafeEqual} from 'node:crypto';
export function webhookAuthorized(secret:string|undefined,provided:string|null){
 if(!secret||!provided)return false;
 const a=Buffer.from(secret),b=Buffer.from(provided);
 return a.length===b.length&&timingSafeEqual(a,b);
}