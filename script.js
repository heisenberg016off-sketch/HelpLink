document.addEventListener('DOMContentLoaded',()=>{const m=document.getElementById('menuBtn'),n=document.getElementById('navlinks');if(m&&n)m.addEventListener('click',()=>n.classList.toggle('open'));document.querySelectorAll('.navlinks a').forEach(a=>a.addEventListener('click',()=>n?.classList.remove('open')));});
function showToast(msg){let t=document.getElementById('toast');if(!t){t=document.createElement('div');t.id='toast';t.className='toast';document.body.appendChild(t)}t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),3000)}
function demoSubmit(e){e.preventDefault();showToast('Thank you! This is a frontend preview. Form submissions will work after backend integration.');}

function openModal(type){
 const labels={login:'Login',signup:'Create account',help:'Request help',volunteer:'Volunteer interest'};
 const title=labels[type]||'HELPLINK';
 showToast(title+' form will be connected when the backend is ready.');
}
function categoryAction(name){showToast(name+' selected. Request submission will be enabled after backend integration.');}
function aiReply(message){const reply=document.getElementById('botReply');if(reply)reply.textContent='Thanks! HELPLINK AI is currently a preview. Live assistance will be connected in a later development phase.';}
function setLang(btn){document.querySelectorAll('.lang').forEach(x=>x.classList.remove('active'));btn.classList.add('active');showToast('Language selected: '+btn.textContent);}
function sendChat(e){e.preventDefault();const input=document.getElementById('chatInput');if(input&&input.value.trim()){aiReply(input.value.trim());input.value='';}}
