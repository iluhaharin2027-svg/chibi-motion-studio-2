'use strict';
const $=id=>document.getElementById(id);
const KEY='chibi_motion_gemini_key_v1',MODEL='chibi_motion_gemini_model_v1',CHAR='chibi_motion_character_v1';
let framesText='',imageUrl='';
function getKey(){return localStorage.getItem(KEY)||''}
function updateStatus(){$('connectionStatus').textContent=getKey()?'● Gemini: ключ сохранён':'● Gemini не подключён';$('connectionStatus').className='status '+(getKey()?'good':'')}
function setTab(name){document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('hidden',x.id!==name));document.querySelectorAll('[data-tab]').forEach(x=>x.classList.toggle('active',x.dataset.tab===name))}
document.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>setTab(b.dataset.tab)));
$('model').value=localStorage.getItem(MODEL)||'gemini-2.5-flash';$('character').value=localStorage.getItem(CHAR)||'';
$('saveKey').onclick=()=>{const k=$('apiKey').value.trim();if(!k){$('keyStatus').textContent='Сначала вставь API-ключ.';return}localStorage.setItem(KEY,k);$('apiKey').value='';$('keyStatus').textContent='Спасибо, ключ сохранён на этом устройстве!';updateStatus()};
$('toggleKey').onclick=()=>{$('apiKey').type=$('apiKey').type==='password'?'text':'password';$('toggleKey').textContent=$('apiKey').type==='password'?'Показать':'Скрыть'};
$('deleteKey').onclick=()=>{localStorage.removeItem(KEY);$('keyStatus').textContent='Ключ удалён из этого браузера.';updateStatus()};
$('saveModel').onclick=()=>{localStorage.setItem(MODEL,$('model').value);$('modelStatus').textContent='Модель сохранена.'};
$('clearLocal').onclick=()=>{if(confirm('Удалить сохранённый ключ, модель и описание персонажа?')){localStorage.removeItem(KEY);localStorage.removeItem(MODEL);localStorage.removeItem(CHAR);$('character').value='';$('model').value='gemini-2.5-flash';$('keyStatus').textContent='Локальные данные сброшены.';updateStatus()}};
async function gemini(prompt){const key=getKey();if(!key)throw Error('Сначала добавь API-ключ в Настройках.');const model=localStorage.getItem(MODEL)||'gemini-2.5-flash';const url='https://generativelanguage.googleapis.com/v1beta/models/'+encodeURIComponent(model)+':generateContent?key='+encodeURIComponent(key);const res=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({contents:[{parts:[{text:prompt}]}],generationConfig:{temperature:.8}})});const data=await res.json();if(!res.ok)throw Error(data.error?.message||'Ошибка запроса: '+res.status);return data.candidates?.[0]?.content?.parts?.map(p=>p.text||'').join('\n')||'Gemini не вернул текст.'}
$('testKey').onclick=async()=>{$('keyStatus').textContent='Проверяю подключение…';try{$('keyStatus').textContent='Подключение работает! Ответ Gemini: '+await gemini('Ответь одним словом: подключено.');updateStatus()}catch(e){$('keyStatus').textContent='Не удалось подключиться: '+e.message}};
function buildPrompt(){const c=$('character').value.trim(),s=$('scene').value.trim();if(!c||!s){alert('Заполни описание персонажа и сцены.');return ''}localStorage.setItem(CHAR,c);return 'Создай последовательную чиби-анимацию. Стиль: '+$('style').value+'.\nПОСТОЯНСТВО ПЕРСОНАЖА — во всех кадрах строго сохраняй одного и того же персонажа: '+c+'. Не меняй лицо, глаза, причёску, аксессуары, одежду, пропорции и палитру. Не добавляй других персонажей.\nСцена: '+s+'. Количество кадров: '+$('frameCount').value+'. Опиши отдельные кадры с плавным изменением позы. Фон непрерывный, без текста и водяных знаков.'}
$('makePrompt').onclick=()=>{$('promptOutput').value=buildPrompt()};
$('makeFrames').onclick=async()=>{const base=buildPrompt();if(!base)return;const n=$('frameCount').value,ask=base+'\nСоставь нумерованный план ровно из '+n+' кадров. Для каждого укажи позу, руки и ноги, выражение лица, взгляд и плавный переход. Пиши по-русски.';if(getKey()){$('frames').textContent='Gemini составляет план…';try{framesText=await gemini(ask);renderFrames(framesText)}catch(e){framesText='Ошибка Gemini: '+e.message;renderFrames(framesText)}}else{framesText=localFrames(n);renderFrames(framesText);$('frames').insertAdjacentHTML('beforeend','<p class="small">Базовый шаблон. Подключи Gemini в настройках для AI-плана.</p>')}};
function localFrames(n){const moves=['Исходная спокойная поза; взгляд вперёд.','Начинает движение; корпус слегка наклоняется.','Руки постепенно поднимаются; меняется выражение лица.','Основное действие достигает пика; выразительная поза.','Персонаж мягко завершает движение.','Финальная поза; улыбка и взгляд вперёд.'];return Array.from({length:+n},(_,i)=>'Кадр '+(i+1)+'/'+n+': '+moves[Math.min(i,5)]+' Сцена: '+$('scene').value.trim()+'. Сохраняй внешность неизменной.').join('\n\n')}
function renderFrames(t){$('frames').innerHTML='';const parts=t.split(/(?=Кадр\s*\d+|\n\s*\d+[.)])/i).filter(x=>x.trim());if(parts.length<2){const p=document.createElement('p');p.textContent=t;$('frames').append(p);return}const list=document.createElement('div');list.className='frame-list';parts.forEach((part,i)=>{const card=document.createElement('div');card.className='frame';const b=document.createElement('b');b.textContent='КАДР '+(i+1);const p=document.createElement('p');p.textContent=part.trim();card.append(b,p);list.append(card)});$('frames').append(list)}
function copyText(t){if(!t){alert('Пока нечего копировать.');return}const fallback=()=>{const a=document.createElement('textarea');a.value=t;document.body.append(a);a.select();document.execCommand('copy');a.remove();alert('Скопировано!')};if(navigator.clipboard?.writeText)navigator.clipboard.writeText(t).then(()=>alert('Скопировано!')).catch(fallback);else fallback()}
$('copyPrompt').onclick=()=>copyText($('promptOutput').value);$('copyFrames').onclick=()=>copyText(framesText);
$('downloadFrames').onclick=()=>{if(!framesText){alert('Сначала создай план кадров.');return}const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([framesText],{type:'text/plain;charset=utf-8'}));a.download='chibi-frames.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
$('imageFile').onchange=e=>{const f=e.target.files[0];if(!f)return;if(imageUrl)URL.revokeObjectURL(imageUrl);imageUrl=URL.createObjectURL(f);$('preview').replaceChildren(Object.assign(document.createElement('img'),{src:imageUrl,alt:'Референс персонажа'}))};
$('removeImage').onclick=()=>{$('imageFile').value='';if(imageUrl)URL.revokeObjectURL(imageUrl);imageUrl='';$('preview').textContent='Здесь появится выбранное изображение'};
function addBubble(t,who){const b=document.createElement('div');b.className='bubble '+(who||'');b.textContent=t;$('chatlog').append(b);$('chatlog').scrollTop=$('chatlog').scrollHeight}
$('sendChat').onclick=async()=>{const q=$('chatInput').value.trim();if(!q)return;if(!getKey()){$('chatStatus').textContent='Добавь Gemini API key в Настройках.';return}addBubble(q,'me');$('chatInput').value='';$('sendChat').disabled=true;$('chatStatus').textContent='Gemini думает…';try{const a=await gemini('Ты помощник по чиби-анимации. Отвечай по-русски, дружелюбно. Учитывай описание персонажа: '+($('character').value.trim()||'не указано')+'. Запрос: '+q);addBubble(a,'');$('chatStatus').textContent='Готово.'}catch(e){$('chatStatus').textContent='Ошибка: '+e.message}finally{$('sendChat').disabled=false}};
$('clearChat').onclick=()=>{$('chatlog').replaceChildren();addBubble('Чат очищен. Чем займёмся?','')};

// Покадровый предпросмотр: загруженный референс или нарисованный чиби-макет.
const canvas=$('animationCanvas'),ctx=canvas.getContext('2d');
let currentFrame=0,playing=false,playTimer=null,animationImage=null;
function frameTotal(){return Math.max(1,Number($('frameCount').value)||6)}
function frameDelay(){return 1000/(Number($('fps').value)||12)}
function drawCharacter(){
 const w=canvas.width,h=canvas.height,n=frameTotal(),phase=currentFrame/n*Math.PI*2;
 ctx.clearRect(0,0,w,h);
 const bg=ctx.createLinearGradient(0,0,w,h);bg.addColorStop(0,'#302344');bg.addColorStop(1,'#171326');ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
 ctx.fillStyle='rgba(255,255,255,.07)';for(let x=35;x<w;x+=45)for(let y=30;y<h;y+=45){ctx.beginPath();ctx.arc(x,y,1.5,0,Math.PI*2);ctx.fill()}
 const bob=Math.sin(phase)*13, sway=Math.sin(phase)*.13;
 ctx.save();ctx.translate(w/2,240+bob);ctx.rotate(sway);
 if(animationImage){
  const maxW=250,maxH=310,scale=Math.min(maxW/animationImage.width,maxH/animationImage.height);
  const iw=animationImage.width*scale,ih=animationImage.height*scale;
  ctx.drawImage(animationImage,-iw/2,-ih/2,iw,ih);
 }else{
  // Симпатичный демонстрационный чиби-персонаж
  ctx.fillStyle='#ff75b9';ctx.beginPath();ctx.ellipse(0,76,54,66,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#a78bfa';ctx.beginPath();ctx.ellipse(-30,122,22,34,-.2,0,Math.PI*2);ctx.ellipse(30,122,22,34,.2,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#f7c6d9';ctx.beginPath();ctx.ellipse(0,-18,73,83,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#6b426f';ctx.beginPath();ctx.arc(0,-37,76,Math.PI,Math.PI*2);ctx.lineTo(66,-2);ctx.quadraticCurveTo(45,-18,40,-54);ctx.quadraticCurveTo(0,-80,-42,-48);ctx.lineTo(-65,5);ctx.closePath();ctx.fill();
  ctx.fillStyle='#392344';ctx.beginPath();ctx.ellipse(-26,-12,8,13,0,0,Math.PI*2);ctx.ellipse(26,-12,8,13,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(-28,-17,3,0,Math.PI*2);ctx.arc(24,-17,3,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='#b85d83';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,13,12,.15,Math.PI-.15);ctx.stroke();
  ctx.fillStyle='#ff75b9';ctx.beginPath();ctx.arc(-48,-82,17,0,Math.PI*2);ctx.arc(-26,-90,17,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#ffe2f0';ctx.beginPath();ctx.arc(-37,-85,7,0,Math.PI*2);ctx.fill();
 }
 ctx.restore();
 ctx.fillStyle='#f7f2ff';ctx.font='bold 18px system-ui';ctx.textAlign='center';ctx.fillText('Чиби · кадр '+(currentFrame+1),w/2,385);
}
function showFrame(i){currentFrame=(i+frameTotal())%frameTotal();$('frameSlider').max=frameTotal();$('frameSlider').value=currentFrame+1;$('frameReadout').textContent='Кадр '+(currentFrame+1)+' / '+frameTotal();$('timeReadout').textContent=$('fps').value+' FPS';drawCharacter()}
function stopAnimation(){playing=false;if(playTimer)clearInterval(playTimer);playTimer=null;$('playAnimation').textContent='▶ Воспроизвести'}
function startAnimation(){if(playing){stopAnimation();return}playing=true;$('playAnimation').textContent='⏸ Пауза';playTimer=setInterval(()=>showFrame(currentFrame+1),frameDelay())}
$('playAnimation').onclick=startAnimation;
$('prevFrame').onclick=()=>{stopAnimation();showFrame(currentFrame-1)};
$('nextFrame').onclick=()=>{stopAnimation();showFrame(currentFrame+1)};
$('frameSlider').oninput=e=>{stopAnimation();showFrame(Number(e.target.value)-1)};
$('fps').onchange=()=>{showFrame(currentFrame);if(playing){stopAnimation();startAnimation()}};
$('frameCount').onchange=()=>{stopAnimation();showFrame(0)};
const oldImageHandler=$('imageFile').onchange;
$('imageFile').addEventListener('change',e=>{const f=e.target.files[0];if(!f)return;const im=new Image();im.onload=()=>{animationImage=im;drawCharacter();$('playerStatus').textContent='Загруженный персонаж показан в предпросмотре.'};im.src=URL.createObjectURL(f)});
$('removeImage').addEventListener('click',()=>{animationImage=null;drawCharacter();$('playerStatus').textContent='Показан демонстрационный чиби-персонаж.'});
showFrame(0);

if('serviceWorker'in navigator&&location.protocol.startsWith('http'))window.addEventListener('load',()=>navigator.serviceWorker.register('./service-worker.js').catch(e=>console.warn('SW:',e)));
updateStatus();