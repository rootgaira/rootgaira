import { readFile, writeFile, mkdir, copyFile } from 'node:fs/promises';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const require=createRequire(import.meta.url);
let sharp; try { ({default:sharp}=await import('sharp')); } catch { sharp=require('/opt/nvm/versions/node/v22.16.0/lib/node_modules/sharp/lib/index.js'); }
let icons={}; try { icons=await import('simple-icons'); } catch { console.log('simple-icons not installed in this offline environment; using square line-icon fallbacks.'); }
let subsetFont; try { const m=await import('subset-font'); subsetFont=m.default||m; } catch { console.log('subset-font not installed; embedding the configured monospace fallback until dependencies are installed.'); }
const here=dirname(fileURLToPath(import.meta.url)), root=resolve(here,'..'), out=join(here,'cards');
await mkdir(out,{recursive:true});
const cfg=JSON.parse(await readFile(join(here,'config.json'),'utf8'));
let data; try { data=JSON.parse(await readFile(join(here,'data/github.json'),'utf8')); } catch { data=null; }
const sample=!data;
if(!data) data={sample:true,stats:{commits:128,pullRequests:12,issues:8,stars:34,repos:9},languages:[{name:'JavaScript',bytes:4200},{name:'Python',bytes:3100},{name:'TypeScript',bytes:1800},{name:'C++',bytes:900}],calendar:{total:386,currentStreak:4,longestStreak:19,longestStart:'2026-04-02',longestEnd:'2026-04-20',days:Array.from({length:365},(_,i)=>({date:new Date(Date.UTC(2026,0,1+i)).toISOString().slice(0,10),contributionCount:((i*17+Math.floor(i/7)*3)%11<5)?0:((i*7)%8+1)}))},repos:[]};
let fontBuffer;
let fontPath;
const fontCandidates = [
  join(here, 'assets', 'JetBrainsMono-Regular.ttf'),
  'C:/Windows/Fonts/CascadiaMono.ttf',
  'C:/Windows/Fonts/consola.ttf',
  'C:/Windows/Fonts/cour.ttf',
  '/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf'
];
for (const candidate of fontCandidates) {
  try {
    fontBuffer = await readFile(candidate);
    fontPath = candidate;
    console.log(`Using font: ${fontPath}`);
    break;
  } catch {
    // Try the next available font.
  }
}
if (!fontBuffer) {
  throw new Error('No usable monospace font found. Install JetBrains Mono and copy JetBrainsMono-Regular.ttf into profile/assets/.');
}
const C={light:{bg:'#FBF3EC',border:'#EAD3CC',fg:'#1E0B0C',muted:'#7A5E5A',sq:['#F1E2DD','#F7C6BF','#F08A80','#E1141A','#9A0B10']},dark:{bg:'#140A0B',border:'#2E1A1C',fg:'#FBF3EC',muted:'#A98F8B',sq:['#24100F','#5A0D12','#9A1218','#E1141A','#FF5A5E']}};
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&apos;');
const rect=(x,y,w,h,fill,rx=2,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" ${extra}/>`;
const text=(x,y,str,size=18,fill='var(--fg)',weight=500,extra='')=>`<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" font-weight="${weight}" ${extra}>${esc(str)}</text>`;
function svg(w,h,theme,body,extra='',fontB64=''){const c=C[theme];return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs><style>
@font-face{font-family:'JetBrains Mono';src:url(data:font/ttf;base64,${fontB64}) format('truetype');font-weight:100 900}text{font-family:'JetBrains Mono',monospace}:root{--bg:${c.bg};--border:${c.border};--fg:${c.fg};--muted:${c.muted};--s0:${c.sq[0]};--s1:${c.sq[1]};--s2:${c.sq[2]};--s3:${c.sq[3]};--s4:${c.sq[4]}}
.card{fill:var(--bg);stroke:var(--border);stroke-width:2}.fg{fill:var(--fg)}.muted{fill:var(--muted)}.tile{transform-box:fill-box;transform-origin:center;animation:pop 12s infinite;animation-delay:var(--d,0s)}@keyframes pop{0%,60%{opacity:1;transform:scale(1)}65%{opacity:0;transform:scale(.35)}100%{opacity:1;transform:scale(1)}}.sweep{animation:sweep 12s ease-in-out infinite}@keyframes sweep{0%,62%{opacity:0;transform:translateX(-200px)}70%{opacity:.5}85%,100%{opacity:0;transform:translateX(1000px)}}.drop{animation:drop 12s cubic-bezier(.2,.8,.2,1) infinite;animation-delay:var(--d,0s)}@keyframes drop{0%,62%{transform:translateY(0);opacity:1}66%,72%{transform:translateY(-12px);opacity:0}82%,100%{transform:translateY(0);opacity:1}}@media(prefers-reduced-motion:reduce){.tile,.sweep,.drop{animation:none!important;opacity:1!important;transform:none!important}}
${extra}</style></defs>${rect(1,1,w-2,h-2,'var(--bg)',18,'class="card"')}${body}</svg>`}
async function save(name,w,h,theme,body,extra=''){let font=fontBuffer; const chars=[...new Set(body.replace(/<[^>]*>/g,'').replaceAll('&amp;','&').replaceAll('&apos;',"'"))].join(''); if(subsetFont){try{font=await subsetFont(fontBuffer,chars,{targetFormat:'truetype'});}catch{font=fontBuffer;}} else {font=fontBuffer;} const b64=font.toString('base64');await writeFile(join(out,`${name}-${theme}.svg`),svg(w,h,theme,body,extra,b64));}
const iconAliases={'JavaScript':'Javascript','Node.js':'Nodedotjs','Python':'Python','C':'C','C++':'Cplusplus','React':'React','Next.js':'Nextdotjs','PostgreSQL':'Postgresql','Git':'Git','GitHub':'Github','Linux':'Linux','Bash':'Gnubash','FastAPI':'Fastapi','TensorFlow':'Tensorflow','scikit-learn':'Scikitlearn','Docker':'Docker'};
function logoPath(label){const key='si'+(iconAliases[label]||label.replace(/[^a-z0-9]/gi,''));return icons[key]?.path||null;}
const pixelFont={A:['01110','10001','10001','11111','10001','10001','10001'],B:['11110','10001','10001','11110','10001','10001','11110'],H:['10001','10001','10001','11111','10001','10001','10001'],I:['11111','00100','00100','00100','00100','00100','11111'],S:['01111','10000','10000','01110','00001','00001','11110'],E:['11111','10000','10000','11110','10000','10000','11111'],K:['10001','10010','10100','11000','10100','10010','10001'], ' ':['00000','00000','00000','00000','00000','00000','00000']};
function pixelName(name,x,y,size,fill){let s='',cx=x;for(const ch of name.toUpperCase()){const g=pixelFont[ch]||pixelFont[' '];for(let r=0;r<7;r++)for(let col=0;col<5;col++)if(g[r][col]==='1')s+=rect(cx+col*size,y+r*size,size-1,size-1,fill,1,`class="tile" style="--d:${(cx-x+col+r*5)*.018}s"`);cx+=6*size;}return s;}
async function faceGrid(theme){
  // Keep the uploaded comic portrait intact instead of reducing it to 40x40 pixels.
  const photo = resolve(root, cfg.photo || 'profile/avatar.webp');
  const image = await sharp(photo)
    .resize(390, 380, { fit: 'cover', position: 'attention' })
    .webp({ quality: 92 })
    .toBuffer();
  const dataUri = `data:image/webp;base64,${image.toString('base64')}`;
  return `<defs><clipPath id="portraitClip"><rect x="28" y="20" width="390" height="380" rx="16"/></clipPath></defs>${rect(24,16,398,388,'var(--s3)',18)}<image href="${dataUri}" x="28" y="20" width="390" height="380" preserveAspectRatio="xMidYMid slice" clip-path="url(#portraitClip)"/>${rect(28,20,390,380,'none',16,'stroke="var(--border)" stroke-width="3"')}`;
}
function badgeLabel(label,x,y,theme){return `${rect(x,y-17,label.length*8+20,25,'var(--s1)',6)}${text(x+10,y,label,11,'var(--fg)',600)}`;}
for(const theme of ['light','dark']){
 const pal=C[theme].sq; const face=await faceGrid(theme);
 let h=`${face}${text(500,128,'HELLO, WORLD.',17,'var(--muted)',600,'letter-spacing="3"')}${pixelName(cfg.name,500,165,13,'var(--fg)')}${text(500,300,cfg.role,24,'var(--fg)',700)}${text(500,338,'⌖  '+cfg.location,18,'var(--muted)',500)}${text(500,386,'@'+cfg.username,15,'var(--muted)',600)}${rect(1000,45,230,34,'var(--s1)',8)}${text(1017,68,'ROOTGAIRA / PROFILE',12,'var(--fg)',700,'letter-spacing="1"')}${rect(500,360,420,2,'var(--border)',1)}<rect class="sweep" x="520" y="150" width="90" height="110" fill="white" opacity="0" transform="skewX(-18)"/>`;
 await save('header',1280,420,theme,h);
 let about=`${text(30,42,'01 / ABOUT.log',15,'var(--muted)',700,'letter-spacing="2"')}${text(30,78,'$ git log --graph --oneline',23,'var(--fg)',700)}<path d="M45 108 V${130+cfg.about.length*57}" stroke="var(--s3)" stroke-width="3" stroke-dasharray="5 5"/>`;
 cfg.about.forEach((a,i)=>{const y=132+i*57,hash=Buffer.from(a.message).toString('hex').slice(0,7);about+=`<circle cx="45" cy="${y-5}" r="6" fill="var(--s3)" class="drop" style="--d:${i*.18}s"/>${text(68,y,hash,13,'var(--s3)',700)}${text(142,y,a.message,17,'var(--fg)',600)}${text(68,y+22,i===0?'(HEAD -> main)':a.date,12,'var(--muted)',500)}`;});
 await save('about',1280,132+cfg.about.length*57,theme,about);
 let stack=`${text(28,38,'02 / TOOLCHAIN',14,'var(--muted)',700,'letter-spacing="2"')}`;cfg.stack.slice(0,16).forEach((name,i)=>{const x=28+(i%8)*154,y=58+Math.floor(i/8)*104;stack+=`${rect(x,y,136,82,'var(--s0)',10,`class="tile" style="--d:${i*.08}s"`)}${rect(x+49,y+12,38,38,'var(--s1)',8)}${logoPath(name)?`<path d="${logoPath(name)}" transform="translate(${x+58} ${y+21}) scale(.75)" fill="var(--fg)"/>`:text(x+68,y+38,(name[0]||'?').toUpperCase(),18,'var(--fg)',700,'text-anchor="middle"')}${text(x+68,y+68,name,12,'var(--fg)',600,'text-anchor="middle"')}`;});
 await save('stack',1280,274,theme,stack);
 let stats=`${text(24,38,'03 / GITHUB STATS',14,'var(--muted)',700,'letter-spacing="2"')}${sample?badgeLabel('SAMPLE DATA',465,34,theme):''}`;const statItems=[['COMMITS',data.stats.commits],['PULL REQUESTS',data.stats.pullRequests],['ISSUES',data.stats.issues],['STARS',data.stats.stars],['REPOS',data.stats.repos]];const max=Math.max(1,...statItems.map(x=>x[1]));statItems.forEach(([label,val],i)=>{const x=26+i*119,height=Math.min(91,20+Math.log1p(val)/Math.log1p(max)*105);for(let n=0;n<Math.ceil(height/13);n++)stats+=rect(x,172-(n+1)*13,80,10,pal[Math.min(4,1+Math.floor(n/3))],2,`class="drop" style="--d:${i*.18+n*.03}s"`);stats+=text(x+40,61,String(val),19,'var(--fg)',700,'text-anchor="middle"')+text(x+40,193,label,9,'var(--muted)',700,'text-anchor="middle"');});
 await save('stats',630,220,theme,stats);
 let total=data.languages.reduce((s,l)=>s+l.bytes,0)||1,lang=`${text(24,38,'04 / LANGUAGES',14,'var(--muted)',700,'letter-spacing="2"')}${sample?badgeLabel('SAMPLE DATA',465,34,theme):''}`;let idx=0;for(const l of data.languages.slice(0,5)){const count=Math.max(1,Math.round(l.bytes/total*100));for(let n=0;n<count&&idx<100;n++,idx++){const x=24+(idx%10)*19,y=55+Math.floor(idx/10)*19;lang+=rect(x,y,14,14,pal[Math.min(4,1+Math.floor(data.languages.indexOf(l)/2))],2,`class="tile" style="--d:${idx*.006}s"`);}}while(idx<100){const x=24+(idx%10)*19,y=55+Math.floor(idx/10)*19;lang+=rect(x,y,14,14,pal[0],2);idx++;}data.languages.slice(0,4).forEach((l,i)=>{lang+=rect(245,65+i*29,9,9,pal[Math.min(4,1+Math.floor(i/2))],2)+text(262,74+i*29,`${l.name}  ${Math.round(l.bytes/total*100)}%`,12,'var(--fg)',500);});
 await save('languages',630,260,theme,lang);
 let streak=`${text(28,38,'05 / CONTRIBUTION STREAK',14,'var(--muted)',700,'letter-spacing="2"')}${sample?badgeLabel('SAMPLE DATA',1050,34,theme):''}`;const days=data.calendar.days.slice(-365);days.forEach((d,i)=>{const x=28+Math.floor(i/7)*15,y=60+(i%7)*17;const level=d.contributionCount===0?0:Math.min(4,1+Math.floor(Math.log2(d.contributionCount)));streak+=rect(x,y,12,12,pal[level],2,`class="tile" style="--d:${(i%80)*.006}s"`);});streak+=text(880,104,`${data.calendar.total} contributions`,23,'var(--fg)',700)+text(880,139,`Current streak  ${data.calendar.currentStreak} days`,15,'var(--muted)',600)+text(880,175,`Longest streak  ${data.calendar.longestStreak} days`,15,'var(--muted)',600)+text(880,207,`${data.calendar.longestStart||'—'} → ${data.calendar.longestEnd||'—'}`,12,'var(--muted)',500);
 await save('streak',1280,220,theme,streak);
 await save('projects-heading',1280,90,theme,`${text(28,38,'06 / SELECTED PROJECTS',14,'var(--muted)',700,'letter-spacing="2"')}${text(28,68,'Things I build, break, and improve.',22,'var(--fg)',700)}`);
 for(let i=0;i<4;i++){const p=cfg.projects[i]||{name:`Project ${i+1}`,description:'Add project details in profile/config.json',language:'—',tags:['TODO']};let b=`${text(24,38,p.name,22,'var(--fg)',700)}${text(24,72,p.description,13,'var(--muted)',500)}${rect(24,100,10,10,pal[3],5)}${text(42,110,p.language,12,'var(--fg)',600)}`;p.tags.slice(0,3).forEach((t,j)=>b+=badgeLabel(t,24+j*145,155,theme));await save(`project-${i+1}`,630,184,theme,b);}
 for(let i=0;i<4;i++){const l=cfg.links[i]||{label:'Link',url:'',icon:'link'};const b=`${rect(16,16,38,38,'var(--s1)',9)}${text(35,42,l.icon==='mail'?'@':l.label[0],18,'var(--fg)',700,'text-anchor="middle"')}${text(64,40,l.label,15,'var(--fg)',700)}`;await save(`link-${i+1}`,300,70,theme,b);}
 const foot=`${text(28,42,'$ git push origin main',18,'var(--fg)',700)}`+Array.from({length:42},(_,i)=>rect(28+i*25,62,18,12,pal[Math.min(4,1+Math.floor(i/10))],2,`class="tile" style="--d:${i*.025}s"`)).join('')+text(28,104,'Everything up-to-date',13,'var(--muted)',600);
 await save('footer',1280,130,theme,foot);
}
// Include a local preview and a copy of the uploaded portrait so the project is self-contained.
try { await copyFile(resolve(root,cfg.photo),join(root,'profile','avatar.webp')); cfg.photo='profile/avatar.webp'; await writeFile(join(here,'config.json'),JSON.stringify(cfg,null,2)+'\n'); } catch {}
const img=(name,w,alt)=>`<picture><source media="(prefers-color-scheme: dark)" srcset="profile/cards/${name}-dark.svg"><img src="profile/cards/${name}-light.svg" width="${w}" alt="${esc(alt)}" /></picture>`;
let md=`<!-- Generated by profile/render.mjs. Edit profile/config.json, then run npm run render. -->\n# ${cfg.name} · ${cfg.role}\n\n${img('header','100%','Pixel-art portrait of Abhishek with name, role and location')}\n\n${img('about','100%','Git-style commit log describing my journey')}\n\n${img('stack','100%','Technology stack displayed as square pixel tiles')}\n\n<div align="center">\n\n${img('stats','49%','GitHub activity statistics')}&nbsp;${img('languages','49%','Programming language distribution')}\n\n</div>\n\n${img('streak','100%','Full-year contribution calendar and streak statistics')}\n\n${img('projects-heading','100%','Selected projects heading')}\n\n<div align="center">\n\n`;
for(let i=0;i<4;i++){const p=cfg.projects[i];const url=p.url||`https://github.com/${cfg.username}`;md+=`<a href="${esc(url)}">${img(`project-${i+1}`,'49%',`${p.name}: ${p.description}`)}</a>${i%2===0?'&nbsp;':''}${i%2===1?'\n\n':''}`;}
md+=`</div>\n\n<div align="center">\n\n`;
for(let i=0;i<4;i++){const l=cfg.links[i];const url=l.url||`https://github.com/${cfg.username}`;md+=`<a href="${esc(url)}">${img(`link-${i+1}`,'23%',`${l.label} link`)}</a> `;}
md+=`\n\n</div>\n\n${img('footer','100%','Terminal-style git push status')}\n`;
await writeFile(join(root,'README.md'),md);
await writeFile(join(root,'preview.html'),`<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>rootgaira profile cards preview</title><style>body{margin:0;padding:28px;background:#e9e4e1;color:#1e0b0c;font:14px system-ui}.wrap{max-width:1280px;margin:0 auto}.theme{background:#fff;padding:20px;border-radius:14px;margin:24px 0;box-shadow:0 3px 18px #0001}.theme.dark{background:#090607;color:#fbf3ec}.theme h2{font:600 13px ui-monospace,monospace;letter-spacing:2px;margin:4px 0 18px}.full{width:100%;display:block;margin:12px 0}.pair{display:grid;grid-template-columns:1fr 1fr;gap:16px}.links{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}img{max-width:100%;height:auto;display:block}@media(max-width:700px){.pair{grid-template-columns:1fr}.links{grid-template-columns:repeat(2,1fr)}}</style></head><body><main class="wrap"><h1>rootgaira · SVG cards preview</h1><p>Static preview at a 1280px README canvas. Use the theme sections to inspect both palettes.</p>${['light','dark'].map(t=>`<section class="theme ${t}"><h2>${t.toUpperCase()} THEME</h2><img class="full" src="profile/cards/header-${t}.svg"><img class="full" src="profile/cards/about-${t}.svg"><img class="full" src="profile/cards/stack-${t}.svg"><div class="pair"><img src="profile/cards/stats-${t}.svg"><img src="profile/cards/languages-${t}.svg"></div><img class="full" src="profile/cards/streak-${t}.svg"><img class="full" src="profile/cards/projects-heading-${t}.svg"><div class="pair">${[1,2,3,4].map(i=>`<img src="profile/cards/project-${i}-${t}.svg">`).join('')}</div><div class="links">${[1,2,3,4].map(i=>`<img src="profile/cards/link-${i}-${t}.svg">`).join('')}</div><img class="full" src="profile/cards/footer-${t}.svg"></section>`).join('')}</main></body></html>`);
console.log(`Rendered ${Object.keys(await import('node:fs/promises')).length ? 'all' : ''} cards in ${out}`);
