(()=>{'use strict';
const quiz=document.querySelector('#kubiq-creator-quiz');
if (quiz) {
 const levels=JSON.parse(document.querySelector('#kubiq-recommendation-data').textContent);
 const q=quiz.querySelector('[data-quiz-question]'),options=quiz.querySelector('[data-quiz-options]'),label=quiz.querySelector('[data-quiz-step-label]'),bar=quiz.querySelector('[data-quiz-progress]'),result=quiz.querySelector('[data-quiz-result]'),title=quiz.querySelector('[data-quiz-result-title]'),copy=quiz.querySelector('[data-quiz-result-copy]'),link=quiz.querySelector('[data-quiz-result-link]'),image=quiz.querySelector('[data-quiz-logo]'),reset=quiz.querySelector('[data-quiz-reset]');
 const chooser=quiz.querySelector('[data-quiz-chooser]'),back=quiz.querySelector('[data-quiz-back]'),continueOther=quiz.querySelector('[data-quiz-other]');
 const families={scratch:'Scratch',roblox:'Roblox Studio',python:'Python',ia:'Inteligencia Artificial'};
 const answer=(text,weights={},extra={})=>({text,weights,...extra});
 const childQuestions=[
  {key:'project',question:'Si tuvieras una tarde para crear algo increíble, ¿qué elegirías?',choices:[answer('🎮 Inventar un videojuego con mis personajes y reglas',{scratch:3}),answer('🌍 Construir un mundo 3D para explorar con mis amigos',{roblox:3}),answer('💻 Crear un programa o juego que haga exactamente lo que imagino',{python:3}),answer('🤖 Enseñar a una máquina a reconocer imágenes o resolver un reto',{ia:3}),answer('✨ Todavía quiero descubrir qué me gusta')]},
  {key:'challenge',question:'¿Qué tipo de desafío te divierte más?',choices:[answer('Crear una historia y hacer que todo suceda en orden',{scratch:2}),answer('Diseñar espacios, niveles y objetos',{roblox:2}),answer('Encontrar errores, probar ideas y hacer que el código funcione',{python:2}),answer('Buscar patrones, probar predicciones y experimentar con datos',{ia:2})]},
  {key:'creation',question:'Cuando tienes una idea nueva, ¿cómo te gusta empezar?',choices:[answer('Moviendo piezas, colores e imágenes hasta ver mi idea',{scratch:2}),answer('Construyendo y explorando un escenario',{roblox:2}),answer('Escribiendo instrucciones y resolviendo un problema paso a paso',{python:2}),answer('Haciendo preguntas, probando ejemplos y viendo qué aprende una máquina',{ia:2})]},
  {key:'confidence',question:'¿Qué has probado antes por tu cuenta?',choices:[answer('Nunca he programado; tengo ganas de empezar'),answer('He creado animaciones o juegos con bloques',{scratch:1}),answer('He construido mapas o experiencias en Roblox Studio',{roblox:1}),answer('He escrito pequeñas líneas de código',{python:1}),answer('He probado herramientas de IA y quiero entenderlas',{ia:1})]},
 ];
 const parentQuestions=[
  {key:'goal',question:'¿Qué te gustaría que tu hijo desarrolle a través de sus clases?',choices:[answer('Creatividad, imaginación y expresión a través de historias y juegos',{scratch:3}),answer('Diseño, visión espacial y construcción de proyectos propios',{roblox:3}),answer('Pensamiento lógico, autonomía y resolución de problemas',{python:3}),answer('Curiosidad científica, pensamiento crítico y uso responsable de IA',{ia:3}),answer('Todavía queremos descubrir sus fortalezas')]},
  {key:'observed',question:'Cuando usa tecnología, ¿qué actividad le mantiene más concentrado?',choices:[answer('Crear dibujos, historias, animaciones o juegos sencillos',{scratch:2}),answer('Construir escenarios, diseñar niveles o explorar mundos virtuales',{roblox:2}),answer('Resolver acertijos, experimentar con instrucciones o programar',{python:2}),answer('Preguntar cómo funciona una tecnología y probar herramientas inteligentes',{ia:2}),answer('No he podido identificarlo todavía')]},
  {key:'support',question:'¿Cómo suele afrontar un reto que todavía no domina?',choices:[answer('Prefiere ejemplos visuales, instrucciones cortas y acompañamiento',{}, {note:'Le favorecerá un acompañamiento gradual y ejemplos visuales.'}),answer('Prueba diferentes ideas y aprende al experimentar',{}, {note:'Los retos abiertos pueden ayudarle a aprender por experimentación.'}),answer('Investiga, detecta errores y busca una solución por su cuenta',{}, {note:'Puede disfrutar proyectos que fomenten su autonomía y resolución de problemas.'}),answer('Depende del reto; aún necesita encontrar su confianza',{}, {note:'Conviene ofrecerle desafíos progresivos que fortalezcan su confianza.'})]},
  {key:'confirmed',question:'¿KUBIQ ya confirmó un nivel avanzado o el estudiante aprobó un nivel previo?',choices:[answer('No, necesitamos orientación para elegir el nivel',{}, {value:'none'}),...Object.entries(families).map(([program,name])=>answer('KUBIQ confirmó el nivel avanzado de '+name,{}, {program})),answer('Ya aprobó IA Exploradores',{}, {value:'ia-passed'})]},
 ];
 let age=null,mode=null,step=0,answers={child:{},parent:{}},completed={child:false,parent:false};
 const questions=()=>mode==='child'?childQuestions:parentQuestions;
 function option(text,select){const b=document.createElement('button');b.type='button';b.className='creator-quiz-option';b.textContent=text;b.addEventListener('click',select);options.append(b);}
 function chooseMode(selected){
  mode=selected;step=0;answers[mode]={};completed[mode]=false;chooser.hidden=true;result.hidden=true;continueOther.hidden=true;render(true);
 }
 function showChooser(focus=false){
  mode=null;step=0;chooser.hidden=false;options.hidden=true;result.hidden=true;reset.hidden=false;back.hidden=true;continueOther.hidden=true;q.hidden=true;label.textContent='Elige cómo quieres comenzar';bar.style.width='0%';
  if(focus)chooser.querySelector('button').focus();
 }
 function showResult(){
  const suggestion=globalThis.KubiqQuizLogic.recommend(levels,completed.child?answers.child:{},completed.parent?answers.parent:{},age);
  const recommended=suggestion.level;options.hidden=true;result.hidden=false;reset.hidden=false;back.hidden=false;bar.style.width='100%';
  q.hidden=true;label.textContent=completed.child&&completed.parent?'Resultado de ambas perspectivas':'Resultado de la orientación';
  image.hidden=!recommended;title.textContent=recommended?.title||'Exploremos juntos tu ruta';
  if(recommended){
   image.src=recommended.image;image.alt='Insignia de '+recommended.title;
   const reason=suggestion.confirmed?'KUBIQ ya confirmó este nivel avanzado; esa validación tiene prioridad.':completed.child&&completed.parent?'Combinamos lo que disfruta el estudiante con las observaciones y objetivos de su representante.':completed.child?'Esta ruta coincide con los proyectos y desafíos que más te atraen.':'Esta ruta responde a los intereses observados y los objetivos de aprendizaje.';
   copy.textContent=[reason,suggestion.ageMismatch?'La edad orientativa de este nivel es '+recommended.min+'–'+recommended.max+' años; confirma los detalles con KUBIQ, sin cambiar el nivel ya validado.':'',recommended.description,suggestion.confirmedOther?'Además, KUBIQ ya confirmó '+suggestion.confirmedOther.title+'. Ese nivel se conserva como opción validada, aunque tus intereses apuntan a otra ruta.':'',completed.parent?answers.parent.support?.note:'','Requisitos: '+recommended.requirements,suggestion.alternatives.length?'También puedes explorar '+suggestion.alternatives.map(x=>x.title).join(' o ')+'.':''].filter(Boolean).join(' ');
   link.href=recommended.href;link.textContent='Ver programa';
  }else{
   copy.textContent='No elegiremos un curso al azar. Podemos ayudarte a descubrir la ruta adecuada'+(suggestion.alternatives.length?': '+suggestion.alternatives.map(x=>x.title).join(' o '):' según la edad y experiencia')+'.';
   link.href='#contacto';link.textContent='Pedir orientación';
  }
  continueOther.hidden=completed.child&&completed.parent;
  continueOther.textContent=completed.child?'Completar cuestionario del representante →':'Completar cuestionario del estudiante →';
  title.focus();
 }
 function render(focus=false){
  q.hidden=false;options.replaceChildren();options.hidden=false;result.hidden=true;reset.hidden=false;back.hidden=false;continueOther.hidden=true;
  const list=questions(),needsAge=age===null;
  if(needsAge){
   q.textContent=mode==='child'?'¿Cuántos años tienes?':'¿Qué edad tiene el estudiante?';label.textContent=(mode==='child'?'ESTUDIANTE':'REPRESENTANTE')+' · Edad';bar.style.width='10%';
   for(let n=8;n<=17;n++)option(n+' años',()=>{age=n;step=0;render(true);});
  }else{
   const item=list[step];q.textContent=item.question;label.textContent=(mode==='child'?'ESTUDIANTE':'REPRESENTANTE')+' · Pregunta '+(step+1)+' de '+list.length;bar.style.width=((step+1)/list.length*100)+'%';
   item.choices.forEach(a=>option(a.text,()=>{answers[mode][item.key]=a;step++;if(step===list.length){completed[mode]=true;showResult();}else render(true);}));
  }
  if(focus)q.focus();
 }
 chooser.querySelectorAll('[data-quiz-mode]').forEach(b=>b.addEventListener('click',()=>chooseMode(b.dataset.quizMode)));
 continueOther.addEventListener('click',()=>chooseMode(completed.child?'parent':'child'));
 back.addEventListener('click',()=>{if(!mode||step===0||result.hidden===false)showChooser(true);else{step--;render(true);}});
 reset.addEventListener('click',()=>{age=null;answers={child:{},parent:{}};completed={child:false,parent:false};showChooser(true);});
 showChooser();
}

const reviewTrack=document.querySelector('.v91-review-track');
if(reviewTrack){
 const cards=[...reviewTrack.querySelectorAll('.v91-review-card')];
 const dots=[...document.querySelectorAll('[data-review-dot]')];
 const prev=document.querySelector('[data-review-prev]');
 const next=document.querySelector('[data-review-next]');
 let active=0;
 const go=(index)=>{active=(index+cards.length)%cards.length;cards[active].scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'nearest',inline:'start'});dots.forEach((d,i)=>{d.classList.toggle('is-active',i===active);d.setAttribute('aria-current',i===active?'true':'false')})};
 prev?.addEventListener('click',()=>go(active-1));next?.addEventListener('click',()=>go(active+1));
 dots.forEach((dot,i)=>dot.addEventListener('click',()=>go(i)));
 let scrollTimer;reviewTrack.addEventListener('scroll',()=>{clearTimeout(scrollTimer);scrollTimer=setTimeout(()=>{const left=reviewTrack.getBoundingClientRect().left;let best=0,dist=Infinity;cards.forEach((card,i)=>{const d=Math.abs(card.getBoundingClientRect().left-left);if(d<dist){dist=d;best=i}});active=best;dots.forEach((d,i)=>{d.classList.toggle('is-active',i===active);d.setAttribute('aria-current',i===active?'true':'false')})},80)},{passive:true});
}


})();
