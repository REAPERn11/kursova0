// order.js – статична клієнтська версія (без PHP/MySQL)
window.orderJs = {
    // ---------- ДАНІ ----------
    slidesData: [
        [
            { img: "golovna/img/kg.jpg", text: "1 kg потужності - 76₴", link: "waters.html", target: "1kg-power" },
            { img: "golovna/img/baykal.jpg", text: "Байкал - 40₴", link: "waters.html", target: "baykal" },
            { img: "golovna/img/kvas_yarylo.jpg", text: "Квас Ярило - 35₴", link: "waters.html", target: "yarylo" }
        ],
        [
            { img: "golovna/img/Медальйони з свинини.jpg", text: "Медальйони з свинини - 245₴", link: "restoran.html", target: "pork-medallions" },
            { img: "golovna/img/Салат з філе лосося та манго.jpg", text: "Салат з філе лосося та манго - 330₴", link: "restoran.html", target: "salmon-salad" },
            { img: "golovna/img/Хвости королівських креветок у сухарях.jpg", text: "Хвости королівських креветок у сухарях - 320₴", link: "restoran.html", target: "breaded-shrimp" }
        ],
        [
            { img: "golovna/img/Бургер з картоплею.jpg", text: "Бургер з картоплею - 240₴", link: "snack.html", target: "burger-with-fries" },
            { img: "golovna/img/Картопля Фрі.jpg", text: "Картопля Фрі - 95₴", link: "snack.html", target: "french-fries" },
            { img: "golovna/img/Піца “4 сири”.jpg", text: "Піца '4 сири' - 330₴", link: "snack.html", target: "four-cheese-pizza" }
        ]
    ],
    menuData: {
        water: [
            { name: "Буковія Квасова", price: 50 },
            { name: "Мінеральна негазована Rocchetta", price: 45 },
            { name: "1 kg потужності", price: 76 },
            { name: "Квас Ярило", price: 35 },
            { name: "Квас Лидсикй", price: 55 },
            { name: "Квас Очаковский", price: 65 },
            { name: "Fanta", price: 30 },
            { name: "Точно не та кола", price: 49 },
            { name: "Байкал", price: 40 }
        ],
        restaurant: [
            { name: "Медальйони з свинини", price: 245 },
            { name: "Медальйони з яловичини", price: 350 },
            { name: "Запечена половина курчати", price: 210 },
            { name: "Хвости королівських креветок у сухарях", price: 320 },
            { name: "Реберця свинячі у гранатовому соусі", price: 315 },
            { name: "Млинці з білими грибами і томатами", price: 190 },
            { name: "Салат з тунцем", price: 290 },
            { name: "Салат цезар з куркою", price: 240 },
            { name: "Салат з філе лосося та манго", price: 330 }
        ],
        snack: [
            { name: "Піца '4 сири'", price: 330 },
            { name: "Піца 'Скіфська фірмова'", price: 260 },
            { name: "Піца 'Сирно томатна'", price: 220 },
            { name: "Бургер з картоплею", price: 240 },
            { name: "Нагетси з соусом BBQ", price: 145 },
            { name: "Шашлик з курки", price: 145 },
            { name: "Картопля Фрі", price: 95 },
            { name: "Картопля молода з сиром", price: 165 },
            { name: "Сулугуні в тісті на мангалі", price: 160 }
        ]
    },
    slideIndex: 0,

    // ---------- КОРИСТУВАЧІ ----------
    getCurrentUser: function() {
        const user = localStorage.getItem('currentUser');
        return user ? JSON.parse(user) : null;
    },

    updateAuthUI: function() {
        const container = document.getElementById('auth-buttons');
        if (!container) return;
        const user = this.getCurrentUser();
        if (user) {
            container.innerHTML = `
                <button class="order-button" onclick="openModal()">
                    <img src="golovna/buy.png" alt="Кошик">
                    Замовлення
                </button>
                <div class="user-buttons-container">
                    <button class="user-button">${this.escapeHtml(user.name)}</button>
                    <button class="logout-button" onclick="logout()">Вийти</button>
                </div>
            `;
        } else {
            container.innerHTML = `<button class="login-button" onclick="location.href='login.html'">Увійти</button>`;
        }
        const userBtn = document.querySelector('.user-button');
        if (userBtn && !userBtn.hasListener) {
            userBtn.addEventListener('click', () => openOrderHistoryModal());
            userBtn.hasListener = true;
        }
    },

    logout: function() {
        localStorage.removeItem('currentUser');
        localStorage.removeItem('selectedItems');
        this.updateAuthUI();
        window.location.href = 'index.html';
    },

    // ---------- ЗАМОВЛЕННЯ (localStorage) ----------
    saveOrder: function(userId, orderDetails, totalPrice) {
        const orders = JSON.parse(localStorage.getItem('eatery_orders') || '[]');
        const newOrder = {
            id: Date.now(),
            user_id: userId,
            order_details: orderDetails,
            total_price: totalPrice,
            created_at: new Date().toISOString().slice(0, 19).replace('T', ' ')
        };
        orders.push(newOrder);
        localStorage.setItem('eatery_orders', JSON.stringify(orders));
    },

    loadOrderHistory: function() {
        const user = this.getCurrentUser();
        if (!user) return;
        const orders = JSON.parse(localStorage.getItem('eatery_orders') || '[]');
        let userOrders;
        if (user.role === 'Admin') {
            // Адміністратор бачить всі замовлення
            userOrders = orders.sort((a,b) => new Date(b.created_at) - new Date(a.created_at));
        } else {
            userOrders = orders.filter(o => o.user_id == user.id).sort((a,b) => new Date(b.created_at) - new Date(a.created_at));
        }
        const container = document.getElementById('order-history-content');
        if (!container) return;
        if (userOrders.length === 0) {
            container.innerHTML = '<p>У вас ще немає замовлень.</p>';
        } else {
            container.innerHTML = userOrders.map(order => `
                <div class="order-item">
                    <p><strong>Замовлення #${order.id}</strong></p>
                    <p>Деталі: ${this.escapeHtml(order.order_details)}</p>
                    <p>Загальна вартість: ${order.total_price} грн</p>
                    <p>Дата: ${new Date(order.created_at).toLocaleString()}</p>
                </div>
            `).join('');
        }
        this.adjustScrollContainer();
    },
    adjustScrollContainer: function() {
        const container = document.getElementById('order-history-scroll-container');
        const content = document.getElementById('order-history-content');
        if (container && content) {
            const maxHeight = window.innerHeight * 0.8 - 100;
            container.style.height = maxHeight + 'px';
            content.style.height = maxHeight + 'px';
        }
    },

    // ---------- КОШИК ----------
    addToOrderFromModal: function(item) {
        if (!item || !item.name || !item.price) return;
        let selected = JSON.parse(localStorage.getItem('selectedItems') || '[]');
        selected.push(item);
        localStorage.setItem('selectedItems', JSON.stringify(selected));
        this.updateOrderSummary();
        this.showNotification(`${item.name} додано до замовлення`);
    },

    updateOrderSummary: function() {
        const orderSummary = document.getElementById('selected-items');
        const totalPriceElement = document.getElementById('total-price');
        if (!orderSummary || !totalPriceElement) return;
        orderSummary.innerHTML = '';
        let total = 0;
        const items = JSON.parse(localStorage.getItem('selectedItems') || '[]');
        items.forEach(item => {
            const li = document.createElement('li');
            li.textContent = `${item.name} - ${item.price} грн`;
            orderSummary.appendChild(li);
            total += item.price;
        });
        totalPriceElement.textContent = `Загальна вартість: ${total} грн`;
    },

    resetOrderForm: function() {
        localStorage.removeItem('selectedItems');
        this.updateOrderSummary();
        this.resetCheckboxes();
        this.showNotification('Замовлення очищено');
    },

    resetCheckboxes: function() {
        const checkboxes = document.querySelectorAll('#menu-list input[type="checkbox"]');
        checkboxes.forEach(cb => cb.checked = false);
        const cat = document.getElementById('category');
        if (cat) cat.selectedIndex = 0;
        this.updateMenu(cat);
    },

    submitOrder: function(event) {
        event.preventDefault();
        const user = this.getCurrentUser();
        if (!user) {
            this.showNotification('Будь ласка, увійдіть, щоб оформити замовлення');
            return;
        }
        const items = JSON.parse(localStorage.getItem('selectedItems') || '[]');
        if (items.length === 0) {
            this.showNotification('Виберіть хоча б одну страву.');
            return;
        }
        const details = items.map(i => `${i.name} - ${i.price} грн`).join(', ');
        const total = items.reduce((s, i) => s + i.price, 0);
        this.saveOrder(user.id, details, total);
        this.showNotification('Замовлення успішно оформлено!');
        localStorage.removeItem('selectedItems');
        this.updateOrderSummary();
        this.resetCheckboxes();
        this.closeModal();
    },

    // ---------- МОДАЛЬНІ ВІКНА ----------
    openModal: function() {
        const modal = document.getElementById('order-modal');
        const overlay = document.getElementById('modal-overlay');
        if (!modal || !overlay) return;
        document.body.classList.add('modal-open');
        document.body.style.top = `-${window.scrollY}px`;
        modal.classList.add('visible');
        overlay.classList.add('visible');
        const catSelect = document.getElementById('category');
        if (catSelect) this.updateMenu(catSelect);
        this.updateOrderSummary();
    },

    closeModal: function() {
        const modal = document.getElementById('order-modal');
        const overlay = document.getElementById('modal-overlay');
        if (!modal || !overlay) return;
        const scrollY = document.body.style.top;
        document.body.classList.remove('modal-open');
        modal.classList.remove('visible');
        overlay.classList.remove('visible');
        document.body.style.top = '';
        window.scrollTo(0, parseInt(scrollY || '0') * -1);
    },

    openOrderHistoryModal: function() {
        if (!this.getCurrentUser()) {
            this.showNotification('Увійдіть, щоб переглянути історію замовлень');
            return;
        }
        const modal = document.getElementById('order-history-modal');
        const overlay = document.getElementById('order-history-overlay');
        if (!modal || !overlay) return;
        document.body.classList.add('modal-open');
        modal.classList.add('visible');
        overlay.classList.add('visible');
        this.loadOrderHistory();
    },

    closeOrderHistoryModal: function() {
        const modal = document.getElementById('order-history-modal');
        const overlay = document.getElementById('order-history-overlay');
        if (!modal || !overlay) return;
        document.body.classList.remove('modal-open');
        modal.classList.remove('visible');
        overlay.classList.remove('visible');
    },

    // ---------- ОНОВЛЕННЯ МЕНЮ (категорії) ----------
    updateMenu: function(selectElement) {
        const category = selectElement.value;
        const menuList = document.getElementById('menu-list');
        if (!menuList) return;
        menuList.innerHTML = '';
        if (category && this.menuData[category]) {
            this.menuData[category].forEach((item, idx) => {
                const div = document.createElement('div');
                div.className = 'menu-item';
                const cb = document.createElement('input');
                cb.type = 'checkbox';
                cb.id = `item-${category}-${idx}`;
                cb.dataset.name = item.name;
                cb.dataset.price = item.price;
                const selected = JSON.parse(localStorage.getItem('selectedItems') || '[]');
                cb.checked = selected.some(s => s.name === item.name && s.price === item.price);
                cb.addEventListener('change', () => this.toggleItemSelection(item));
                const label = document.createElement('label');
                label.htmlFor = cb.id;
                label.textContent = `${item.name} - ${item.price} грн`;
                div.appendChild(cb);
                div.appendChild(label);
                menuList.appendChild(div);
            });
        } else {
            menuList.innerHTML = '<p>Оберіть категорію зі списку вище</p>';
        }
    },

    toggleItemSelection: function(item) {
        let selected = JSON.parse(localStorage.getItem('selectedItems') || '[]');
        const idx = selected.findIndex(i => i.name === item.name && i.price === item.price);
        if (idx === -1) selected.push(item);
        else selected.splice(idx, 1);
        localStorage.setItem('selectedItems', JSON.stringify(selected));
        this.updateOrderSummary();
    },

    // ---------- СЛАЙДЕР ----------
    getVisibleSlides: function() {
        if (window.innerWidth < 768) return 1;
        if (window.innerWidth < 1024) return 2;
        return 3;
    },

    showSlides: function() {
        const slider = document.getElementById('slider');
        if (!slider) return;
        slider.innerHTML = '';
        const visible = this.getVisibleSlides();
        const current = this.slidesData[this.slideIndex].slice(0, visible);
        current.forEach(slide => {
            const slideDiv = document.createElement('div');
            slideDiv.classList.add('slide');
            slideDiv.innerHTML = `<img src="${slide.img}" alt="${slide.text}"><p>${slide.text}</p>`;
            slideDiv.addEventListener('click', () => {
                window.location.href = `${slide.link}?open=${encodeURIComponent(slide.target)}`;
            });
            slider.appendChild(slideDiv);
        });
    },

    // ---------- ДОПОМІЖНІ ----------
    showNotification: function(message) {
        const old = document.querySelector('.notification');
        if (old) old.remove();
        const notif = document.createElement('div');
        notif.className = 'notification';
        notif.textContent = message;
        Object.assign(notif.style, {
            position: 'fixed', top: '20px', left: '50%', transform: 'translateX(-50%)',
            backgroundColor: '#4CAF50', color: 'white', padding: '15px 25px',
            borderRadius: '5px', boxShadow: '0 4px 8px rgba(0,0,0,0.2)',
            zIndex: '2000', opacity: '0', transition: 'opacity 0.5s'
        });
        document.body.appendChild(notif);
        setTimeout(() => notif.style.opacity = '1', 10);
        setTimeout(() => {
            notif.style.opacity = '0';
            setTimeout(() => notif.remove(), 500);
        }, 3000);
    },

    escapeHtml: function(str) {
        return str.replace(/[&<>]/g, function(m) {
            if (m === '&') return '&amp;';
            if (m === '<') return '&lt;';
            if (m === '>') return '&gt;';
            return m;
        });
    },

    // ---------- ІНІЦІАЛІЗАЦІЯ ----------
    init: function() {
        this.updateAuthUI();
        this.updateOrderSummary();
        // Глобальні обробники для модальних вікон (закриття тільки по overlay)
        const overlay = document.getElementById('modal-overlay');
        const modalContent = document.querySelector('#order-modal .modal-content');
        if (overlay) {
            overlay.addEventListener('click', (e) => {
                if (e.target === overlay) this.closeModal();
            });
        }
        if (modalContent) {
            modalContent.addEventListener('click', (e) => e.stopPropagation());
        }
        const historyOverlay = document.getElementById('order-history-overlay');
        const historyModalContent = document.querySelector('#order-history-modal .modal-content');
        if (historyOverlay) {
            historyOverlay.addEventListener('click', (e) => {
                if (e.target === historyOverlay) this.closeOrderHistoryModal();
            });
        }
        if (historyModalContent) {
            historyModalContent.addEventListener('click', (e) => e.stopPropagation());
        }
        // Форма замовлення
        const form = document.getElementById('order-form');
        if (form) form.addEventListener('submit', (e) => this.submitOrder(e));
        // Категорія
        const category = document.getElementById('category');
        if (category) {
            category.addEventListener('change', () => this.updateMenu(category));
            this.updateMenu(category);
        }
        // Кнопка очищення
        const clearBtn = document.querySelector('.clear-order-button');
        if (clearBtn) clearBtn.addEventListener('click', () => this.resetOrderForm());
        // Слайдер
        if (document.getElementById('slider')) {
            this.showSlides();
            const left = document.querySelector('.left-arrow');
            const right = document.querySelector('.right-arrow');
            if (left) left.addEventListener('click', () => {
                this.slideIndex = (this.slideIndex > 0) ? this.slideIndex - 1 : this.slidesData.length - 1;
                this.showSlides();
            });
            if (right) right.addEventListener('click', () => {
                this.slideIndex = (this.slideIndex < this.slidesData.length - 1) ? this.slideIndex + 1 : 0;
                this.showSlides();
            });
            window.addEventListener('resize', () => this.showSlides());
        }
    }
};

// Глобальні функції для виклику з HTML
window.openModal = function() { window.orderJs.openModal(); };
window.closeModal = function() { window.orderJs.closeModal(); };
window.openOrderHistoryModal = function() { window.orderJs.openOrderHistoryModal(); };
window.closeOrderHistoryModal = function() { window.orderJs.closeOrderHistoryModal(); };
window.addToOrderFromModal = function(item) { window.orderJs.addToOrderFromModal(item); };
window.showNotification = function(msg) { window.orderJs.showNotification(msg); };
window.logout = function() { window.orderJs.logout(); };

document.addEventListener('DOMContentLoaded', () => {
    window.orderJs.init();
});