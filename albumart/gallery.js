/* boopablesnoot album art , gallery lightbox
   Tiles are plain links, so the gallery still works without JS. */
(function () {
    'use strict';

    var tiles = Array.prototype.slice.call(document.querySelectorAll('.gallery .tile'));
    if (!tiles.length) return;

    var dialog = document.getElementById('lightbox');
    if (!dialog) return;

    var imageEl = document.getElementById('lb-image');
    var captionEl = document.getElementById('lb-caption');
    var prevBtn = dialog.querySelector('[data-lb="prev"]');
    var nextBtn = dialog.querySelector('[data-lb="next"]');
    var closeBtn = dialog.querySelector('[data-lb="close"]');

    var items = tiles.map(function (tile) {
        var img = tile.querySelector('img');
        return {
            large: tile.getAttribute('href'),
            thumb: img ? img.getAttribute('src') : tile.getAttribute('href'),
            alt: img ? img.alt : ''
        };
    });

    var index = 0;
    var swiped = false;

    function preload(i) {
        var item = items[(i + items.length) % items.length];
        if (item) new Image().src = item.large;
    }

    function render(i) {
        index = (i + items.length) % items.length;
        var item = items[index];

        // Show the cached thumbnail immediately, then swap in the full-size art.
        imageEl.src = item.thumb;
        imageEl.alt = item.alt;
        captionEl.textContent = (index + 1) + ' / ' + items.length;

        var token = index;
        var full = new Image();
        full.onload = function () {
            if (token === index) imageEl.src = item.large;
        };
        full.src = item.large;

        preload(index + 1);
        preload(index - 1);
    }

    function openAt(i) {
        render(i);
        if (typeof dialog.showModal === 'function') {
            dialog.showModal();
        } else {
            dialog.setAttribute('open', '');
        }
    }

    function close() {
        if (typeof dialog.close === 'function') dialog.close();
        else dialog.removeAttribute('open');
    }

    tiles.forEach(function (tile, i) {
        tile.addEventListener('click', function (event) {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.button === 1) return;
            event.preventDefault();
            openAt(i);
        });
    });

    prevBtn.addEventListener('click', function () { render(index - 1); });
    nextBtn.addEventListener('click', function () { render(index + 1); });
    closeBtn.addEventListener('click', close);

    // Clicking the art advances; clicking the backdrop closes.
    imageEl.addEventListener('click', function () {
        if (swiped) { swiped = false; return; }
        render(index + 1);
    });

    dialog.addEventListener('click', function (event) {
        if (event.target === dialog) close();
    });

    dialog.addEventListener('keydown', function (event) {
        if (event.key === 'ArrowLeft') {
            event.preventDefault();
            render(index - 1);
        } else if (event.key === 'ArrowRight') {
            event.preventDefault();
            render(index + 1);
        }
    });

    // Swipe on touch / trackpad-style pointers.
    var startX = null;
    var startY = null;

    dialog.addEventListener('pointerdown', function (event) {
        startX = event.clientX;
        startY = event.clientY;
        swiped = false;
    });

    dialog.addEventListener('pointerup', function (event) {
        if (startX === null) return;
        var dx = event.clientX - startX;
        var dy = event.clientY - startY;
        startX = null;
        startY = null;
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
            swiped = true;
            render(index + (dx < 0 ? 1 : -1));
        }
    });

    dialog.addEventListener('close', function () {
        imageEl.removeAttribute('src');
        imageEl.alt = '';
    });
})();
