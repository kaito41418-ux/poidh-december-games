'use strict';
const cases = [
  {kind:'Voice message',title:'That sounds like Mia.',body:'You hear a familiar voice. Your niece says she is stranded and needs money to get home.', question:'What would you do first?',choices:['Call Mia using her saved contact.','Ask the caller to say your nickname.','Send enough for the fare.'],answer:0,why:'A familiar voice and family details can be copied. A callback to a number you already trust gives you a separate way to check.',outcome:'Mia answers your callback from her kitchen. She never sent the recording.',habit:'Call someone back using a saved number.'},
  {kind:'Clinic reminder',title:'An appointment tomorrow',body:'A text says your clinic appointment is at 11 instead of 10. You remember making an appointment, but not the time.',question:'Which gives you the best evidence?',choices:['Delete it and skip the appointment.','Open the clinic portal from your own bookmark.','Assume it is right because it names the clinic.'],answer:1,why:'A service you already use can confirm a change independently. With no bookmark, the number on your appointment card also works.',outcome:'The portal lists 11. This reminder was genuine.',habit:'Check changes inside the service you already use.'},
  {kind:'Incoming call',title:'A code from your bank',body:'During a call about a suspicious purchase, a one-time sign-in code arrives on your phone. The caller asks you to read it aloud.',question:'How do you protect the account?',choices:['Read just the first three digits.','Trust the number shown on caller ID.','End the call and use the number on your card.'],answer:2,why:'Keep one-time sign-in codes private. Caller ID can be misleading. Reach the bank using a number you found independently.',outcome:'The bank confirms it made no such call and helps you review your account.',habit:'Keep sign-in codes to yourself.'},
  {kind:'Community video',title:'The mayor on camera',body:'In a short video the mayor says the town hall is collecting emergency donations. The clip is being shared in your neighborhood group.',question:'What do you check before sharing it?',choices:['Whether the mayor blinks naturally.','Whether the appeal appears on the town’s official site.','How many neighbors have reposted it.'],answer:1,why:'Image artifacts are unreliable, and reposts repeat the same evidence. Look for the appeal on an official channel you reach independently.',outcome:'The town’s alerts page warns of an impersonation and says there is no such appeal.',habit:'Check the source of a video before passing it on.'},
  {kind:'Delivery notice',title:'A missed delivery',body:'A message says a package could not be delivered. You are expecting a parcel today, and a family member asks whether to pay the small redelivery fee.',question:'What do you tell them?',choices:['Check tracking in the original store order.','Pay because the amount is small.','Reply with the delivery address to test it.'],answer:0,why:'A small fee still requires payment information. Starting from the original order keeps the message sender out of the verification process.',outcome:'The carrier tracking page shows the parcel is still out for delivery. No fee is due.',habit:'Start with your order history.'},
  {kind:'Family group',title:'Did dinner move?',body:'Someone in the family chat posts a voice note saying dinner moved to the other side of town. Your sister is hosting.',question:'What would settle it?',choices:['Vote in the group on whether it sounds fake.','Inspect the pauses in the voice note.','Call your sister using the number you already have.'],answer:2,why:'For a change that affects your plans, ask the person who can confirm it through a separate channel. Genuine messages can be surprising too.',outcome:'Your sister confirms the new address. Her kitchen sink sprang a leak.',habit:'Check unusual changes with the person responsible.'}
];
const game=document.querySelector('#game'), restart=document.querySelector('#restart');
const wave=[12,21,9,29,39,18,26,12,42,24,10,31,19,36,14,27,9];
let turn=0,results=[];
function el(tag,text,cls){const node=document.createElement(tag);if(text!==undefined)node.textContent=text;if(cls)node.className=cls;return node;}
function button(label,action,cls){const node=el('button',label,cls);node.addEventListener('click',action);return node;}
function focusTitle(){const node=game.querySelector('h1');node.tabIndex=-1;node.focus({preventScroll:true});}
function start(){turn=0;results=[];restart.hidden=false;showCase();}
function intro(){
  restart.hidden=true;game.replaceChildren();
  const box=el('section',undefined,'intro'),phone=el('div','Incoming call','phone'),signal=el('span',undefined,'wave');
  signal.setAttribute('aria-hidden','true');wave.forEach(h=>{const bar=el('i');bar.style.setProperty('--h',h+'px');signal.append(bar);});phone.append(signal);
  box.append(phone,el('h1','Would you pick up?'),el('p','Six calls, texts and clips. Some are genuine. Decide what you would do before you trust the person on the other end.'),button('Play six cases  →',start,'primary'));game.append(box);
}
function showCase(){
  game.replaceChildren();const c=cases[turn],status=el('div','Case '+(turn+1)+' of '+cases.length,'status'),meter=el('span',undefined,'meter');
  meter.setAttribute('aria-hidden','true');cases.forEach((_,i)=>meter.append(el('i',undefined,i<turn?'past':i===turn?'now':'')));status.append(meter);
  const card=el('article',undefined,'message');card.append(el('p','Simulated · '+c.kind,'label'),el('h1',c.title),el('p',c.body,'bubble'));
  const answers=el('div'),options=el('div',undefined,'options');answers.append(el('p',c.question,'prompt'),options);
  c.choices.forEach((choice,i)=>options.append(button(choice,()=>{
    const ok=i===c.answer;results.push(ok);const reply=el('div',undefined,ok?'reply':'reply missed');
    const verdict=el('strong',ok?'Good call.':'A safer move: '+c.choices[c.answer]);verdict.tabIndex=-1;
    reply.append(verdict,el('p',c.why),el('p',c.outcome));answers.replaceChildren(reply,button(turn===cases.length-1?'See my score  →':'Next case  →',()=>{turn++;turn===cases.length?finish():showCase();},'primary'));verdict.focus({preventScroll:true});
  })));game.append(status,card,answers);focusTitle();
}
function finish(){
  restart.hidden=true;game.replaceChildren();const points=results.filter(Boolean).length,box=el('section',undefined,'finish'),line='I verified '+points+' of 6 in Hold the Line. How would you handle the calls?';
  box.append(el('p','Final score','caption'),el('h1',points+' of 6'),el('p',points===6?'You checked the source, even when the message was genuine.':'One habit to take with you: verify a surprising request somewhere the sender did not choose.'));
  const dl=el('dl');cases.forEach((c,i)=>{if(!results[i])dl.append(el('dt',c.title),el('dd',c.habit));});if(dl.children.length)box.append(dl);
  const feedback=el('p','','share-text');
  box.append(button('Share score',async()=>{
    const content=/^https?:$/.test(location.protocol)?line+' '+location.href.split(/[?#]/)[0]:line;
    try{if(navigator.share){await navigator.share({text:content});return;}await navigator.clipboard.writeText(content);feedback.textContent='Score copied.';}
    catch(e){if(e.name!=='AbortError')feedback.textContent=content;}
  },'primary'),button('Play again',start),feedback);game.append(box);focusTitle();
}
restart.addEventListener('click',()=>{intro();focusTitle();});intro();
