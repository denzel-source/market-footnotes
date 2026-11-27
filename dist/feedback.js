/* Native Google Forms embed: submission and confirmation remain inside Google's frame. */
(() => {
 const base='https://docs.google.com/forms/d/e/1FAIpQLSd53Rrp6WPP9747se3JMKWsRbNQ9Vio00MPPMr3Z2opcgZYEw/viewform';
 window.feedbackCard = (context) => {
  const card=document.createElement('section');card.className='inline-feedback panel';
  const title=document.createElement('h2');title.textContent='What could we explain better?';
  const intro=document.createElement('p');intro.textContent='Tell us one thing that helped or felt unclear. No email is required. Please avoid personal or financial account details.';
  const button=document.createElement('button');button.type='button';button.textContent='Give feedback here';button.setAttribute('aria-expanded','false');
  const area=document.createElement('div');area.hidden=true;
  const note=document.createElement('p');note.className='muted';note.textContent='Opening this form connects to Google Forms. Responses go to the site owner through Google; analytics permission is separate.';
  card.append(title,intro,button,note,area);
  button.onclick=()=>{
   const opening=area.hidden;area.hidden=!opening;button.setAttribute('aria-expanded',String(opening));button.textContent=opening?'Close feedback':'Give feedback here';
   if(opening&&!area.firstChild){
    const frame=document.createElement('iframe');frame.title='Market Footnotes feedback for '+context;frame.src=base+'?embedded=true&entry.2093153883='+encodeURIComponent(context);frame.loading='lazy';
    const fallback=document.createElement('a');fallback.href=base+'?entry.2093153883='+encodeURIComponent(context);fallback.target='_blank';fallback.rel='noopener noreferrer';fallback.textContent='Form not loading? Open it in a new tab';
    area.append(frame,fallback);
   }
  };return card;
 };
 function mount(){
  const home=document.querySelector('.feedback-cta');if(home&&!home.dataset.inline){home.dataset.inline='true';home.replaceChildren(window.feedbackCard('Homepage'));}
  for(const [id,context] of [['company-page',location.hash.slice(1).split('/').pop()],['banking-page','Banking comparison']]){
   const host=document.getElementById(id);if(host&&host.children.length&&!host.querySelector('.inline-feedback'))host.append(window.feedbackCard(context));
  }
 }
 const observer=new MutationObserver(mount);observer.observe(document.querySelector('main'),{childList:true,subtree:true});mount();
})();