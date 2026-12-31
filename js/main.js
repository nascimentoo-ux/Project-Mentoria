import '../css/main.css';
import { initScroll, initScrollProgress, initCtaFloatVisibility } from './scroll.js';
import { initLinks } from './links.js';
import { initImages } from './images.js';
import { initMenu } from './menu.js';
import { initAnimations } from './animations.js';
import { initPlanCheckout } from './checkout.js';
import { initDemoPanel } from './flow/demo.js';
import { initPlanGlow, initBorderGlow } from './plan-glow.js';
import { initPlansIncludes } from './plans-includes.js';

initScroll();
initLinks();
initImages();
initMenu();
initScrollProgress();
initCtaFloatVisibility();
initAnimations();
initPlanCheckout();
initPlanGlow();
initBorderGlow();
initPlansIncludes();

const previewPay = document.getElementById('previa-pagamento');
if (previewPay) initDemoPanel(previewPay);
