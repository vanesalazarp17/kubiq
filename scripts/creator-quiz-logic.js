(() => {
 'use strict';
 const score=(answers,program)=>{const scored=Object.values(answers||{}).filter(a=>Object.keys(a?.weights||{}).length);return scored.length?scored.reduce((n,a)=>n+(a.weights[program]||0)/Math.max(...Object.values(a.weights)),0)/scored.length:0;};
 function recommend(levels,child,parent,age){
  const completed=parent?.confirmed?.program;
  const confirmed=completed&&levels.find(l=>l.program===completed&&l.eligibility!=='initial');

  const matching=levels.filter(l=>age>=l.min&&age<=l.max&&(l.eligibility==='initial'||(l.program==='ia'&&l.eligibility==='exploradores'&&parent?.confirmed?.value==='ia-passed'))&&(!confirmed||l.program!==confirmed.program));
  if(confirmed)matching.push(confirmed);
  const scores=new Map();
  for(const l of matching)scores.set(l.program,score(child,l.program)+score(parent,l.program));
  const ranked=matching.sort((a,b)=>(scores.get(b.program)-scores.get(a.program))||(Number(b.eligibility!=='initial')-Number(a.eligibility!=='initial')));
  const hasInterest=ranked.some(l=>scores.get(l.program)>0);
  if(!hasInterest){if(confirmed)return {level:confirmed,alternatives:[],confirmed:true,ageMismatch:age<confirmed.min||age>confirmed.max};return {level:null,alternatives:ranked.slice(0,2),confirmed:false};}
  const level=ranked[0];
  return {level,alternatives:ranked.filter(l=>l.program!==level.program).slice(0,2),confirmed:level===confirmed,confirmedOther:confirmed&&level!==confirmed?confirmed:null,ageMismatch:level===confirmed&&(age<confirmed.min||age>confirmed.max)};
 }
 globalThis.KubiqQuizLogic={recommend};
})();
