/**
 * Lógica do Carrinho de Compras com Suporte a Múltiplas Páginas (localStorage)
 */

// Chave que será usada para salvar e carregar os dados no navegador
const STORAGE_KEY = 'gmAttelierCart';

// Armazenamento global para os itens do carrinho
let cart = [];

// Seletores do DOM
const cartItemsContainer = document.getElementById('cart-items');
const cartTotalElement = document.getElementById('cart-total-value');
const checkoutButton = document.getElementById('checkout-btn');
const cartContainer = document.getElementById('cart-container');
const cartIcon = document.getElementById('cart-icon');
const closeCartBtn = document.getElementById('close-cart-btn');
const cartCountElement = document.getElementById('cart-count');
// New localStorage key for cart options (payment/fulfillment)
const STORAGE_KEY_OPTIONS = 'gmAttelierCartOptions';
// New UI elements
const paymentMethodInputs = document.getElementsByName('payment-method');
const fulfillmentInputs = document.getElementsByName('fulfillment-type');
const deliveryAddressInput = document.getElementById('delivery-address');
const whatsappButton = document.getElementById('whatsapp-btn');

// Default options state for payment / fulfillment
let cartOptions = {
    paymentMethod: 'pix',
    fulfillment: 'retirada',
    deliveryAddress: ''
};
// WhatsApp number for checkout — provided by user
const WHATSAPP_NUMBER = '5535998493844';


// --- Funções de Sincronização de Dados ---

// 1. Carrega o carrinho salvo no navegador
function loadCart() {
    const savedCart = localStorage.getItem(STORAGE_KEY);
    if (savedCart) {
        // Converte a string JSON salva de volta para um array JavaScript
        cart = JSON.parse(savedCart);
    }
}

function loadCartOptions() {
    const savedOptions = localStorage.getItem(STORAGE_KEY_OPTIONS);
    if (savedOptions) {
        const parsed = JSON.parse(savedOptions);
        cartOptions = Object.assign(cartOptions, parsed);
    }
}

// 2. Salva o carrinho no navegador
function saveCart() {
    // Converte o array JavaScript para uma string JSON e salva
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
}

function saveCartOptions() {
    localStorage.setItem(STORAGE_KEY_OPTIONS, JSON.stringify(cartOptions));
}

// --- Funções de Lógica do Carrinho ---

function addToCart(productId, name, price) {
    // Não precisa de loadCart() e saveCart() aqui, pois o evento de clique/renderização já cuida disso.

    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: productId,
            name: name,
            price: price,
            quantity: 1
        });
    }

    saveCart(); // Salva a mudança
    renderCart();
}

function removeFromCart(productId) {
    // Não precisa de loadCart() e saveCart() aqui, pois o evento de clique/renderização já cuida disso.
    
    const existingItemIndex = cart.findIndex(item => item.id === productId);
    
    if (existingItemIndex > -1) {
        const existingItem = cart[existingItemIndex];
        
        if (existingItem.quantity > 1) {
            existingItem.quantity -= 1;
        } else {
            // Remove completamente se a quantidade for 1
            cart.splice(existingItemIndex, 1);
        }
    }
    
    saveCart(); // Salva a mudança
    renderCart();
}

// --- Funções de Renderização (Exibição) ---

// Esta função só deve rodar se os elementos do carrinho existirem na página (ou seja, index.html)
function renderCart() {
    // Verifica se os seletores existem na página atual (para evitar erros em outras páginas)
    if (!cartItemsContainer || !cartTotalElement) {
        // Apenas atualiza o contador de itens em outras páginas, se o elemento existir
        let itemCount = cart.reduce((total, item) => total + item.quantity, 0);
        if (cartCountElement) {
            cartCountElement.textContent = itemCount.toString();
        }
        return;
    }

    cartItemsContainer.innerHTML = '';
    let total = 0;
    let itemCount = 0;

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p class="empty-cart-message">O carrinho está vazio.</p>';
        cartTotalElement.textContent = 'R$ 0,00';
    } else {
        cart.forEach(item => {
            const itemSubtotal = item.price * item.quantity;
            total += itemSubtotal;
            itemCount += item.quantity;

            const cartItemDiv = document.createElement('div');
            cartItemDiv.classList.add('cart-item');
            
            cartItemDiv.innerHTML = `
                <p class="item-name">${item.name}</p>
                <div class="item-controls">
                    <button class="quantity-btn decrement-btn" data-id="${item.id}">-</button>
                    <span class="item-quantity">${item.quantity}</span>
                    <button class="quantity-btn increment-btn" data-id="${item.id}">+</button>
                </div>
                <p class="item-price">R$ ${itemSubtotal.toFixed(2).replace('.', ',')}</p>
            `;
            
            cartItemsContainer.appendChild(cartItemDiv);
        });

        // Adiciona listeners para os botões de controle de quantidade
        document.querySelectorAll('.decrement-btn').forEach(button => {
            button.addEventListener('click', (event) => {
                const productId = event.target.dataset.id;
                removeFromCart(productId); // Decrementa ou remove
            });
        });
        
        document.querySelectorAll('.increment-btn').forEach(button => {
            button.addEventListener('click', (event) => {
                const productId = event.target.dataset.id;
                // Busca o item no carrinho para obter nome e preço para o addToCart
                const item = cart.find(i => i.id === productId);
                
                if (item) {
                    addToCart(item.id, item.name, item.price);
                }
            });
        });
    }

    // Atualiza o total
    cartTotalElement.textContent = `R$ ${total.toFixed(2).replace('.', ',')}`;

    // Atualiza o contador de itens no ícone
    if (cartCountElement) {
        cartCountElement.textContent = itemCount.toString();
    }
}

// --- Event Listeners ---

// 1. Ouve os cliques nos botões 'Comprar' (adiciona ao carrinho)
document.querySelectorAll('.add-to-cart').forEach(button => {
    button.addEventListener('click', (event) => {
        const productCard = event.target.closest('.store-product-card');

        // Garante que a conversão de preço use ponto como separador decimal para o JS
        const priceString = productCard.dataset.productPrice; 
        
        const productId = productCard.dataset.productId;
        const productName = productCard.querySelector('.store-product-name').textContent;
        const productPrice = parseFloat(priceString); 
        
        addToCart(productId, productName, productPrice);

        // Alerta e tenta abrir o carrinho após adicionar, se os elementos existirem
        alert(`✅ "${productName}" adicionado!`);
        if (cartContainer) {
            cartContainer.classList.add('open');
        }
    });
});

// 2. Ouve o clique no botão 'Finalizar Compra'
if (checkoutButton) {
    checkoutButton.addEventListener('click', () => {
        if (cart.length === 0) {
            alert("Seu carrinho está vazio. Adicione itens antes de finalizar a compra!");
            return;
        }

        const totalText = cartTotalElement.textContent;
        const paymentMethod = cartOptions.paymentMethod;
        const fulfillment = cartOptions.fulfillment;
        const address = cartOptions.deliveryAddress || '';
        alert(`🎉 Compra Finalizada!\nTotal a Pagar: ${totalText}\nMétodo: ${paymentMethod}\n${fulfillment === 'entrega' ? 'Entrega — endereço: ' + address : 'Retirada no local'}\n\nO carrinho será esvaziado.`);

        // Build WhatsApp message and send via wa.me then clear cart
        let message = `Olá! Gostaria de fazer um pedido:\n`;
        cart.forEach(item => {
            message += `${item.name} x ${item.quantity} - R$ ${ (item.price * item.quantity).toFixed(2).replace('.', ',')}\n`;
        });
        message += `Total: ${cartTotalElement.textContent}\n`;
        message += `Método de pagamento: ${cartOptions.paymentMethod}\n`;
        message += `${cartOptions.fulfillment === 'entrega' ? ('Entrega — ' + (cartOptions.deliveryAddress || 'Endereço não informado')) : 'Retirada no local'}\n`;

        const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
        // Open WhatsApp in a new tab for the user to confirm
        window.open(waUrl, '_blank');

        // Clear cart state after opening WhatsApp
        cart = [];
        saveCart();
        renderCart();
        if (cartContainer) cartContainer.classList.remove('open');
    });
}

// 3. Lógica para abrir/fechar a barra lateral
if (cartIcon && cartContainer && closeCartBtn) {
    // Abrir a barra lateral
    cartIcon.addEventListener('click', (event) => {
        event.preventDefault();
        cartContainer.classList.add('open');
    });

    // Fechar a barra lateral
    closeCartBtn.addEventListener('click', () => {
        cartContainer.classList.remove('open');
    });
}

// Show/hide delivery address input when fulfillment type changes
function updateDeliveryVisibility() {
    const wrapper = document.getElementById('delivery-address-wrapper');
    if (!wrapper) return;
    wrapper.style.display = (cartOptions.fulfillment === 'entrega') ? 'block' : 'none';
    if (!deliveryAddressInput) return;
    deliveryAddressInput.value = cartOptions.deliveryAddress || '';
}

// Init listeners for options (payment method, fulfillment, address)
function initCartOptionsListeners() {
    if (paymentMethodInputs) {
        Array.from(paymentMethodInputs).forEach(input => {
            input.checked = (input.value === cartOptions.paymentMethod);
            input.addEventListener('change', (event) => {
                cartOptions.paymentMethod = event.target.value;
                saveCartOptions();
            });
        });
    }

    if (fulfillmentInputs) {
        Array.from(fulfillmentInputs).forEach(input => {
            input.checked = (input.value === cartOptions.fulfillment);
            input.addEventListener('change', (event) => {
                cartOptions.fulfillment = event.target.value;
                saveCartOptions();
                updateDeliveryVisibility();
            });
        });
    }

    if (deliveryAddressInput) {
        deliveryAddressInput.addEventListener('input', (event) => {
            cartOptions.deliveryAddress = event.target.value;
            saveCartOptions();
        });
    }

    if (whatsappButton) {
        whatsappButton.addEventListener('click', () => {
            if (cart.length === 0) {
                alert('Seu carrinho está vazio. Adicione itens antes de enviar via WhatsApp.');
                return;
            }

            let message = 'Olá! Gostaria de fazer um pedido:\n';
            cart.forEach(item => {
                message += `${item.name} x ${item.quantity} - R$ ${ (item.price * item.quantity).toFixed(2).replace('.', ',')}\n`;
            });
            message += `Total: ${cartTotalElement.textContent}\n`;
            message += `Método de pagamento: ${cartOptions.paymentMethod}\n`;
            message += `${cartOptions.fulfillment === 'entrega' ? ('Entrega — ' + (cartOptions.deliveryAddress || 'Endereço não informado')) : 'Retirada no local'}\n`;

            const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
            window.open(url, '_blank');
        });
    }
}

// 4. Inicializa: Carrega os dados e tenta renderizar se estiver na página correta
document.addEventListener('DOMContentLoaded', () => {
    loadCart(); // Carrega o carrinho em AMBAS as páginas
    loadCartOptions();
    renderCart(); // Tenta exibir e atualiza o contador em todas
    initCartOptionsListeners();
    updateDeliveryVisibility();
});