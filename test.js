"use strict";
const profiles={
  protesta:{slug:"tan-cateto",verdict:"Te sale antes la réplica que el disimulo. En esta canción, una pareja que solo quiere ir de la mano contesta a los prejuicios de quienes se creen con derecho a juzgarla."},
  orbita:{slug:"soy-marica-sideral",verdict:"No vas a hacerte peque para que nadie esté a gusto. Esta letra defiende el derecho a ocupar tu espacio y brillar sin pedir permiso, ni siquiera levantando la voz."},
  pausa:{slug:"sing-me-a-sad-song",verdict:"A veces apetece que una canción se quede a tu lado sin intentar arreglar nada. Aquí, entre una silla vacía y una nota de piano, una voz pide precisamente eso."},
  salida:{slug:"el-dia-de-la-liberacion",verdict:"Tu cara A suena a puerta que, por fin, se cierra. Esta letra celebra sacudirse el control de quien hizo daño y se permite hasta un chiste con un bote de Pringles."}
};
const questions=[
  ["¿Qué harías con un micro abierto?",[["protesta","Contestar algo que llevaba tiempo callándome."],["orbita","Decir mi nombre y dejar que me miren."],["pausa","Pedir una canción para quien hoy no está."],["salida","Brindar por algo que ya he dejado atrás."]]],
  ["La noche empieza. ¿Dónde te ponemos?",[["pausa","En el rincón donde se oye bien el piano."],["salida","Fuera, estrenando el aire de la calle."],["protesta","En primera fila, por si toca plantar cara."],["orbita","Bajo el foco. Ni que fuera delito."]]],
  ["¿Qué objeto salva la escena?",[["orbita","Un par de tacones que no necesitan explicación."],["protesta","La mano de quien quiero, bien agarrada."],["salida","Una maleta ya cerrada."],["pausa","Un abrigo que alguien dejó colgado."]]],
  ["Te dicen «no es para tanto». ¿Y tú?",[["salida","Me voy. No pienso repetir esta conversación."],["pausa","Bajo la voz. Hoy me apetece escucharlo por dentro."],["orbita","Me quedo como estoy. Que ajusten ellos el brillo."],["protesta","Pregunto por qué les molesta tanto."]]],
  ["¿Cómo acaban los créditos?",[["protesta","Con una réplica que me llevo para casa."],["pausa","Con una nota larga y la sala en silencio."],["salida","Con la protagonista saliendo sin mirar atrás."],["orbita","Con la cámara siguiendo mis pasos."]]]
];
const $=id=>document.getElementById(id), form=$("quiz-form"), answers=[];
let q=0, shown=null;
const songs=new Map((window.gayfolkCatalogo||[]).map(t=>[t.slug,t]));
const progress=[...document.querySelectorAll(".progress span")];
function renderQuestion(focus){
  shown=null;$("result").hidden=true;form.hidden=false;$("counter").textContent=`PREGUNTA 0${q+1} / 0${questions.length}`;
  progress.forEach((bar,i)=>bar.classList.toggle("done",i<=q));
  const [label,options]=questions[q];$("prompt").textContent=label;$("answer-error").textContent="";
  $("choices").replaceChildren(...options.map(([key,value],i)=>{
    const div=document.createElement("div"), input=document.createElement("input"), l=document.createElement("label");
    const letter=document.createElement("b"), text=document.createElement("span");
    div.className="choice";input.type="radio";input.name="answer";input.value=key;input.id=`op-${i}`;input.checked=answers[q]===key;
    input.addEventListener("change",()=>{answers[q]=key;$("answer-error").textContent="";});
    l.htmlFor=input.id;letter.textContent=`${String.fromCharCode(65+i)}.`;letter.setAttribute("aria-hidden","true");text.textContent=value;l.append(letter,text);div.append(input,l);return div;
  }));
  $("past").disabled=q===0;$("next").textContent=q===questions.length-1?"Ver resultado →":"Siguiente →";
  if(focus)$("prompt").focus();
}
function winner(){
  const counts=Object.fromEntries(Object.keys(profiles).map(key=>[key,0]));
  answers.forEach(key=>counts[key]++);
  const max=Math.max(...Object.values(counts));
  return [...answers].reverse().find(key=>counts[key]===max);
}
function renderResult(key,fromLink,focus,direct=false){
  const profile=profiles[key], song=profile&&songs.get(profile.slug);
  if(!song)return;
  shown=key;form.hidden=true;$("result").hidden=false;
  $("counter").textContent="RESULTADO / CARA A";
  progress.forEach(bar=>bar.classList.add("done"));
  $("result-label").textContent=direct?"ESCUCHA ELEGIDA":fromLink?"RESULTADO COMPARTIDO":"TU CARA A";
  $("result-title").textContent=song.titulo;
  $("cover").src=`img/${song.slug}.jpg`;$("cover").alt=`Portada oficial de ${song.titulo}`;
  $("verdict").textContent=fromLink?song.resumen||profile.verdict:profile.verdict;
  $("tags").textContent=[song.tono,...(song.temas||[]).slice(0,2)].filter(Boolean).join(" · ");
  $("mature").hidden=!song.contenido_adulto;
  $("song").href=song.ficha;$("lyric").href=song.letra_url;$("lyric").hidden=!song.letra_url;
  $("share-feedback").textContent="";$("copy-box").hidden=true;
  $("restart").textContent=fromLink?"Hacer el test":"Hacer el test de nuevo";
  if(focus)$("result-title").focus();
}
function resultUrl(){
  const url=new URL(window.location.href);url.hash=`cancion=${profiles[shown].slug}`;return url.href;
}
function readHash(){
  const slug=new URLSearchParams(location.hash.slice(1)).get("cancion");
  return Object.keys(profiles).find(key=>profiles[key].slug===slug);
}
if(Object.values(profiles).every(profile=>songs.has(profile.slug))){
  const linked=readHash();if(linked)renderResult(linked,true,false);else renderQuestion(false);
  $("direct-tracks").addEventListener("click",event=>{
    const link=event.target.closest("[data-song]");
    if(!link||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    const key=Object.keys(profiles).find(name=>profiles[name].slug===link.dataset.song);
    if(!key)return;
    event.preventDefault();
    renderResult(key,true,true,true);
  });
  window.addEventListener("hashchange",()=>{const next=readHash();if(next)renderResult(next,true,false);});
  form.addEventListener("submit",event=>{
    event.preventDefault();
    const selected=form.querySelector("input:checked");
    if(!selected){$("answer-error").textContent="Elige una respuesta para continuar.";form.querySelector("input").focus();return;}
    answers[q]=selected.value;
    if(q===questions.length-1)renderResult(winner(),false,true);else{q++;renderQuestion(true);}
  });
  $("past").addEventListener("click",()=>{if(q>0){q--;renderQuestion(true);}});
  $("restart").addEventListener("click",()=>{
    if(readHash())try{history.replaceState(null,"",location.pathname+location.search);}catch{location.hash="";}
    answers.length=0;q=0;renderQuestion(true);
  });
  $("share").addEventListener("click",async()=>{
    const linked=$("result-label").textContent!=="TU CARA A";
    const url=resultUrl(), title=$("result-title").textContent;
    if(location.protocol!=="file:"&&navigator.share){
      try{await navigator.share({title:"Tu cara A de Gayfolk",text:linked?`Cara A de Gayfolk: ${title}`:`Mi cara A de Gayfolk: ${title}`,url});$("share-feedback").textContent="Resultado compartido.";return;}catch(error){if(error.name==="AbortError")return;}
    }
    try{
      if(location.protocol==="file:"||!navigator.clipboard)throw Error();
      await navigator.clipboard.writeText(url);$("share-feedback").textContent="Enlace copiado al portapapeles.";
    }catch{
      $("copy-box").hidden=false;$("copy-link").value=location.protocol==="file:"?songs.get(profiles[shown].slug).ficha:url;$("copy-link").focus();$("copy-link").select();
      $("share-feedback").textContent=location.protocol==="file:"?"En local puedes compartir la ficha; el resultado se podrá compartir cuando se publique el test.":"Copia el enlace seleccionado para enviar el resultado.";
    }
  });
}else{$("fault").hidden=false;}
