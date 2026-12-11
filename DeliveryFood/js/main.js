const buttonAuth = document.querySelector('.button-auth');
const buttonOut = document.querySelector('.button-out');
const userName = document.querySelector('.user-name');
const modalAuth = document.querySelector('.modal-auth');
const closeAuth = document.querySelector('.close-auth');
const logInForm = document.querySelector('#logInForm');
const loginInput = document.querySelector('#login');
const passwordInput = document.querySelector('#password');

const cartButton = document.querySelector('#cart-button');
const cartButtonText = cartButton ? cartButton.querySelector('.button-text') : null;
const modalCart = document.querySelector('.modal-cart');
const modalDialogCart = modalCart ? modalCart.querySelector('.modal-dialog') : null;
const closeCart = modalCart ? modalCart.querySelector('.close') : null;
const modalBodyCart = modalCart ? modalCart.querySelector('.modal-body') : null;
const modalPricetag = modalCart ? modalCart.querySelector('.modal-pricetag') : null;
const buttonClearCart = modalCart ? modalCart.querySelector('.clear-cart') : null;
const buttonOrderCart = modalCart ? modalCart.querySelector('.button-primary') : null;
const addressHeaderInput = document.querySelector('.input-address');

const sectionRestaurants = document.querySelector('.restaurants');
const cardsRestaurants = document.querySelector('.cards-restaurants');
const sectionMenu = document.querySelector('.menu');
const cardsMenu = document.querySelector('.cards-menu');
const restaurantTitle = document.querySelector('.restaurant-title');
const restaurantInfo = document.querySelector('.restaurant-info');
const buttonBack = document.querySelector('.button-back');
const logo = document.querySelector('.logo');

let login = localStorage.getItem('login') || '';
let cart = [];

const toastBox = document.createElement('div');
toastBox.style.cssText = [
  'position: fixed',
  'right: 24px',
  'bottom: 24px',
  'z-index: 1200',
  'display: flex',
  'flex-direction: column',
  'gap: 8px',
  'pointer-events: none',
].join(';');
document.body.append(toastBox);

function showCartToast(productName) {
  const toast = document.createElement('div');
  toast.textContent = `✓ Додано у кошик: ${productName}`;
  toast.style.cssText = [
    'background: #262626',
    'color: #ffffff',
    'padding: 12px 18px',
    'border-radius: 6px',
    'font-size: 15px',
    'box-shadow: 0 6px 16px rgba(0, 0, 0, 0.2)',
    'opacity: 0',
    'transform: translateY(12px)',
    'transition: opacity 0.25s ease, transform 0.25s ease',
  ].join(';');

  toastBox.append(toast);

  requestAnimationFrame(() => {
    toast.style.opacity = '1';
    toast.style.transform = 'translateY(0)';
  });

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(12px)';
    setTimeout(() => toast.remove(), 250);
  }, 1800);
}

function animateAddButton(button) {
  if (!button) return;
  const textSpan = button.querySelector('.button-cart-text');
  if (!textSpan) return;

  if (button._resetTimer) {
    clearTimeout(button._resetTimer);
  }

  textSpan.textContent = 'Додано ✓';
  button.style.backgroundColor = '#52c41a';
  button.style.borderColor = '#52c41a';
  button.style.color = '#ffffff';
  button.style.transform = 'scale(0.96)';

  setTimeout(() => {
    button.style.transform = 'scale(1)';
  }, 120);

  button._resetTimer = setTimeout(() => {
    textSpan.textContent = 'У кошик';
    button.style.backgroundColor = '';
    button.style.borderColor = '';
    button.style.color = '';
  }, 1000);
}

function updateCartButtonBadge(animate = false) {
  if (!cartButtonText) return;
  const totalCount = cart.reduce((sum, item) => sum + item.count, 0);
  cartButtonText.textContent = totalCount > 0 ? `Кошик (${totalCount})` : 'Кошик';

  if (animate && cartButton && cartButton.animate) {
    cartButton.animate(
      [
        { transform: 'scale(1)' },
        { transform: 'scale(1.12)' },
        { transform: 'scale(1)' },
      ],
      { duration: 260, easing: 'ease-out' }
    );
  }
}

const checkoutBlock = document.createElement('form');
checkoutBlock.className = 'checkout-form hide';
checkoutBlock.style.cssText = 'margin-top: 20px; padding-top: 20px; border-top: 1px solid #d9d9d9;';
checkoutBlock.innerHTML = `
  <h4 style="margin: 0 0 14px; font-size: 20px;">Дані для оформлення замовлення</h4>
  <div style="display: flex; flex-direction: column; gap: 12px; margin-bottom: 16px;">
    <label style="display: flex; flex-direction: column; gap: 4px; font-size: 14px;">
      <span>Телефон *</span>
      <input type="tel" class="input checkout-phone" placeholder="+380 (XX) XXX-XX-XX" style="width: 100%; padding-left: 12px;" />
    </label>
    <label style="display: flex; flex-direction: column; gap: 4px; font-size: 14px;">
      <span>Адреса доставки *</span>
      <input type="text" class="input checkout-address" placeholder="Вулиця, будинок, квартира" style="width: 100%; padding-left: 12px;" />
    </label>
    <label style="display: flex; flex-direction: column; gap: 4px; font-size: 14px;">
      <span>Коментар до замовлення</span>
      <input type="text" class="input checkout-comment" placeholder="Під'їзд, домофон, побажання" style="width: 100%; padding-left: 12px;" />
    </label>
  </div>
  <div style="display: flex; gap: 10px; justify-content: flex-end;">
    <button type="button" class="button checkout-cancel">Назад до кошика</button>
    <button type="submit" class="button button-primary checkout-submit" style="margin-right: 0;">Підтвердити замовлення</button>
  </div>
`;

if (modalDialogCart) {
  modalDialogCart.append(checkoutBlock);
}

const checkoutPhone = checkoutBlock.querySelector('.checkout-phone');
const checkoutAddress = checkoutBlock.querySelector('.checkout-address');
const checkoutComment = checkoutBlock.querySelector('.checkout-comment');
const checkoutCancel = checkoutBlock.querySelector('.checkout-cancel');

function getCartKey() {
  return `deliveryFoodCart_${login || 'guest'}`;
}

function saveCart() {
  localStorage.setItem(getCartKey(), JSON.stringify(cart));
}

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(getCartKey()));
    cart = Array.isArray(saved) ? saved : [];
  } catch (error) {
    cart = [];
  }
  updateCartButtonBadge(false);
}

async function getData(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Помилка запиту до ${url}: статус ${response.status}`);
  }
  return await response.json();
}

function showRestaurants() {
  if (sectionMenu) sectionMenu.classList.add('hide');
  if (sectionRestaurants) sectionRestaurants.classList.remove('hide');
}

function toggleModalAuth() {
  modalAuth.classList.toggle('is-open');
  loginInput.style.borderColor = '';
  passwordInput.style.borderColor = '';

  if (modalAuth.classList.contains('is-open')) {
    document.body.style.overflow = 'hidden';
  } else {
    document.body.style.overflow = '';
  }
}

function hideCheckoutForm() {
  checkoutBlock.classList.add('hide');
  if (buttonOrderCart) buttonOrderCart.disabled = false;
  checkoutPhone.style.borderColor = '';
  checkoutAddress.style.borderColor = '';
}

function toggleModalCart() {
  if (!modalCart) return;
  modalCart.classList.toggle('is-open');

  if (modalCart.classList.contains('is-open')) {
    hideCheckoutForm();
    renderCart();
    document.body.style.overflow = 'hidden';
  } else {
    hideCheckoutForm();
    document.body.style.overflow = '';
  }
}

function logIn(event) {
  event.preventDefault();
  login = loginInput.value.trim();
  const password = passwordInput.value.trim();

  if (!login || !password) {
    if (!login) {
      loginInput.style.borderColor = 'red';
    }
    if (!password) {
      passwordInput.style.borderColor = 'red';
    }
    alert('Заповніть логін та пароль!');
    return;
  }

  loginInput.style.borderColor = '';
  passwordInput.style.borderColor = '';
  localStorage.setItem('login', login);
  loadCart();
  toggleModalAuth();
  buttonAuth.removeEventListener('click', toggleModalAuth);
  closeAuth.removeEventListener('click', toggleModalAuth);
  logInForm.removeEventListener('submit', logIn);
  logInForm.reset();
  checkAuth();
}

function logOut() {
  login = '';
  localStorage.removeItem('login');
  cart = [];
  updateCartButtonBadge(false);
  buttonAuth.style.display = '';
  buttonOut.style.display = '';
  userName.style.display = '';
  userName.textContent = '';
  if (cartButton) cartButton.style.display = '';
  buttonOut.removeEventListener('click', logOut);
  showRestaurants();
  checkAuth();
}

function authorized() {
  userName.textContent = login;
  buttonAuth.style.display = 'none';
  buttonOut.style.display = 'flex';
  userName.style.display = 'inline';
  if (cartButton) cartButton.style.display = 'flex';
  updateCartButtonBadge(false);
  buttonOut.addEventListener('click', logOut);
}

function notAuthorized() {
  buttonAuth.addEventListener('click', toggleModalAuth);
  closeAuth.addEventListener('click', toggleModalAuth);
  logInForm.addEventListener('submit', logIn);
}

function checkAuth() {
  if (login) {
    authorized();
  } else {
    notAuthorized();
  }
}

function renderCart() {
  if (!modalBodyCart || !modalPricetag) return;

  modalBodyCart.textContent = '';

  if (cart.length === 0) {
    modalBodyCart.innerHTML = '<p>Кошик порожній</p>';
    modalPricetag.textContent = '0 ₴';
    hideCheckoutForm();
    return;
  }

  let totalPrice = 0;

  cart.forEach((item) => {
    totalPrice += item.price * item.count;

    const row = document.createElement('div');
    row.className = 'food-row';
    row.dataset.id = item.id;

    row.innerHTML = `
      <span class="food-name">${item.name}</span>
      <strong class="food-price">${item.price * item.count} ₴</strong>
      <div class="food-counter">
        <button class="counter-button counter-minus" data-id="${item.id}">-</button>
        <span class="counter">${item.count}</span>
        <button class="counter-button counter-plus" data-id="${item.id}">+</button>
      </div>
    `;

    modalBodyCart.append(row);
  });

  modalPricetag.textContent = `${totalPrice} ₴`;
}

function addToCart(product, triggerButton) {
  if (!login) {
    toggleModalAuth();
    return;
  }

  const existingItem = cart.find((item) => item.id === product.id);
  if (existingItem) {
    existingItem.count += 1;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: Number(product.price),
      count: 1,
    });
  }

  saveCart();
  renderCart();
  updateCartButtonBadge(true);
  animateAddButton(triggerButton);
  showCartToast(product.name);
}

function changeCount(id, delta) {
  const index = cart.findIndex((item) => item.id === id);
  if (index === -1) return;

  cart[index].count += delta;
  if (cart[index].count <= 0) {
    cart.splice(index, 1);
  }

  saveCart();
  renderCart();
  updateCartButtonBadge(false);
}

function clearCart() {
  cart = [];
  saveCart();
  renderCart();
  updateCartButtonBadge(false);
}

function openCheckoutForm() {
  if (cart.length === 0) {
    alert('Кошик порожній!');
    return;
  }

  if (addressHeaderInput && addressHeaderInput.value.trim() && !checkoutAddress.value.trim()) {
    checkoutAddress.value = addressHeaderInput.value.trim();
  }

  checkoutBlock.classList.remove('hide');
  if (buttonOrderCart) buttonOrderCart.disabled = true;
  checkoutPhone.focus();
}

function submitOrder(event) {
  event.preventDefault();

  const phone = checkoutPhone.value.trim();
  const address = checkoutAddress.value.trim();
  const comment = checkoutComment.value.trim();

  checkoutPhone.style.borderColor = '';
  checkoutAddress.style.borderColor = '';

  if (!phone || !address) {
    if (!phone) checkoutPhone.style.borderColor = 'red';
    if (!address) checkoutAddress.style.borderColor = 'red';
    alert('Заповніть телефон та адресу доставки!');
    return;
  }

  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.count, 0);

  alert(
    `Замовлення оформлено!\nКлієнт: ${login}\nТелефон: ${phone}\nАдреса: ${address}${comment ? `\nКоментар: ${comment}` : ''}\nСума: ${totalPrice} ₴`
  );

  checkoutBlock.reset();
  clearCart();
  toggleModalCart();
}

function renderRestaurantCard(partner) {
  const card = document.createElement('a');
  card.className = 'card card-restaurant';
  card.href = '#';
  card.dataset.products = partner.products;
  card.dataset.name = partner.name;
  card.dataset.time = partner.time_of_delivery;
  card.dataset.stars = partner.stars;
  card.dataset.price = partner.price;
  card.dataset.kitchen = partner.kitchen;

  card.innerHTML = `
    <img src="${partner.image}" alt="${partner.name}" class="card-image" />
    <div class="card-text">
      <div class="card-heading">
        <h3 class="card-title">${partner.name}</h3>
        <span class="card-tag tag">${partner.time_of_delivery} хв</span>
      </div>
      <div class="card-info">
        <div class="rating">${partner.stars}</div>
        <div class="price">Від ${partner.price} ₴</div>
        <div class="category">${partner.kitchen}</div>
      </div>
    </div>
  `;

  return card;
}

function renderRestaurants(data) {
  if (!cardsRestaurants) return;
  cardsRestaurants.textContent = '';
  data.forEach((partner) => {
    cardsRestaurants.append(renderRestaurantCard(partner));
  });
}

function renderRestaurantInfo(partnerData) {
  if (restaurantTitle) {
    restaurantTitle.textContent = partnerData.name;
  }

  if (restaurantInfo) {
    restaurantInfo.innerHTML = `
      <div class="rating">${partnerData.stars}</div>
      <div class="price">Від ${partnerData.price} ₴</div>
      <div class="category">${partnerData.kitchen}</div>
      <div class="delivery-time">${partnerData.time_of_delivery} хв</div>
    `;
  }
}

function renderMenuCard(item) {
  const card = document.createElement('div');
  card.className = 'card';
  card.dataset.id = item.id;
  card.dataset.name = item.name;
  card.dataset.price = item.price;

  card.innerHTML = `
    <img src="${item.image}" alt="${item.name}" class="card-image" />
    <div class="card-text">
      <div class="card-heading">
        <h3 class="card-title card-title-reg">${item.name}</h3>
      </div>
      <div class="card-info">
        <div class="ingredients">${item.description}</div>
      </div>
      <div class="card-buttons">
        <button class="button button-primary button-add-cart" style="transition: background-color 0.2s ease, border-color 0.2s ease, transform 0.12s ease;">
          <span class="button-cart-text">У кошик</span>
          <span class="button-cart-svg"></span>
        </button>
        <strong class="card-price-bold">${item.price} ₴</strong>
      </div>
    </div>
  `;

  return card;
}

function renderMenu(items) {
  if (!cardsMenu) return;
  cardsMenu.textContent = '';
  items.forEach((item) => {
    cardsMenu.append(renderMenuCard(item));
  });
}

async function openRestaurant(card) {
  const partnerData = {
    name: card.dataset.name,
    time_of_delivery: card.dataset.time,
    stars: card.dataset.stars,
    price: card.dataset.price,
    kitchen: card.dataset.kitchen,
    products: card.dataset.products,
  };

  renderRestaurantInfo(partnerData);

  if (sectionRestaurants) sectionRestaurants.classList.add('hide');
  if (sectionMenu) sectionMenu.classList.remove('hide');

  try {
    const menuItems = await getData(`./db/${partnerData.products}`);
    renderMenu(menuItems);
  } catch (error) {
    console.error(error);
    if (cardsMenu) {
      cardsMenu.innerHTML = '<p>Не вдалося завантажити меню.</p>';
    }
  }
}

if (cardsRestaurants) {
  cardsRestaurants.addEventListener('click', function (event) {
    const card = event.target.closest('.card');
    if (!card) return;

    event.preventDefault();

    if (!login) {
      toggleModalAuth();
      return;
    }

    openRestaurant(card);
  });
}

if (cardsMenu) {
  cardsMenu.addEventListener('click', function (event) {
    const addButton = event.target.closest('.button-add-cart');
    if (!addButton) return;

    const card = addButton.closest('.card');
    if (!card) return;

    addToCart(
      {
        id: card.dataset.id,
        name: card.dataset.name,
        price: card.dataset.price,
      },
      addButton
    );
  });
}

if (cartButton) {
  cartButton.addEventListener('click', toggleModalCart);
}

if (closeCart) {
  closeCart.addEventListener('click', toggleModalCart);
}

if (modalCart) {
  modalCart.addEventListener('click', function (event) {
    if (event.target === modalCart) {
      toggleModalCart();
      return;
    }

    const minusBtn = event.target.closest('.counter-minus');
    if (minusBtn) {
      changeCount(minusBtn.dataset.id, -1);
      return;
    }

    const plusBtn = event.target.closest('.counter-plus');
    if (plusBtn) {
      changeCount(plusBtn.dataset.id, 1);
    }
  });
}

if (buttonClearCart) {
  buttonClearCart.addEventListener('click', clearCart);
}

if (buttonOrderCart) {
  buttonOrderCart.addEventListener('click', openCheckoutForm);
}

if (checkoutCancel) {
  checkoutCancel.addEventListener('click', hideCheckoutForm);
}

checkoutBlock.addEventListener('submit', submitOrder);

if (checkoutPhone) {
  checkoutPhone.addEventListener('input', function () {
    if (checkoutPhone.value.trim()) checkoutPhone.style.borderColor = '';
  });
}

if (checkoutAddress) {
  checkoutAddress.addEventListener('input', function () {
    if (checkoutAddress.value.trim()) checkoutAddress.style.borderColor = '';
  });
}

if (buttonBack) {
  buttonBack.addEventListener('click', showRestaurants);
}

if (logo) {
  logo.addEventListener('click', showRestaurants);
}

if (modalAuth) {
  modalAuth.addEventListener('click', function (event) {
    if (event.target === modalAuth) {
      toggleModalAuth();
    }
  });
}

if (loginInput) {
  loginInput.addEventListener('input', function () {
    if (loginInput.value.trim()) {
      loginInput.style.borderColor = '';
    }
  });
}

if (passwordInput) {
  passwordInput.addEventListener('input', function () {
    if (passwordInput.value.trim()) {
      passwordInput.style.borderColor = '';
    }
  });
}

async function init() {
  loadCart();
  checkAuth();

  try {
    const partners = await getData('./db/partners.json');
    renderRestaurants(partners);
  } catch (error) {
    console.error(error);
  }
}

init();