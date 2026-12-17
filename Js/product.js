// Переключение миниатюр вместе с Bootstrap Carousel
const galleryElement = document.querySelector("#productGallery");
const thumbnailButtons = document.querySelectorAll(".product-thumbnail");

if (galleryElement) {
    galleryElement.addEventListener("slid.bs.carousel", function (event) {
        thumbnailButtons.forEach((button, index) => {
            const isActive = index === event.to;
            button.classList.toggle("active", isActive);

            if (isActive) {
                button.setAttribute("aria-current", "true");
            } else {
                button.removeAttribute("aria-current");
            }
        });
    });
}

// Счётчик количества
const quantityOutput = document.querySelector("#quantity-value");
const minusButton = document.querySelector("#quantity-minus");
const plusButton = document.querySelector("#quantity-plus");

let quantity = 1;

minusButton.addEventListener("click", function () {
    if (quantity > 1) {
        quantity--;
        quantityOutput.textContent = quantity;
    }
});

plusButton.addEventListener("click", function () {
    quantity++;
    quantityOutput.textContent = quantity;
});

// Демонстрационное действие кнопки «В корзину»
// Счётчик сохраняется в localStorage браузера.
const addToCartButton = document.querySelector("#add-to-cart");
const cartCount = document.querySelector("#cart-count");
const notification = document.querySelector("#cart-notification");

let cartTotal = Number(localStorage.getItem("colorboxCartCount")) || 0;

function updateCartCount() {
    cartCount.textContent = cartTotal;
    cartCount.hidden = cartTotal === 0;
}

updateCartCount();

addToCartButton.addEventListener("click", function () {
    cartTotal += quantity;
    localStorage.setItem("colorboxCartCount", cartTotal);
    updateCartCount();

    notification.classList.add("show");

    window.setTimeout(function () {
        notification.classList.remove("show");
    }, 1800);
});
