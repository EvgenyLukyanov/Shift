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
const tests=[[["0730","1525","3","280"],["1377","197"]],[["07:28","15:25","3","280"],["1386","198"]],[["2300","0100","0","280"],["560","80"]],[["0000","0000","0","280"],["0","0"]],[["0800","0900","3","280"],["0","0"]],[["0800","0900","1","280"],["0","0"]],[["0800","0900","0","0"],["0","40"]],[["0800","0811","0","150"],["28","7"]],[["0800","0900","0","1376,49"],["1376","40"]],[["0800","0900","0","1376.50"],["1377","40"]],[["0800","0900","0,5","280"],["140","20"]],[["0000","0001","0","30"],["1","1"]]];
for(const [a,b] of tests)if(JSON.stringify(calculate(...a))!==JSON.stringify(b))throw Error('Test failed '+a);console.log('Passed '+tests.length+' tests');
