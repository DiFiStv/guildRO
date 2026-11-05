// Загрузка данных о гайдах
async function loadGuides() {
    try {
        const timestamp = Date.now();
        const response = await fetch(`data.json?t=${timestamp}`);
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }
        
        const data = await response.json();
        return data.guides || [];
    } catch (error) {
        console.error('Ошибка загрузки гайдов:', error);
        return [];
    }
}

// Рендер карточек гайдов
async function renderGuides() {
    const container = document.getElementById('guidesContainer');
    
    if (!container) return;
    
    container.innerHTML = '<div style="text-align: center; color: #888; padding: 40px;">Загрузка гайдов...</div>';
    
    const guides = await loadGuides();
    
    if (guides.length === 0) {
        container.innerHTML = '<div style="text-align: center; color: #888; padding: 40px;">Гайды в разработке...</div>';
        return;
    }
    
    let html = '<div class="guides-grid">';
    
    guides.forEach(guide => {
        html += `
            <a href="${guide.page}" class="guide-card">
                <div class="guide-card-color-bar" style="background: ${guide.color || '#ffd700'};"></div>
                <img src="${guide.image}" alt="${guide.title}" class="guide-card-img" onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22300%22 height=%22200%22 viewBox=%220 0 300 200%22%3E%3Crect width=%22300%22 height=%22200%22 fill=%22%232a2a3a%22/%3E%3Ctext x=%22150%22 y=%22105%22 text-anchor=%22middle%22 fill=%22%23666%22 font-size=%2230%22 font-family=%22Arial%22%3E📚%3C/text%3E%3C/svg%3E'">
                <div class="guide-card-content">
                    <div class="guide-card-stage">${guide.stage}</div>
                    <div class="guide-card-title">${guide.title}</div>
                    <div class="guide-card-desc">Нажмите для подробного руководства</div>
                </div>
            </a>
        `;
    });
    
    html += '</div>';
    container.innerHTML = html;
}

// Загрузка при открытии страницы
document.addEventListener('DOMContentLoaded', renderGuides);

// ============ ЛАЙТБОКС ДЛЯ КАРТИНОК ============
document.addEventListener('DOMContentLoaded', () => {
    const container = document.getElementById('guidesContainer');
    
    // Если это страница gmain.html (есть контейнер для гайдов) — лайтбокс здесь не нужен
    if (container) return;
    // 1. Создаем элемент лайтбокса, если его нет
    if (!document.getElementById('lightbox')) {
        const lb = document.createElement('div');
        lb.id = 'lightbox';
        lb.innerHTML = '<img src="" alt="Увеличенное изображение">';
        document.body.appendChild(lb);

        // Закрытие по клику
        lb.addEventListener('click', () => {
            lb.classList.remove('show');
        });

        // Закрытие по Esc
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') lb.classList.remove('show');
        });
    }

    const lightbox = document.getElementById('lightbox');
    const lightboxImg = lightbox.querySelector('img');

    // 2. Вешаем обработчик на все картинки, у которых есть класс "item-icon" или которые лежат в "guide-item"
    // Можно просто найти все картинки на странице, но лучше только те, что в гайде.
    const images = document.querySelectorAll('.guide-item img, .guide-content img, .guide-items img');

    images.forEach(img => {
        // Добавляем курсор-лупу (на случай, если стили не подхватились)
        img.style.cursor = 'zoom-in';
        
        img.addEventListener('click', (e) => {
            // Если у картинки нет атрибута src или она скрыта — игнорируем
            if (!img.src) return;
            
            // Ставим ссылку на картинку в лайтбокс
            lightboxImg.src = img.src;
            
            // Показываем
            lightbox.classList.add('show');
        });
    });
});