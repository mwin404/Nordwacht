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
const santa=sprite('santa',`
......rrrrrr
....rrrrrrrrr
...rrrwwwwwwww
..ww.wwssskss
..ww.wwsssssso
.....wwwwwwww
..yyrrwwwwww
.toorrrawwwrrww
tttorrrawwrrrww
tttoooorrkk
tttorrkyykkk
yytttrrrrrrr....yy
.yrrrrrrrrrrrrrry
.byrrrrrrrrrrrby
..byyyyyyyyyyyy...y
....b.......b....yy
..yyyyyyyyyyyyyyy`)
const deer=sprite('deer',`
.........y..y
.......y.yy.y
.......yyyyyy
..........hht
........hhtktto
ww......hhttt
.tthhhhhtt
..htttthht
..hhhhhht
.hh....ht
hb......hb`)
// Each cloud follows the same slope a little later than the previous one.
const avalanche=`<g transform="translate(0 -175)">
${repeat(5,i=>`<g transform="translate(${i*3} ${i*2})">
<g class="slide" style="animation-delay:${240+i*.42}s">
<path fill="#9ac8de" d="M-12 0h4v-4h5v-3h7v4h5v3h4v5h-25Z"/>
<path fill="#effaff" d="M-10 0h3v-4h5v-3h5v3h4v3H1v-1h-5v3h-6Z"/>
${rect(-14,-4,2,2,'d7f0ff')+rect(9,-7,3,2,'b8deff')+rect(-5,-10,2,2,'ffffff')}
</g></g>`)}</g>`
const sleigh=`<svg y="12%" overflow="visible"><g class="flight">
<g class="team"><path stroke="#e9b55b" fill="none" d="M17 11Q28 13 34 6Q46 10 54 3"/>
${use('santa')+use('deer',23,-1)+use('deer',43,-4)}
${repeat(7,i=>rect(-3-i*4,12+(i*7)%5,1,1,'ffdd98'))}
</g></g></svg>`
// The walk repeats every 30 seconds. Each skit occupies a different phase
// modulo 180 seconds (the common divisor of the three event periods).
const skitsAt = [
  ['wolfBreak', 'regular', 720, 720],
  ['drink', 'rest', 900, 930],
  ['thunder', 'hideForBolt', 2700, 2760]
]
let skitCSS = ''
function cue(name, period, start, frames, base='') {
  const keys = Object.entries(frames).sort(([a],[b])=>a-b).map(([time,style])=>
    (100*time/period).toFixed(6)+'%{'+style+'}').join('')
  skitCSS += '@keyframes '+name+'{'+keys+'}.'+name+'{'+base+'animation:'+name+' '+period+'s linear '+start+'s infinite}'
}
const move = (x,y=0,angle=0) => 'transform:translate('+x+'%,'+y+'px) rotate('+angle+'deg)'
const on='opacity:1', off='opacity:0'
for (const [name,mask,period,start] of skitsAt) {
  cue(name,period,start,{0:on,9.999:on,10:off,[period-.001]:off},'opacity:0;')
  cue(mask,period,start,{0:off,9.999:off,10:on,[period-.001]:on})
}
function sequence(index) {
  const [,,period,start]=skitsAt[index]
  return (name,frames)=>cue(name,period,start,frames)
}
const wolfCue=sequence(0), beerCue=sequence(1), boltCue=sequence(2)
const walker=actor('hero',0,22,22,[4,10],'713839')
const hound=actor('wolf',0,26,16,[6,9,15,18],'476585')
const stillHero=walker.replaceAll('class="leg ', 'class="still ').replace('class="bob"','')
const stillWolf=hound.replaceAll('class="leg ', 'class="still ').replace('class="bob"','')
const east='transform:scaleX(1)',west='transform:scaleX(-1)'
wolfCue('dash',{0:move(6),3:move(21),6.2:move(21),7:move(18),7.6:move(14,-40),8.2:move(10),9:move(8),10:move(11.333)})
wolfCue('aboutFace',{0:east,3.2:east,3.21:west,9:west,9.01:east})
wolfCue('paws',{0:move(18),1:move(17),3.7:move(14),5.4:move(14),7:move(24),10:move(23.333)})
wolfCue('squat',{0:east,3.6:east,4:'transform:scaleY(.62) rotate(-10deg)',5.3:'transform:scaleY(.62) rotate(-10deg)',5.6:east})
wolfCue('poo',{0:off,4.7:off,5:on,8.7:on,9.7:off})
beerCue('stagger',{0:move(6),2.6:move(6),3.2:move(7,0,-13),3.9:move(8,0,15),4.6:move(9,0,-16),5.2:move(10,0,17),5.6:move(10,-25,88),8.7:move(10,-25,88),9.5:move(10,0,-8),10:move(11.333)})
beerCue('horn',{0:off,.4:off,.7:on,2.4:on,2.7:off})
beerCue('snore',{0:off,5.6:off,6:on,8.2:on,8.7:off})
beerCue('waiting',{0:move(18),3:move(25),8.7:move(25),10:move(23.333)})
beerCue('lookBack',{0:east,.4:east,.41:west,8.7:west,8.71:east})
boltCue('strike',{0:off,1.4:off,1.46:on,1.8:off})
boltCue('bones',{0:off,1.45:off,1.46:on,2.1:on,2.11:off})
boltCue('stunned',{0:on,1.45:on,1.46:off,2.1:off,2.11:on})
boltCue('soot',{0:off,2:off,2.3:on,6:on,7:off})
boltCue('resume',{0:move(6),4:move(6),10:move(11.333)})
boltCue('follow',{0:move(18),4:move(18),10:move(23.333)})
skitCSS+='.snore path,.soot path{animation:ember 1.6s steps(10) infinite}.soot path:nth-child(2){animation-delay:-.8s}'
const boneArt=sprite('bonesArt',`
....iiiiiii
...iwwwwwwwi
..iyyyyyyyyyi
...wwwwwwwww
...wkkwwwkkw
...wkkwwwkkw
....wwwkwww
.....wkwkw
.......w
..wwwwwwwwwww
.w..w..w..w..w
.w..wwwwwww..w
w...w..w..w...w
w...wwwwwww...w
.......w
.....wwwww
.....w...w
....w.....w
....w.....w
...w.......w
...w.......w
...ww......ww`)
const skits=`<defs>${boneArt}</defs>
<g class="wolfBreak">
<svg x="14%" overflow="visible"><g class="size"><g class="poo">
${rect(-4,-2,8,2,'894627')+rect(-3,-3,6,2,'b66a36')+rect(-1,-5,2,2,'c37a45')}
</g></g></svg>
<g class="paws"><g class="squat">${stillWolf}</g></g>
<g class="dash"><g class="aboutFace">${walker}</g></g>
</g>
<g class="drink">
<g class="waiting"><g class="lookBack">${stillWolf}</g></g>
<g class="stagger">${stillHero}
<g class="size"><g class="horn" transform="translate(2 -15)">
<path fill="#f3bd57" d="M0-2h5v1h4v-1h2v-3h2v5h-2v2H5v2H0Z"/>
${rect(0,-2,2,6,'fff1aa')+rect(4,1,3,3,'f3aa74')}
</g></g></g>
<svg x="11%" overflow="visible"><g class="snore" fill="#def6ff" transform="translate(12 -49) scale(2)">
<path d="M0 0h6v2L2 5h4v2H0V5l4-3H0Z M8-8h8v2l-5 5h5v2H8v-2l5-5H8Z"/>
</g></svg></g>
<g class="thunder">
<g class="follow">${hound}</g>
<g class="resume">
<g class="stunned">${walker}</g>
<g class="size">
<g class="bones">${use('bonesArt',-7,-22)}</g>
<g class="strike" transform="translate(10 0)">
<path fill="#95d7ff" d="M18-96L-2-49H7L-6-21H1L-5 0 11-27H3L18-55H9Z"/>
<path fill="#fff9cd" d="M16-89L2-51H10L-3-23H4L-3-4 9-25H1L15-53H6Z"/>
</g>
<g class="soot" fill="#b9c9d4"><path d="M-3-22h3v-3h-3Z"/><path d="M1-23h2v-2H1Z"/></g>
</g></g></g>`

const raven = sprite('raven',`
.............iiii
............igkkka
..........igakkykkggg
...gggggggakkkkkkkkkkk
gaakkkkkkkkkkkkkk
..aaakkkkkkkkkkk
...akkkkaaaaakk
..akk.....kkk`)
const wing = sprite('wing',`
iii
.gaig.ig
..akkgaagi
...gkkkkkaag
..gaakkkkkkag
....aakkkkkkk
......aakkkkkk
........aakkkk
.........aakk`)
const ravens = ['hugin','munin'].map((name,i)=>`
<svg y="${i ? 52 : 48}%" overflow="visible">
<g class="ravenFlight ${name}"><g class="ravenSize">
<g class="flap" transform-origin="0 0">${use('wing',-11,-9)}</g>
${use('raven',-11,-4)}
</g></g></svg>`).join('')
const sleepingBear=sprite('sleepingBear',`
........kkkkkkkkk
......kkthhhhhhhtkk
....kkthhhhhhhhhhhhk
...kthhhhhhhhhhhhhttkkk..kk
..khhhhhhhhhhhhhhhkhthkkkhhk
.khhhhhhhhhhhhffhhkffhhttthk
kkhhhhtthhhhfffffhhhhhhhhhthk
kfhhhtthhfffffffffhhtkkkhttkkk
kkhhhhhffffffffffffhhhhttttkkk
.khhhhfffffffddfffffhhhhttttfk
.kffhhffffffddddffhhhhhffffkk
..kkfffffffkkkkkkfftttfkkttfk
....kkkkkkk......kkkkkkkkkkk`)
const den=`<svg x="91%" overflow="visible"><g class="bear nap">
<g class="size"><g class="breathing" transform-origin="0 0">
<g transform="scale(-1 1)">${use('sleepingBear',-14,-13)}</g></g></g>
<g class="letters" fill="#c1d9ef">${repeat(4,i=>`
<g transform="translate(${-31-i*11} ${-36-i*7}) scale(${1+i*.2})">
<path class="zzz" style="animation-delay:-${(4-i)*.65}s" d="M0 0h6v2L2 6h4v2H0V6l4-4H0Z"/>
</g>`)}</g></g></svg>`
const eventStyles=`
@keyframes awake{0%,39.7%,100%{opacity:1}40%,99.7%{opacity:0}}
@keyframes asleep{0%,39.7%,100%{opacity:0}40%,99.7%{opacity:1}}
@keyframes breathe{to{transform:scaleY(.94)}}
@keyframes doze{0%,100%{opacity:.24;transform:translateY(0)}50%{opacity:.95;transform:translateY(-5px)}}
.awake{animation:awake 300s linear infinite}
.bear.nap{animation:asleep 300s linear infinite}
.breathing{animation:breathe 2.6s ease-in-out infinite alternate}
.zzz{animation:doze 3.6s ease-in-out infinite}
@media(max-width:700px),(max-height:550px){.letters{transform:translate(17px,-4px) scale(.75)}}
@keyframes ravenPass{
 0%{transform:translate(-36px,0)}
 3%{transform:translate(calc(25% - 18px),-12px)}
 6%{transform:translate(50%,7px)}
 9%{transform:translate(calc(75% + 18px),-7px)}
 12%,100%{transform:translate(calc(100% + 36px),0)}
}
@keyframes wingbeat{
 0%,24%,48%{transform:scaleY(1)}
 12%,36%{transform:scaleY(-.95)}
 60%,88%{transform:scaleY(.28)}
}
.ravenFlight{transform:translateX(-36px);animation:ravenPass 75s linear 75s infinite}
.munin{animation-delay:75.95s}
.ravenSize{transform:scale(2)}
.flap{animation:wingbeat 2.4s steps(4) infinite}
.munin .flap{animation-duration:2.1s}
@media(max-width:700px){.ravenSize{transform:scale(1.5)}}
@keyframes slide{
 0%,1.8%,100%{opacity:0}
 0%{transform:translate(0,0) scale(.25)}
 .3%{opacity:.95;transform:translate(-9px,10px) scale(.6)}
 1%{opacity:1;transform:translate(-46px,52px) scale(1.35)}
 1.8%,100%{transform:translate(-96px,106px) scale(2.4)}
}
.slide{opacity:0;animation:slide 240s linear infinite}
@keyframes crossing{
 0%{transform:translate(-200px,12px)}
 .1%{transform:translate(calc(20% - 120px),-18px)}
 .2%{transform:translate(calc(40% - 40px),4px)}
 .3%{transform:translate(calc(60% + 40px),-15px)}
 .4%{transform:translate(calc(80% + 120px),8px)}
 .5%,100%{transform:translate(calc(100% + 200px),-10px)}
}
.flight{transform:translateX(-200px);animation:crossing 3600s linear 3600s infinite}
.team{transform:scale(3)}
@media(max-width:700px),(max-height:550px){.team{transform:scale(2)}}
`
const skySeed = seed
const sceneSvg=animated=>`<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" shape-rendering="crispEdges">
<style>
.size{transform:scale(3)} .bear .size{transform:scale(4)}
@media(max-width:700px),(max-height:550px){.size{transform:scale(2)}.bear .size{transform:scale(2.5)}}
@media(max-width:420px){.size{transform:scale(1.5)}.bear .size{transform:scale(2)}}
.ground{transform:translateY(-154px)}
@media(max-height:650px){.ground{transform:translateY(-128px)}}
@media(max-height:460px){.ground{transform:translateY(-104px)}}
@keyframes travel{0%,100%{transform:translateX(6%)}50%{transform:translateX(14%)}}
@keyframes turn{0%,50%,97%,100%{transform:scaleX(1)}51%,96%{transform:scaleX(-1)}}
@keyframes patrol{0%,100%{transform:translateX(91%)}45%,55%{transform:translateX(76%)}}
@keyframes step{from{transform:translateX(-1px)}to{transform:translateX(1px)}}
@keyframes hop{to{transform:translateY(-1px)}}
@keyframes shimmer{to{opacity:.28;transform:translate(6%,-3%)}}
@keyframes glow{to{opacity:.25}}
@keyframes polaris{0%,6%,100%{opacity:0}1.5%,3.5%{opacity:1}2.5%{opacity:.68}}
.polaris{opacity:0;animation:polaris 150s ease-in-out 3s infinite}
@keyframes snow{to{transform:translate(-42px,120px)}}
.party{animation:travel 30s linear infinite}.party .face{animation:turn 30s steps(1) infinite}
.bear{animation:patrol 20s linear infinite}.bear .face{animation:turn 20s steps(1) infinite;scale:-1 1}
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
.grove{transform:translateY(-95px)}
@media(max-width:700px),(max-height:550px){.grove{transform:translateY(-65px) scale(.72)}}
@media(max-width:420px){.grove{transform:translateY(-52px) scale(.55)}}
@keyframes descent{
 0%,99.3%{opacity:0;transform:translate(155px,-465px)}
 99.48%{opacity:1}
 99.99%{opacity:1;transform:translate(0,0)}
 100%{opacity:0;transform:translate(0,0)}
}
@keyframes ignite{0%,5.5%,100%{opacity:0}.25%,3%{opacity:1}}
@keyframes burst{0%{opacity:1;transform:scale(.3)}.35%,100%{opacity:0;transform:scale(1.7)}}
.comet,.burn,.impact{opacity:0}
.comet{animation:descent 300s linear infinite}
.burn{animation:ignite 300s linear 300s infinite}
.impact{animation:burst 300s ease-out 300s infinite}
${animated ? eventStyles+skitCSS : ''}
</style><defs>${defs}${animated ? santa+deer+raven+wing+sleepingBear : ''}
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
<svg x="14%" y="14%" overflow="visible"><g class="polaris">
<circle r="28" fill="url(#starlight)"/>
<path fill="#b9efff" d="M-1-18h2v12h2v3h3v2h8v2H6v2H3v3H1v12h-2V6h-2V3h-3V1h-8v-2h8v-2h3v-3h2Z"/>
<path fill="#fff" d="M-1-8h2v6h1v1h5v2H2v1H1v6h-2V2h-1V1h-5v-2h5v-1h1Z"/>
</g></svg>
<svg x="79%" y="8%" overflow="visible"><g transform="scale(4)">${[6,10,12,14,14,16,16,16,16,16,16,14,14,12,10,6].map((w,i)=>rect((16-w)/2,i,w,1,'ffcd88')).join('')+rect(3,10,4,2,'edaf75')+rect(6,12,2,1,'edaf75')+rect(11,4,3,2,'edaf75')}</g></svg>
${animated ? sleigh : ''}
<svg y="100%" overflow="visible"><g class="ground">
<svg x="62%" overflow="visible">
<rect transform="translate(-228 0)" x="-100%" y="-200" width="300%" height="200" fill="url(#ridge)"/>
${animated ? avalanche : ''}
</svg>
<rect y="-152" width="100%" height="152" fill="url(#forest)"/>
<svg x="12%" overflow="visible"><g class="grove">
<path fill="#102036" d="M-104 80l45-40 29-8h66l28 8 50 50v13h-218Z"/>
<path fill="#263b50" d="M-77 56l20-18 25-6h69l26 7 12 13-27-10-73-2-29 3Z"/>
${[[-35,1.1],[0,1.55],[36,1.25]].map(([x,s],i)=>`
<g transform="translate(${x} 38) scale(${s})" fill="#254455">
${use('tree')}
<g class="burn" style="animation-delay:${[301,300,302][i]}s">
<circle cy="-23" r="25" fill="url(#warm)"/>
${repeat(3,j=>`<g transform="translate(${[0,-4,4][j]} ${-25+j*6}) scale(${1.15-j*.16})"><g class="flame" style="animation-delay:-${i*.17+j*.23}s">${use('fire')}</g></g>`)}
<g class="spark">${rect(-3,-35,2,2,'ffb848')+rect(4,-30,1,2,'ffd977')}</g>
</g></g>`).join('')}
<g class="comet">
<circle r="23" fill="url(#warm)"/>
<path fill="#f36432" d="M-6 0L32-96 6 3Z"/>
<path fill="#ffb947" d="M-4 0L17-50 5 2Z"/>
${rect(-4,-5,9,9,'fff2af')+rect(13,-23,3,3,'ffb765')+rect(4,-32,2,4,'de6531')}
</g>
<g class="impact"><circle r="45" fill="url(#warm)"/>${repeat(8,i=>`<g transform="rotate(${i*45})">${rect(-1,10,3,8,'ffca6c')}</g>`)}</g>
</g></svg>
<svg x="82%" overflow="visible"><g class="village">
<path fill="#122237" d="M-100 38l22-21 10-3 9-14h26l9-5h74l12 9 10 2 22 32v8h-194Z"/>
<path fill="#31465b" d="M-69 14l10-15h26l9-5h74l12 10-20-4-29 3-34-1-36 3Z"/>
<g transform="translate(30 -5) scale(-.8 .8)">${use('hall')}</g>
<g transform="translate(-32 0)">${use('hall')}</g>
<g transform="translate(4 3)">
<ellipse rx="23" ry="5" fill="url(#warm)"/>
<circle class="warmth" cy="-5" r="17" fill="url(#warm)"/>
${rect(-6,-1,12,2,'43242a')+rect(-4,-2,8,2,'ad4932')}
<g class="flame">
<g id="fire">
<path fill="#ff6827" d="M-4-1v-5h2v-3h1v-4h1v3h2v5h1v-3h1v7Z"/>
<path fill="#ffce55" d="M-3-1v-3h2v-5h1v3h1v3h1v2Z"/>
${rect(-1,-4,2,3,'fff5ad')}
</g>
</g>
${repeat(3,i=>`<g class="spark" style="animation-delay:-${i*.65}s">${rect(i*2-3,-7-i,1,1,'ffbe4f')}</g>`)}
</g>
</g></svg>
<rect width="100%" height="100%" fill="#0c1220"/><rect width="100%" height="48" fill="url(#rock)"/>
${animated ? skits : ''}<g class="regular"><g class="rest"><g class="hideForBolt"><g class="party">${actor('hero',0,22,22,[4,10],'713839')}<svg x="12%" overflow="visible">${actor('wolf',0,26,16,[6,9,15,18],'476585')}</svg></g></g></g></g>
<g class="awake">${actor('bear',0,28,19,[3,7,16,19],'563335')}</g>
${animated ? den : ''}
</g></svg>
${animated ? ravens : ''}
<rect class="flakes" x="-10%" y="-120" width="130%" height="130%" fill="url(#flakes)" opacity=".2"/>
</svg>`.replace(/\r?\n/g,'')
// A background SVG may not inherit the host document's motion preference.
// Select an explicitly static SVG from the host CSS as well.
const svg = sceneSvg(true)
seed = skySeed
const staticSvg = sceneSvg(false).replace('</style>', `
 *{animation:none!important}
 .party{transform:translateX(7%)}
 .bear{transform:translateX(90%)}
 .polaris{opacity:.85}
 .spark{opacity:0}
</style>`.replace(/\r?\n/g, ''))
const image = scene => 'url("data:image/svg+xml,' + scene.replaceAll('<','%3C').replaceAll('>','%3E').replaceAll('#','%23').replaceAll('"',"'") + '")'
const area = '[data-workspace-area="conversation"]'
const css = `${area}{position:relative;isolation:isolate;overflow:clip}
${area}::before{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;background:linear-gradient(90deg,transparent 8%,#080f1fb3 24%,#080f1fb3 76%,transparent 92%),${image(svg)} center/100% 100% no-repeat}
@media(prefers-reduced-motion:reduce){${area}::before{background-image:linear-gradient(90deg,transparent 8%,#080f1fb3 24%,#080f1fb3 76%,transparent 92%),${image(staticSvg)}}}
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
