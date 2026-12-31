const $ = selector => document.querySelector(selector);
const page = $('#page');
const art = {
  ny: ['new-york', 'A yellow telephone, a computer and a window onto Manhattan'],
  mi: ['milano', 'A film camera and a blue sofa overlooking a Milan tram'],
  ldn: ['london', 'A green Chesterfield sofa, a piano and a tea service overlooking St Paul’s Cathedral in London'],
  boulder: ['boulder', 'A yellow lounge chair, a red bicycle and a map on a coffee table overlooking Boulder’s Flatirons'],
  sd: ['san-diego', 'A surfboard, binoculars and a bird sketchbook in a coastal room overlooking San Diego’s ocean cliffs and sea lions'],
  study: ['study', 'A drafting table by a New York loft window'],
  visuals: ['visuals', 'An artist’s loft with blue geometric line art on an easel overlooking the Empire State Building'],
  library: ['library', 'A red typewriter in a Milan reading room']
};
const rooms = {
  ny: {title: 'New York', figure:'01', spots:[
    ['#contact','Contact',0,55,27,45],
    ['#academia','Academia',0,2,25,28], ['#resume','Résumé',47,64,19,12],
    ['#visualizations','Visuals',29,4,21,41], ['/blog/','Blog',51,15,10,19],
    ['#mi','Visit Milano',65,0,30,54]
  ]},
  mi: {title:'Milano',figure:'02',spots:[
    ['#ny','Visit New York',3,0,28,69],
    ['#resume','Résumé',34,54,35,20], ['#academia','Academia',74,3,20,19],
    ['#visualizations','Visuals',85,24,15,48], ['/blog/','Blog',71,35,12,17],
    ['#contact','Contact',48,79,11,9]
  ]},
  ldn: {title:'London',figure:'03',spots:[
    ['#ny','Visit New York',12,3,12,49], ['#mi','Visit Milano',30,8,18,44],
    ['#academia','Academia',64,27,10,31],
    ['#resume','Résumé',53,51,15,19], ['#visualizations','Visuals',79,2,17,34],
    ['/blog/','Blog',55,74,13,13], ['#contact','Contact',37,68,15,18]
  ]},
  boulder: {title:'Boulder',figure:'04',spots:[
    ['#ny','Visit New York',16,3,21,57], ['#mi','Visit Milano',39,3,28,57],
    ['#ldn','Visit London',75,10,24,32], ['#resume','Résumé',34,83,30,17],
    ['#academia','Academia',85,43,7,12], ['#visualizations','Visuals',63,87,6,10],
    ['/blog/','Blog',73,47,11,7], ['#contact','Contact',25,84,9,14]
  ]},
  sd: {title:'San Diego',figure:'05',spots:[
    ['#ny','Visit New York',35,20,19,40], ['#boulder','Visit Boulder',65,1,30,32],
    ['#resume','Résumé',1,4,8,51], ['#academia','Academia',51,82,20,16],
    ['#visualizations','Visuals',35,82,15,15], ['/blog/','Blog',8,36,9,17],
    ['#contact','Contact',72,82,8,12]
  ]}
};
const sections = {
  resume: {name:'Résumé', picture:'ny'},
  academia: {name:'Academia', picture:'library'},
  visualizations: {name:'Visuals', picture:'visuals'},
  contact: {name:'Contact', picture:'ldn', focus:'80% center'}
};
const mobileLayout=matchMedia('(max-width:850px)');
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
const roomStarts={};
const cities=Object.keys(rooms);
let city=cities[Math.floor(Math.random()*cities.length)], show=false, fit=!mobileLayout.matches;
let rotating=true, roomVisible=true, rotationTimer, sectionObserver;
let panFrame, panRoom;
function stopPan(){
  cancelAnimationFrame(panFrame);
}
function scheduleRotation(){
  clearTimeout(rotationTimer);
  if (!rotating || !roomVisible || document.hidden) return;
  rotationTimer=setTimeout(()=>{
    const next=cities[(cities.indexOf(city)+1)%cities.length];
    history.replaceState(null,'','#'+next);
    render();
  },5000);
}
const rotationButton=$('#rotation');
if (rotationButton) rotationButton.onclick=()=>{
  rotating=!rotating;
  rotationButton.textContent=rotating?'Pause rotation':'Resume rotation';
  scheduleRotation();
  if (rotating) panRoom?.();
  else stopPan();
};
document.addEventListener('visibilitychange',()=>{
  scheduleRotation();
  if (document.hidden) stopPan();
  else panRoom?.();
});
reducedMotion.addEventListener('change',()=>{
  stopPan();
  panRoom?.();
});
function picture(key, focus='center'){
  const [file,alt]=art[key];
  return '<img class="picture" src="/lichtenstein/'+file+'.webp" alt="'+alt+'" style="object-position:'+focus+'">';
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
  const spots=room.spots.map(([url,label,x,y,w,h])=>{
    return '<a class="spot" href="'+url+'" aria-label="'+label+'" style="left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%"><span>'+label+'</span></a>';
  }).join('');
  const index=cities.map(k=>'<li><a href="#'+k+'"'+(k===key?' aria-current="page"':'')+'><small>'+rooms[k].figure+'</small>'+rooms[k].title+'</a></li>').join('');
  page.innerHTML='<div class="apartment"><nav class="index" aria-label="Location"><h2>Location</h2><ol>'+index+'</ol></nav><div class="room-stage"><div class="viewport"><div class="scene">'+picture(key)+spots+'</div></div></div></div><div id="mobile"><span></span><button></button></div>';
  const view=$('.viewport');
  // Each return to a room starts at a different point in its panorama.
  const start=roomStarts[key]=((roomStarts[key] ?? Math.random())+.382)%1;
  function drift(){
    stopPan();
    if (fit || !mobileLayout.matches || reducedMotion.matches || !rotating || document.hidden) return;
    const from=view.scrollLeft, range=view.scrollWidth-view.clientWidth;
    const distance=Math.min(range*.2,view.clientWidth*.25);
    const to=Math.max(0,Math.min(range,from+(from<range/2?distance:-distance)));
    if (to===from) return;
    let began;
    function step(time){
      began ??= time;
      const progress=Math.min(1,(time-began)/5000);
      view.scrollLeft=from+(to-from)*progress;
      if (progress<1) panFrame=requestAnimationFrame(step);
    }
    panFrame=requestAnimationFrame(step);
  }
  panRoom=drift;
  for (const event of ['pointerdown','wheel','focusin']) view.addEventListener(event,stopPan,{passive:true});
  function frame(){
    stopPan();
    $('.scene').classList.toggle('fit',fit);
    $('#mobile span').textContent=fit?'Tap an object':'Swipe to explore ↔';
    $('#mobile button').textContent=fit?'Zoom in +':'Fit room −';
    view.scrollLeft=(view.scrollWidth-view.clientWidth)*(mobileLayout.matches?start:(key==='ny' ? .03 : .98));
    drift();
  }
  $('#mobile button').onclick=()=>{fit=!fit;frame()};
  frame();paintHints();
  $('#caption').textContent='Fig. '+room.figure+'  The Apartment, '+room.title;
}
function showSection(key) {
  const section = sections[key];
  page.innerHTML = '<div class="spread"><div class="copy-panel"><article class="copy" tabindex="0"><div class="copy-content"><a class="back">← The apartment</a><h1></h1></div></article><button class="scroll-cue" type="button" hidden>Scroll for more ↓</button></div>'
    + picture(section.picture, section.focus) + '</div>';
  $('.back').href = '#' + city;
  $('h1').textContent = section.name;
  $('.copy-content').append(document.getElementById(key + '-content').content.cloneNode(true));
  const copy=$('.copy'), cue=$('.scroll-cue');
  copy.setAttribute('aria-label',section.name);
  function updateScrollCue(){
    cue.hidden=copy.scrollHeight-copy.clientHeight-copy.scrollTop<=3;
  }
  copy.addEventListener('scroll',updateScrollCue,{passive:true});
  cue.onclick=()=>copy.scrollBy({top:copy.clientHeight*.7,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  sectionObserver=new ResizeObserver(updateScrollCue);
  sectionObserver.observe(copy);
  sectionObserver.observe($('.copy-content'));
  updateScrollCue();
  $('#caption').textContent = section.name + ' · Alex Tsankov';
}

function render() {
  stopPan();
  panRoom=null;
  sectionObserver?.disconnect();
  const hash = location.hash.slice(1);
  // Keep bookmarks to the previous about page useful.
  const aliases = {about:'resume'};
  const key = Object.hasOwn(aliases, hash) ? aliases[hash] : hash;
  const inSection = Object.hasOwn(sections, key);
  roomVisible = !inSection;
  if (rotationButton) rotationButton.hidden = inSection;
  $('#hints').hidden = inSection;
  if (inSection) showSection(key);
  else apartment(Object.hasOwn(rooms, key) ? key : city);

  for (const link of document.querySelectorAll('header a:not(#name)')) {
    if (link.hash === '#' + (inSection ? key : city)) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  document.title = (inSection ? sections[key].name : rooms[city].title) + ' · Alex Tsankov';
  window.scrollTo(0, 0);
  scheduleRotation();
}
addEventListener('hashchange', render);
addEventListener('keydown', e => { if (e.key === 'Escape') location.hash = city; });
// Reloads choose a fresh room even after rotation has updated the city hash.
if (Object.hasOwn(rooms,location.hash.slice(1))) history.replaceState(null,'','#'+city);
render();
