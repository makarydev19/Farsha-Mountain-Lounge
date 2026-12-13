/**
 * Runs inline in <head> before first paint. The mode itself is fixed by the layout
 * (night on the main site, day on the booking site), so this only handles motion:
 *  1. adds `motion-ok` when JS runs and reduced motion is off (only then are reveal targets hidden)
 *  2. failsafe: if GSAP has not reported `motion-ready` after 2.5 s, everything is revealed.
 */
export const MODE_STORAGE_KEY = 'farsha-mode'
export const MODE_EVENT = 'farsha:mode'

export const modeScript = `(function(){try{var d=document.documentElement;
if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){d.classList.add('motion-ok');
setTimeout(function(){if(!d.classList.contains('motion-ready')){d.classList.add('reveal-all')}},2500)}
}catch(e){}})();`
