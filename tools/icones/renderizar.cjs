const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:256,height:256}});
fs.mkdirSync('png',{recursive:true});
for(const f of fs.readdirSync('svg')){const svg=fs.readFileSync('svg/'+f,'utf8');
 await p.setContent(`<body style="margin:0;background:transparent">${svg}</body>`);
 await p.screenshot({path:'png/'+f.replace('.svg','.png'),omitBackground:true,clip:{x:0,y:0,width:256,height:256}});}
await b.close();})();
