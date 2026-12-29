const fs = require('node:fs')
// Sprite rows use one letter per color and dots for transparent pixels.
const colors = {p:'7042aa',k:'131726',d:'382338',b:'713839',r:'c54c2f',o:'ff923e',y:'ffda83',s:'e8a36a',w:'e7f6f7',i:'87bdce',g:'476585',a:'263654',f:'563335',h:'97553b',t:'cf8756'}
// Split moving details from the same pixel grid to keep their joints aligned.
function sprite(id,rows,part){
 if(part){
  const grid=rows.trim().split('\n')
  const layers=['body',...new Set(grid.flatMap((row,y)=>[...row].map((_,x)=>part(x,y))).filter(Boolean))]
  return '<g id="'+id+'">'+layers.map(name=>{
   const mask=grid.map((row,y)=>[...row].map((c,x)=>(part(x,y)||'body')===name?c:'.').join('')||'.').join('\n')
   return sprite(name,mask).replace('id=', 'class=')
  }).join('')+'</g>'
 }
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
......kk........kk`,(x,y)=>x<5&&y<=7?'tail':x>=21&&y<2?'ear':null)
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
// Pixel rectangles use integer coordinates. Percent positions stay on <use>.
const rect=(x,y,w,h,c)=>h ? `<path fill="#${c}" d="M${x} ${y}h${w}v${h}H${x}Z"/>` : ''
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
// A fixed seed keeps the forest and sky identical across builds.
let seed=92
const rand=n=>(seed=seed*16807%2147483647)%n
const use=(id,x=0,y=0)=>`<use href="#${id}"${x ? ' x="'+x+'"' : ''}${y ? ' y="'+y+'"' : ''}/>`
const tree='<g id="tree"><path d="M-1 0v-7h-9v-2h2v-3h2v-3h-2v-2h2v-3h2v-3h-2v-2h2v-3h2v-4h1v-4h2v4h1v4h2v3h2v2H4v3h2v3h2v2H6v3h2v3h2v2H1v7Z"/></g>'
const feet = Object.entries({hero:'713839',wolf:'476585',bear:'563335'})
 .map(([id,color])=>`<g id="${id}Foot">${rect(0,0,3,5,'111521')+rect(1,1,2,3,color)+rect(1,4,4,1,'111521')+rect(2,3,2,1,color)}</g>`).join('')
const defs=hero+wolf+bear+tree+feet+`
<pattern id="ridge" width="520" height="200" patternUnits="userSpaceOnUse">
<path fill="#1e3453" d="M0 180L90 87 134 125 228 20 341 143 420 75 520 180V200H0Z"/>
<path fill="#314c69" d="M174 81L228 20 279 76 251 62 246 77 218 52 211 69 204 62Z M57 121L90 87 124 117 91 104 85 115 79 110Z"/>
<path fill="#182943" d="M228 20L341 143 420 75 520 180V200H0V180L91 126 145 164 203 107 239 97 219 80 248 68Z"/>
</pattern>
<pattern id="forest" width="420" height="152" patternUnits="userSpaceOnUse">
${['182e44','112338','0b182a'].map((c,j)=>'<g fill="#'+c+'">'+repeat(15,i=>`<use href="#tree" transform="translate(${i*30+rand(12)} 155) scale(${(20+rand(20)-6*j)/10})"/>`)+'</g>').join('')}
</pattern>
<pattern id="rock" width="96" height="48" patternUnits="userSpaceOnUse">
${rect(0,0,96,48,'101725')+rect(0,0,96,4,'66889b')+rect(0,4,96,5,'31506b')+repeat(12,i=>rect(i*8,9,8,rand(4)*3,'20354b'))+repeat(13,i=>rect(rand(23)*4,19+rand(6)*4,8,4,'1a2539'))}
</pattern>`
function actor(id,width,height,legs,body=use(id)){
 const stride=legs.map((x,i)=>`<use class="leg l${i%2}" href="#${id}Foot" x="${x}" y="${height-5}"/>`).join('')
 return `<g class="${id}"><g class="size"><g class="face"><g transform="translate(${-width/2} -${height})">${stride}<g class="bob">${body}</g></g></g></g></g>`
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
    Number((100*time/period).toFixed(6))+'%{'+style+'}').join('')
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
const walkingHero=actor('hero',22,22,[4,10])
const walkingWolf=actor('wolf',26,16,[6,9,15,18])
const walker=use('walkingHero'), hound=use('walkingWolf')
const stillHero=walkingHero.replaceAll('class="leg ', 'class="still ').replace('class="bob"','')
const stillWolf=walkingWolf.replaceAll('class="leg ', 'class="still ').replace('class="bob"','')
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
// The three original skits occupy seconds 0–10 and 30–40 of a minute.
// Give each new character scene its own slot, even after many repeats.
const episodes = {
  fetching:[10,0,10,110], honey:[10,60,10], keg:[15,240,10],
  penguin:[7,16,7], serpent:[29,44,12], valkyrie:[31,31,13],
  moose:[16,28,10], bucket:[9,50,12],
  fish:[3,37,3.2], spirit:[13,15,13], relic:[17,33,11], eclipse:[26,16,13],
  eyes:[15,0,7,131], football:[15,0,10,390],
  shower:[8,5,8], snowman:[18,11,6.8], ship:[20,17,20], theft:[22,41,8],
  dragon:[25,35,12], alarm:[33,24,5.8], saucer:[37,42,10], bridge:[40,20,16],
  blood:[45,50,9], fenrir:[55,18,5.8], volcano:[70,32,11], gold:[180,70,30]
}
const transform = value => 'transform:'+value
const scale = n => transform('scale('+n+')')
const xy = (x,y) => transform('translate('+x+'px,'+y+'px)')
const at = (x,y=0) => transform('translate('+x+'%,'+y+'px)')
const tilt = n => transform('rotate('+n+'deg)')
const group=(name,body)=>`<g class="${name}">${body}</g>`
const anchor=(x,y,body)=>`<svg x="${x}%" y="${y}" overflow="visible">${body}</svg>`
function timed(event,name,frames,base=''){
  const [minutes,offset,,first=minutes*60+offset]=episodes[event]
  cue(name,minutes*60,first,frames,base)
}
function show(event,fade=.4){
  const duration=episodes[event][2]
  timed(event,event,{0:off,[fade]:on,[duration-fade]:on,[duration]:off},'opacity:0;')
}
for(const event of ['shower','ship','dragon','saucer','bridge','volcano']) show(event)
for(const name of ['snowman','theft','alarm']){
  const end=episodes[name][2]
  show(name,.08)
  timed(name,'hide'+name,{0:on,.08:off,[end-.08]:off,[end]:on})
}
const hidePatrol=body=>group('hidesnowman',group('hidetheft',group('hidealarm',body)))
// Sky and distant mountains
const meteors=group('shower',repeat(6,i=>{
 const start=i*.85
 timed('shower','meteor'+i,{0:off,[start]:off+';'+xy(0,0),[start+.3]:on,[start+1.9]:off+';'+xy(-180,95)})
 return anchor(30+i*12,(5+i%3*6)+'%',group('meteor'+i,'<path fill="#90bdd9" d="M0 0l69-35L3 3Z"/>'+rect(0,0,4,4,'fff1c8')))
}))
const rainbow=group('bridge',`<svg x="62%" y="-180" overflow="visible">
<g transform="scale(.5)"><path fill="none" stroke="#e78791" stroke-width="8" d="M0 0Q-134-222-276 134"/>
<path fill="none" stroke="#ffcd84" stroke-width="7" d="M0 7Q-134-208-276 141"/>
<path fill="none" stroke="#57ebd2" stroke-width="7" d="M0 14Q-134-194-276 148"/>
<path fill="none" stroke="#9287ff" stroke-width="7" d="M0 21Q-134-180-276 155"/></g></svg>`)
timed('volcano','lavaFlow',{0:scale(0),3:scale(1),8:scale(1),11:scale(0)})
const eruption=group('volcano',`<circle cy="-5" r="52" fill="url(#warm)"/>
<g class="lavaFlow"><path fill="#ef5627" d="M-5 5L-9-23-4-14 1-47 4-18 12-29 5 5 28 31 16 24 31 43 2 11-9 23-5 10-30 36Z"/>
<path fill="#ffca55" d="M-2 2L1-27 4 4 13 16 1 7-14 19Z"/></g>
${repeat(7,i=>`<g transform="rotate(${(i-3)*18})"><g class="spark" style="animation-delay:-${i*.3}s">${rect(-2,-30-i%3*9,4,5,'ffae45')}</g></g>`)}`)
timed('blood','redMoon',{0:off,1.4:on,7:on,9:off},'opacity:0;')
const moonGlow=group('redMoon','<circle cx="8" cy="8" r="15" fill="url(#warm)"/><circle cx="8" cy="8" r="7.9" fill="#dc3822" opacity=".92"/><path fill="#a02a2e" d="M2 9h4v3h3v2H5ZM10 3h3v2h-3Z"/>')
// A passing longship with a striped square sail and round shields.
timed('ship','voyage',{0:xy(-48,0),20:transform('translate(calc(100% + 48px),0)')})
const longship=group('ship',`<g class="voyage"><g transform="translate(0 80)"><g class="hull">
<g class="bob"><path fill="#341e29" d="M-45-21l14 6h29v-46h4v46h29l8-10v-9h9v6h-5v7L32-1h-63Z"/>
<path fill="#edcda0" d="M-21-54H20L14-23H-27Z"/>
<path fill="#c34534" d="M-15-54h7l-6 31h-7ZM0-54h7L1-23h-7ZM13-54h7l-6 31H7Z"/>
${repeat(5,i=>`<circle cx="${i*13-26}" cy="-10" r="5" stroke="#efba61" stroke-width="2" fill="#993628"/>`)}</g>
${rect(-40,0,78,2,'7cacc4')+rect(-33,5,61,2,'5283a2')}</g></g></g>`)
// Only the ship moves. Paint the near shore last so it hides the hull at both ends.
const shoreLayer=body=>`<svg width="100%" height="125" viewBox="0 0 600 125" preserveAspectRatio="none">${body}</svg>`
// Reflect the same distant treeline below the waterline, compressed vertically.
const water=shoreLayer(`
<defs>
<pattern id="pines" width="124" height="32" patternUnits="userSpaceOnUse">
<g fill="#234057"><path d="M0 26l41-4 28 5 36-4 19 3v6H0Z"/>
${[.58,.78,.46,.64,.88,.57,.72,.44,.53].map((s,i)=>`<use href="#tree" transform="translate(${7+i*14} 30) scale(.8 ${s})"/>`).join('')}</g>
</pattern>
<g id="treeline"><path fill="url(#pines)" d="M0 0H600V32H0Z"/></g>
</defs>
<use href="#treeline" transform="translate(0 30)"/>
<linearGradient id="depth" x2="0" y2="1"><stop stop-color="#335775"/><stop offset="1" stop-color="#142d47"/></linearGradient>
<path fill="url(#depth)" d="M8 62H592V107H8Z"/>
<use href="#treeline" transform="translate(0 76.4) scale(1 -.45)" opacity=".75"/>
<path fill="#8fb9ce" opacity=".23" d="M40 60l164-3 85 2 123-3 142 6-211 1-158 1Z"/>
<path fill="#25435d" d="M12 62h242l-19 4h-63l-18 5H12ZM588 62H365l18 5h61l20 4h124Z"/>
<path class="glints" fill="#77accc" opacity=".65" d="M252 62h118v1H252ZM201 72h46v1h-46ZM283 68h31v1h-31ZM311 77h54v1h-54ZM397 74h43v1h-43ZM139 84h65v1h-65ZM233 90h44v2h-44ZM348 88h38v1h-38ZM438 82h54v1h-54ZM314 97h46v1h-46Z"/>`)
const banks=shoreLayer(`
<path fill="#12263c" d="M0 37L43 49 61 61 93 66 118 73 77 76 48 90H0ZM600 38L555 49 528 63 488 72 515 76 585 86H600Z"/>
<path fill="#0b182a" d="M0 30L39 49 66 81 116 87 90 91 169 103 224 102 258 107 357 105 393 101 457 103 493 90 548 83 568 51 600 36V125H0Z"/>
<path fill="#213c52" d="M91 91h84l-19 3h-41ZM455 96l45-8h36l-31 6Z"/>
<path fill="#263e53" d="M117 99l11-12h14l9 16ZM179 105l7-7h9l5 8ZM433 105l11-12h14l8 10Z"/>
<path fill="#7694a9" d="M123 92l5-5h14l3 4-12-1ZM184 101l2-3h9l1 2ZM440 97l4-4h14l3 4-12-2Z"/>
<g fill="#0b182a">${[10,28,47,63,536,557,576,594].map((x,i)=>`<use href="#tree" transform="translate(${x} 82) scale(1 ${[2.2,1.8,1.45,.95,1,1.45,2,2.2][i]})"/>`).join('')}</g>`)
// The peak is at 62% of the scene, or 73⅓% across the fjord. Match the slide's
// pixel offset so the trees and ripples stay under the snow on narrow screens.
const shoreline=anchor(73.333,62,`<g transform="translate(-86 0)">
<g fill="#152e41">${[.72,.94,.8].map((s,i)=>`<g transform="translate(${i*16-16} 0) scale(${s})"><g class="tremor" style="animation-delay:${244+i*.17}s">${use('tree')}</g></g>`).join('')}</g>
<g class="powder"><path fill="#adc9df" d="M-32 0v-5h6v-5h8v3h6v-7h6v-4h11v5h5v5h8v-4h8v6h6v6Z"/>
<path fill="#ebf6ff" d="M-25-10h7v3h-7ZM-6-18H5v4H-6ZM18-12h8v3h-8Z"/></g>
${repeat(3,i=>`<path class="ripple" style="animation-delay:${245+i*1.35}s" stroke="#90c3de" stroke-width="1.5" vector-effect="non-scaling-stroke" fill="none" d="M-100 1Q-84 18-21 19M-16 19Q76 22 100 1"/>`)}
</g>`)
const fjord=()=>`<svg x="18%" y="-125" width="60%" height="125" overflow="hidden">${water}${shoreline+snake+trout+longship}${banks}</svg>`
// The dragon approaches the campfire from behind the ridge.
timed('dragon','swoop',{0:at(-41,-40),3:at(-20,-131),5:at(0,-95),8:at(0,-95),12:at(32,-205)})
timed('dragon','breath',{0:off,5:off,5.4:on,7.6:on,8:off})
timed('dragon','flare',{0:scale(1),5:scale(1),6:scale(2.4),9:scale(1)})
const wyrm=group('dragon',`<g class="swoop">
<path fill="#498d83" d="M-31-10L-63-4-96-25-74 0-35 9-9 1-5-13 9-9 11-18-4-23-12-34-11-20-20-7Z"/>
<g class="flap"><path fill="#2c6564" stroke="#64ac99" stroke-width="2" d="M-24-3L-48-49-91-39-71-25-68-10-49-19Z"/></g>
<path fill="#8fcdb0" d="M-59 0L-49-13-44-5-39-16-33-6-25-18-22-9-13-22-15-6-35 5Z"/>
<path fill="#68b8a1" d="M-40 3l-7 12h10l-2-5 7-5M-20 1l9 12h8l-9-7V0"/>
<path fill="#dbb674" d="M-10-18l-12-15 17 10M5-13l3 6 2-7"/>
${rect(0,-19,4,3,'ffdc65')}<g class="breath">
<path fill="#ff5224" d="M6-9L20 21 9 16 22 51 9 43 18 90-5 92 3 55-4 60 6 22 0 29Z"/>
<path fill="#ffd46a" d="M8 3L13 43 8 39 12 92 1 92 7 42Z"/></g></g>`)
// On the two bear events, replace either the sleeping or walking pose.
const bearActor=actor('bear',28,19,[3,7,16,19],use('bear')+'<g transform="translate(28 6)"><path class="frost" fill="#cdf2ff" d="M0 0h2v-1h2v2H0ZM5-2h1v1H5Z"/></g>')
const hideBear=body=>group('hidealarm',group('hideSaucer',body))
timed('saucer','hideSaucer',{0:on,.5:off,9.5:off,10:on})
timed('saucer','lift',{0:xy(0,0),2:xy(0,0)+';opacity:1',3.65:xy(0,-107)+';opacity:1',4:xy(0,-118)+';opacity:0',5:xy(0,-118)+';opacity:0',5.1:on,6.5:xy(0,-41)+' rotate(180deg)',7.6:xy(0,0)+' rotate(360deg)',8:xy(0,-9)+' rotate(360deg)',8.5:xy(0,0)+' rotate(360deg)'})
timed('saucer','beam',{0:off,1:off,2:on,5:on,6:off})
timed('saucer','saucerShip',{0:xy(145,-205),1.5:xy(0,-139),7:xy(0,-139),10:xy(-140,-550)})
const closeEncounter=anchor(88,0,group('saucer',`
<g class="lift" style="transform-origin:0 -29px"><g class="bear" style="animation:none"><g class="size"><g transform="scale(-1 1)">${use('bear',-14,-16)}</g></g></g></g>
<g class="saucerShip"><path class="beam" fill="#53ffba" fill-opacity=".4" d="M-16 0H16L53 138H-53Z"/>
<path fill="#6ec7c9" d="M-23-6v-11h7v-7h30v6h8v12Z"/>
<path fill="#9198bc" d="M-46-5L-23-12H22L46-5V2L18 9H-18L-46 2Z"/>
${repeat(6,i=>rect(-35+i*13,-4,6,5,'bbffd5'))}</g>`))

// Snowman, stolen drumstick, and bear scare.
timed('snowman','build',{0:scale(0),.7:scale(.3),1.4:scale(.62),2:scale(1)})
timed('snowman','builder',{0:at(12),1:at(12.5,-4),2:at(12),6.8:at(12.5)})
timed('snowman','pee',{0:off,3:off,3.3:on,5.4:on,5.6:off})
timed('snowman','yellow',{0:off,3.2:off,4:on})
timed('snowman','hindLeg',{0:tilt(0),2.6:tilt(0),3:tilt(15),5.5:tilt(15),6:tilt(0)})
const frosty=group('snowman',group('builder',stillHero+`<g class="size"><g transform="translate(19 0)">
<g class="build"><circle cy="-5" r="5" fill="#aed4e2"/><circle cy="-11" r="4" fill="#d3edf4"/><circle cy="-17" r="3.5" fill="#edfaff"/>
<path fill="#19233c" d="M-4-20h8v-1H2v-3h-4v3h-2Z"/>
${rect(1,-18,1,1,'142231')+rect(3,-17,3,1,'ff9739')+rect(-4,-15,8,2,'d44029')}
<path class="yellow" fill="#e1bd41" d="M3-6h2v5H2Z"/></g>
<path class="pee" stroke="#ffd14a" stroke-width="1" fill="none" d="M4-3Q9-10 15-6"/>
</g></g>`+group('size','<g transform="translate(43 0)">'+group('hindLeg',stillWolf.replace('class="size"',''))+'</g>')))
const ham='<path fill="#fff1ce" d="M0 0h17v4H0Z"/><path fill="#ba4631" d="M-7-7H4L9-2V6L2 10H-9L-14 3V-2Z"/>'+rect(-8,-4,8,3,'ffad5c')
timed('theft','hold',{0:off,.6:on,2.1:on,2.12:off})
timed('theft','loot',{0:off,2.1:off,2.12:on,6:on,6.4:off})
timed('theft','snatch',{0:at(24),2.1:transform('translate(calc(12% + 66px),-9px)'),2.7:at(21),5:at(34),8:at(24.4)})
timed('theft','swivel',{0:west,2.1:west,2.12:east,5:east,5.02:west})
timed('theft','chase',{0:at(12),2.2:at(12),2.5:at(12,-15),3:at(13),5:at(20),8:at(12.4)})
const stolen=group('theft',group('chase',walker+group('hold','<g transform="translate(30 -35)">'+ham+'</g>'))+
 group('snatch',group('swivel',hound+'<g class="size"><g transform="translate(13 -9) scale(.38)">'+group('loot',ham)+'</g></g>')))
timed('alarm','flee',{0:at(9),1.5:at(9),1.8:at(9,-14),2.1:at(9),3.7:at(-25),4:at(-25),5.8:at(6)})
timed('alarm','panicTurn',{0:west,3.7:west,3.71:east})
timed('alarm','rise',{0:tilt(0),1:tilt(24),2.7:tilt(24),4:tilt(0)})
timed('alarm','roar',{0:off,1:off,1.3:on,2.2:on,2.6:off})
const panic=group('alarm',anchor(87,0,`<g class="rise" style="transform-origin:33px 0"><g class="bear" style="animation:none"><g class="size"><g transform="scale(-1 1)">${use('bear',-14,-16)}</g></g></g></g>
<path class="roar" fill="none" stroke="#ffc482" stroke-width="3" d="M-30-93l-20-14M-34-84h-26M-31-75l-22 10"/>`)+
 group('flee',group('panicTurn',walker)+anchor(12,0,group('panicTurn',hound))))
// Color changes only affect the patrolling pair.
timed('blood','howl',{0:tilt(0),2:tilt(0),3:tilt(-27),6:tilt(-27),7:tilt(0)})
timed('blood','song',{0:off,3:on,6:on,7:off},'opacity:0;')
timed('fenrir','grow',{0:scale(1),1:scale(1.85),4:scale(1.85),5.8:scale(1)})
timed('fenrir','shade',{0:off,1:on,4:on,5.8:off},'opacity:0;')
timed('gold','gilded',{0:off,1:on,29:on,30:off},'opacity:0;')
// The moon mask follows the pixel outline, keeping the sky around it unchanged.
show('eclipse',1)
timed('eclipse','umbra',{0:xy(-17,0),5:xy(0,0),8:xy(0,0),13:xy(17,0)})
const eclipse=group('eclipse',`
<clipPath id="disc"><circle cx="8" cy="8" r="8"/></clipPath>
<g clip-path="url(#disc)"><circle class="umbra" cx="8" cy="8" r="7.8" fill="#12142c"/></g>
<circle cx="8" cy="8" r="8" stroke="#fbb96e" stroke-width=".35" fill="none"/>`)
show('eyes',1)
const eyes=group('eyes',`<circle cx="20.5" cy="4.5" r="5" fill="url(#gleam)"/>${rect(19,4,3,1,'92ffff')+rect(20,3,1,3,'eeffff')}`)

const troutArt=sprite('troutArt',`
.g........ii
.ig....giiiwig
..iigggiiikkwgg
...ggiiiwwwwww
..ig..wwwwww
.ig.....gg`)
show('fish',.15)
timed('fish','leap',{0:move(-13,10,-55),.55:move(-8,-20,-40),1:move(-3,-34,-15),1.25:move(0,-36),1.5:move(3,-34,15),1.95:move(8,-20,40),2.5:move(13,10,55),3:move(13,12,65)})
timed('fish','hideFish',{0:off,.17:on,2.25:on,2.46:off})
const splash=repeat(2,i=>{
 const start=i*2.15
 timed('fish','splash'+i,{0:off,[start]:off+';'+scale(.1),[start+.25]:on,[start+.9]:off+';'+scale(1.3)})
 return anchor(i?62:38,0,group('splash'+i,`<path fill="none" stroke="#8fd3e5" stroke-width="2" d="M-17-12l6 7m9-14v7M13-9l5-6M-21 1h16m6 0h19"/>`))
})
const trout=anchor(50,81,group('fish',splash+group('leap',group('hideFish','<g transform="scale(1.6)">'+use('troutArt',-7,-3)+'</g>'))))

show('spirit',2)
timed('spirit','haunt',{0:at(84,-93),3:at(82,-155),6:at(76,-174),9:at(70,-156),13:at(61,-203)})
const phantom=sprite('phantom',`
w.............w
wi....ggg....iw
.wwigiiiiiigww
..gwiiwwwiiwg
...iiiiiiiiii
...wwwwwwwwww
...wwkkwwwkkw
...wwkkwwwkkw
..iwwwwwwwwwii
.iwwwwgggwwwwwi
.wwiwwwwwwwiiww
.i.wwwwwwwww..i
..iwwwiwwiwww
..iwi..wi..iw
..i....i....i`)
const ghost=group('spirit',group('haunt',`<g opacity=".68" transform="scale(2.5)"><circle r="18" fill="url(#gleam)"/>${use('phantom',-7,-8)}</g>`))

show('relic',1.2)
timed('relic','blade',{0:xy(0,23),2:xy(0,0),9:xy(0,0),11:xy(0,23)})
const sword=anchor(66,0,group('relic',`
<g class="blade"><g class="size">
<circle class="warmth" cy="-13" r="18" fill="url(#gleam)"/>
<path fill="#dcffff" d="M-2-13h4V0h-4Z"/><path fill="#66cde9" d="M0-13h2V0H0Z"/>
${rect(-1,-20,2,7,'6f3a30')+rect(-2,-21,4,3,'ffcf74')}
<path fill="#ffd072" d="M-7-15h2v1H5v-1h2v4H5v-1H-5v1h-2Z"/>
${rect(-1,-14,2,2,'36d5f3')}</g></g>
<path fill="#324661" d="M-24 0l8-8h8l6 5 10-7h9l9 10Z"/>
<path fill="#7494a7" d="M-19-5l3-3h8l2 3ZM5-7l3-3h9l4 4Z"/>`))

// One ten-second play. The impact points track the patrol at this phase.
// A separate grounded pose keeps the other two players visible during each hit.
const helmet=sprite('halfback',`
...ww..............ww
...iw....kkkkk.....wi
...iww.kkppyyppkk.wwi
....iwwppppyyppppwwi
.....gwwpppyypppwwg
......kppppyypppppk
......kppyppppggggggg
......kpyyypkssksskg
......kppyppkooooogg
.......kppppggggggggg
.....kkkkppprrooorgg
...kppyypppprrrooggg
..kpppyyppppprrrppppk
..kwppyywpppppppwppwk
..kywwwwypwwwppwwwwyk
...kttttkpppwpppsssk
....kksskppwppppkkk
......kkppwpppppk
......kkyyyyyyykk
......kiwwwwwwwik
......kgiiikkkiigk
.......kkkk...kkk`)
const ball=sprite('ball',`
...kkkkk
.kkthhhhk
khwhtwthwk
khwhwwwhwk
.kfhththk
..kfffkk
...kkk`)
const boot='<path fill="#f3efff" d="M-2-8h4v5h-4Z"/><path fill="#271940" d="M-2-4h5v2h3v2h-8Z"/>'+rect(-2,-1,8,1,'ffcb55')
const player=`<g class="size"><g class="stride">${boot}</g><g class="stride other">${boot}</g>
<g class="charge">${use('halfback',-11,-27)}${use('ball',-10,-15)}${rect(-10,-10,5,2,'f8c58a')}</g></g>`
show('football',.09)
timed('football','sideline',{0:on,.09:off,9.91:off,10:on})
const runTo=(x,dist)=>transform('translateX(calc('+x+'% - '+dist+' * var(--unit)))')
timed('football','rush',{0:xy(-85,0),1.3:runTo(7,28),2.5:runTo(20,30),6.4:runTo(84,39),8.6:transform('translateX(calc(100% + 90px))'),10:transform('translateX(calc(100% + 90px))')})
const sparkHit='<path fill="#ffcd5b" d="M0-21l5 13 13-7-7 12 13 4-14 3 6 13-13-8-6 14-2-15-13 6 8-12-13-5 15-2-6-12 11 8Z"/><circle r="7" fill="#fff9db"/>'
function hit(name,who,x0,x,x1,t,h){
 const toss=(x,y,angle)=>transform('translate('+x+'%,calc('+y+' * var(--unit))) rotate('+angle+'deg)')
 timed('football',name+'Lane',{0:at(x0),[t]:at(x),[t+1.6]:at(x+2),10:at(x1)})
 timed('football',name+'Flip',{0:move(0),[t]:move(0),[t+.25]:toss(1,-h,38),[t+.62]:toss(1.3,-h*.64,92),[t+1.15]:toss(1,-h*.64,92),[t+1.5]:move(0,-4,-9),[t+1.7]:move(0)})
 timed('football',name+'Stars',{0:off,[t]:off+';'+scale(.3),[t+.08]:on,[t+.42]:off+';'+scale(1.35)})
 return group(name+'Lane',group(name+'Flip',who)+group('size','<g transform="translate(0 -14)">'+group(name+'Stars','<g transform="scale(.47)">'+sparkHit+'</g>')+'</g>'))
}
const tackle=group('football',
 hit('guard',walker,6,7,11.33,1.3,43)+
 hit('pup',hound,18,20,23.33,2.5,53)+
 hit('grizzly','<g class="bear" style="animation:none"><g class="size"><g class="bob">'+use('bear',-14,-16)+'</g></g></g>',76,84,91,6.4,68)+
 group('rush',player))
skitCSS+=`@keyframes sprint{0%,100%{transform:translateX(-5px) skewX(26deg)}25%{transform:translateY(-3px)}50%{transform:translateX(5px) skewX(-26deg)}75%{transform:translate(0)}}
.stride{animation:sprint .38s steps(2) infinite}.other{animation-delay:-.19s}
.charge{animation:hop .19s steps(2) infinite alternate;transform:skewX(-9deg)}
.football{--unit:1px}
@media(max-width:700px),(max-height:550px){.football{--unit:.67px}}
@media(max-width:420px){.football{--unit:.5px}}`

const shadow=group('shade','<g style="filter:brightness(.18)">'+use('wolf')+'</g>'+rect(20,4,2,2,'ff301a'))
const howlingWolf=actor('wolf',26,16,[6,9,15,18],
 '<g class="howl" style="transform-origin:10px 11px">'+use('wolf')+shadow+eyes+'</g>')
const specialWolf=group('grow',howlingWolf+'<path class="song" fill="none" stroke="#a1c8da" stroke-width="2" d="M-36-54q-7-7 0-13M-43-51q-12-10 0-20"/>')
const armor=group('gilded','<g style="filter:sepia(1) saturate(5) brightness(1.7)">'+use('hero')+'</g>')
const specialHero=actor('hero',22,22,[4,10],use('hero')+armor)
const extraActors=frosty+stolen+panic+closeEncounter

// Additional vignettes. Only replace the actors a scene needs.
for(const name of ['fetching','keg','honey']){
 const end=episodes[name][2]
 show(name,.12)
 timed(name,'hide'+name,{0:on,.12:off,[end-.12]:off,[end]:on})
}
for(const name of ['penguin','serpent','valkyrie','moose','bucket']) show(name)
const track=name=>(part,frames)=>timed(name,part,frames)
const fetchCue=track('fetching'), honeyCue=track('honey'), kegCue=track('keg'), waterCue=track('bucket')
const mirror=body=>'<g transform="scale(-1 1)">'+body+'</g>'
const place=(x,y,body)=>`<g transform="translate(${x} ${y})">${body}</g>`
const pulse=(from,to)=>({0:off,[from]:off,[from+.18]:on,[to-.18]:on,[to]:off})

// The thrown twig disappears into the trees. The wolf drags back an entire pine.
fetchCue('windup',{0:west,.45:west,.52:east})
fetchCue('thrower',{0:at(11.33),1:at(11,-4),1.4:at(12),6:at(11),7:at(9,-12),8:at(8),10:at(6)})
fetchCue('twig',{0:move(11,-34),1:move(11,-34),1.8:move(30,-110,300),3:move(55,-6,650)})
fetchCue('twigTime',pulse(.55,3.2))
fetchCue('retrieve',{0:at(23),1:at(23),3.7:at(54),4.3:at(54),7.8:at(20),10:at(18)})
fetchCue('returning',{0:west,.72:west,.79:east,3.7:east,3.75:west,9.5:west,9.6:east})
fetchCue('pineTime',pulse(3.75,9.35))
const fetched=group('fetching',group('thrower',group('windup',stillHero))+
 group('twigTime',group('twig','<path stroke="#eac080" stroke-width="4" d="M0 0h26m-9 0 6-7"/>'))+
 group('retrieve',group('pineTime',group('size',`
 <g transform="translate(-12 -9) rotate(95) scale(.8 1.15)">
 ${rect(-2,-24,4,26,'b27240')}<g fill="#398174">${use('tree',0,-7)}</g>
 </g>`))+group('returning',hound)))

// The bear approaches from the right and flees from the disturbed hive.
honeyCue('raid',{0:at(91),2:at(80),3:at(80,-7),3.4:at(80),6:at(111),7:at(111),10:at(76)})
honeyCue('retreat',{0:west,3.3:west,3.4:east,6.6:east,6.7:west})
honeyCue('swarm',{0:at(74,-17),2.6:at(74,-17),3.6:at(78,-58),5:at(91,-30),6.8:at(110,-68)})
honeyCue('buzzTime',pulse(2.55,7))
const beehive=group('honey',anchor(74,-2,`<path fill="#f3a12f" d="M-14 0v-16h4v-8h5v-4h10v4h5v8h4V0Z"/>
<path stroke="#994920" stroke-width="2" d="M-11-18h22M-14-12h28M-14-5h28"/>${rect(-3,-8,6,8,'311b21')}`)+
 group('raid',group('retreat','<g class="bear" style="animation:none"><g class="size"><g class="bob">'+use('bear',-14,-16)+'</g></g></g>'))+
 group('buzzTime',group('swarm',repeat(8,i=>place(i*5-18,(i*17)%29-13,`<g class="buzz" style="animation-delay:-${i*.11}s">${use('bee')}</g>`)))))

// A barrel rolls down the village slope. The Viking turns and gives chase.
kegCue('rolling',{0:transform('translate(calc(82% - var(--lip)),var(--top)) rotate(0deg)'),1:transform('translate(calc(82% - var(--end)),calc(var(--top) + 7px)) rotate(-80deg)'),2:move(60,-18,-310),2.4:move(56,-35,-410),3:move(50,-17,-520),5.5:move(10,-17,-1340),7:move(-10,-17,-1760)})
kegCue('afterKeg',{0:at(6),4.8:at(9),5.5:at(10,-61),6:at(9),7.25:at(-10),7.6:at(-10),10:at(11.33)})
kegCue('turnKeg',{0:east,5.5:east,5.6:west,7.25:west,7.4:east})
kegCue('jumpKeg',{0:at(18),3.9:at(20),4.8:at(22,-62),5.4:at(22),10:at(23.33)})
const barrel=group('keg',group('rolling',`<circle r="16" stroke="#90aabe" stroke-width="3" fill="#99512b"/>
<path stroke="#502b26" stroke-width="2" d="M-12-7h24M-15 0h30M-12 7h24"/>${rect(4,-6,5,5,'ffd184')}`)+
 group('afterKeg',group('turnKeg',walker))+group('jumpKeg',hound))

// Small wildlife and figures share the existing pixel palette.
const penguinArt=sprite('toboggan',`
.............kkkk
............kiwwwk
....kkkkkkkkkiwkwkoo
...kagggggkkkwwwwkk
ookkakkkkkkkwwwwk
..kkwwwwwwwwwwwk
....iiiiiiiiiii`)
timed('penguin','skid',{0:xy(-55,0),2:at(30),2.4:at(37,-16),2.9:at(44),7:transform('translateX(calc(100% + 55px))')})
const penguin=group('penguin',group('skid',group('size',use('toboggan',-10,-7)+
 '<path class="snowDust" fill="#d1efff" d="M-11-2h2v1h-2ZM-14-4h1v1h-1ZM-17-1h2v1h-2Z"/><path stroke="#90d5f8" d="M-20-1h10M-16-3h4M-23-4h4"/>')))

const elkArt=sprite('elk',`
.................y.y.y.y.y.y
.................yyyyy.yyyy
...................yy..yy
....................yyyy
.................hh.fhh
...............hhhhhhkh
..hhhhhhhhhhhhhhffhhhttth
.hhttthhhhhhhhhffffhhhtff
hhhhhffffffffffhfff...ff
.hhhfffffffffffffff
.hhffffffffff.ffff
.hff..ff......ff.f
.hf....f......ff.f
.hf....f......ff.f
.ff....f......ff.f
.kk....kk.....kk.kk`,(x,y)=>y>=12?(x<5||x>=12&&x<17?'strideA':'strideB'):null)
timed('moose','edge',{0:at(12,-36),3.6:at(26,-26),6:at(26,-26),10:at(12,-36)})
timed('moose','elkTurn',{0:east,5:east,5.1:west})
const elk=group('moose',group('edge',group('elkTurn','<g transform="scale(2.3)"><g class="bob">'+use('elk',-14,-16)+'</g></g>')))

// Each coil surfaces a fraction later. The waterline clips the submerged body.
timed('serpent','spray',{0:off,1.3:off+';'+scale(.3),1.85:on,2.7:off+';'+scale(1.3)})
timed('serpent','wake',{0:off,7.6:off+';'+scale(.45),8.6:on,11.8:off+';'+scale(1.6)})
const scales='<path fill="none" stroke="#348779" stroke-width="13" d="M-24 8Q0-60 24 8"/><path fill="none" stroke="#89c6a9" stroke-width="3" d="M-24 8Q0-60 24 8"/>'
timed('serpent','drift',{0:at(-7),12:at(7)})
const snake=group('serpent',`<svg y="0" height="84" overflow="hidden"><svg x="50%" y="84" overflow="visible"><g class="drift"><g class="coil">
${repeat(4,i=>{
 const t=i*.6
 timed('serpent','coil'+i,{0:xy(0,83),[t+.2]:xy(0,83),[t+2.6]:xy(0,0),[t+6]:xy(0,0),[t+10]:xy(0,83)})
 return place(77-i*55,i===2?6:0,group('coil'+i,i?use('loop'): `<path fill="#297867" d="M-14 5L-28-39-21-60-30-76-10-63 7-64 17-52H35V-38H7L-6-44 4 6Z"/>
 <path fill="#8fc59e" d="M-2 0L-10-49 14-43 33-46 33-38H5L-5-41 5 0Z"/>
 ${rect(3,-56,6,5,'ffcd55')+rect(23,-42,3,7,'efffee')}`))
})}
<g transform="translate(77 0)"><path class="spray" stroke="#9cdcf0" stroke-width="3" d="M-25-6l-7-8M-18-14v-7M15-8l5-8M27-3l9-4"/></g>
<path class="wake" fill="none" stroke="#82c7df" stroke-width="2" d="M-93-3q21-5 41 0m12-2q18-4 38 0m18 2q29-6 69 0"/>
</g></g></svg></svg>`)

// Winged horse and a spear-carrying rider.
const steed=sprite('steed',`
......................w..w
....................wwiiww
..................wwiiwwwww
.................wwiiwwkwww
................wwiiwwwiiwww
..wwwwwwwwwwwwwwiiwwww..iiig
.wwiiwwwwwwwwwwwwwww
ww.iwwwwwwwwwwwwwww
i..iiwwwwwwwwwwwwww
...iiiwiiiiiiiiiiwi
..ii.wi........iw.ii
.ii...iw......iw...ii
ii.....iw....iw.....kk
kk......kk...kk`,(x,y)=>y>=10?(x<5||x>=11&&x<17?'strideA':'strideB'):null)
const rider=sprite('maiden',`
..w....ww
..iwyywi
...yyyyy
..yyssks
..yysso
.oygiig
ooygiiggss
.rrgyyg
rrgiwwig
rgggaagg`)
timed('valkyrie','ride',{0:xy(-105,10),4:at(28,-33),8:at(67,9),13:transform('translate(calc(100% + 110px),-42px)')})
const valkyrie=anchor(0,'23%',group('valkyrie',group('ride',group('size',`
<circle class="aura" cy="-4" r="20" fill="url(#warm)"/><g class="bob">${use('steed',-14,-5)}
<path stroke="#ffd681" d="M1-1L19-21"/><path fill="#fff5c3" d="M15-20L22-24 19-17Z"/>
${use('maiden',-5,-9)}
<g class="flap"><path fill="#bfdcec" d="M-1 2L-8-7-27-13-19-7-25-8-16-2-21-3-11 3Z"/>
<path fill="#fff" d="M-2 0L-9-8-27-13-18-9Z"/></g></g>`))))

// Coordinates here are local to the village. The left door spans x=-24..-18.
waterCue('door',{0:scale(1),1:transform('scaleX(.12)'),7:transform('scaleX(.12)'),8:scale(1)})
waterCue('villager',{0:xy(-21,0),1:xy(-21,0),3:xy(-6,2),5:xy(-6,2),7:xy(-21,0)})
waterCue('outside',pulse(.7,7.3))
waterCue('tip',{0:tilt(0),3:tilt(0),3.5:tilt(95),4.2:tilt(95),4.7:tilt(0)})
waterCue('pour',pulse(3.4,4.6))
waterCue('steamTime',pulse(4,8))
waterCue('lit',{0:on,3.9:on,4.3:off,9:off,11.8:on})
const douse=group('bucket',`
${rect(-24,-10,6,10,'ffbd66')}
<g transform="translate(-24 0)"><g class="door">${rect(0,-10,6,10,'433032')+rect(4,-5,1,1,'b37a46')}</g></g>
<g class="outside"><g class="villager">
<g transform="scale(.67) translate(-7 -19)">${use('hero')}</g>
<g transform="translate(5 -6)"><g class="tip">${rect(-2,0,4,5,'819cb0')+rect(-3,0,6,1,'d7f0ff')+rect(-2,1,4,1,'488ccc')}</g></g>
</g></g>
<path class="pour" fill="#87e0ff" d="M-2-6Q6-13 9 2L6 0 4 4 3-1 0 0Q4-6-2-4Z"/>
<g class="steamTime">${repeat(3,i=>`<g class="spark" style="animation-delay:-${i*.6}s">${rect(i*3,-1,3,3,'dceaf2')}</g>`)}</g>
`)
const additions=penguinArt+elkArt+steed+rider+'<g id="loop">'+scales+'</g><g id="bee">'+rect(-3,-3,4,3,'d1eaff')+rect(-3,0,7,4,'ffcd52')+rect(0,0,2,4,'342034')+'</g>'
skitCSS+=`@keyframes flutterBee{from{transform:translate(-5px,8px)}to{transform:translate(6px,-9px)}}
.buzz{animation:flutterBee .32s steps(4) infinite alternate}
@media(max-width:700px){.coil{transform:scale(.62)}}`

// A negative delay advances the incoming comet. The impact and fires start at touchdown.
const cometAt=278
const eventStyles=`
.rolling{--lip:104px;--end:138px;--top:-96px}
@media(max-width:700px),(max-height:550px){.rolling{--lip:78px;--end:103px;--top:-69px}}
@media(max-width:480px){.rolling{--lip:52px;--end:69px;--top:-60px}}
@keyframes wind{to{transform:skewX(3deg)}}
.sway{animation:wind 4.7s ease-in-out infinite alternate}
@keyframes gleaming{to{opacity:.27;transform:translateX(9px)}}
.glints{animation:gleaming 4.5s ease-in-out infinite alternate}
@keyframes dim{0%,68%,77%,100%{opacity:1}72%,82%{opacity:.63}}
.lamps{animation:dim 11s steps(3) infinite}
.aura{animation:dim 2.8s linear infinite;fill-opacity:.6}
@keyframes vapor{0%,65%,100%{opacity:0}12%{opacity:.46}65%,100%{transform:translate(6px,-5px) scale(1.7)}}
.frost{animation:vapor 5s steps(9) infinite}
@keyframes rise{from{opacity:0}25%{opacity:.35}to{opacity:0;transform:translate(10px,-18px) scale(1.5)}}
.haze{animation:rise 5s steps(14) infinite}
@keyframes scatter{to{opacity:0;transform:translate(-7px,-4px)}}
.snowDust{animation:scatter .4s steps(4) infinite}
@keyframes wag{0%,68%,84%,100%{transform:rotate(0)}76%,92%{transform:rotate(37deg)}}
.tail{transform-origin:5px 7px;animation:wag 5s steps(4) infinite}
@keyframes twitch{0%,83%,90%,100%{transform:rotate(0)}86%{transform:rotate(35deg)}}
.ear{transform-origin:22px 2px;animation:twitch 7s steps(2) infinite}
@keyframes gait{from{transform:skewX(-19deg)}to{transform:skewX(19deg)}}
.strideA,.strideB{transform-origin:0 11px;animation:gait .42s steps(4) infinite alternate}
.strideB{animation-direction:alternate-reverse}
@keyframes shakePines{
 0%,1%,100%{transform:skewX(0)}
 .16%{transform:skewX(13deg)}.36%{transform:skewX(-9deg)}
 .54%{transform:skewX(6deg)}.72%{transform:skewX(-3deg)}
}
.tremor{animation:shakePines 240s linear infinite}
@keyframes snowMist{
 0%{opacity:0;transform:scale(.3)}
 .45%{opacity:.83;transform:translateY(-2px) scale(1.2)}
 1.65%,100%{opacity:0;transform:translateY(-22px) scale(1.85)}
}
.powder{opacity:0;animation:snowMist 240s ease-out 244.4s infinite}
@keyframes swell{
 0%{opacity:0;transform:scale(.08)}
 .35%{opacity:.92}
 2%{opacity:.55}
 3.5%,100%{opacity:0;transform:scale(2.5,2)}
}
.ripple{opacity:0;animation:swell 240s linear infinite}
@media(max-width:700px){.hull{transform:scale(.78)}}
@media(max-width:480px){.hull{transform:scale(.6)}}
@keyframes awake{0%,100%{opacity:1}40%{opacity:0}}
@keyframes asleep{0%,100%{opacity:0}40%{opacity:1}}
@keyframes breathe{to{transform:scaleY(.94)}}
@keyframes doze{0%,100%{opacity:.24;transform:translateY(0)}50%{opacity:.95;transform:translateY(-5px)}}
.awake{animation:awake 300s steps(1) infinite}
.bear.nap{animation:asleep 300s steps(1) infinite}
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
.flight{transform:translateX(-200px);animation:crossing 3600s linear 3641s infinite}
.team{transform:scale(3)}
@media(max-width:700px),(max-height:550px){.team{transform:scale(2)}}
`
const motionStyles = `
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
@keyframes flicker{0%,100%{transform:scaleY(.8)}35%{transform:scaleY(1.18)}65%{transform:scaleY(.95)}80%{transform:scaleY(1.1)}}
@keyframes ember{0%{opacity:0}20%{opacity:1}100%{transform:translate(4px,-12px);opacity:0}}
.flame{animation:flicker .87s steps(3) infinite}
.spark{animation:ember 2s steps(12) infinite}
.warmth{animation:glow 1.6s steps(6) infinite alternate}
@keyframes descent{
 0%,99.3%{opacity:0;transform:translate(155px,-465px)}
 99.48%{opacity:1}
 99.99%{opacity:1;transform:translate(0,0)}
 100%{opacity:0;transform:translate(0,0)}
}
@keyframes ignite{0%,5.5%,100%{opacity:0}.25%,3%{opacity:1}}
@keyframes burst{0%{opacity:1;transform:scale(.3)}.35%,100%{opacity:0;transform:scale(1.7)}}
.comet,.burn,.impact{opacity:0}
.comet{animation:descent 300s linear ${cometAt-300}s infinite}
.burn{animation:ignite 300s linear ${cometAt}s infinite}
.impact{animation:burst 300s ease-out ${cometAt}s infinite}
`
const patrol = group('regular',group('rest',group('hideForBolt',group('party',
 specialHero+anchor(12,0,specialWolf)))))
const sceneSvg=`<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" shape-rendering="crispEdges">
<style>
.size{transform:scale(3)} .bear .size{transform:scale(4)}
@media(max-width:700px),(max-height:550px){.size{transform:scale(2)}.bear .size{transform:scale(2.5)}}
@media(max-width:420px){.size{transform:scale(1.5)}.bear .size{transform:scale(2)}}
.ground{transform:translateY(-154px)}
@media(max-height:650px){.ground{transform:translateY(-128px)}}
@media(max-height:460px){.ground{transform:translateY(-104px)}}
.village{transform:translateY(-82px) scale(2)}
@media(max-width:700px),(max-height:550px){.village{transform:translateY(-54px) scale(1.5)}}
@media(max-width:480px){.village{transform:translateY(-44px) scale(1)}}
.grove{transform:translateY(-95px)}
@media(max-width:700px),(max-height:550px){.grove{transform:translateY(-65px) scale(.72)}}
@media(max-width:420px){.grove{transform:translateY(-52px) scale(.55)}}
${motionStyles+eventStyles+skitCSS}
</style><defs>${defs}${santa+deer+raven+wing+sleepingBear+helmet+ball+phantom+troutArt+additions}
<radialGradient id="gleam"><stop stop-color="#bffbff"/><stop offset="1" stop-color="#46e7ef" stop-opacity="0"/></radialGradient>
<g id="walkingHero">${walkingHero}</g><g id="walkingWolf">${walkingWolf}</g>
<rect id="star" width="2" height="2" fill="#94b6d1"/>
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
<g class="lamps"><circle cx="-10" cy="-6" r="10" fill="url(#warm)"/>
${rect(-13,-9,6,6,'af5228')+rect(-12,-8,4,4,'ffdd86')+rect(-11,-8,1,4,'a4592a')+rect(-12,-7,4,1,'a4592a')}</g>
</g>
<linearGradient id="sky" x2="0" y2="1"><stop stop-color="#0b1123"/><stop offset=".68" stop-color="#243958"/><stop offset="1" stop-color="#0c1220"/></linearGradient>
<linearGradient id="light" x2="0" y2="1"><stop stop-color="#47cbba" stop-opacity="0"/><stop offset="1" stop-color="#47cbba" stop-opacity=".31"/></linearGradient>
<pattern id="flakes" width="216" height="120" patternUnits="userSpaceOnUse" patternTransform="skewX(-19.29)">${repeat(6,()=>rect(rand(216),rand(120),2,2,'bdd9ef'))}</pattern>
</defs>
<rect width="100%" height="100%" fill="url(#sky)"/>
<g class="aurora"><svg x="-10%" width="120%" height="52%" viewBox="0 0 320 100" preserveAspectRatio="none" ><path fill="url(#light)" d="M-40 0H330V46Q271 96 186 60T-40 94Z"/></svg></g>
<g class="stars">${repeat(62,()=>use('star',rand(100)+'%',rand(58)+'%'))}</g>
<svg x="14%" y="14%" overflow="visible"><g class="polaris">
<circle r="28" fill="url(#starlight)"/>
<path fill="#b9efff" d="M-1-18h2v12h2v3h3v2h8v2H6v2H3v3H1v12h-2V6h-2V3h-3V1h-8v-2h8v-2h3v-3h2Z"/>
<path fill="#fff" d="M-1-8h2v6h1v1h5v2H2v1H1v6h-2V2h-1V1h-5v-2h5v-1h1Z"/>
</g></svg>
${meteors}<svg x="79%" y="8%" overflow="visible"><g transform="scale(4)">${[6,10,12,14,14,16,16,16,16,16,16,14,14,12,10,6].map((w,i)=>rect((16-w)/2,i,w,1,'ffcd88')).join('')+rect(3,10,4,2,'edaf75')+rect(6,12,2,1,'edaf75')+rect(11,4,3,2,'edaf75')}${moonGlow+eclipse}</g></svg>
${sleigh+valkyrie}
<svg y="100%" overflow="visible"><g class="ground">
<svg x="62%" overflow="visible">
<rect transform="translate(-228 0)" x="-100%" y="-200" width="300%" height="200" fill="url(#ridge)"/>
${avalanche + '<g transform="translate(0 -180)">'+eruption+'</g>'}
</svg>
${rainbow}<rect y="-152" width="100%" height="152" fill="url(#forest)"/>
${fjord()+elk}<svg x="12%" overflow="visible"><g class="grove">
<path fill="#102036" d="M-104 80l45-40 29-8h66l28 8 50 50v13h-218Z"/>
<path fill="#263b50" d="M-77 56l20-18 25-6h69l26 7 12 13-27-10-73-2-29 3Z"/>
${[[-35,1.1],[0,1.55],[36,1.25]].map(([x,s],i)=>`
<g transform="translate(${x} 38) scale(${s})" fill="#254455">
<use class="sway" href="#tree" style="animation-delay:-${i*1.6}s"/>
<g class="burn" style="animation-delay:${cometAt+[1,0,2][i]}s">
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
<g transform="translate(-32 0)">${use('hall')}
<path fill="#342e39" d="M-16-26v-6h5v6Z"/>
<g transform="translate(-14 -32)"><path class="haze" fill="#adc4df" d="M0 0h3v-3H0ZM-2-4h3v-2h-3ZM2-8h2v2H2Z"/></g></g>
${wyrm}<g transform="translate(4 3)"><g class="lit">
<ellipse rx="23" ry="5" fill="url(#warm)"/>
<circle class="warmth" cy="-5" r="17" fill="url(#warm)"/>
</g>${rect(-6,-1,12,2,'43242a')+rect(-4,-2,8,2,'ad4932')}
<g class="lit"><g class="flare"><g class="flame">
<g id="fire">
<path fill="#ff6827" d="M-4-1v-5h2v-3h1v-4h1v3h2v5h1v-3h1v7Z"/>
<path fill="#ffce55" d="M-3-1v-3h2v-5h1v3h1v3h1v2Z"/>
${rect(-1,-4,2,3,'fff5ad')}
</g>
</g>
</g>${repeat(3,i=>`<g class="spark" style="animation-delay:-${i*.65}s">${rect(i*2-3,-7-i,1,1,'ffbe4f')}</g>`)}
</g></g>${douse}
</g></svg>
${ghost+sword}<rect width="100%" height="100%" fill="#0c1220"/><rect width="100%" height="48" fill="url(#rock)"/>
${group('sideline',skits+extraActors+hidePatrol(group('hidefetching',group('hidekeg',patrol)))+hideBear(group('hidehoney',group('awake',bearActor)+den))+fetched+barrel+beehive)+tackle+penguin}
</g></svg>
${ravens}
<rect class="flakes" x="-10%" y="-120" width="130%" height="130%" fill="url(#flakes)" opacity=".2"/>
</svg>`.replace(/\r?\n/g,'')
// Compact the generated SVG only. Each namespace has a separate mapping.
// Prefix keyframes to avoid collisions with CSS shorthand keywords.
function aliases(prefix) {
  const names = new Map()
  return name => {
    if (!names.has(name)) names.set(name, prefix + names.size.toString(36))
    return names.get(name)
  }
}
function compactScene(scene) {
  const cls = aliases('c'), keyframe = aliases('k'), id = aliases('i')
  return scene
    .replace(/<style>(.*?)<\/style>/, style => style
      .replace(/\.([a-zA-Z][\w-]*)/g, (_, name) => '.'+cls(name))
      .replace(/(@keyframes |animation:)([\w-]+)/g, (_, prefix, name) => prefix+keyframe(name)))
    .replace(/class="([^"]+)"/g, (_, list) => 'class="'+list.split(' ').map(cls).join(' ')+'"')
    .replace(/( id="|href="#|url\(#)([\w-]+)/g, (_, prefix, name) => prefix+id(name))
}
// A literal closing style tag would end the standalone HTML stylesheet.
const svg = compactScene(sceneSvg).replaceAll('</style>', '%3C/style>').replaceAll('#','%23').replaceAll('"',"'")
const image = 'url("data:image/svg+xml,' + svg + '")'
const area = '[data-workspace-area="conversation"]'
const css = `${area}{position:relative;isolation:isolate;overflow:clip}
${area}::before{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;background:linear-gradient(90deg,transparent 8%,#080f1fb3 24%,#080f1fb3 76%,transparent 92%),${image} center/100% 100% no-repeat}
@media(prefers-reduced-motion:reduce){${area}::before{background:radial-gradient(ellipse at top right,#18404b,transparent 65%),radial-gradient(ellipse at bottom left,#282744,transparent 60%),#0d1526}}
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
