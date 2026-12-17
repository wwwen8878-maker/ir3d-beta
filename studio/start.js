// Keep a single pending action while the model catalogue and WebGL initialise.
(()=>{
 const root=document.getElementById('start'),button=document.getElementById('launchBtn'),brief=document.getElementById('brief');
 const count=document.getElementById('briefCount'),limit=Number(brief.dataset.limit);
 function updateBrief(){
  const n=brief.value.length,over=n>limit;
  count.textContent=over?'超出 '+(n-limit)+' 字，已保留全文，请精简后提交':n+' / '+limit;
  count.dataset.over=String(over);brief.setAttribute('aria-invalid',String(over));
  button.disabled=over;return !over
 }
 brief.addEventListener('input',updateBrief);
 root.addEventListener('submit',e=>{if(!updateBrief()){e.preventDefault();e.stopImmediatePropagation();brief.focus()}},true);
 document.addEventListener('studio-ready',updateBrief,{once:true});
 const workflow=new URLSearchParams(location.search).get('workflow');
 const anatomy=new URLSearchParams(location.search).get('anatomy');
 let pending=anatomy&&/^[a-z][a-z0-9-]{0,56}$/.test(anatomy)?'#referenceQuick':workflow&&/^[a-z][a-z0-9-]{0,47}$/.test(workflow)?'#workflowQuick':null;
 let requested=!!pending;
 const queue=(selector)=>{
  requested=false;pending=selector;
  document.getElementById('startNote').textContent='正在准备画布，加载后会自动打开。'
 };
 root.addEventListener('click',e=>{
  if(document.body.dataset.ready)return;
  const b=e.target.closest('button');if(!b)return;
  e.preventDefault();e.stopImmediatePropagation();
  if(b.id==='newFigure'){pending=null;brief.value='';updateBrief();brief.focus();return}
  if(b.dataset.template)queue('[data-template="'+b.dataset.template+'"]');
  else if(b.dataset.category)queue('[data-category="'+b.dataset.category+'"]');
  else if(b.id==='fromFile'||b.id==='mobileFile')document.getElementById('startNote').textContent='画布准备好后即可导入文件。';
  else if(b.id)queue('#'+b.id)
 },true);
 brief.addEventListener('keydown',e=>{
  if(!document.body.dataset.ready&&e.key==='Enter'&&!e.shiftKey&&!e.isComposing){
   e.preventDefault();e.stopImmediatePropagation();if(brief.value.trim())queue('#launchBtn')
  }
 },true);
 document.addEventListener('studio-ready',()=>{
  if(pending&&!root.hidden){
   const target=document.querySelector(pending);pending=null;
   if(requested&&target){if(anatomy)target.dataset.initialAnatomy=anatomy;else target.dataset.initialWorkflow=workflow}
   target?.click()
  }
 },{once:true});
 button.disabled=false
})();
