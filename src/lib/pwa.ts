export async function registerOffline(){
 if(!('serviceWorker' in navigator))return;
 const h=window.location.hostname.toLowerCase();
 const preview= /\.(lovable\.app|gpt-eng\.com|gptengineer\.run)$/.test(h)&&(/^(?:id-preview|preview)(?:-[a-z0-9]+)?--.+$/.test(h.split('.')[0]??'')||/^project--.+-dev\./.test(h));
 const blocked=!import.meta.env.PROD||window.self!==window.top||preview||/(^|\.)lovableproject(?:-dev)?\.com$/.test(h)||/(^|\.)beta\.lovable\.dev$/.test(h)||new URLSearchParams(window.location.search).get('sw')==='off';
 if(blocked){const regs=await navigator.serviceWorker.getRegistrations();await Promise.all(regs.filter(r=>[r.active,r.waiting,r.installing].some(w=>w&&new URL(w.scriptURL).pathname==='/sw.js')).map(r=>r.unregister()));return;}
 const {registerSW}=await import('virtual:pwa-register');
 registerSW({immediate:true,onRegisteredSW:(_url,registration)=>{if(!registration||location.pathname.startsWith('/admin')||location.pathname.startsWith('/api')||location.pathname.startsWith('/~oauth'))return;void caches.open(`workbox-runtime-${registration.scope}`).then(async cache=>{if(!await cache.match(location.pathname))await cache.add(location.pathname);}).catch(()=>{});}});
}
