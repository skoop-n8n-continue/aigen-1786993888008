// Switch pages periodically or based on URL param
const urlParams = new URLSearchParams(window.location.search);
const pageParam = urlParams.get('page');

const page1 = document.getElementById('page1');
const page2 = document.getElementById('page2');

// We will store current page rotation state here
let currentPage = 1;
let rotationIntervalId = null;

function setupRotation(interval) {
    if (rotationIntervalId) clearInterval(rotationIntervalId);
    if (!pageParam && interval > 0) {
        rotationIntervalId = setInterval(() => {
            if (currentPage === 1) {
                page1.style.display = 'none';
                page2.style.display = 'block';
                currentPage = 2;
            } else {
                page1.style.display = 'block';
                page2.style.display = 'none';
                currentPage = 1;
            }
        }, interval * 1000);
    }
}

if (pageParam === '1') {
    page1.style.display = 'block';
    page2.style.display = 'none';
} else if (pageParam === '2') {
    page1.style.display = 'none';
    page2.style.display = 'block';
} else {
    // Initial display
    page1.style.display = 'block';
    page2.style.display = 'none';
    setupRotation(15); // default
}

// Data Binding
function applyDataBindings(data) {
    // Basic settings
    if (data.app_settings) {
        if (data.app_settings.rotation_interval) {
            setupRotation(data.app_settings.rotation_interval);
        }
        if (data.app_settings.primary_color) {
            document.documentElement.style.setProperty('--primary-color', data.app_settings.primary_color);
        }
        if (data.app_settings.background_color) {
            document.body.style.backgroundColor = data.app_settings.background_color;
        }
        if (data.app_settings.toggle_prices === false) {
             document.documentElement.style.setProperty('--price-display', 'none');
             document.querySelectorAll('.item-price, .multi-price, .pizza-price, .salad-price, .pizza-sizes, .salad-header-sizes, .meatball-price, .d-vals, .ac-vals, .byo-prices').forEach(el => {
                 el.style.display = 'none';
             });
        }
    }

    // Helper to render collections
    function renderCollection(containerSelector, collection, renderItem) {
        const container = document.querySelector(containerSelector);
        if (!container || !collection) return;
        
        // Find the section-content to append to
        const contentContainer = container.querySelector('.section-content');
        if (!contentContainer) return;

        // Keep any headers or subtitles, remove existing menu items
        const itemsToRemove = contentContainer.querySelectorAll('.menu-item');
        itemsToRemove.forEach(item => item.remove());

        // Find the image to move to the end if present
        const imageEl = contentContainer.querySelector('.menu-image');
        if (imageEl) imageEl.remove();

        collection.forEach(item => {
            const el = renderItem(item);
            contentContainer.appendChild(el);
        });

        if (imageEl) {
            contentContainer.appendChild(imageEl);
        }
    }

    function createBasicItem(item, extraClasses = '') {
        const div = document.createElement('div');
        div.className = `menu-item ${extraClasses}`;
        div.setAttribute('data-bind-collection', '');
        
        let favHtml = item.is_favorite ? '<span class="badge" data-bind-boolean="is_favorite">FAVORITE</span>' : '';
        let descHtml = item.description ? `<div class="item-desc" data-bind-text="description">${item.description}</div>` : '';
        
        let priceHtml = '';
        if (item.multi_price_1 || item.multi_price_2 || item.multi_price_3 || item.multi_price_4) {
             let p1 = item.multi_price_1 ? `<span data-bind-text="multi_price_1">${item.multi_price_1}</span>` : '';
             let p2 = item.multi_price_2 ? `<span data-bind-text="multi_price_2">${item.multi_price_2}</span>` : '';
             let p3 = item.multi_price_3 ? `<span data-bind-text="multi_price_3">${item.multi_price_3}</span>` : '';
             let p4 = item.multi_price_4 ? `<span data-bind-text="multi_price_4">${item.multi_price_4}</span>` : '';
             let pClass = 'item-price multi-price';
             if (extraClasses.includes('pizza-item')) pClass = 'item-price pizza-price';
             if (extraClasses.includes('salad-item')) pClass = 'item-price salad-price';
             priceHtml = `<div class="${pClass}">${p1}${p2}${p3}${p4}</div>`;
        } else if (item.price) {
             priceHtml = `<div class="item-price"><span data-bind-text="price">${item.price}</span></div>`;
        } else if (item.name.includes("TOASTED") || item.name.includes("MOZZARELLA") || item.name.includes("PROVEL") || item.name.includes("BREAD BITES")) {
             // Fallback for empty price on multi-price items
             priceHtml = `<div class="item-price multi-price"></div>`;
        } else {
             priceHtml = `<div class="item-price"><span data-bind-text="price"></span></div>`;
        }

        div.innerHTML = `
            <div class="item-main">
                <span class="item-name" data-bind-text="name">${item.name}</span>
                ${favHtml}
            </div>
            ${descHtml}
            ${priceHtml}
        `;
        return div;
    }

    // Render sections
    renderCollection('#page1 .col-left .section-box:nth-child(1)', data.appetizers, item => createBasicItem(item, 'center-price'));
    renderCollection('#page1 .col-left .section-box:nth-child(2)', data.wings, item => createBasicItem(item, 'center-price'));
    renderCollection('#page1 .col-mid .section-box:nth-child(1)', data.pizzas, item => createBasicItem(item, 'pizza-item'));
    renderCollection('#page1 .col-right .section-box:nth-child(1)', data.crunchimos, item => createBasicItem(item, ''));
    
    renderCollection('#page2 .col-left .section-box:nth-child(1)', data.sandwiches, item => createBasicItem(item, 'center-price'));
    renderCollection('#page2 .col-mid .section-box:nth-child(1)', data.salads, item => createBasicItem(item, 'salad-item' + (item.description ? '' : ' single-line')));
    renderCollection('#page2 .col-right .section-box:nth-child(1)', data.pastas, item => createBasicItem(item, 'center-price'));
    renderCollection('#page2 .col-right .section-box:nth-child(2)', data.desserts, item => createBasicItem(item, 'center-price'));

    // Bind Drinks if structure exists
    if (data.drinks) {
        const drinksPrices = document.querySelector('.drinks-pricing');
        if (drinksPrices) {
             const rows = drinksPrices.querySelectorAll('.drinks-row');
             const sizes = drinksPrices.querySelectorAll('.drinks-sizes');
             if (sizes.length >= 2 && data.drinks.sizes) {
                 sizes[0].innerHTML = `<span data-bind-text="sizes_1">${data.drinks.sizes[0]}</span><span data-bind-text="sizes_2">${data.drinks.sizes[1]}</span>`;
                 sizes[1].innerHTML = `<span data-bind-text="sizes_3">${data.drinks.sizes[2]}</span><span data-bind-text="sizes_4">${data.drinks.sizes[3]}</span>`;
             }
             if (rows.length >= 2) {
                 if (data.drinks.fountain) {
                     rows[0].innerHTML = `<span class="drink-name" data-bind-text="fountain_name">${data.drinks.fountain.name}</span><span class="d-vals"><span data-bind-text="fountain_price_1">${data.drinks.fountain.price_1}</span><span data-bind-text="fountain_price_2">${data.drinks.fountain.price_2}</span></span>`;
                 }
                 if (data.drinks.bottled) {
                     rows[1].innerHTML = `<span class="drink-name" data-bind-text="bottled_name">${data.drinks.bottled.name}</span><span class="d-vals"><span data-bind-text="bottled_price_1">${data.drinks.bottled.price_1}</span><span data-bind-text="bottled_price_2">${data.drinks.bottled.price_2}</span></span>`;
                 }
             }
        }
    }

    // Bind BYO if structure exists
    if (data.byo_pizza) {
        const byoCol = document.querySelector('.byo-pizza-col');
        if (byoCol) {
            const rows = byoCol.querySelectorAll('.byo-row');
            if (rows.length >= 3) {
                 if (data.byo_pizza.base_prices) {
                     rows[0].querySelector('.byo-prices').innerHTML = data.byo_pizza.base_prices.map((p, i) => `<span data-bind-text="base_price_${i+1}">${p}</span>`).join('');
                 }
                 if (data.byo_pizza.additional_topping_prices) {
                     rows[1].querySelector('.byo-prices').innerHTML = data.byo_pizza.additional_topping_prices.map((p, i) => `<span data-bind-text="add_price_${i+1}">${p}</span>`).join('');
                 }
                 if (data.byo_pizza.cauliflower_crust_price) {
                     rows[2].querySelector('.byo-prices').innerHTML = `<span data-bind-text="cauli_price">${data.byo_pizza.cauliflower_crust_price}</span><span></span><span></span><span></span>`;
                 }
            }
            const grid = byoCol.querySelector('.toppings-grid');
            if (grid) {
                 const cols = grid.querySelectorAll('div');
                 if (cols.length >= 4) {
                      cols[0].innerHTML = (data.byo_pizza.toppings_col1 || []).join('<br/>');
                      cols[1].innerHTML = (data.byo_pizza.toppings_col2 || []).join('<br/>');
                      cols[2].innerHTML = (data.byo_pizza.toppings_col3 || []).join('<br/>');
                      cols[3].innerHTML = (data.byo_pizza.toppings_col4 || []).join('<br/>');
                 }
            }
        }
    }
}

// Fetch data and apply
fetch('data.json')
    .then(response => response.json())
    .then(data => {
        applyDataBindings(data);
    })
    .catch(err => {
        console.error('Failed to load data.json:', err);
    });
