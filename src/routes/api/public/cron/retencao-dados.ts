import {createFileRoute} from '@tanstack/react-router';
import {authenticateCronRequest} from '@/integrations/supabase/cron-auth';
import {executarRetencao} from '@/lib/retencao';

// Chamada uma vez por dia pelo agendador do Lovable, com Authorization: Bearer LOVABLE_CRON_SECRET.
// Apaga as contas expiradas há mais de 90 dias. A resposta e os logs trazem só contagens, nunca e-mails.
export const Route=createFileRoute('/api/public/cron/retencao-dados')({server:{handlers:{POST:async({request})=>{
 const negado=await authenticateCronRequest(request);
 if(negado)return negado;
 const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
 const {isAdminEmail}=await import('@/lib/access.server');
 try{
  const resultado=await executarRetencao({
   listarExpirados:async corte=>{
    const {data,error}=await supabaseAdmin.from('compradores').select('email,acesso_expira_em').lt('acesso_expira_em',corte.toISOString()).limit(1000);
    if(error)throw error;
    return data;
   },
   listarUsuarios:async pagina=>{
    const {data,error}=await supabaseAdmin.auth.admin.listUsers({page:pagina,perPage:1000});
    if(error)throw error;
    return data.users.map(u=>({id:u.id,email:u.email}));
   },
   apagarUsuario:async id=>{
    const {error}=await supabaseAdmin.auth.admin.deleteUser(id);
    if(error)throw error;
   },
   isAdmin:isAdminEmail,
  });
  console.info('retencao-dados',resultado);
  return Response.json({ok:resultado.erros===0,...resultado},{status:resultado.erros===0?200:500});
 }catch(e){
  console.error('retencao-dados falhou',e instanceof Error?e.message:e);
  return Response.json({ok:false,error:'erro interno'},{status:500});
 }
}}}});
