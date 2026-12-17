// All coordinates describe an original fictitious square grid, not a survey map.
export type Cell={x:number;y:number};
export type Direction="北"|"北東"|"東"|"南東"|"南"|"南西"|"西"|"北西";
export type MapSkillMode="four"|"eight"|"scale"|"mixed";
export type MapSkillQuestion={id:string;mode:MapSkillMode;from:Cell;to:Cell;denominator?:number;prompt:string;choices:readonly string[];answer:string;hint:string;explanation:string};
export const MAP_SKILL_SOURCES=[
 {title:"国土地理院 小学3・4年 方位（方向）",url:"https://www.gsi.go.jp/KIDS/KIDS03.html"},
 {title:"国土地理院 小学3・4年 距離と縮尺",url:"https://web1.gsi.go.jp/KIDS/KIDS04.html"},
 {title:"国土地理院 小学3・4年 地図記号",url:"https://www.gsi.go.jp/KIDS/KIDS05.html"}
] as const;
export const SYMBOL_APP_URL="https://manabitane.jp/chizukigo/";
export const compass:readonly {label:Direction;reading:string;dx:number;dy:number}[]=[
 {label:"北",reading:"きた",dx:0,dy:-1},{label:"北東",reading:"ほくとう",dx:1,dy:-1},
 {label:"東",reading:"ひがし",dx:1,dy:0},{label:"南東",reading:"なんとう",dx:1,dy:1},
 {label:"南",reading:"みなみ",dx:0,dy:1},{label:"南西",reading:"なんせい",dx:-1,dy:1},
 {label:"西",reading:"にし",dx:-1,dy:0},{label:"北西",reading:"ほくせい",dx:-1,dy:-1}
];
export const fourDirections=compass.filter(d=>d.dx===0||d.dy===0);
export const mapSkillModes:readonly {id:MapSkillMode;label:string;description:string}[]=[
 {id:"four",label:"四方位",description:"北・東・南・西から始めよう。"},
 {id:"eight",label:"八方位",description:"ななめの方位も読み取ろう。"},
 {id:"scale",label:"距離と縮尺",description:"地図の長さから実際の距離を計算。"},
 {id:"mixed",label:"方位と距離",description:"どちらへ、どれだけ離れているか。"}
];
export function directionBetween(from:Cell,to:Cell):Direction|null{
 const dx=to.x-from.x,dy=to.y-from.y;
 if((dx===0&&dy===0)||(dx!==0&&dy!==0&&Math.abs(dx)!==Math.abs(dy)))return null;
 return compass.find(d=>d.dx===Math.sign(dx)&&d.dy===Math.sign(dy))?.label??null;
}
export function straightGridLength(from:Cell,to:Cell):number|null{
 const dx=Math.abs(to.x-from.x),dy=Math.abs(to.y-from.y);
 return dx===0||dy===0?dx+dy:null;
}
export function mapDistanceMeters(cm:number,denominator:number):number|null{
 if(!Number.isFinite(cm)||cm<0||!Number.isSafeInteger(denominator)||denominator<=0)return null;
 const m=cm*denominator/100;
 return Number.isFinite(m)?m:null;
}
const rotate=<T,>(values:readonly T[],n:number):T[]=>[...values.slice(n%values.length),...values.slice(0,n%values.length)];
function directionQuestion(mode:"four"|"eight",i:number):MapSkillQuestion{
 const ds=mode==="four"?fourDirections:compass,d=ds[i%ds.length];
 const length=mode==="four"&&i>=4?2:1;
 const from={x:2,y:2},to={x:2+d.dx*length,y:2+d.dy*length};
 const pool=[d.label,...ds.filter(o=>o.label!==d.label).map(o=>o.label)];
 return {id:mode+"-"+(i+1),mode,from,to,prompt:"Aから見て、Bはどの方位にある？",choices:rotate(pool,i+1),answer:d.label,hint:"Aを出発点にして、北を上にした方位の図と見比べよう。",explanation:"AからBへ進む向きは"+d.label+"（"+d.reading+"）です。"};
}
function scaleQuestion(mode:"scale"|"mixed",i:number):MapSkillQuestion{
 const d=fourDirections[i%4],denominator=[5000,10000,25000,50000][i%4],cm=[2,3,4,1,3,2,1,4][i];
 // Begin at an edge opposite the travel direction, so all endpoints remain in 0..4.
 const from={x:d.dx>0?0:d.dx<0?4:2,y:d.dy>0?0:d.dy<0?4:2};
 const to={x:from.x+d.dx*cm,y:from.y+d.dy*cm};
 const meters=mapDistanceMeters(cm,denominator)!;
 const distance=meters.toLocaleString("ja-JP")+" m";
 const answer=mode==="scale"?distance:d.label+"・"+distance;
 const alternatives=mode==="scale"?[meters*2,meters/2,meters+denominator/100,meters+2*denominator/100].filter((m,j,all)=>m!==meters&&all.indexOf(m)===j).slice(0,3).map(m=>m.toLocaleString("ja-JP")+" m"):
  [fourDirections[(i+1)%4].label+"・"+distance,d.label+"・"+(meters*2).toLocaleString("ja-JP")+" m",fourDirections[(i+2)%4].label+"・"+(meters*2).toLocaleString("ja-JP")+" m"];
 return {id:mode+"-"+(i+1),mode,from,to,denominator,prompt:mode==="scale"?"AからBまでの実際の直線距離は？":"AからBは、どの方位へ何m？",choices:rotate([answer,...alternatives],i+1),answer,hint:"地図の1マスを1 cmとする模型だよ。1 cmが実際に何mか確かめよう。",explanation:"模型上は"+cm+" cm。"+cm+" × "+denominator.toLocaleString("ja-JP")+" ÷ 100 = "+meters.toLocaleString("ja-JP")+" m。"+(mode==="mixed"?"方位は"+d.label+"です。":"cmからmへ直すために100で割ります。")};
}
export const mapSkillQuestions:readonly MapSkillQuestion[]=[
 ...Array.from({length:8},(_,i)=>directionQuestion("four",i)),
 ...Array.from({length:8},(_,i)=>directionQuestion("eight",i)),
 ...Array.from({length:8},(_,i)=>scaleQuestion("scale",i)),
 ...Array.from({length:8},(_,i)=>scaleQuestion("mixed",i))
];
export function questionsForMapSkill(mode:MapSkillMode){return mapSkillQuestions.filter(q=>q.mode===mode);}
