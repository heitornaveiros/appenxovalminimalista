export const DURACAO_ACESSO_DIAS=365;
export const DIA_MS=86_400_000;
export type CompradorAcesso={status:string;produtos:string[];acesso_expira_em?:string|null};
/** Acesso integral somente com status ativo, produto principal E acesso_expira_em > agora. */
export function hasPrincipal(free:boolean,buyer:CompradorAcesso|null,agora:Date=new Date()){
 if(free)return true;
 if(!buyer||buyer.status!=='ativo'||!buyer.produtos.includes('principal')||!buyer.acesso_expira_em)return false;
 return new Date(buyer.acesso_expira_em).getTime()>agora.getTime();
}
export type MotivoBloqueio='sem_compra'|'expirado'|'reembolsado'|'bloqueado';
/** Por que o acesso está fechado (null = liberado). Separa "nunca comprou" de "acesso terminou". */
export function motivoBloqueio(free:boolean,buyer:CompradorAcesso|null,agora:Date=new Date()):MotivoBloqueio|null{
 if(hasPrincipal(free,buyer,agora))return null;
 if(!buyer||!buyer.produtos.includes('principal'))return buyer?.status==='reembolsado'?'reembolsado':'sem_compra';
 if(buyer.status==='reembolsado')return 'reembolsado';
 if(buyer.status==='bloqueado')return 'bloqueado';
 return buyer.acesso_expira_em?'expirado':'sem_compra';
}
