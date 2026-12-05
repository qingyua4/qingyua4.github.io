(() => {
  const key='your-turn.preferences.v1';
  const defaultPrefs={captions:true,reduceMotion:false};
  function read() {
    try {
      const raw=JSON.parse(localStorage.getItem(key)||'{}') || {};
      return {captions:typeof raw.captions==='boolean'?raw.captions:true,reduceMotion:raw.reduceMotion===true};
    } catch {return {...defaultPrefs}}
  }
  let prefs=read();
  function updateVideos() {
    document.documentElement.classList.toggle('yt-reduce-motion',prefs.reduceMotion);
    document.querySelectorAll('video').forEach(video=>{
      for(const track of video.textTracks) if(track.kind==='captions') track.mode=prefs.captions?'showing':'disabled';
    });
  }
  function set(name,value) {
    if(!Object.hasOwn(defaultPrefs,name)) return false;
    prefs={...prefs,[name]:Boolean(value)};
    let persisted=true;
    try{localStorage.setItem(key,JSON.stringify(prefs))}catch{persisted=false}
    updateVideos();
    window.dispatchEvent(new CustomEvent('yt-preferences'));
    return persisted;
  }
  window.yourTurnPreferences={get:()=>({...prefs}),set,apply:updateVideos};
  document.addEventListener('loadedmetadata',e=>{if(e.target.tagName==='VIDEO')updateVideos()},true);
  document.addEventListener('DOMContentLoaded',updateVideos,{once:true});
  window.addEventListener('storage',e=>{if(e.key===key||e.key===null){prefs=read();updateVideos();window.dispatchEvent(new CustomEvent('yt-preferences'))}});
  updateVideos();
})();

(() => {
  const mount=document.getElementById('workspace-nav');
  if (!mount) return;
  const base=mount.dataset.base||'./',current=mount.dataset.current;
  const items=[
    ['Overview',base,'home','overview'],
    ['Full prototype',base+'prototype/index.html','court','prototype'],
    ['Project film',base+'#film','film','film'],
    ['Field notes',base+'field-notes.html','notebook','case'],
    ['Early sketch',base+'study/index.html','draft','study'],
    ['Search',base+'#search','search','search'],
    ['Invitations',base+'#invitations','chat','invitations'],
    ['Project activity',base+'#activity','activity','activity'],
    ['Preferences',base+'#settings','gear','settings'],
    ['All projects','/#projects','exit','back'],
    ['Help',base+'#help','help','help']
  ];
  const icon=(name)=>'<svg aria-hidden="true" viewBox="0 0 24 24"><use href="#ws-'+name+'"></use></svg>';
  mount.innerHTML='<svg aria-hidden="true" focusable="false" width="0" height="0" style="position:absolute;overflow:hidden"><defs><symbol id="ws-home" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 10.8 12 2l10 8.8-1.7 1.9-1.2-1V21H5v-9.3l-1.3 1Z" fill="currentColor" stroke="none"/><circle cx="12" cy="14" r="2.5" fill="var(--olive-nav)" stroke="none"/></g></symbol><symbol id="ws-court" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="3"/><path d="M12 5v14M2 9h3v6H2m20-6h-3v6h3"/><circle cx="12" cy="12" r="3"/></g></symbol><symbol id="ws-film" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="15" rx="3"/><path d="M3 10h18M6 5l3 5m3-5 3 5m3-5 3 4"/></g></symbol><symbol id="ws-notebook" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="15" height="18" rx="2"/><path d="M8 3v18m4-12h4m-4 4h4"/></g></symbol><symbol id="ws-draft" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m5 16 10-10 3 3-10 10-4 1zM13 8l3 3m1-7 3 3"/></g></symbol><symbol id="ws-exit" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 4H5v16h5m-1-8h12m-5-5 5 5-5 5"/></g></symbol><symbol id="ws-help" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.6 2.6 0 0 1 5 .8c0 2-2.5 2.4-2.5 4m0 2h.01"/></g></symbol><symbol id="ws-menu" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M3 12h18M3 18h18"/></g></symbol><symbol id="ws-search" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="10.5" cy="10.5" r="6.6"/><path d="m16 16 4.5 4.5"/></g></symbol><symbol id="ws-book" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4.5c3.3-.8 6.3-.4 9 1.7 2.6-2.1 5.7-2.5 9-1.7v14.3c-3.7-.8-6.4-.1-9 1.5-2.7-1.6-5.4-2.3-9-1.5zM12 6v14"/></g></symbol><symbol id="ws-playfill" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m7 4 13 8-13 8z" fill="currentColor" stroke="none"/></g></symbol><symbol id="ws-pause" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4v16m8-16v16" stroke-width="4"/></g></symbol><symbol id="ws-pin" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M19.5 9c0 5.4-7.5 11.5-7.5 11.5S4.5 14.4 4.5 9a7.5 7.5 0 1 1 15 0Z"/><circle cx="12" cy="9" r="2.1"/></g></symbol><symbol id="ws-right" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h15m-6-6 6 6-6 6"/></g></symbol><symbol id="ws-left" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12H5m6-6-6 6 6 6"/></g></symbol><symbol id="ws-mic" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2.5" width="6" height="12" rx="3"/><path d="M5.5 11v1a6.5 6.5 0 0 0 13 0v-1m-6.5 7.5V22m-4 0h8"/></g></symbol><symbol id="ws-close" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m5 5 14 14M19 5 5 19"/></g></symbol><symbol id="ws-ball" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9.5"/><path d="m5 5 14 14m0-14L5 19M3 10c6 1 10-3 11-7m-4 18c1-6 5-10 11-11"/></g></symbol><symbol id="ws-headset" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 13v-1a9 9 0 0 1 18 0v1M4 12h2.7v6H5a2 2 0 0 1-2-2v-2a2 2 0 0 1 1-2Zm16 0h-2.7v6H19a2 2 0 0 0 2-2v-2a2 2 0 0 0-1-2Zm-1 6q0 4-6 4"/></g></symbol><symbol id="ws-chat" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16v12H9l-5 4z"/><path d="M8 9h8m-8 3h4"/></g></symbol><symbol id="ws-activity" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h4l3-8 4 16 3-8h4"/></g></symbol><symbol id="ws-gear" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m10 2-.6 2.8-2.1 1.1-2.6-.9-2 3.4 2 1.9v2.6l-2 2 2 3.4 2.6-.9 2.1 1.2.6 2.8h4l.6-2.8 2.1-1.2 2.6.9 2-3.4-2-2v-2.6l2-1.9-2-3.4-2.6.9-2.1-1.1L14 2z"/><circle cx="12" cy="11.7" r="3.2"/></g></symbol></defs></svg>';
  const nav=document.createElement('nav');nav.className='ws-rail';nav.setAttribute('aria-label','Capstone navigation');
  const brand=document.createElement('a');brand.className='ws-brand';brand.href=base;brand.setAttribute('aria-label','Your Turn overview');brand.innerHTML='<svg aria-hidden="true" viewBox="0 0 47 47"><circle cx="4.7" cy="23.5" r="3.7" fill="currentColor"/><circle cx="14.1" cy="14.1" r="3.7" fill="currentColor"/><circle cx="14.1" cy="23.5" r="3.7" fill="currentColor"/><circle cx="14.1" cy="32.9" r="3.7" fill="currentColor"/><circle cx="23.5" cy="4.7" r="3.7" fill="currentColor"/><circle cx="23.5" cy="14.1" r="3.7" fill="currentColor"/><circle cx="23.5" cy="23.5" r="3.7" fill="currentColor"/><circle cx="23.5" cy="32.9" r="3.7" fill="currentColor"/><circle cx="23.5" cy="42.3" r="3.7" fill="currentColor"/><circle cx="32.9" cy="14.1" r="3.7" fill="currentColor"/><circle cx="32.9" cy="23.5" r="3.7" fill="currentColor"/><circle cx="32.9" cy="32.9" r="3.7" fill="currentColor"/><circle cx="42.3" cy="23.5" r="3.7" fill="currentColor"/></svg>';nav.append(brand);
  for(const [label,href,name,id] of items){
    const a=document.createElement('a');a.className='ws-link';a.href=href;a.setAttribute('aria-label',label);a.title=label;a.innerHTML=icon(name)+'<span>'+label+'</span>';
    a.dataset.id=id;
    if(id===current)a.setAttribute('aria-current','page');
    if(!['overview','prototype','film'].includes(id))a.classList.add('ws-more');
    nav.append(a);
  }
  const portrait=document.createElement('a');portrait.href=base+'#about';portrait.className='ws-author';portrait.setAttribute('aria-label','About Qingyuan Bai');portrait.innerHTML='<img alt="" src="'+base+'media/qingyuan-bai.jpg">';nav.append(portrait);
  const button=document.createElement('button');button.className='ws-link ws-menu';button.type='button';button.setAttribute('aria-expanded','false');button.setAttribute('aria-label','More navigation');button.innerHTML=icon('menu');nav.append(button);
  function collapse(focus){const open=nav.classList.contains('ws-open');nav.classList.remove('ws-open');button.setAttribute('aria-expanded','false');if(open&&focus)button.focus()}
  button.addEventListener('click',()=>{const open=nav.classList.toggle('ws-open');button.setAttribute('aria-expanded',String(open))});
  document.addEventListener('click',e=>{if(!nav.contains(e.target)||e.target.closest('a'))collapse(false)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')collapse(true)});
  matchMedia('(max-width:620px)').addEventListener('change',()=>collapse(false));
  mount.append(nav);
})();
