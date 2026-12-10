function calculate(start,end,excluded,rate){
  const time=s=>{if(!/^(?:[01]\d|2[0-3]):?[0-5]\d$/.test(s))throw Error("Укажи корректное время (00:00–23:59)");const d=s.replace(":","");return Number(d.slice(0,2))*60+Number(d.slice(2));};
  const decimal=(s,label)=>{if(!/^(?:\d+(?:[.,]\d+)?|[.,]\d+)$/.test(s)||s.length>24)throw Error("Некорректное значение: "+label);let [a,b=""]=s.replace(",",".").split(".");return [BigInt((a||"0")+b),10n**BigInt(b.length)];};
  if([start,end,excluded,rate].some(s=>/[-−]/.test(s)))throw Error("Отрицательные значения запрещены");
  const elapsed=(time(end)-time(start)+1440)%1440;
  const [e,es]=decimal(excluded,"исключаемые часы"),[r,rs]=decimal(rate,"цена за час");
  let paid=BigInt(elapsed)*es-e*60n; if(paid<0n)paid=0n;
  const round=(n,d)=>(2n*n+d)/(2n*d);
  const a=round(paid*r,60n*es*rs),b=round(paid*40n,60n*es);
  if(a>BigInt(Number.MAX_SAFE_INTEGER)||b>BigInt(Number.MAX_SAFE_INTEGER))throw Error("Слишком большое значение");
  return [String(a),String(b)];
}
function formatTime(s){if(/^\d{0,4}$/.test(s)&&s.length>2)return s.slice(0,2)+":"+s.slice(2);return s;}
const fields=['start','end','excluded','rate'].map(id=>document.getElementById(id));
const [start,end]=fields;
function refresh(){
  let values=['—','—'],error='';
  try{values=calculate(...fields.map(e=>e.value));}catch(e){error=e.message;}
  for(let i=0;i<2;i++){
    const el=document.getElementById('result'+i);
    const value=values[i]==='—'?'—':values[i].replace(/\B(?=(\d{3})+(?!\d))/g,' ')+' ₪';
    if(el.textContent!==value){el.textContent=value; if(el.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches)el.animate([{opacity:.65},{opacity:1}],{duration:140});}
  }
  document.getElementById('error').textContent=error;
  for(const [i,f] of fields.entries()){
    const invalid=i<2?!/^(?:[01]\d|2[0-3]):?[0-5]\d$/.test(f.value):!(/^(?:\d+(?:[.,]\d+)?|[.,]\d+)$/.test(f.value)&&f.value.length<=24);
    f.setAttribute('aria-invalid',String(invalid));
  }
}
for(const f of fields){
  f.addEventListener('focus',()=>{f.select();});
  f.addEventListener('input',refresh);
}
for(const f of [start,end]){
  f.addEventListener('beforeinput',e=>{
    if(e.inputType==='deleteContentBackward'&&f.selectionStart===3&&f.selectionEnd===3&&f.value[2]===':'){
      e.preventDefault();f.value=f.value.slice(0,1)+f.value.slice(3);f.value=formatTime(f.value);f.setSelectionRange(1,1);refresh();
    }
  });
  f.addEventListener('input',()=>{
    const old=f.value,pos=f.selectionStart??old.length;
    const left=old.slice(0,pos).replace(/:/g,'').length;
    const next=formatTime(old);
    if(next!==old){f.value=next;const cursor=Math.min(next.length,left+(left>2?1:0));f.setSelectionRange(cursor,cursor);}
    refresh();
  });
}
document.getElementById('reset').addEventListener('click',()=>{fields.forEach((f,i)=>f.value=['','','3','280'][i]);refresh();start.focus();});
refresh();
if('serviceWorker' in navigator){
  let reloaded=false;const hadController=!!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(hadController&&!reloaded){reloaded=true;location.reload();}});
  navigator.serviceWorker.register('./sw.js').catch(()=>{});
}
