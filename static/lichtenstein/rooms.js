const $ = selector => document.querySelector(selector);
const page = $('#page');
const base = 'https://antsankov.com';
const art = {
  ny: ['new-york', 'A yellow telephone, a computer and a window onto Manhattan'],
  mi: ['milano', 'A film camera and a blue sofa overlooking a Milan tram'],
  study: ['study', 'A drafting table by a New York loft window'],
  library: ['library', 'A red typewriter in a Milan reading room']
};
const rooms = {
  ny: {title: 'New York', figure:'01', spots:[
    ['contact','Contact',0,55,27,45], ['engineering','Engineering',10,31,16,20],
    ['writing','Writing',0,2,25,28], ['film','Film & Theatre',29,4,21,41],
    ['mi','Visit Milano',65,0,30,54], ['mondael','Mondael',48,64,17,10],
    ['about','About',29,47,34,16]
  ]},
  mi: {title:'Milano',figure:'02',spots:[
    ['ny','Visit New York',3,0,28,69], ['film','Film & Theatre',80,23,20,72],
    ['dimes','Dimes Square',41,16,25,31], ['about','About',34,54,35,20],
    ['writing','Writing',77,38,12,13], ['engineering','Engineering',74,3,20,19],
    ['contact','Contact',48,79,11,9]
  ]}
};
const projects = {
  mondael: {
    name:'Mondael', label:'Prediction markets',
    text:['Two markets can give different odds on what looks like the same question. Sometimes traders disagree. Sometimes the contracts have different deadlines or different definitions of what counts.',
    'I co-founded Mondael to make those differences easier to investigate. It tracks related contracts across venues, flags sudden price moves and puts the resolution rules beside the numbers.'],
  },
  ml: {
    name:'ML Infrastructure', label:'Bloomberg Industry Group',
    text:['A lawyer reviewing a citation and an accountant checking a tax rule need to know when a model gets the details wrong.',
    'At Bloomberg Industry Group I worked on the infrastructure behind those reviews. I built systems for routing requests across language models and worked with legal and tax specialists to turn their feedback into tests we could run before a release.']
  },
  truecost: {
    name:'TrueCost', label:'iOS · Housing',
    text:['If I move again in five years, would I have been better off renting?',
    'I built TrueCost to put that question on a timeline. Change the interest rate, property taxes or monthly association fees and see how the cost of owning compares with rent as you build equity. A PDF keeps the assumptions with the results.']
  },
  position: {
    name:'Position Sizer', label:'iOS · Probability',
    text:['A bet can have a positive expected return and still be large enough to wipe you out.',
    'Position Sizer uses the Kelly criterion to explore how much to risk. Run the same idea through a Monte Carlo simulation and you can see how different the paths look when the losses come first.']
  },
  golive: {
    name:'go-live', label:'Open source · Go',
    text:['Sometimes I just want to open a directory in a browser. I wrote a small HTTP server in Go that serves the files in a folder, including a static website.'],
    link:['View the code','https://github.com/antsankov/go-live']
  },
  cufcq: {
    name:'CUFCQ', label:'University of Colorado · Archive',
    text:['Before choosing a class at Boulder, I wanted to see what students had said about it over several semesters. CUFCQ collected the course evaluation results and turned them into charts you could compare. The site is retired. The code is still available.'],
    link:['Browse the archive','https://github.com/cufcq/cufcq']
  },
  dreams: {
    name:'American Dreams',label:'Short film · Greenpoint, Brooklyn',
    text:['American Dreams is my short film. I prepared a digital cinema package for its premiere in a 54-seat theater in Greenpoint, Brooklyn.',
    'For screening inquiries, get in touch.'],link:['Contact','#contact']
  },
  dimes: {
    name:'Dimes Square Milano',label:'Theatre · In development',
    text:['What happens to a play about downtown New York when the party moves to Milan?',
    "I'm developing a bilingual production of Matthew Gasda's Dimes Square. The audience sits in the apartment with the actors, close enough to overhear a private conversation. When the play ends, the room stays open for drinks."],
    link:['Production inquiries','#contact']
  }
};
const sections = {
  engineering:{name:'Engineering',figure:'03',caption:'The Study, New York',art:'study',items:['mondael','ml','truecost','position','golive','cufcq']},
  writing:{name:'Writing',figure:'04',caption:'The Reading Room, Milano',art:'library'},
  film:{name:'Film &amp; Theatre',figure:'05',caption:'The Screening Room, Milano',art:'mi',items:['dreams','dimes']},
  about:{name:'About',figure:'06',caption:'Alexander N. Tsankov',art:'ny'},
  contact:{name:'Contact',figure:'07',caption:'The Telephone, New York',art:'ny'}
};
let city='ny', show=false, fit=false;
const link = (label,url) => '<a class="more" href="'+url+'">'+label+' ↗</a>';
function picture(key){
  const [file,alt]=art[key];
  return '<img class="picture" src="'+file+'.webp" alt="'+alt+'">';
}
function row(label,url,i){
  return '<a class="line" href="'+url+'"><small>'+String(i+1).padStart(2,'0')+'</small><strong>'+label+'</strong><i>↗</i></a>';
}
function paintHints(){
  page.classList.toggle('reveal',show);
  $('#hints').textContent=show?'Hide links −':'Show links +';
  $('#hints').setAttribute('aria-pressed',String(show));
}
$('#hints').onclick=()=>{show=!show;paintHints()};
function apartment(key){
  city=key;
  const room=rooms[key];
  const spots=room.spots.map(([id,label,x,y,w,h])=>{
    const url='#'+id;
    return '<a class="spot" href="'+url+'" aria-label="'+label+'" style="left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%"><span>'+label+'</span></a>';
  }).join('');
  page.innerHTML='<div class="viewport"><div class="scene">'+picture(key)+spots+'</div></div><div id="mobile"><span></span><button></button></div>';
  function frame(){
    $('.scene').classList.toggle('fit',fit);
    $('#mobile span').textContent=fit?'Tap an object':'Swipe to explore ↔';
    $('#mobile button').textContent=fit?'Zoom in +':'Fit room −';
    const view=$('.viewport');
    view.scrollLeft=(view.scrollWidth-view.clientWidth)*(key==='ny' ? .03 : .98);
  }
  $('#mobile button').onclick=()=>{fit=!fit;frame()};
  frame();paintHints();
  $('#caption').textContent='Fig. '+room.figure+'  The Apartment, '+room.title;
}
function sectionBody(key,s){
  if(s.items)return s.items.map((id,i)=>row(projects[id].name,'#'+id,i)).join('');
  if(key==='writing')return [
    ['From Wagon to a Jet Plane','vibe-coding'],['Welcome to My Blog','welcome']
  ].map(([title,slug])=>'<a class="line essay" href="'+base+'/blog/'+slug+'/"><small>28 NOV 2025</small><i>↗</i><strong>'+title+'</strong></a>').join('')+link('All writing',base+'/blog/');
  if(key==='about')return '<p>I’m Alex Tsankov. I build software for financial, tax and legal systems. I also make films and produce theatre in New York and Milan.</p><p>I studied computer science and philosophy at the University of Colorado Boulder and earned my MPA at Columbia.</p>'+link('Full profile',base+'/');
  return '<p>For engineering work, film screenings or a conversation about the play, you can reach me through my main site.</p>'+link('Contact details',base+'/#:~:text=Contact');
}
function spread(key,id){
  const s=sections[key],p=projects[id];
  let html='<a class="back" href="#'+(p?key:city)+'">← '+(p?s.name:'The apartment')+'</a>';
  if(p){
    const n=s.items.indexOf(id),next=s.items[(n+1)%s.items.length];
    html+='<small>'+p.label+'</small><h1>'+p.name+'</h1>'+p.text.map(t=>'<p>'+t+'</p>').join('');
    if(p.link)html+=link(...p.link);
    html+='<div class="paging"><span>'+(n+1)+' / '+s.items.length+'</span><a href="#'+next+'">'+projects[next].name+' →</a></div>';
  }else html+='<h1>'+s.name+'</h1>'+sectionBody(key,s);
  page.innerHTML='<div class="spread '+(p?'detail':'')+'"><article class="copy">'+html+'</article>'+picture(s.art)+'</div>';
  $('#caption').textContent='Fig. '+s.figure+'  '+s.caption;
}
function render(){
  const id=location.hash.slice(1);
  const key=Object.keys(sections).find(k=>k===id||sections[k].items?.includes(id));
  $('#hints').hidden=!!key;
  if(key)spread(key,id);else apartment(Object.hasOwn(rooms,id)?id:city);
  $('#name').href='#'+city;
  document.querySelectorAll('header a:not(#name)').forEach(a=>{
    if(a.hash==='#'+(key||city))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
  });
  document.title=($('h1')?.textContent||rooms[city].title)+' · Alexander N. Tsankov';
  window.scrollTo(0,0);
}
addEventListener('hashchange',render);
addEventListener('keydown',e=>{if(e.key==='Escape')location.hash=city});
render();
