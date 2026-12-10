'use strict';
const exhibit=document.querySelector('#exhibit');
const tabs=[...document.querySelectorAll('nav button')];
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
function btn(label,action){const n=el('button',label);n.onclick=action;return n;}
function link(label,href){const a=el('a',label);a.href=href;return a;}
const eras={
  1992:{mode:'terminal',bar:'LINE MODE / TEXT',about:'The first website explained the Web project itself. In 1992, the line-mode browser made its linked documents accessible from many kinds of computer.',sources:[['CERN history','https://home.cern/science/computing/the-birth-of-the-web'],['Restored first website','http://info.cern.ch/hypertext/WWW/TheProject.html']]},
  2005:{mode:'tube',bar:'VIDEO / 00:19',about:'Jawed Karim’s clip from the San Diego Zoo became YouTube’s first upload on April 23, 2005. The V&A later reconstructed a 2006 watch page, including the early rating interface.',sources:[['YouTube on its first upload','https://blog.youtube/news-and-events/youtube-to-z-happybirthdayyoutube/'],['The V&A reconstruction','https://blog.youtube/news-and-events/va-museum-youtube-first-video/']]},
  2017:{mode:'place',bar:'CANVAS / LOCAL COPY',about:'On the original r/Place, each person could set one tile every five minutes. Over 72 hours, participants placed 16.5 million tiles on a 1,000 × 1,000 canvas. This smaller practice board stays in your browser.',sources:[['The original canvas and timelapse','https://redditinc.com/news/place-part-two'],['Engineering notes','https://redditinc.com/news/how-we-built-rplace']]}
};
const pages=[
  ['World Wide Web','A document can point to another document. Choose a numbered link to follow it.'],
  ['Hypertext','A link lets you move from a word on one page to a related document. Early browsers could do this using text alone.'],
  ['The project','The Web began at CERN as a way for researchers to share information across different computers. Its first site also told visitors how to set up a server.'],
  ['The machine','The first web server ran on Tim Berners-Lee’s NeXT computer at CERN. An ordinary-looking machine could be someone else’s information desk.']
];
let rating=0,page=0,colour=1,cursor=[8,8],markCursor=false;
const colours=['#f2f0dd','#e45749','#e8b248','#3e7963','#35709d','#27282c'];
const width=44,height=16,tiles=new Uint8Array(width*height);
for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const a=Math.abs(x-9),b=Math.abs(y-7);
  if(a+b<=5)tiles[y*width+x]=2;
  if(y>=height-2-Math.round(2*Math.cos(x/6)))tiles[y*width+x]=3;
  if(x>26&&x<37&&y>=8&&y<=13)tiles[y*width+x]=4;
  if(y>=4&&y<9&&Math.abs(x-32)<=y-4)tiles[y*width+x]=1;
}
function terminal(screen){
  function draw(){
    screen.replaceChildren(el('h2',pages[page][0]),el('p',pages[page][1]));
    const links=el('div',undefined,'links');
    if(page===0)pages.slice(1).forEach(([title],i)=>links.append(btn('['+(i+1)+'] '+title,()=>{page=i+1;draw();screen.querySelector('button').focus();})));
    else {const back=btn('[0] Return to index',()=>{page=0;draw();screen.querySelector('button').focus();});back.className='back';links.append(back);}
    screen.append(links);
  }
  draw();
}
function video(screen){
  screen.append(el('h2','Me at the zoo'),el('p','April 23, 2005 · San Diego · 19 seconds'));
  const player=el('div',undefined,'player');player.append(link('▶  Watch the original on YouTube','https://www.youtube.com/watch?v=jNQXAC9IVRw'));screen.append(player);
  const stars=el('div',undefined,'stars'),label=el('span');label.setAttribute('aria-live','polite');
  function update(){
    label.textContent=rating?'Your rating: '+rating+'/5':'Rate this clip';
    [...stars.querySelectorAll('button')].forEach((s,i)=>{s.textContent=i<rating?'★':'☆';s.setAttribute('aria-pressed',String(i+1===rating));});
  }
  stars.append(label);for(let n=1;n<=5;n++){const b=btn('☆',()=>{rating=n;update();});b.setAttribute('aria-label','Rate '+n+' out of five');stars.append(b);}update();screen.append(stars);
}
function canvasRoom(screen){
  screen.append(el('h2','One tile at a time'),el('p','Choose a color, then tap the board. With a keyboard, use the arrows and Enter.'));
  const pal=el('div',undefined,'palette'),canvas=el('canvas'),feedback=el('p','Choose a tile.');feedback.setAttribute('aria-live','polite');
  function colors(){[...pal.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===colour)));}
  colours.forEach((v,i)=>{const b=btn('',()=>{colour=i;colors();});b.style.background=v;b.setAttribute('aria-label',['Ivory','Red','Gold','Green','Blue','Charcoal'][i]);pal.append(b);});colors();
  canvas.width=width*6;canvas.height=height*6;canvas.tabIndex=0;canvas.setAttribute('aria-label','Practice pixel board');
  const ctx=canvas.getContext('2d');
  function paint(){tiles.forEach((c,i)=>{ctx.fillStyle=colours[c];ctx.fillRect(i%width*6,Math.floor(i/width)*6,6,6);});if(markCursor){ctx.strokeStyle='#000';ctx.strokeRect(cursor[0]*6+.5,cursor[1]*6+.5,5,5);}}
  function place(){tiles[cursor[1]*width+cursor[0]]=colour;feedback.textContent='Tile placed at column '+(cursor[0]+1)+', row '+(cursor[1]+1)+'.';paint();}
  canvas.onclick=e=>{const r=canvas.getBoundingClientRect();cursor=[Math.max(0,Math.min(width-1,Math.floor((e.clientX-r.left)/r.width*width))),Math.max(0,Math.min(height-1,Math.floor((e.clientY-r.top)/r.height*height)))];markCursor=false;place();};
  canvas.onkeydown=e=>{const moves={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};if(e.key==='Enter'||e.key===' '){e.preventDefault();place();return;}if(moves[e.key]){e.preventDefault();markCursor=true;cursor=[Math.max(0,Math.min(width-1,cursor[0]+moves[e.key][0])),Math.max(0,Math.min(height-1,cursor[1]+moves[e.key][1]))];paint();}};
  canvas.onfocus=()=>{markCursor=true;paint();};canvas.onblur=()=>{markCursor=false;paint();};paint();screen.append(pal,canvas,feedback);
}
function visit(year){
  tabs.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.year===year)));
  const e=eras[year],desk=el('article',undefined,'desk'),bar=el('div',undefined,'chrome'),screen=el('div',undefined,'screen '+e.mode),source=el('div',undefined,'source');
  bar.append(el('span','◉  '+year),el('span',e.bar));source.append(el('p',e.about));e.sources.forEach(([label,url])=>source.append(link(label+' ↗',url)));
  ({1992:terminal,2005:video,2017:canvasRoom})[year](screen);desk.append(bar,screen,source);exhibit.replaceChildren(desk);
}
tabs.forEach(t=>t.onclick=()=>visit(t.dataset.year));visit('1992');
