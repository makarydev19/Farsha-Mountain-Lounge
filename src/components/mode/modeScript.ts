/**
 * Runs inline in <head> before first paint:
 *  1. picks Day/Night: ?mode= param → saved choice → the clock in Sharm El-Sheikh (06:00–17:59 = day)
 *  2. adds `motion-ok` when JS runs and reduced motion is off (only then are reveal targets hidden)
 *  3. failsafe: if GSAP has not reported `motion-ready` after 2.5 s, everything is revealed.
 */
export const MODE_STORAGE_KEY = 'farsha-mode'
export const MODE_EVENT = 'farsha:mode'

export const modeScript = `(function(){try{var d=document.documentElement,m=null;
try{var q=new URLSearchParams(location.search).get('mode');if(q==='day'||q==='night'){m=q}}catch(e){}
if(!m){try{m=localStorage.getItem('${MODE_STORAGE_KEY}')}catch(e){}}
if(m!=='day'&&m!=='night'){var h=parseInt(new Intl.DateTimeFormat('en-GB',{timeZone:'Africa/Cairo',hour:'numeric',hourCycle:'h23'}).format(new Date()),10);m=(h>=6&&h<18)?'day':'night'}
d.setAttribute('data-mode',m);
if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){d.classList.add('motion-ok');
setTimeout(function(){if(!d.classList.contains('motion-ready')){d.classList.add('reveal-all')}},2500)}
}catch(e){}})();`
