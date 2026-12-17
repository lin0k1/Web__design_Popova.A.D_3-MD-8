
document.addEventListener('DOMContentLoaded', function () {

    // 1. Получаем элементы страницы

    const cards = Array.from(
        document.querySelectorAll('.catalog-card')
    );

    const filters = document.querySelectorAll('.catalog__filter');

    const searchInput = filters[0].querySelector('input[type="text"]');
    const brandFilter = filters[1];
    const categoryFilter = filters[2];
    const priceSlider = filters[3].querySelector('input[type="range"]');
    const priceLabels = filters[3].querySelectorAll('.catalog__price span');
    const colorFilter = filters[4];

    const sortSelect = document.querySelector('.catalog__sorting select');
    const productsGrid = document.querySelector('.catalog__grid');
    const productsCount = document.querySelector('.catalog__heading p');

    const cartCount = document.querySelector('#cart-count');
    const cartNotification = document.querySelector('#cart-notification');


    // 2. Добавляем Hachette в список брендов

    const hachetteExists = Array.from(
        brandFilter.querySelectorAll('label')
    ).some(label => label.textContent.toLowerCase().includes('hachette'));

    if (!hachetteExists) {
        const label = document.createElement('label');
        label.innerHTML = '<input type="checkbox"> Hachette';
        brandFilter.appendChild(label);
    }


    // 3. Получаем информацию о товарах

    const products = cards.map(card => {

        const title = card.querySelector('h3').textContent.trim();

        const description = Array.from(
            card.querySelectorAll('.catalog-card__info p')
        ).map(p => p.textContent.trim()).join(' ');

        const fullText = (title + ' ' + description).toLowerCase();

        const priceText = card.querySelector(
            '.catalog-card__price'
        ).textContent;

        const price = Number(priceText.replace(/\D/g, ''));

        const ratingText = card.querySelector(
            '.catalog-card__rating'
        ).textContent;

        const reviewsMatch = ratingText.match(/\((\d+)\)/);
        const reviews = reviewsMatch ? Number(reviewsMatch[1]) : 0;

        const stars = (ratingText.match(/★/g) || []).length;

        const colorsMatch = fullText.match(/(\d+)\s*цвет/);
        const colors = colorsMatch ? Number(colorsMatch[1]) : null;

        let brand;

        if (fullText.includes('hachette')) {
            brand = 'hachette';
        } else {
            brand = title.toLowerCase().split(' ')[0];
        }

        let category = '';

        if (fullText.includes('акриловые маркеры')) {
            category = 'акриловые маркеры';
        } else if (fullText.includes('акриловые ручки')) {
            category = 'акриловые ручки';
        } else if (fullText.includes('раскраска')) {
            category = 'раскраски';
        } else if (fullText.includes('набор')) {
            category = 'наборы';
        }

        return {
            element: card,
            title: title,
            text: fullText,
            price: price,
            reviews: reviews,
            stars: stars,
            brand: brand,
            category: category,
            colors: colors
        };
    });


    // 4. Получаем выбранные чекбоксы

    function getCheckedValues(container) {

        return Array.from(
            container.querySelectorAll('input[type="checkbox"]:checked')
        ).map(input => {
            return input.parentElement.textContent.trim().toLowerCase();
        });
    }


    // 5. Проверяем количество цветов

    function matchesColors(product, selectedColors) {

        if (selectedColors.length === 0) {
            return true;
        }

        if (product.colors === null) {
            return false;
        }

        return selectedColors.some(range => {

            if (range.includes('более 120')) {
                return product.colors > 120;
            }

            if (range.includes('9–12')) {
                return product.colors >= 9 && product.colors <= 12;
            }

            if (range.includes('12–90')) {
                return product.colors >= 13 && product.colors <= 90;
            }

            if (range.includes('90–120')) {
                return product.colors >= 91 && product.colors <= 120;
            }

            return false;
        });
    }


    // 6. Основная функция фильтрации

    function filterProducts() {

        const searchValue = searchInput.value.toLowerCase().trim();

        const selectedBrands = getCheckedValues(brandFilter);
        const selectedCategories = getCheckedValues(categoryFilter);
        const selectedColors = getCheckedValues(colorFilter);

        const maxPrice = Number(priceSlider.value);

        let visibleProducts = products.filter(product => {

            const matchesSearch =
                product.text.includes(searchValue);

            const matchesBrand =
                selectedBrands.length === 0 ||
                selectedBrands.some(brand =>
                    product.brand.includes(brand)
                );

            const matchesCategory =
                selectedCategories.length === 0 ||
                selectedCategories.some(category => {

                    if (category.includes('раскраски')) {
                        return product.category === 'раскраски';
                    }

                    return product.category === category;
                });

            const matchesPrice = product.price <= maxPrice;

            const matchesColor = matchesColors(
                product,
                selectedColors
            );

            return (
                matchesSearch &&
                matchesBrand &&
                matchesCategory &&
                matchesPrice &&
                matchesColor
            );
        });


        // 7. Сортировка товаров

        const sortValue = sortSelect.value;

        if (sortValue === 'Сначала дешевле') {
            visibleProducts.sort((a, b) => a.price - b.price);
        }

        else if (sortValue === 'Сначала дороже') {
            visibleProducts.sort((a, b) => b.price - a.price);
        }

        else if (sortValue === 'Сначала с высоким рейтингом') {
            visibleProducts.sort((a, b) => b.stars - a.stars);
        }

        else if (sortValue === 'По названию (А–Я)') {
            visibleProducts.sort((a, b) =>
                a.title.localeCompare(b.title, 'ru')
            );
        }

        else if (sortValue === 'По названию (Я–А)') {
            visibleProducts.sort((a, b) =>
                b.title.localeCompare(a.title, 'ru')
            );
        }

        else {
            visibleProducts.sort((a, b) => b.reviews - a.reviews);
        }


        // 8. Показываем подходящие товары

        products.forEach(product => {
            product.element.style.display = 'none';
        });

        visibleProducts.forEach(product => {
            product.element.style.display = '';
            productsGrid.appendChild(product.element);
        });

        productsCount.textContent =
            'Найдено ' + visibleProducts.length + ' товаров';
    }


    // 9. Обновляем значение ползунка цены

    function updatePriceLabel() {

        const value = Number(priceSlider.value);

        priceLabels[1].textContent =
            value.toLocaleString('ru-RU') + ' руб.';
    }


    // 10. Подключаем обработчики фильтров

    searchInput.addEventListener('input', filterProducts);

    brandFilter.addEventListener('change', filterProducts);

    categoryFilter.addEventListener('change', filterProducts);

    colorFilter.addEventListener('change', filterProducts);

    priceSlider.addEventListener('input', function () {
        updatePriceLabel();
        filterProducts();
    });

    sortSelect.addEventListener('change', filterProducts);


    // 11. Корзина

    let cartItems = Number(localStorage.getItem('cartCount')) || 0;

    function updateCart() {
        cartCount.textContent = cartItems;
        cartCount.hidden = false;
        localStorage.setItem('cartCount', cartItems);
    }

    document.querySelectorAll('.catalog-card__info button')
    .forEach(button => {

        button.addEventListener('click', function () {

            cartItems++;

            updateCart();

            cartNotification.classList.add('show');

            clearTimeout(window.cartNotificationTimer);

            window.cartNotificationTimer = setTimeout(function () {
                cartNotification.classList.remove('show');
            }, 2000);

        });

    });


    // 12. Первый запуск

    updateCart();
    updatePriceLabel();
    filterProducts();

});
