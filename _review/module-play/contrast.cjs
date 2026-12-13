const fs=require('fs'),{PNG}=require('pngjs');const root=process.env.SEA4_REVIEW_OUTPUT||__dirname;
const r=JSON.parse(fs.readFileSync(root+'/validation.json'));const results=[];
function lum(c){return c.map(x=>x/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4).reduce((s,x,i)=>s+x*[.2126,.7152,.0722][i],0)}
function ratio(a,b){return (Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05)}
for(const c of r.cases.filter(c=>c.name!=='search')){const png=PNG.sync.read(fs.readFileSync(`${root}/proofs/${c.name}-${c.theme}-${c.width}.png`));for(const b of c.boxes){const fg=b.color.match(/\d+/g).slice(0,3).map(Number);let min=Infinity,dark,bright,worst,minLum=Infinity,maxLum=-1;
for(let y=Math.max(0,Math.ceil(b.rect.y));y<Math.min(png.height,Math.floor(b.rect.y+b.rect.height));y++)for(let x=Math.max(0,Math.ceil(b.rect.x));x<Math.min(png.width,Math.floor(b.rect.x+b.rect.width));x++){let i=(y*png.width+x)*4,col=[png.data[i],png.data[i+1],png.data[i+2]],l=lum(col),v=ratio(fg,col);if(l<minLum){minLum=l;dark=col}if(l>maxLum){maxLum=l;bright=col}if(v<min){min=v;worst=col}}
if(Number.isFinite(min))results.push({page:c.name,theme:c.theme,width:c.width,text:b.text,foreground:fg,actualDarkest:dark,actualBrightest:bright,worstBackground:worst,contrast:min,pass:min>=4.5});}}
fs.writeFileSync(root+'/pixel-contrast.json',JSON.stringify(results,null,2));if(results.some(x=>!x.pass))throw Error('Contrast failed');console.log(`PASS ${results.length} actual background text regions; minimum ${Math.min(...results.map(x=>x.contrast)).toFixed(2)}:1.`);
