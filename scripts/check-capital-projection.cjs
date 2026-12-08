// Reproduce the original map projection without overwriting the checked-in geometry.
const fs=require("node:fs"),vm=require("node:vm"),path=require("node:path");
const source=process.argv[2];
if(!source)throw Error("Specify the original GeoJSON path");
const code=fs.readFileSync("scripts/generate-prefecture-paths.cjs","utf8");
const cut=code.lastIndexOf("\nmain().catch(");
if(cut<0)throw Error("Generator entry point changed");
const ctx=vm.createContext({require,process,console});
vm.runInContext(code.slice(0,cut)+`
globalThis.recover=(raw)=>{
 const geo=JSON.parse(raw);
 const features=new Map(geo.features.map(f=>[f.properties.P,f]));
 const bounds=collectBounds(features);
 const project=createProjector(bounds);
 return {bounds,origin:project([0,0]),unit:project([1,1]),geometries:PREFECTURE_META.map(m=>buildPrefecture(features.get(m[1]),m,project))};
};`,ctx);
const report=ctx.recover(fs.readFileSync(source,"utf8"));
const existing=fs.readFileSync("src/data/prefectures.ts","utf8");
const saved=JSON.parse(existing.slice(existing.indexOf("[\n"),existing.lastIndexOf("];")+1));
const original=report.geometries;
const identical=saved.filter(p=>original.find(g=>g.id===p.id)?.path===p.path).length;
const coord=JSON.parse(fs.readFileSync("src/data/capitalCoordinates.json","utf8"));
const scale=report.unit.x-report.origin.x;
const points=Object.fromEntries(Object.entries(coord).map(([id,{lat,lon}])=>[id,{x:Math.round((report.origin.x+lon*scale)*1000)/1000,y:Math.round((report.origin.y-lat*scale)*1000)/1000}]));
console.log("CAPITAL_PROJECTION "+JSON.stringify({bounds:report.bounds,origin:report.origin,scale,identical,total:saved.length}));
console.log("CAPITAL_POINTS "+JSON.stringify(points));
if(identical<40)throw Error("Source projection differs from existing map; do not use points without review");
