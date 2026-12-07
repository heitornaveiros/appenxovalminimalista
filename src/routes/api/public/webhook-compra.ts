import {createFileRoute} from '@tanstack/react-router';
import {webhookAuthorized} from '@/lib/webhook-auth';
import {aplicarEvento,mapearPayload,type EstadoComprador} from '@/lib/webhook';

// As colunas acesso_* e a tabela transacoes_webhook vêm da migração pedida ao Lovable;
// até os tipos serem regenerados, o acesso a elas passa por um cliente sem tipos.
export const Route=createFileRoute('/api/public/webhook-compra')({server:{handlers:{POST:async({request})=>{
 const secret=process.env['WEBHOOK_SECRET'];
 if(!webhookAuthorized(secret,request.headers.get('x-webhook-secret')))return Response.json({error:'unauthorized'},{status:401});
 let ev;try{ev=mapearPayload(await request.json());}catch{return Response.json({error:'payload inválido'},{status:400});}
 const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
 // eslint-disable-next-line @typescript-eslint/no-explicit-any
 const db=supabaseAdmin as any;
 // Idempotência: a chave primária de transacoes_webhook recusa o mesmo evento duas vezes.
 const {error:dup}=await db.from('transacoes_webhook').insert({transacao_id:ev.transacao_id,email:ev.email,evento:ev.evento});
 if(dup){if(dup.code==='23505')return Response.json({ok:true,duplicado:true});console.error(dup);return Response.json({error:'erro interno'},{status:500});}
 const desfazer=()=>db.from('transacoes_webhook').delete().eq('transacao_id',ev.transacao_id);
 const {data:atual,error}=await db.from('compradores').select('status,produtos,nome,acesso_iniciado_em,acesso_expira_em').eq('email',ev.email).maybeSingle();
 if(error){console.error(error);await desfazer();return Response.json({error:'erro interno'},{status:500});}
 const next=aplicarEvento(atual?(atual as EstadoComprador):null,ev);
 const {error:e2}=await db.from('compradores').upsert({email:ev.email,nome:ev.nome||atual?.nome||'',...next},{onConflict:'email'});
 // Se a gravação falhar, libera o transacao_id para a plataforma poder reenviar.
 if(e2){console.error(e2);await desfazer();return Response.json({error:'erro interno'},{status:500});}
 return Response.json({ok:true});
}}}});
