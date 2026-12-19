const products = [
  {
    "name": "Корм для собак",
    "price": 890
  },
  {
    "name": "Корм для кошек",
    "price": 740
  },
  {
    "name": "Мячик с колокольчиком",
    "price": 290
  },
  {
    "name": "Игрушка-косточка",
    "price": 390
  },
  {
    "name": "Зерновая смесь",
    "price": 320
  },
  {
    "name": "Домик для хомяка",
    "price": 650
  }
];
const storageKey = 'lapa-cart-v1';
let cart = {};
try {
  const saved = JSON.parse(localStorage.getItem(storageKey) || '{}');
  cart = Object.fromEntries(products.map((_, id) => [id, saved?.[id]])
    .filter(([, quantity]) => Number.isInteger(quantity) && quantity > 0 && quantity <= 99));
} catch {
  // The storefront remains usable on the current page if storage is unavailable.
}
const count = document.querySelector('#count');
const items = document.querySelector('#items');

function update() {
  count.textContent = Object.values(cart).reduce((sum, quantity) => sum + quantity, 0);
  try { localStorage.setItem(storageKey, JSON.stringify(cart)); } catch {}
  if (!items) return;
  items.replaceChildren();
  let total = 0;
  Object.entries(cart).forEach(([id, quantity]) => {
    const { name, price } = products[id];
    total += quantity * price;
    const row = document.createElement('div');
    row.className = 'cart-row';
    const title = document.createElement('strong');
    title.textContent = name;
    const amount = document.createElement('span');
    amount.textContent = quantity + ' × ' + price + ' ₽';
    const remove = document.createElement('button');
    remove.textContent = 'Убрать';
    remove.setAttribute('aria-label', 'Убрать одну единицу: ' + name);
    remove.addEventListener('click', () => {
      if (--cart[id] === 0) delete cart[id];
      update();
    });
    row.append(title, amount, remove);
    items.append(row);
  });
  const summary = document.createElement('p');
  summary.textContent = total ? 'Итого: ' + total + ' ₽' : 'Корзина пуста. Добавьте товары из каталога.';
  items.append(summary);
  document.querySelector('#checkout').hidden = !total;
}

const category = document.querySelector('#category');
if (category) {
  function filter() {
    document.querySelectorAll('[data-category]').forEach((card) => {
      card.hidden = Boolean(category.value && card.dataset.category !== category.value);
    });
  }
  const requested = new URLSearchParams(location.search).get('category');
  if ([...category.options].some((option) => option.value === requested)) category.value = requested;
  category.addEventListener('change', filter);
  filter();
  document.querySelectorAll('[data-add]').forEach((button) => {
    button.addEventListener('click', () => {
      const id = button.dataset.add;
      const previous = cart[id] || 0;
      const notice = document.querySelector('#notice');
      if (previous >= 99) {
        notice.textContent = 'Достигнут предел количества для этого товара.';
        return;
      }
      cart[id] = previous + 1;
      notice.textContent = products[id].name + ' — в корзине ' + cart[id] + ' шт.';
      update();
    });
  });
}

document.querySelector('#order')?.addEventListener('submit', (event) => {
  event.preventDefault();
  document.querySelector('#result').textContent = 'Учебный заказ оформлен. Оплата и передача данных не выполнялись.';
  event.currentTarget.reset();
  cart = {};
  update();
});

document.querySelector('#message')?.addEventListener('submit', (event) => {
  event.preventDefault();
  document.querySelector('#result').textContent = 'Поля заполнены корректно. Это учебная форма.';
});

update();
