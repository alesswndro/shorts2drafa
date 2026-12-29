import sharp from 'sharp';
const D='C:/Users/aless/shorts2drafa/remotion/public/longogol/fotos/';
// nome, corte 3:2 [x,y,w,h], placa [x,y,w,h] ou null, ajuste
const L=[
 ['voyage-1982',[0,60,2048,1365],null,s=>s.modulate({saturation:.85})],
 ['gol-antigo',[170,150,1080,720],[880,682,160,72],s=>s.median(3).linear(1.75,14).modulate({saturation:.6})],
 ['fusca',[0,160,1920,1280],[180,1030,175,190],s=>s.modulate({saturation:.85})],
 ['gol-gl-1992',[0,160,1920,1280],null,s=>s],
 ['gol-bolinha',[120,260,1770,1180],null,s=>s.modulate({saturation:.85})],
 ['gol-gti',[0,0,949,633],null,s=>s.modulate({saturation:.9})]];
for(const [n,c,p,f] of L){
 let b=await sharp(D+n+'.jpg').rotate().toBuffer();
 if(p){const m=await sharp(b).extract({left:p[0],top:p[1],width:p[2],height:p[3]}).blur(16).toBuffer();b=await sharp(b).composite([{input:m,left:p[0],top:p[1]}]).toBuffer();}
 b=await sharp(b).extract({left:c[0],top:c[1],width:c[2],height:c[3]}).resize(1440,960).toBuffer();
 await f(sharp(b)).jpeg({quality:90}).toFile(D+n+'-ok.jpg');
}
const c=[];let i=0;for(const [n] of L){c.push({input:await sharp(D+n+'-ok.jpg').resize(640,427).toBuffer(),left:(i%3)*650,top:Math.floor(i/3)*437});i++}
await sharp({create:{width:1940,height:864,channels:3,background:'#000'}}).composite(c).jpeg().toFile('fotos-ok.jpg');
