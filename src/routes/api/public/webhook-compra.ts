import {createFileRoute} from '@tanstack/react-router';
import {timingSafeEqual} from 'crypto';
import {aplicarEvento,mapearPayload,type StatusComprador} from '@/lib/webhook';

export const Route=createFileRoute('/api/public/webhook-compra')({server:{handlers:{POST:async({request})=>{
 const secret=process.env['WEBHOOK_SECRET'];const got=Buffer.from(request.headers.get('x-webhook-secret')??'');const exp=Buffer.from(secret??'');
 if(!secret||got.length!==exp.length||!timingSafeEqual(got,exp))return Response.json({error:'unauthorized'},{status:401});
 let ev;try{ev=mapearPayload(await request.json());}catch{return Response.json({error:'payload inválido'},{status:400});}
 const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
 const {data:atual,error}=await supabaseAdmin.from('compradores').select('status,produtos,nome').eq('email',ev.email).maybeSingle();
 if(error){console.error(error);return Response.json({error:'erro interno'},{status:500});}
 const next=aplicarEvento(atual?{status:atual.status as StatusComprador,produtos:atual.produtos}:null,ev);
 const {error:e2}=await supabaseAdmin.from('compradores').upsert({email:ev.email,nome:ev.nome||atual?.nome||'',...next},{onConflict:'email'});
 if(e2){console.error(e2);return Response.json({error:'erro interno'},{status:500});}
 return Response.json({ok:true});
}}}});
