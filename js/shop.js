/* ================================================================
   FILAMENT, LIGHT & MAGIC - Shop JS
   Sections: STATE | AUTH | NAV | CATALOG | IN-STOCK | CHECKOUT |
             PORTFOLIO | EVENTS | FAQ | CART | 3D | ADMIN | INIT
   ================================================================ */

/* -- STATE -- */
const ADMIN_HASH = 'e371cd463b0f237d14dde36e9f742302582acffe6f7033826b1b65b46a1b89e9';
let adminUnlocked = false;
let activeView = 'shop';
let filterCat = 'all';
let instockFilterCat = 'all';
let miniS = {};
