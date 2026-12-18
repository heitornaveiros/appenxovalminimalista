// Os JSON de src/data vêm do pacote de contexto e ainda citam a "Aba 1" da antiga planilha.
// O produto virou app: na tela, a referência é o módulo Roupas. Os JSON ficam iguais à fonte.
const ARTIGO:Record<string,string>={na:'no',da:'do',a:'o'};
export function semPlanilha(texto:string):string{
 return texto
  .replace(/\b(na|da|a) aba (?:1|Roupas)\b/gi,(_,art:string)=>`${ARTIGO[art.toLowerCase()]??'o'} módulo Roupas`)
  .replace(/\baba (?:1|Roupas)\b/gi,'módulo Roupas');
}
