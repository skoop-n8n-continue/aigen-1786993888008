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
function applyDataBindings(dataObj) {
    let data = dataObj.sections || {};
    // Map section fields correctly
    const mappedData = {};

    // Collections
    const collections = ['appetizers', 'wings', 'pizzas', 'crunchimos', 'sandwiches', 'salads', 'pastas', 'desserts'];
    for (const col of collections) {
        if (data[col] && data[col].value) {
            mappedData[col] = data[col].value;
        }
    }

    // App settings
    if (data.app_settings) {
        mappedData.app_settings = {};
        for (const key in data.app_settings) {
            if (data.app_settings[key] && data.app_settings[key].value !== undefined) {
                mappedData.app_settings[key] = data.app_settings[key].value;
            }
        }
    }

    // Drinks
    if (data.drinks) {
        mappedData.drinks = {
            sizes: [
                data.drinks.sizes_1 ? data.drinks.sizes_1.value : '',
                data.drinks.sizes_2 ? data.drinks.sizes_2.value : '',
                data.drinks.sizes_3 ? data.drinks.sizes_3.value : '',
                data.drinks.sizes_4 ? data.drinks.sizes_4.value : ''
            ],
            fountain: {
                name: data.drinks.fountain_name ? data.drinks.fountain_name.value : '',
                price_1: data.drinks.fountain_price_1 ? data.drinks.fountain_price_1.value : '',
                price_2: data.drinks.fountain_price_2 ? data.drinks.fountain_price_2.value : ''
            },
            bottled: {
                name: data.drinks.bottled_name ? data.drinks.bottled_name.value : '',
                price_1: data.drinks.bottled_price_1 ? data.drinks.bottled_price_1.value : '',
                price_2: data.drinks.bottled_price_2 ? data.drinks.bottled_price_2.value : ''
            }
        };
    }

    // BYO Pizza
    if (data.byo_pizza) {
        mappedData.byo_pizza = {
            base_prices: [
                data.byo_pizza.base_price_1 ? data.byo_pizza.base_price_1.value : '',
                data.byo_pizza.base_price_2 ? data.byo_pizza.base_price_2.value : '',
                data.byo_pizza.base_price_3 ? data.byo_pizza.base_price_3.value : '',
                data.byo_pizza.base_price_4 ? data.byo_pizza.base_price_4.value : ''
            ],
            additional_topping_prices: [
                data.byo_pizza.add_price_1 ? data.byo_pizza.add_price_1.value : '',
                data.byo_pizza.add_price_2 ? data.byo_pizza.add_price_2.value : '',
                data.byo_pizza.add_price_3 ? data.byo_pizza.add_price_3.value : '',
                data.byo_pizza.add_price_4 ? data.byo_pizza.add_price_4.value : ''
            ],
            cauliflower_crust_price: data.byo_pizza.cauli_price ? data.byo_pizza.cauli_price.value : '',
            toppings_col1: (data.byo_pizza.toppings_col1 && data.byo_pizza.toppings_col1.value) ? data.byo_pizza.toppings_col1.value.split(',').map(s=>s.trim()) : [],
            toppings_col2: (data.byo_pizza.toppings_col2 && data.byo_pizza.toppings_col2.value) ? data.byo_pizza.toppings_col2.value.split(',').map(s=>s.trim()) : [],
            toppings_col3: (data.byo_pizza.toppings_col3 && data.byo_pizza.toppings_col3.value) ? data.byo_pizza.toppings_col3.value.split(',').map(s=>s.trim()) : [],
            toppings_col4: (data.byo_pizza.toppings_col4 && data.byo_pizza.toppings_col4.value) ? data.byo_pizza.toppings_col4.value.split(',').map(s=>s.trim()) : []
        };
    }

    data = mappedData;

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
    function renderCollection(containerSelector, colName, collection, renderItem) {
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

        collection.forEach((item, idx) => {
            const el = renderItem(colName, item, idx);
            contentContainer.appendChild(el);
        });

        if (imageEl) {
            contentContainer.appendChild(imageEl);
        }
    }

    function createBasicItem(colName, item, idx, extraClasses = '') {
        const div = document.createElement('div');
        div.className = `menu-item ${extraClasses}`;
        
        let favHtml = item.is_favorite ? `<span class="badge" data-bind-boolean="${colName}.${idx}.is_favorite">FAVORITE</span>` : '';
        let descHtml = item.description ? `<div class="item-desc" data-bind-text="${colName}.${idx}.description">${item.description}</div>` : '';
        
        let priceHtml = '';
        if (item.multi_price_1 || item.multi_price_2 || item.multi_price_3 || item.multi_price_4) {
             let p1 = item.multi_price_1 ? `<span data-bind-text="${colName}.${idx}.multi_price_1">${item.multi_price_1}</span>` : '';
             let p2 = item.multi_price_2 ? `<span data-bind-text="${colName}.${idx}.multi_price_2">${item.multi_price_2}</span>` : '';
             let p3 = item.multi_price_3 ? `<span data-bind-text="${colName}.${idx}.multi_price_3">${item.multi_price_3}</span>` : '';
             let p4 = item.multi_price_4 ? `<span data-bind-text="${colName}.${idx}.multi_price_4">${item.multi_price_4}</span>` : '';
             let pClass = 'item-price multi-price';
             if (extraClasses.includes('pizza-item')) pClass = 'item-price pizza-price';
             if (extraClasses.includes('salad-item')) pClass = 'item-price salad-price';
             priceHtml = `<div class="${pClass}">${p1}${p2}${p3}${p4}</div>`;
        } else if (item.price) {
             priceHtml = `<div class="item-price"><span data-bind-text="${colName}.${idx}.price">${item.price}</span></div>`;
        } else if (item.name.includes("TOASTED") || item.name.includes("MOZZARELLA") || item.name.includes("PROVEL") || item.name.includes("BREAD BITES")) {
             // Fallback for empty price on multi-price items
             priceHtml = `<div class="item-price multi-price"></div>`;
        } else {
             priceHtml = `<div class="item-price"><span data-bind-text="${colName}.${idx}.price"></span></div>`;
        }

        div.innerHTML = `
            <div class="item-main">
                <span class="item-name" data-bind-text="${colName}.${idx}.name">${item.name}</span>
                ${favHtml}
            </div>
            ${descHtml}
            ${priceHtml}
        `;
        return div;
    }

    // Render sections
    renderCollection('#page1 .col-left .section-box:nth-child(1)', 'appetizers', data.appetizers, (col, item, idx) => createBasicItem(col, item, idx, 'center-price'));
    renderCollection('#page1 .col-left .section-box:nth-child(2)', 'wings', data.wings, (col, item, idx) => createBasicItem(col, item, idx, 'center-price'));
    renderCollection('#page1 .col-mid .section-box:nth-child(1)', 'pizzas', data.pizzas, (col, item, idx) => createBasicItem(col, item, idx, 'pizza-item'));
    renderCollection('#page1 .col-right .section-box:nth-child(1)', 'crunchimos', data.crunchimos, (col, item, idx) => createBasicItem(col, item, idx, ''));
    
    renderCollection('#page2 .col-left .section-box:nth-child(1)', 'sandwiches', data.sandwiches, (col, item, idx) => createBasicItem(col, item, idx, 'center-price'));
    renderCollection('#page2 .col-mid .section-box:nth-child(1)', 'salads', data.salads, (col, item, idx) => createBasicItem(col, item, idx, 'salad-item' + (item.description ? '' : ' single-line')));
    renderCollection('#page2 .col-right .section-box:nth-child(1)', 'pastas', data.pastas, (col, item, idx) => createBasicItem(col, item, idx, 'center-price'));
    renderCollection('#page2 .col-right .section-box:nth-child(2)', 'desserts', data.desserts, (col, item, idx) => createBasicItem(col, item, idx, 'center-price'));

    // Bind Drinks if structure exists
    if (data.drinks) {
        const drinksPrices = document.querySelector('.drinks-pricing');
        if (drinksPrices) {
             const rows = drinksPrices.querySelectorAll('.drinks-row');
             const sizes = drinksPrices.querySelectorAll('.drinks-sizes');
             if (sizes.length >= 2 && data.drinks.sizes) {
                 sizes[0].innerHTML = `<span data-bind-text="drinks.sizes_1">${data.drinks.sizes[0]}</span><span data-bind-text="drinks.sizes_2">${data.drinks.sizes[1]}</span>`;
                 sizes[1].innerHTML = `<span data-bind-text="drinks.sizes_3">${data.drinks.sizes[2]}</span><span data-bind-text="drinks.sizes_4">${data.drinks.sizes[3]}</span>`;
             }
             if (rows.length >= 2) {
                 if (data.drinks.fountain) {
                     rows[0].innerHTML = `<span class="drink-name" data-bind-text="drinks.fountain_name">${data.drinks.fountain.name}</span><span class="d-vals"><span data-bind-text="drinks.fountain_price_1">${data.drinks.fountain.price_1}</span><span data-bind-text="drinks.fountain_price_2">${data.drinks.fountain.price_2}</span></span>`;
                 }
                 if (data.drinks.bottled) {
                     rows[1].innerHTML = `<span class="drink-name" data-bind-text="drinks.bottled_name">${data.drinks.bottled.name}</span><span class="d-vals"><span data-bind-text="drinks.bottled_price_1">${data.drinks.bottled.price_1}</span><span data-bind-text="drinks.bottled_price_2">${data.drinks.bottled.price_2}</span></span>`;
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
                     rows[0].querySelector('.byo-prices').innerHTML = data.byo_pizza.base_prices.map((p, i) => `<span data-bind-text="byo_pizza.base_price_${i+1}">${p}</span>`).join('');
                 }
                 if (data.byo_pizza.additional_topping_prices) {
                     rows[1].querySelector('.byo-prices').innerHTML = data.byo_pizza.additional_topping_prices.map((p, i) => `<span data-bind-text="byo_pizza.add_price_${i+1}">${p}</span>`).join('');
                 }
                 if (data.byo_pizza.cauliflower_crust_price) {
                     rows[2].querySelector('.byo-prices').innerHTML = `<span data-bind-text="byo_pizza.cauli_price">${data.byo_pizza.cauliflower_crust_price}</span><span></span><span></span><span></span>`;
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
        if (window.SkoopLive) {
            window.SkoopLive.apply(data);
        }
        document.body.classList.add('loaded');
    })
    .catch(err => {
        console.error('Failed to load data.json:', err);
    });
