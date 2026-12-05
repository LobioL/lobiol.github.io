/* Project atlas / LobioL V4. All project data follows the portfolio. */
(() => {
  const root = document.querySelector('#atlas');
  if (!root) return;
  const $ = sel => root.querySelector(sel);
  const projects = {
    community: [
      {id:'enplex', title:'Enplex Games', short:'Enplex', mono:'EG', meta:'2018–2020 / MODERATOR → JUNIOR CM', desc:'Модерация, гайды, конкурсы и первые community-процессы.', start:0, end:21},
      {id:'dra-games', title:'DRA.Games', short:'DRA.Games', mono:'DRA', meta:'2020–2023 / COMMUNITY-SUPPORT MANAGER', desc:'Международная аудитория, Discord с нуля, поддержка и контент.', start:21, end:61},
      {id:'faraway', title:'Faraway', short:'Faraway', mono:'FW', meta:'2021 / MIDDLE COMMUNITY MANAGER', desc:'Mini Royale: Nations. Контент, стримеры, партнёры и вовлечение игроков.', start:33, end:37},
      {id:'metalabs', title:'MetaLabs', short:'MetaLabs', mono:'ML', meta:'2025–2026 / COMMUNITY MANAGER', desc:'Координация трёх отделов и работа с игровым сообществом.', start:87, end:94}
    ],
    landscape: [
      {id:'yachen-reservoir', title:'Яченское водохранилище', short:'Калуга', meta:'2024 / КАЛУГА / ДИПЛОМНЫЙ ПРОЕКТ', desc:'Маршруты, озеленение и благоустройство территории возле музея космонавтики.', image:'visualization-01.jpg', x:18,y:76},
      {id:'troitsk-yard', title:'Дворовая территория в Троицке', short:'Троицк', meta:'2025 / ТРОИЦК / АНАЛИЗ', desc:'Обследование двора, расчёт парковок и проектное предложение.', image:'09-visualization-1.jpg', x:43,y:57},
      {id:'izmailovsky-boulevard', title:'Измайловский бульвар', short:'Измайлово', meta:'2025 / МОСКВА / УЧЕБНЫЙ ПРОЕКТ', desc:'Маршруты, функциональное зонирование, озеленение и места отдыха.', image:'06-visualization-1.jpg', x:69,y:24},
      {id:'tatyana-makarova-yard', title:'Улица Татьяны Макаровой', short:'ул. Т. Макаровой', meta:'2025 / МОСКВА / УЧЕБНЫЙ ПРОЕКТ', desc:'Проектирование трёх участков жилой зоны с учётом коммуникаций.', image:'09-visualizations.jpg', x:83,y:43}
    ]
  };
  let mode='community', index=3;
  const saved={community:3,landscape:0};
  const button=(label, cls, i)=>{const b=document.createElement('button'); b.type='button';b.className=cls;b.dataset.atlasIndex=i;b.setAttribute('aria-label',projects[mode][i].title);b.setAttribute('aria-pressed','false'); if(label)b.textContent=label; b.addEventListener('click',()=>select(i));return b;};
  function diagram(){
    const plot=$('[data-atlas-diagram]');plot.replaceChildren();
    if(mode==='community'){
      const axis=document.createElement('div');axis.className='atlas-axis';['2018','2020','2022','2024','2026'].forEach(y=>{const s=document.createElement('span');s.textContent=y;axis.append(s);});plot.append(axis);
      const rows=document.createElement('div');rows.className='atlas-timeline';
      projects[mode].forEach((p,i)=>{const b=button('', 'atlas-track', i);const name=document.createElement('span');name.textContent=p.short;const track=document.createElement('i');const line=document.createElement('b');line.style.setProperty('--start',p.start+'%');line.style.setProperty('--duration',(p.end-p.start)+'%');track.append(line);b.append(name,track);rows.append(b);});plot.append(rows);
    }else{
      const map=document.createElement('div');map.className='atlas-map';
      // Schematic regional relationships, not street-level coordinates.
      map.innerHTML='<svg viewBox="0 0 500 210" preserveAspectRatio="none" aria-hidden="true"><defs><pattern id="atlas-grid" width="25" height="25" patternUnits="userSpaceOnUse"><path d="M25 0H0V25" fill="none" stroke="currentColor" opacity=".12"/></pattern></defs><rect width="500" height="210" fill="url(#atlas-grid)"/><g fill="none" stroke="currentColor"><path opacity=".22" d="M0 136Q65 105 112 135T220 124T330 106T500 104M0 164Q70 131 127 157T255 151T350 135T500 133M0 190Q90 167 160 183T290 174T410 153T500 161"/><path opacity=".55" stroke-dasharray="5 6" d="M90 160L215 120L345 50L415 90"/><ellipse opacity=".45" cx="350" cy="70" rx="102" ry="58" stroke-dasharray="3 5"/><path opacity=".25" d="M350 0V210M0 70H500"/></g><text x="270" y="18" fill="currentColor" opacity=".75" font-size="10" font-family="monospace">МОСКВА</text><path d="M25 12V33M20 19L25 12L30 19" stroke="currentColor" fill="none"/><text x="34" y="21" fill="currentColor" font-size="9">С</text></svg>';
      projects[mode].forEach((p,i)=>{const b=button('', 'atlas-pin',i);b.style.left=p.x+'%';b.style.top=p.y+'%';const dot=document.createElement('span');dot.className='atlas-pin-dot';dot.textContent=String(i+1).padStart(2,'0');const label=document.createElement('span');label.className='atlas-pin-label';label.textContent=p.short;b.append(dot,label);map.append(b);});plot.append(map);
    }
    $('[data-atlas-plot-title]').textContent=mode==='community'?'КАРЬЕРА / 2018–2026':'ГЕОГРАФИЯ / 2024–2025';
    $('[data-atlas-note]').textContent=mode==='community'?'Периоды работы могут пересекаться.':'Схема расположения проектов, не навигационная карта.';
    const dots=$('[data-atlas-dots]');dots.replaceChildren();projects[mode].forEach((p,i)=>dots.append(button('', 'atlas-dot',i)));
  }
  function select(i){index=(i+4)%4;saved[mode]=index;const p=projects[mode][index];root.querySelectorAll('[data-atlas-index]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.atlasIndex)===index)));
    $('[data-atlas-title]').textContent=p.title;$('[data-atlas-meta]').textContent=p.meta;$('[data-atlas-description]').textContent=p.desc;
    const link=$('[data-atlas-link]');link.href=`${mode}/?project=${p.id}#${p.id}`;link.firstChild.textContent=mode==='community'?'Открыть кейс ':'Открыть проект ';
    const img=$('[data-atlas-image]'),mono=$('[data-atlas-monogram]');if(p.image){img.src=`assets/img/landscape/${p.id}/${p.image}`;img.hidden=false;mono.hidden=true;}else{img.hidden=true;img.removeAttribute('src');mono.hidden=false;mono.textContent=p.mono;}
    $('[data-atlas-count]').textContent=String(index+1+(mode==='landscape'?4:0)).padStart(2,'0')+' / 08';
  }
  function switchMode(next, target=saved[next]){mode=next;root.dataset.mode=mode;root.querySelectorAll('[data-atlas-mode]').forEach(t=>t.setAttribute('aria-pressed',String(t.dataset.atlasMode===mode)));diagram();select(target);}
  root.querySelectorAll('[data-atlas-mode]').forEach(b=>b.addEventListener('click',()=>{if(mode!==b.dataset.atlasMode)switchMode(b.dataset.atlasMode);}));
  function step(delta){const next=index+delta;if(next<0||next>3)switchMode(mode==='community'?'landscape':'community',next<0?3:0);else select(next);}
  $('[data-atlas-prev]').addEventListener('click',()=>step(-1));$('[data-atlas-next]').addEventListener('click',()=>step(1));
  diagram();select(index);
})();
