// Enhanced Cart Implementation with Dropdown, Animations & SweetAlert2 Checkout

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
        
        // Show dropdown temporarily on add
        this.toggleDropdown(true);
        setTimeout(() => this.toggleDropdown(false), 3000);

        // Subtle Toast alert for added item
        if (typeof Swal !== 'undefined') {
            Swal.fire({
                title: 'Added to Gear!',
                text: `${product.name} ready for action.`,
                icon: 'success',
                toast: true,
                position: 'top-end',
                showConfirmButton: false,
                timer: 2000,
                background: '#1a1c1e',
                color: '#fff',
                iconColor: '#e3002b'
            });
        }
    },
    removeItem: function(id) {
        let items = this.getItems();
        items = items.filter(i => i.id !== id);
        this.saveItems(items);
        this.updateUI();
    },
    toggleDropdown: function(force) {
        const dropdown = document.getElementById('cartDropdown');
        if (dropdown) {
            if (force !== undefined) {
                force ? dropdown.classList.add('show') : dropdown.classList.remove('show');
            } else {
                dropdown.classList.toggle('show');
            }
        }
    },
    checkout: function() {
        const items = this.getItems();
        if (items.length === 0) {
            if (typeof Swal !== 'undefined') {
                Swal.fire({
                    title: 'Empty Arsenal',
                    text: 'Add some gear before heading to the frontlines.',
                    icon: 'warning',
                    background: '#1a1c1e',
                    color: '#fff',
                    confirmButtonColor: '#e3002b'
                });
            }
            return;
        }

        if (typeof Swal !== 'undefined') {
            Swal.fire({
                title: 'DEPLOYING GEAR?',
                text: "Proceed to final equipment acquisition.",
                icon: 'question',
                showCancelButton: true,
                confirmButtonColor: '#e3002b',
                cancelButtonColor: '#333',
                confirmButtonText: 'YES, ACQUIRE!',
                background: '#1a1c1e',
                color: '#fff'
            }).then((result) => {
                if (result.isConfirmed) {
                    // Success Alert
                    Swal.fire({
                        title: 'MISSION SUCCESS',
                        text: 'Your FWeb2 pro gear is on its way!',
                        icon: 'success',
                        background: '#1a1c1e',
                        color: '#fff',
                        confirmButtonColor: '#e3002b'
                    });
                    
                    // Clear Cart
                    this.saveItems([]);
                    this.updateUI();
                    this.toggleDropdown(false);
                }
            });
        }
    },
    updateUI: function() {
        const items = this.getItems();
        
        // Update Nav Counters
        const cartCounters = document.querySelectorAll('.cart-counter-badge');
        const count = items.reduce((acc, curr) => acc + curr.quantity, 0);
        cartCounters.forEach(el => {
            el.innerText = count;
            // Pulse animation
            el.style.transform = 'scale(1.3)';
            setTimeout(() => el.style.transform = 'scale(1)', 200);
        });

        // Update Dropdown container
        const renderContainer = document.getElementById('cart-items-render');
        if (renderContainer) {
            renderContainer.innerHTML = '';
            let total = 0;
            
            if (items.length === 0) {
                renderContainer.innerHTML = '<p class="text-center text-muted my-4">Inventory Empty</p>';
            } else {
                items.forEach(item => {
                    total += item.price * item.quantity;
                    renderContainer.innerHTML += `
                        <div class="d-flex align-items-center mb-3 pb-3 border-bottom border-secondary animate-in">
                            <img src="${item.img}" style="width: 50px; height: 50px; object-fit: cover;" class="rounded border border-secondary mr-3">
                            <div class="flex-grow-1">
                                <h6 class="mb-0 text-white small font-weight-bold">${item.name}</h6>
                                <small class="text-muted">$${item.price.toFixed(2)} x ${item.quantity}</small>
                            </div>
                            <div class="text-right">
                                <p class="mb-1 text-success fw-bold small">$${(item.price * item.quantity).toFixed(2)}</p>
                                <button class="btn btn-sm text-danger p-0 remove-from-cart" data-id="${item.id}">
                                    <i class="fa fa-trash-alt"></i>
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
                    e.stopPropagation();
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

    // Toggle dropdown on cart icon click
    const cartToggle = document.getElementById('cartTrigger');
    if (cartToggle) {
        cartToggle.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            CartDB.toggleDropdown();
        });
    }

    // Close dropdown on outside click
    document.addEventListener('click', () => {
        CartDB.toggleDropdown(false);
    });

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
        }
    });

    // Handle Checkout Button
    document.body.addEventListener('click', (e) => {
        const btn = e.target.closest('#checkoutBtn');
        if (btn) {
            e.preventDefault();
            CartDB.checkout();
        }
    });

    // Simple AOS Implementation (Scroll Reveal)
    const observerOptions = { threshold: 0.1 };
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('aos-animate');
            }
        });
    }, observerOptions);

    document.querySelectorAll('[data-aos]').forEach(el => observer.observe(el));
});
