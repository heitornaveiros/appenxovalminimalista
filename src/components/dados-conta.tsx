import {useNavigate} from '@tanstack/react-router';
import {useQueryClient} from '@tanstack/react-query';
import {useState} from 'react';
import {toast} from 'sonner';
import {Button} from '@/components/ui/button';
import {supabase} from '@/integrations/supabase/client';
import {deleteMyAccount,exportMyData} from '@/lib/workspace.functions';

/** "Exportar meus dados" e "Excluir minha conta e dados". Funciona com ou sem acesso ativo (LGPD). */
export function DadosConta(){
 const qc=useQueryClient();const navigate=useNavigate();const [busy,setBusy]=useState<'export'|'delete'|null>(null);
 async function exportar(){
  setBusy('export');
  try{
   const dados=await exportMyData();
   const url=URL.createObjectURL(new Blob([JSON.stringify(dados,null,2)],{type:'application/json'}));
   const a=document.createElement('a');a.href=url;a.download='meus-dados-enxoval-minimalista.json';a.click();URL.revokeObjectURL(url);
  }catch(err){toast.error(err instanceof Error?err.message:'Não foi possível exportar seus dados.');}
  finally{setBusy(null);}
 }
 async function excluir(){
  if(window.prompt('Isto apaga sua conta e todos os seus dados, sem volta. Digite EXCLUIR para confirmar.')!=='EXCLUIR')return;
  setBusy('delete');
  try{await deleteMyAccount({data:{confirmation:'EXCLUIR'}});qc.clear();await supabase.auth.signOut();toast.success('Sua conta e seus dados foram excluídos.');navigate({to:'/'});}
  catch{toast.error('Não foi possível excluir sua conta. Tente novamente.');setBusy(null);}
 }
 return <div className="flex flex-wrap gap-2">
  <Button variant="outline" onClick={exportar} disabled={busy!==null}>{busy==='export'?'Preparando...':'Exportar meus dados'}</Button>
  <Button variant="ghost" onClick={excluir} disabled={busy!==null}>{busy==='delete'?'Excluindo...':'Excluir minha conta e dados'}</Button>
 </div>;
}
