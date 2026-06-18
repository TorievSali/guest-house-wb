// ===== Данные: номера гостевого дома =====
// Чтобы поставить своё фото — замените файл в папке images/ (имя оставьте прежним).
const rooms = [
  { id: 1, name: 'Уютный сад',     category: 'Эконом',   price: 2200, photo: 'images/room-1.png',
    desc: 'Компактный номер с окном в сад и всем необходимым для отдыха.', amenities: ['Wi-Fi', 'Душ', '1–2 гостя'] },
  { id: 2, name: 'Тихий уголок',   category: 'Эконом',   price: 2400, photo: 'images/room-2.png',
    desc: 'Светлый номер на первом этаже, рядом с гостиной.', amenities: ['Wi-Fi', 'Душ', 'ТВ'] },
  { id: 3, name: 'Лесная',         category: 'Стандарт', price: 3600, photo: 'images/room-3.png',
    desc: 'Просторный номер с видом на лес и рабочим столом.', amenities: ['Wi-Fi', 'Своя ванная', 'Стол'] },
  { id: 4, name: 'Солнечная',      category: 'Стандарт', price: 3800, photo: 'images/room-4.png',
    desc: 'Тёплый номер с большими окнами и местом для семьи.', amenities: ['Wi-Fi', 'Балкон', 'до 3 гостей'] },
  { id: 5, name: 'Каминная',       category: 'Стандарт', price: 4200, photo: 'images/room-5.png',
    desc: 'Уютный номер с электрокамином и зоной отдыха.', amenities: ['Wi-Fi', 'Камин', 'Ванная'] },
  { id: 6, name: 'Терраса',        category: 'Люкс',     price: 6500, photo: 'images/room-6.png',
    desc: 'Люкс с собственной террасой и видом на лес.', amenities: ['Wi-Fi', 'Терраса', 'до 4 гостей'] },
  { id: 7, name: 'Панорама',       category: 'Люкс',     price: 7200, photo: 'images/room-7.png',
    desc: 'Светлый номер с панорамными окнами и гостиной.', amenities: ['Wi-Fi', 'Панорама', 'Гостиная'] },
  { id: 8, name: 'Хозяйский люкс', category: 'Люкс',     price: 8400, photo: 'images/room-8.png',
    desc: 'Лучший номер дома: спальня, гостиная и камин.', amenities: ['Wi-Fi', 'Камин', 'Отдельный вход'] }
];

//  Booking хранение заявок в локалстрдж

class Booking {
  constructor() {
    this.STORAGE_KEY = 'gh_bookings';
    this.items = this.load();
  }
  load() {
    const data = localStorage.getItem(this.STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  }
  save() {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.items));
  }
  add(booking) {
    booking.id = Date.now();
    this.items.push(booking);
    this.save();
  }
  remove(id) {
    this.items = this.items.filter(b => b.id !== id);
    this.save();
  }
  getAll() {
    return this.items;
  }
}

const bookingStore = new Booking();

//каталога номеров
function renderRooms(filter) {
  const grid = document.getElementById('roomsGrid');
  let html = '';
  for (const r of rooms) {
    if (filter && filter !== 'all' && r.category !== filter) continue;
    html +=
      '<div class="room-card">' +
        '<div class="room-photo">' +
          '<img src="' + r.photo + '" alt="' + r.name + '">' +
          '<span class="cat">' + r.category + '</span>' +
          '<span class="price">' + r.price + ' ₽ / ночь</span>' +
        '</div>' +
        '<div class="room-body">' +
          '<h3>' + r.name + '</h3>' +
          '<div class="desc">' + r.desc + '</div>' +
          '<div class="amenities">' + r.amenities.map(a => '<span>' + a + '</span>').join('') + '</div>' +
          '<button class="btn btn-primary" onclick="chooseRoom(' + r.id + ')">Забронировать</button>' +
        '</div>' +
      '</div>';
  }
  grid.innerHTML = html;
}

// Фильтр по кат
function filterRooms(category, btn) {
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderRooms(category);
}

// Заполнение списка номеров в форме
function fillRoomSelect() {
  const sel = document.getElementById('roomType');
  for (const r of rooms) {
    const opt = document.createElement('option');
    opt.value = r.id;
    opt.textContent = r.name + ' · ' + r.category + ' · ' + r.price + ' ₽';
    sel.appendChild(opt);
  }
}

// 
function chooseRoom(id) {
  document.getElementById('roomType').value = id;
  calcPrice();
  document.getElementById('booking').scrollIntoView({ behavior: 'smooth' });
}

// Расчёт стоимости
function calcPrice() {
  const id = Number(document.getElementById('roomType').value);
  const ci = document.getElementById('checkIn').value;
  const co = document.getElementById('checkOut').value;
  const label = document.getElementById('priceLabel');
  const total = document.getElementById('priceTotal');
  const room = rooms.find(r => r.id === id);
  if (!room || !ci || !co) { label.textContent = 'Выберите номер и даты'; total.textContent = '—'; return 0; }
  const nights = (new Date(co) - new Date(ci)) / 86400000;
  if (nights <= 0) { label.textContent = 'Проверьте даты'; total.textContent = '—'; return 0; }
  const sum = nights * room.price;
  label.textContent = nights + ' ноч. × ' + room.price + ' ₽';
  total.textContent = sum + ' ₽';
  return sum;
}


function validateBooking() {
  let ok = true;
  const name = document.getElementById('guestName');
  const phone = document.getElementById('guestPhone');
  const roomType = document.getElementById('roomType');
  const ci = document.getElementById('checkIn');
  const co = document.getElementById('checkOut');

  ok = mark(name, name.value.trim().length >= 2) && ok;
  ok = mark(phone, phone.value.replace(/\D/g, '').length >= 5) && ok;
  ok = mark(roomType, roomType.value !== '') && ok;
  ok = mark(ci, ci.value !== '') && ok;
  const datesOk = co.value !== '' && (ci.value === '' || new Date(co.value) > new Date(ci.value));
  ok = mark(co, datesOk) && ok;
  return ok;
}

function mark(el, valid) {
  const err = document.getElementById('err-' + el.id);
  if (valid) {
    el.classList.remove('invalid');
    if (err) err.classList.remove('show');
  } else {
    el.classList.add('invalid');
    if (err) err.classList.add('show');
  }
  return valid;
}


function submitBooking(event) {
  event.preventDefault();
  if (!validateBooking()) return;

  const id = Number(document.getElementById('roomType').value);
  const room = rooms.find(r => r.id === id);
  const ci = document.getElementById('checkIn').value;
  const co = document.getElementById('checkOut').value;
  const nights = (new Date(co) - new Date(ci)) / 86400000;

  bookingStore.add({
    name: document.getElementById('guestName').value.trim(),
    phone: document.getElementById('guestPhone').value.trim(),
    room: room.name,
    category: room.category,
    checkIn: ci,
    checkOut: co,
    nights: nights,
    total: nights * room.price
  });

  document.getElementById('bookingForm').reset();
  calcPrice();
  renderMyBookings();
  alert('Заявка сохранена! Мы свяжемся с вами.');
}


function renderMyBookings() {
  const box = document.getElementById('myBookings');
  const list = bookingStore.getAll();
  if (list.length === 0) {
    box.innerHTML = '<div class="empty-note">Пока нет сохранённых заявок.</div>';
    return;
  }
  let html = '';
  for (const b of list) {
    html +=
      '<div class="booking-item">' +
        '<div><b>' + b.room + '</b> · ' + b.category +
          '<div class="meta">' + b.checkIn + ' → ' + b.checkOut + ' · ' + b.nights + ' ноч. · ' + b.total + ' ₽</div>' +
        '</div>' +
        '<button title="Удалить" onclick="deleteBooking(' + b.id + ')">✕</button>' +
      '</div>';
  }
  box.innerHTML = html;
}

function deleteBooking(id) {
  bookingStore.remove(id);
  renderMyBookings();
}


renderRooms('all');
fillRoomSelect();
renderMyBookings();
document.getElementById('bookingForm').addEventListener('submit', submitBooking);
document.getElementById('roomType').addEventListener('change', calcPrice);
document.getElementById('checkIn').addEventListener('change', calcPrice);
document.getElementById('checkOut').addEventListener('change', calcPrice);
