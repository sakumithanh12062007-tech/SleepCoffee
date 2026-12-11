/* SLEEP COFFEE - giỏ hàng (lưu bằng localStorage, dùng chung cho index.html và cart.html) */
(function () {
    var KEY = 'sleepCoffeeCart';

    function load() {
        try { return JSON.parse(localStorage.getItem(KEY)) || []; }
        catch (e) { return []; }
    }

    function save(cart) {
        try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) { }
        updateBadge();
    }

    function count() {
        return load().reduce(function (s, i) { return s + i.qty; }, 0);
    }

    function add(item) {
        var cart = load();
        var found = cart.filter(function (i) { return i.id === item.id; })[0];
        if (found) {
            found.qty += 1;
            if (found.price == null && item.price != null) found.price = item.price;
        } else {
            cart.push({ id: item.id, name: item.name, price: item.price, img: item.img, qty: 1 });
        }
        save(cart);
    }

    function setQty(id, qty) {
        var cart = load();
        cart.forEach(function (i) { if (i.id === id) i.qty = qty; });
        save(cart.filter(function (i) { return i.qty > 0; }));
    }

    function remove(id) {
        save(load().filter(function (i) { return i.id !== id; }));
    }

    function clear() { save([]); }

    function format(n) {
        return n.toLocaleString('vi-VN') + ' VNĐ';
    }

    function updateBadge() {
        var n = count();
        document.querySelectorAll('.cart-count').forEach(function (el) {
            el.textContent = n;
            el.style.display = n > 0 ? 'inline-block' : 'none';
        });
    }

    /* ----- CSS cho badge + thông báo ----- */
    var style = document.createElement('style');
    style.textContent =
        '.cart-count{display:none;min-width:20px;height:20px;line-height:20px;padding:0 6px;margin-left:4px;' +
        'border-radius:10px;background:rgb(157,127,82);color:#fff;font-size:12px;font-weight:bold;text-align:center}' +
        '.cart-toast{position:fixed;right:20px;bottom:20px;z-index:9999;background:#33211d;color:#fff;' +
        'padding:14px 18px;border-radius:6px;box-shadow:0 8px 24px rgba(0,0,0,.25);font-size:14px;' +
        'opacity:0;transform:translateY(12px);transition:.3s;pointer-events:none;max-width:320px}' +
        '.cart-toast.show{opacity:1;transform:none;pointer-events:auto}' +
        '.cart-toast a{color:#d9b97a;font-weight:bold;margin-left:8px;text-decoration:underline}';
    document.head.appendChild(style);

    var toastEl, toastTimer;
    function toast(name) {
        if (!toastEl) {
            toastEl = document.createElement('div');
            toastEl.className = 'cart-toast';
            document.body.appendChild(toastEl);
        }
        toastEl.innerHTML = '';
        toastEl.appendChild(document.createTextNode('Đã thêm "' + name + '" vào giỏ hàng.'));
        var link = document.createElement('a');
        link.href = 'cart.html';
        link.textContent = 'Xem giỏ hàng';
        toastEl.appendChild(link);
        toastEl.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2500);
    }

    window.SleepCart = {
        load: load, add: add, setQty: setQty, remove: remove, clear: clear,
        format: format, count: count, toast: toast, updateBadge: updateBadge
    };

    /* ----- Gắn sự kiện cho các sản phẩm (chỉ có tác dụng ở trang có nút "Mua ngay") ----- */
    function slug(s) {
        return s.toLowerCase().trim().replace(/\s+/g, '-');
    }

    function parsePrice(text) {
        var digits = (text || '').replace(/\D/g, '');
        return digits ? parseInt(digits, 10) : null;   // "35.000 VNĐ" -> 35000, "Liên hệ báo giá" -> null
    }

    function bindProducts() {
        document.querySelectorAll('.car-link').forEach(function (btn) {
            var box = btn.closest('.car-card') || btn.closest('.row.align-items-center');
            if (!box) return;

            var img = box.querySelector('img');
            var nameEl = box.querySelector('h3, h5');
            if (!img || !nameEl) return;
            var priceEl = box.querySelector('h4, .car-price');

            var item = {
                id: slug(nameEl.textContent),
                name: nameEl.textContent.trim(),
                price: parsePrice(priceEl ? priceEl.textContent : ''),
                img: img.getAttribute('src')
            };

            function addToCart(e, goToCart) {
                e.preventDefault();
                add(item);
                if (goToCart) { window.location.href = 'cart.html'; }
                else { toast(item.name); }
            }

            [img, nameEl].forEach(function (el) {
                el.style.cursor = 'pointer';
                el.addEventListener('click', function (e) { addToCart(e, false); });
            });
            img.classList.add('shake-img');
            btn.addEventListener('click', function (e) { addToCart(e, true); });
        });
    }

    document.addEventListener('DOMContentLoaded', function () {
        bindProducts();
        updateBadge();
    });
})();
