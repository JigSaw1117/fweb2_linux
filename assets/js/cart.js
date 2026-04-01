// Simple Cart Implementation with LocalStorage

const CartDB = {
    getItems: function() {
        return JSON.parse(localStorage.getItem('fweb2_cart') || '[]');
    },
    saveItems: function(items) {
        localStorage.setItem('fweb2_cart', JSON.stringify(items));
    },
    addItem: function(product) {
        let items = this.getItems();
        const existing = items.find(i => i.id === product.id);
        if (existing) {
            existing.quantity += 1;
        } else {
            product.quantity = 1;
            items.push(product);
        }
        this.saveItems(items);
        this.updateUI();
    },
    removeItem: function(id) {
        let items = this.getItems();
        items = items.filter(i => i.id !== id);
        this.saveItems(items);
        this.updateUI();
    },
    updateQuantity: function(id, qty) {
        let items = this.getItems();
        const existing = items.find(i => i.id === id);
        if (existing && qty > 0) {
            existing.quantity = qty;
        }
        this.saveItems(items);
        this.updateUI();
    },
    clearCart: function() {
        this.saveItems([]);
        this.updateUI();
    },
    updateUI: function() {
        const items = this.getItems();
        
        // Update Nav Counters
        const cartCounters = document.querySelectorAll('.cart-counter-badge');
        const count = items.reduce((acc, curr) => acc + curr.quantity, 0);
        cartCounters.forEach(el => el.innerText = count);

        // Update Offcanvas/Modal if it exists
        const renderContainer = document.getElementById('cart-items-render');
        if (renderContainer) {
            renderContainer.innerHTML = '';
            let total = 0;
            
            if (items.length === 0) {
                renderContainer.innerHTML = '<p class="text-center text-muted my-3">Your cart is empty.</p>';
            } else {
                items.forEach(item => {
                    total += item.price * item.quantity;
                    renderContainer.innerHTML += `
                        <div class="d-flex align-items-center mb-3 pb-3 border-bottom border-secondary">
                            <img src="${item.img}" style="width: 60px; height: 60px; object-fit: cover;" class="rounded mr-3">
                            <div class="flex-grow-1">
                                <h6 class="mb-0 text-white">${item.name}</h6>
                                <small class="text-muted">$${item.price.toFixed(2)} x ${item.quantity}</small>
                            </div>
                            <div class="text-right">
                                <p class="mb-1 text-success fw-bold">$${(item.price * item.quantity).toFixed(2)}</p>
                                <button class="btn btn-sm btn-outline-danger py-0 px-2 remove-from-cart" data-id="${item.id}">
                                    <i class="fa fa-times"></i>
                                </button>
                            </div>
                        </div>
                    `;
                });
            }

            const totalEl = document.getElementById('cart-total-price');
            if (totalEl) totalEl.innerText = '$' + total.toFixed(2);
            
            // Re-bind remove buttons
            document.querySelectorAll('.remove-from-cart').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const id = e.currentTarget.getAttribute('data-id');
                    this.removeItem(id);
                });
            });
        }
    }
};

// Initialize listeners on DOM Load
document.addEventListener('DOMContentLoaded', () => {
    CartDB.updateUI();

    // Listen to all Add to Cart buttons
    document.body.addEventListener('click', (e) => {
        const btn = e.target.closest('.add-to-cart-btn');
        if (btn) {
            e.preventDefault();
            const product = {
                id: btn.getAttribute('data-id'),
                name: btn.getAttribute('data-name'),
                price: parseFloat(btn.getAttribute('data-price')),
                img: btn.getAttribute('data-img')
            };
            CartDB.addItem(product);
            
            // Visual feedback
            const icon = btn.querySelector('i');
            if (icon) {
                const oldClass = icon.className;
                icon.className = 'fas fa-check';
                setTimeout(() => { icon.className = oldClass; }, 1000);
            }
        }
    });
});
