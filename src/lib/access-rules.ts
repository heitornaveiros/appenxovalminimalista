export const DURACAO_ACESSO_DIAS=365;
export const DIA_MS=86_400_000;
export type CompradorAcesso={status:string;produtos:string[];acesso_expira_em?:string|null};
/** Acesso integral somente com status ativo, produto principal E acesso_expira_em > agora. */
export function hasPrincipal(free:boolean,buyer:CompradorAcesso|null,agora:Date=new Date()){
 if(free)return true;
 if(!buyer||buyer.status!=='ativo'||!buyer.produtos.includes('principal')||!buyer.acesso_expira_em)return false;
 return new Date(buyer.acesso_expira_em).getTime()>agora.getTime();
}
export const AVISO_RENOVACAO_DIAS=30;
export const AVISO_DISPENSA_DIAS=7;
export const AVISO_DISPENSADO_KEY='enxoval:aviso-renovacao-dispensado-em';
/** Banner nos últimos 30 dias de acesso; some por 7 dias quando dispensado. */
export function avisoRenovacaoVisivel(expiraEm:string|null|undefined,dispensadoEm:string|null|undefined,agora:Date){
 if(!expiraEm)return false;
 const falta=new Date(expiraEm).getTime()-agora.getTime();
 if(falta<=0||falta>AVISO_RENOVACAO_DIAS*DIA_MS)return false;
 if(dispensadoEm){const desde=agora.getTime()-new Date(dispensadoEm).getTime();if(desde>=0&&desde<AVISO_DISPENSA_DIAS*DIA_MS)return false;}
 return true;
}
export const DIAS_RETENCAO_APOS_EXPIRAR=90;
/** Data de corte do job de retenção: quem expirou antes dela tem os dados apagados. */
export function corteRetencao(agora:Date,dias=DIAS_RETENCAO_APOS_EXPIRAR){return new Date(agora.getTime()-dias*DIA_MS);}
/** Conta expirada (ou reembolsada) há mais de 90 dias, sem renovação. Sem data de expiração, nunca entra. */
export function deveApagarDados(expiraEm:string|null|undefined,agora:Date,dias=DIAS_RETENCAO_APOS_EXPIRAR){
 if(!expiraEm)return false;
 return new Date(expiraEm).getTime()<corteRetencao(agora,dias).getTime();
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
