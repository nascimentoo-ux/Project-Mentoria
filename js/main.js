import '../css/main.css';
import { initScroll, initScrollProgress, initCtaFloatVisibility } from './scroll.js';
import { initLinks } from './links.js';
import { initImages } from './images.js';
import { initMenu } from './menu.js';
import { initAnimations } from './animations.js';
import { initPlanCheckout } from './checkout.js';
import { initDemoPanel } from './flow/demo.js';
import { initPlanGlow } from './plan-glow.js';

initScroll();
initLinks();
initImages();
initMenu();
initScrollProgress();
initCtaFloatVisibility();
initAnimations();
initPlanCheckout();
initPlanGlow();

const previewPay = document.getElementById('previa-pagamento');
if (previewPay) initDemoPanel(previewPay);
