// Barra de progresso do Ninho Sereno: trilho areia, preenchimento sálvia (progresso)
// ou terracota (contagem regressiva), sempre com rótulo e valor em texto.
export function ProgressBar({label,value,max,tone='sage',valueText}:{label:string;value:number;max:number;tone?:'sage'|'terracota';valueText?:string}){
 const pct=max>0?Math.min(100,Math.max(0,Math.round((value/max)*100))):0;
 return <div className="ns-progress">
  <div className="ns-progress__head"><span className="ns-progress__label">{label}</span><span className="ns-progress__value">{valueText??`${value} de ${max}`}</span></div>
  <div className="ns-progress__track" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value}>
   <div className={`ns-progress__fill${tone==='terracota'?' ns-progress__fill--terracota':''}`} style={{width:`${pct}%`}}/>
  </div>
 </div>;
}
