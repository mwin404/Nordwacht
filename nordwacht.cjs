const fs = require('node:fs')
// Sprite rows use one letter per color and dots for transparent pixels.
const colors = {k:'131726',d:'382338',b:'713839',r:'c54c2f',o:'ff923e',y:'ffda83',s:'e8a36a',w:'e7f6f7',i:'87bdce',g:'476585',a:'263654',f:'563335',h:'97553b',t:'cf8756'}
function sprite(id,rows){
 const paths={}
 rows.trim().split('\n').forEach((row,y)=>{
  for(const [run,x] of Array.from(row.matchAll(/([a-z])\1*/g),m=>[m[0],m.index])){
   const c=run[0]
   if(!colors[c]) throw Error(c)
   paths[c]=(paths[c]||'')+'M'+x+' '+y+'h'+run.length+'v1H'+x+'Z'
  }
 })
 return '<g id="'+id+'">'+Object.entries(paths).map(([c,d])=>'<path fill="#'+colors[c]+'" d="'+d+'"/>').join('')+'</g>'
}
const hero=sprite('hero',`
.......kkk........kkk
.....kkigggk.....kwiik
....kwiiggggk...kwwiigk
....kiiggaagk...kwiigak
...kyyyyyyyoyk...kkbkk
....kgssskssk.....kbk
...kbbossksook...kbk
...krroooosrok...kbk
..kwirroooorwkk.kbk
.kiwggrroorgisskbk
.krgggbrrbgakkkyk
.krkkkgbbgak..kbk
krkyooykgigk.kbk
rkyrrrbykyyk.kbk
koyrwyrbkggkkbk
koyryyrbkggk.k
.kyrrrbykakk
..kyoyk.kbk
...kkk..kkkk`)
const wolf=sprite('wolf',`
..................k...k
.................kik.kik
kk..............kwiggiik
kik............kwgiggggk
kiikk.........kwiiggkygkkk
.kwiikkkkkkkkkwiggiiwwwkkk
..kwiigiiiiiiigagiwiwwwk
...kgaggggggggaagiwwikk
....kkggggggggggiiwwk
.....kgagiiiiiiiiiik
.....kgaikwwwwwigik
.....kgik.kkkkkkgik
......kk........kk`)
const bear=sprite('bear',`
.................kkk...kk
................khthkkkhhk
.......kkkkkkkkkhffhhttthk
....kkkthhhhhhttthhhhhhthk
..kkthhhhhhhhhhthhffhkyhhkkk
.kthhhhhhhhhhfffffhhhttttkkk
kkhhhhhhhhhhffffffhhhhttttfk
kfhhtthhhhffffffffffhhhhhkk
kkhhhhhffffffffffffffhhhk
.khhhhhffffffffffffffhhk
.khhhhhffffffddfffffffk
.kfhhhfffffddddfffffffk
.kfffffffdddddddfffffk
..kfffffkkkkkkkkfffffk
..kffffk........kfffk
...kkkk..........kkk`)
const rect=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#${c}"/>`
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
// A fixed seed keeps the forest and sky identical across builds.
let seed=92
const rand=n=>(seed=seed*16807%2147483647)%n
const use=(id,x=0,y=0)=>`<use href="#${id}" x="${x}" y="${y}"/>`
const tree='<g id="tree"><path d="M-1 0v-7h-9v-2h2v-3h2v-3h-2v-2h2v-3h2v-3h-2v-2h2v-3h2v-4h1v-4h2v4h1v4h2v3h2v2H4v3h2v3h2v2H6v3h2v3h2v2H1v7Z"/></g>'
const defs=hero+wolf+bear+tree+`
<pattern id="ridge" width="520" height="200" patternUnits="userSpaceOnUse">
<path fill="#1e3453" d="M0 180L90 87 134 125 228 20 341 143 420 75 520 180V200H0Z"/>
<path fill="#314c69" d="M174 81L228 20 279 76 251 62 246 77 218 52 211 69 204 62Z M57 121L90 87 124 117 91 104 85 115 79 110Z"/>
<path fill="#182943" d="M228 20L341 143 420 75 520 180V200H0V180L91 126 145 164 203 107 239 97 219 80 248 68Z"/>
</pattern>
<pattern id="forest" width="420" height="152" patternUnits="userSpaceOnUse">
${['182e44','112338','0b182a'].map((c,j)=>'<g fill="#'+c+'">'+repeat(15,i=>`<g transform="translate(${i*30+rand(12)} 155) scale(${(20+rand(20)-6*j)/10})">${use('tree')}</g>`)+'</g>').join('')}
</pattern>
<pattern id="rock" width="96" height="48" patternUnits="userSpaceOnUse">
${rect(0,0,96,48,'101725')+rect(0,0,96,4,'66889b')+rect(0,4,96,5,'31506b')+repeat(12,i=>rect(i*8,9,8,rand(4)*3,'20354b'))+repeat(13,i=>rect(rand(23)*4,19+rand(6)*4,8,4,'1a2539'))}
</pattern>`
function actor(id,x,width,height,legs,color){
 const stride=legs.map((l,i)=>`<g transform="translate(${l} ${height-5})"><g class="leg l${i%2}">${rect(0,0,3,5,'111521')+rect(1,1,2,3,color)+rect(1,4,4,1,'111521')+rect(2,3,2,1,color)}</g></g>`).join('')
 return `<g class="${id}"><g class="size"><g class="face"><g transform="translate(${-width/2} -${height})">${stride}<g class="bob">${use(id)}</g></g></g></g></g>`
}
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" shape-rendering="crispEdges">
<style>
.size{transform:scale(3)} .bear .size{transform:scale(4)}
@media(max-width:700px),(max-height:550px){.size{transform:scale(2)}.bear .size{transform:scale(2.5)}}
@media(max-width:420px){.size{transform:scale(1.5)}.bear .size{transform:scale(2)}}
@keyframes travel{0%,100%{transform:translateX(10%)}45%,55%{transform:translateX(45%)}}
@keyframes turn{0%,50%,97%,100%{transform:scaleX(1)}51%,96%{transform:scaleX(-1)}}
@keyframes patrol{0%,100%{transform:translateX(89%)}45%,55%{transform:translateX(78%)}}
@keyframes step{from{transform:translateX(-1px)}to{transform:translateX(1px)}}
@keyframes hop{to{transform:translateY(-1px)}}
@keyframes shimmer{to{opacity:.28;transform:translate(6%,-3%)}}
@keyframes glow{to{opacity:.25}}
@keyframes polaris{0%,6%,100%{opacity:0}1.5%,3.5%{opacity:1}2.5%{opacity:.68}}
.polaris{opacity:0;animation:polaris 150s ease-in-out 3s infinite}
@keyframes snow{to{transform:translate(-42px,120px)}}
.party{animation:travel 32s linear infinite}.party .face{animation:turn 32s steps(1) infinite}
.bear{animation:patrol 23s linear infinite}.bear .face{animation:turn 23s steps(1) infinite;scale:-1 1}
.leg{animation:step .32s steps(2) infinite alternate}.l1{animation-direction:alternate-reverse}
.bob{animation:hop .32s steps(2) infinite alternate}
.bear .leg,.bear .bob{animation-duration:.52s}
.aurora{animation:shimmer 12s ease-in-out infinite alternate}.stars{animation:glow 4s steps(5) infinite alternate}
.flakes{animation:snow 16s linear infinite}
.village{transform:translateY(-82px) scale(2)}
@media(max-width:700px),(max-height:550px){.village{transform:translateY(-54px) scale(1.5)}}
@media(max-width:480px){.village{transform:translateY(-44px) scale(1)}}
@keyframes flicker{0%,100%{transform:scaleY(.8)}35%{transform:scaleY(1.18)}65%{transform:scaleY(.95)}80%{transform:scaleY(1.1)}}
@keyframes ember{0%{opacity:0}20%{opacity:1}100%{transform:translate(4px,-12px);opacity:0}}
.flame{animation:flicker .87s steps(3) infinite}
.spark{animation:ember 2s steps(12) infinite}
.warmth{animation:glow 1.6s steps(6) infinite alternate}
</style><defs>${defs}
<radialGradient id="starlight"><stop stop-color="#c5faff"/><stop offset=".35" stop-color="#7edfff" stop-opacity=".4"/><stop offset="1" stop-color="#63cbff" stop-opacity="0"/></radialGradient>
<radialGradient id="warm"><stop stop-color="#ff932c" stop-opacity=".75"/><stop offset="1" stop-color="#ff6c14" stop-opacity="0"/></radialGradient>
<g id="hall">
<path fill="#392c35" d="M-25 0v-12h25l11-12 11 12V0Z"/>
${repeat(5,i=>rect(-25,-2-i*2,47,1,'261f2b'))}
${repeat(5,i=>rect(-25+i*6,-12,2,12,'181c29'))}
<path fill="#172135" d="M-30-11l12-15h29l15 15Z"/>
${repeat(6,i=>rect(-29+i*2,-13-i*2,29,1,'2c3b4d'))}
<path fill="#668299" d="M-20-26h31v2h-31zm-10 13h29v2h-29Z"/>
<path fill="#573e38" d="M0-11l11-13 12 13v11H0Z"/>
${repeat(6,i=>rect(1+i*4,-11,1,11,'362932'))}
<path fill="none" stroke="#996b48" stroke-width="2" d="M-4-10L15-29v-3h-2M26-10L7-29v-3h2"/>
<path fill="#221e29" d="M6 0v-12h10V0Z"/>
${rect(8,-10,6,10,'433032')+rect(12,-5,1,1,'b37a46')}
<circle cx="-10" cy="-6" r="10" fill="url(#warm)"/>
${rect(-13,-9,6,6,'af5228')+rect(-12,-8,4,4,'ffdd86')+rect(-11,-8,1,4,'a4592a')+rect(-12,-7,4,1,'a4592a')}
</g>
<linearGradient id="sky" x2="0" y2="1"><stop stop-color="#0b1123"/><stop offset=".68" stop-color="#243958"/><stop offset="1" stop-color="#0c1220"/></linearGradient>
<linearGradient id="light" x2="0" y2="1"><stop stop-color="#47cbba" stop-opacity="0"/><stop offset="1" stop-color="#47cbba" stop-opacity=".31"/></linearGradient>
<pattern id="flakes" width="216" height="120" patternUnits="userSpaceOnUse" patternTransform="skewX(-19.29)">${repeat(6,()=>rect(rand(216),rand(120),2,2,'bdd9ef'))}</pattern>
</defs>
<rect width="100%" height="100%" fill="url(#sky)"/>
<g class="aurora"><svg x="-10%" width="120%" height="52%" viewBox="0 0 320 100" preserveAspectRatio="none" ><path fill="url(#light)" d="M-40 0H330V46Q271 96 186 60T-40 94Z"/></svg></g>
<g class="stars">${repeat(62,()=>rect(rand(100)+'%',rand(58)+'%',2,2,'94b6d1'))}</g>
<svg x="26%" y="14%" overflow="visible"><g class="polaris">
<circle r="28" fill="url(#starlight)"/>
<path fill="#b9efff" d="M-1-18h2v12h2v3h3v2h8v2H6v2H3v3H1v12h-2V6h-2V3h-3V1h-8v-2h8v-2h3v-3h2Z"/>
<path fill="#fff" d="M-1-8h2v6h1v1h5v2H2v1H1v6h-2V2h-1V1h-5v-2h5v-1h1Z"/>
</g></svg>
<svg x="79%" y="8%" overflow="visible"><g transform="scale(4)">${[6,10,12,14,14,16,16,16,16,16,16,14,14,12,10,6].map((w,i)=>rect((16-w)/2,i,w,1,'ffcd88')).join('')+rect(3,10,4,2,'edaf75')+rect(6,12,2,1,'edaf75')+rect(11,4,3,2,'edaf75')}</g></svg>
<svg y="73%" overflow="visible">
<rect y="-200" width="100%" height="200" fill="url(#ridge)"/>
<rect y="-152" width="100%" height="152" fill="url(#forest)"/>
<svg x="70%" overflow="visible"><g class="village">
<path fill="#122237" d="M-100 38l22-21 10-3 9-14h26l9-5h74l12 9 10 2 22 32v8h-194Z"/>
<path fill="#31465b" d="M-69 14l10-15h26l9-5h74l12 10-20-4-29 3-34-1-36 3Z"/>
<g transform="translate(30 -5) scale(-.8 .8)">${use('hall')}</g>
<g transform="translate(-32 0)">${use('hall')}</g>
<g transform="translate(4 3)">
<ellipse rx="23" ry="5" fill="url(#warm)"/>
<circle class="warmth" cy="-5" r="17" fill="url(#warm)"/>
${rect(-6,-1,12,2,'43242a')+rect(-4,-2,8,2,'ad4932')}
<g class="flame">
<path fill="#ff6827" d="M-4-1v-5h2v-3h1v-4h1v3h2v5h1v-3h1v7Z"/>
<path fill="#ffce55" d="M-3-1v-3h2v-5h1v3h1v3h1v2Z"/>
${rect(-1,-4,2,3,'fff5ad')}
</g>
${repeat(3,i=>`<g class="spark" style="animation-delay:-${i*.65}s">${rect(i*2-3,-7-i,1,1,'ffbe4f')}</g>`)}
</g>
</g></svg>
<rect width="100%" height="100%" fill="#0c1220"/><rect width="100%" height="48" fill="url(#rock)"/>
<g class="party">${actor('hero',0,22,22,[4,10],'713839')}<g transform="translate(0 0)"><svg x="15%" overflow="visible">${actor('wolf',0,26,16,[6,9,15,18],'476585')}</svg></g></g>
<g transform="scale(1 1)">${actor('bear',0,28,19,[3,7,16,19],'563335')}</g>
</svg>
<rect class="flakes" x="-10%" y="-120" width="130%" height="130%" fill="url(#flakes)" opacity=".38"/>
</svg>`.replace(/\r?\n/g,'')
// A background SVG may not inherit the host document's motion preference.
// Select an explicitly static SVG from the host CSS as well.
const staticSvg = svg.replace('</style>', `
 *{animation:none!important}
 .party{transform:translateX(15%)}
 .bear{transform:translateX(85%)}
 .polaris{opacity:.85}
 .spark{opacity:0}
</style>`.replace(/\r?\n/g, ''))
const image = scene => 'url("data:image/svg+xml,' + scene.replaceAll('<','%3C').replaceAll('>','%3E').replaceAll('#','%23').replaceAll('"',"'") + '")'
const area = '[data-workspace-area="conversation"]'
const css = `${area}{position:relative;isolation:isolate;overflow:clip}
${area}::before{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;background:linear-gradient(90deg,transparent,#080f1f66 32%,#080f1f66 68%,transparent),${image(svg)} center/100% 100% no-repeat}
@media(prefers-reduced-motion:reduce){${area}::before{background-image:linear-gradient(90deg,transparent,#080f1f66 32%,#080f1f66 68%,transparent),${image(staticSvg)}}}
.messages-timeline-scroll{background-color:transparent!important}
.chat-markdown{text-shadow:0 1px 3px #050914,0 0 5px #050914}`

const theme = {
  version: 1,
  id: 'nordwacht',
  name: 'Nordwacht',
  appearance: 'dark',
  author: 'mwin404',
  description: 'An animated Viking village at night with a wolf, a bear and the North Star. Supports reduced motion.',
  colors: {
    canvas: '#0d1526',
    accent: '#ffb668',
    sidebar: '#0b1220',
    codeBackground: '#0c1322',
    messageSurface: '#233450',
    text: '#f4f6ff'
  },
  css
}

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Nordwacht · T3 Code theme preview</title>
<style>body{margin:0;background:${theme.colors.canvas}}main{height:100dvh}${css}</style>
</head>
<body><main data-workspace-area="conversation" role="img" aria-label="A Viking and a wolf near a village under the northern lights"></main></body>
</html>
`
const path = require('node:path')
fs.writeFileSync(path.join(__dirname, 'nordwacht.json'), JSON.stringify(theme, null, 2) + '\n')
fs.writeFileSync(path.join(__dirname, 'nordwacht.html'), html)
