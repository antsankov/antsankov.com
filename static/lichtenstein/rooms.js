const $ = selector => document.querySelector(selector);
const page = $('#page');
const art = {
  ny: ['new-york', 'A yellow telephone, a computer and a window onto Manhattan'],
  mi: ['milano', 'A film camera and a blue sofa overlooking a Milan tram'],
  ldn: ['london', 'A green Chesterfield sofa, a piano and a tea service overlooking St Paul’s Cathedral in London'],
  boulder: ['boulder', 'A yellow lounge chair, a red bicycle and a map on a coffee table overlooking Boulder’s Flatirons'],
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
  ]}
};
const sections = {
  resume: {name:'Résumé', picture:'ny'},
  academia: {name:'Academia', picture:'library'},
  visualizations: {name:'Visuals', picture:'visuals'},
  contact: {name:'Contact', picture:'ldn', focus:'80% center'}
};
let city='ny', show=false, fit=true;
let rotating=true, roomVisible=true, rotationTimer;
function scheduleRotation(){
  clearTimeout(rotationTimer);
  if (!rotating || !roomVisible || document.hidden) return;
  rotationTimer=setTimeout(()=>{
    const cities=Object.keys(rooms);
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
};
document.addEventListener('visibilitychange',scheduleRotation);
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
function showSection(key) {
  const section = sections[key];
  page.innerHTML = '<div class="spread"><article class="copy"><a class="back">← The apartment</a><h1></h1></article>'
    + picture(section.picture, section.focus) + '</div>';
  $('.back').href = '#' + city;
  $('h1').textContent = section.name;
  $('.copy').append(document.getElementById(key + '-content').content.cloneNode(true));
  $('#caption').textContent = section.name + ' · Alex Tsankov';
}

function render() {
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

  $('#name').href = '#' + city;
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
render();
