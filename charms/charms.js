(function () {
    const $ = (id) => document.getElementById(id);

    // === ТАБЛИЦА ОПЫТА ===
    const experienceTable = {
        1: 10, 2: 30, 3: 60, 4: 100, 5: 150,
        6: 250, 7: 400, 8: 600, 9: 850, 10: 1150,
        11: 1550, 12: 2050, 13: 2800, 14: 3800, 15: 5050,
        16: 6550, 17: 8300, 18: 10300, 19: 12550
    };
    const MAX_LEVEL = 20;

    // === КОНФИГ РЕСУРСОВ ===
    const resources = [
        { id: 'charm1', name: 'Муслим', icon: '🔹', img: 'img/stone/stone_01.png', baseXp: 1,  cost: 100,    required: 30 },
        { id: 'charm2', name: 'Излуд', icon: '🔲', img: 'img/stone/stone_02.png', baseXp: 1,  cost: 2000,   required: 2  },
        { id: 'charm3', name: 'Морковь', icon: '🔶', img: 'img/stone/stone_03.png', baseXp: 2,  cost: 3600,   required: 2  },
        { id: 'charm4', name: 'Альтушка', icon: '🔷', img: 'img/stone/stone_04.png', baseXp: 4,  cost: 9000,   required: 2  },
        { id: 'charm5', name: 'Пайок', icon: '🟧', img: 'img/stone/stone_05.png', baseXp: 8,  cost: 25000,  required: 2  },
        { id: 'charm6', name: 'Гефечка', icon: '🟪', img: 'img/stone/stone_06.png', baseXp: 16, cost: 58000,  required: 2  },
        { id: 'charm7', name: 'Глазгем', icon: '💜', img: 'img/stone/stone_07.png', baseXp: 32, cost: 100000, required: 2  }
    ];

    // === СОСТОЯНИЕ ===
    let currentLevel = 1;
    let currentXp = 0;
    let totalCrystals = 0;
    let totalAttempts = 0;
    let resourcesSpent = {};
    
    // ГЛАВНЫЙ ФЛАГ: true - поросята меняются, false - блокируются (показываем посох)
    let changePig = true; 

    // Выбранный ресурс для зачарования
    let selectedResId = null;
    let selectedResQty = 0;
    let overrideMode = false;

    // РЕАЛЬНЫЙ ИНВЕНТАРЬ (12 слотов)
    const INVENTORY_SIZE = 12;
    let inventorySlots = new Array(INVENTORY_SIZE).fill(null);

    let costState = {};
    resources.forEach(r => {
        resourcesSpent[r.id] = 0;
        costState[r.id] = r.cost;
    });

    // === ЭЛЕМЕНТЫ ===
    const els = {
        avatar: $('charmAvatar'),
        levelDisplay: $('currentLevelDisplay'),
        xpFill: $('xpFill'),
        xpText: $('xpText'),
        levelSelect: $('levelSelect'),
        resetBtn: $('resetBtn'),
        
        inventoryGrid: $('inventoryGrid'),
        settingsRows: $('settingsRows'),
        
        slotPreview: $('slotPreview'),
        slotControls: $('slotControls'),
        overrideCheckbox: $('overrideCheckbox'),
        overrideField: $('overrideField'),
        overrideQty: $('overrideQty'),
        
        enchantBtn: $('enchantBtn'),
        totalCrystals: $('totalCrystals'),
        totalAttempts: $('totalAttempts'),
        resourcesUsed: $('resourcesUsed')
    };

    // === ИНИЦИАЛИЗАЦИЯ ===
    function initLevelSelect() {
        for (let lvl = 1; lvl <= MAX_LEVEL; lvl++) {
            const opt = document.createElement('option');
            opt.value = lvl;
            opt.textContent = `Уровень ${lvl}`;
            els.levelSelect.appendChild(opt);
        }
        els.levelSelect.value = currentLevel;
    }

    function initSettingsTable() {
        els.settingsRows.innerHTML = '';
        resources.forEach(r => {
            const row = document.createElement('div');
            row.className = 'settings-row';
            row.innerHTML = `
                <div class="res-name">${r.icon} ${r.name}</div>
                <div><input type="number" min="0" step="1" value="0" data-res-id="${r.id}" data-field="inputQty"></div>
                <div><input type="number" min="0" step="1" value="${r.cost}" data-res-id="${r.id}" data-field="cost"></div>
                <div><button class="btn-add" data-res-id="${r.id}">Добавить</button></div>
            `;
            els.settingsRows.appendChild(row);
        });

        els.settingsRows.querySelectorAll('input[data-field="cost"]').forEach(inp => {
            inp.addEventListener('input', (e) => {
                const resId = e.target.dataset.resId;
                costState[resId] = Math.max(0, parseInt(e.target.value) || 0);
                updateSlotPreview();
            });
        });

        els.settingsRows.querySelectorAll('.btn-add').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const resId = e.target.dataset.resId;
                const input = els.settingsRows.querySelector(`input[data-res-id="${resId}"][data-field="inputQty"]`);
                const amount = Math.max(0, parseInt(input.value) || 0);
                
                if (amount > 0) {
                    addToInventory(resId, amount);
                    input.value = 0;
                }
            });
        });
    }

    // === ЛОГИКА ИНВЕНТАРЯ ===
    function addToInventory(resId, amount) {
        let existingSlot = inventorySlots.find(slot => slot && slot.resId === resId);
        
        if (existingSlot) {
            existingSlot.qty += amount;
        } else {
            let emptyIndex = inventorySlots.findIndex(slot => slot === null);
            if (emptyIndex !== -1) {
                inventorySlots[emptyIndex] = { resId: resId, qty: amount };
            } else {
                alert('Инвентарь полон!');
                return;
            }
        }
        
        renderInventory();
        updateEnchantButton();
    }

    function getInventoryQty(resId) {
        const slot = inventorySlots.find(s => s && s.resId === resId);
        return slot ? slot.qty : 0;
    }

    function spendFromInventory(resId, amount) {
        const slot = inventorySlots.find(s => s && s.resId === resId);
        if (slot) {
            slot.qty -= amount;
        }
    }

    function renderInventory() {
        els.inventoryGrid.innerHTML = '';
        
        for (let i = 0; i < INVENTORY_SIZE; i++) {
            const slot = document.createElement('div');
            slot.className = 'inv-slot';
            
            const item = inventorySlots[i];
            
            // Если в слоте есть предмет И его количество больше 0
            if (item && item.qty > 0) {
                const res = resources.find(r => r.id === item.resId);
                if (res) {
                    slot.classList.add('filled');
                    if (selectedResId === res.id) slot.classList.add('selected');
                    
                    slot.innerHTML = `
                        <img class="slot-img" src="${res.img}" alt="${res.name}" onerror="this.style.display='none'; this.parentNode.insertAdjacentHTML('afterbegin', '<span style=\\'font-size:36px;line-height:1;\\'>${res.icon}</span>');">
                        <span class="slot-name">${res.name}</span>
                        <span class="slot-count">${item.qty.toLocaleString('ru-RU')}</span>
                    `;
                    
                    slot.addEventListener('click', () => selectResource(res.id));
                }
            } else {
                // Если предмет кончился (qty === 0) или слот изначально пуст (null)
                // Просто рисуем пустую ячейку с прочерком
                slot.innerHTML = `<span style="color:#444;font-size:12px;">—</span>`;
            }
            
            els.inventoryGrid.appendChild(slot);
        }
    }

    function selectResource(id) {
        const res = resources.find(r => r.id === id);
        if (!res) return;
        
        if (getInventoryQty(id) <= 0) return;
        
        selectedResId = id;
        selectedResQty = res.required;
        overrideMode = false;
        els.overrideCheckbox.checked = false;
        els.overrideField.style.display = 'none';
        els.overrideQty.value = res.required;
        
        renderInventory();
        updateSlotPreview();
        updateEnchantButton();
    }

    function updateSlotPreview() {
        if (!selectedResId) {
            els.slotPreview.className = 'slot-preview';
            els.slotPreview.innerHTML = '<div class="slot-empty">Выберите чарку в инвентаре</div>';
            els.slotControls.style.display = 'none';
            return;
        }

        const res = resources.find(r => r.id === selectedResId);
        if (!res) return;

        els.slotPreview.className = 'slot-preview filled';
        els.slotPreview.innerHTML = `
            <img class="slot-img-big" src="${res.img}" alt="${res.name}" onerror="this.style.display='none'; this.parentNode.insertAdjacentHTML('afterbegin', '<span style=\\'font-size:40px;line-height:1;\\'>${res.icon}</span>');">
            <span class="slot-qty">x${selectedResQty}</span>
        `;
        els.slotControls.style.display = 'flex';
        els.overrideQty.value = selectedResQty;
    }

    function updateEnchantButton() {
        let can = false;
        if (selectedResId) {
            const have = getInventoryQty(selectedResId);
            const need = overrideMode ? selectedResQty : (resources.find(r => r.id === selectedResId)?.required || 0);
            can = have >= need && currentLevel < MAX_LEVEL;
        }
        els.enchantBtn.disabled = !can;
    }

    function renderProgress() {
        els.levelDisplay.textContent = currentLevel;
        if (currentLevel >= MAX_LEVEL) {
            els.xpFill.style.width = '100%';
            els.xpText.textContent = 'MAX';
            return;
        }
        const need = experienceTable[currentLevel];
        const pct = Math.min(100, (currentXp / need) * 100);
        els.xpFill.style.width = pct + '%';
        els.xpText.textContent = `${Math.floor(currentXp)} / ${need} XP`;
    }

    // === АВАТАР (СВИНКА / ПОСОХ) ===
    function updateAvatar() {
        // Если changePig == false, показываем посох
        if (!changePig) {
            els.avatar.innerHTML = `
                <img src="img/pig/pig_01.png" alt="Пятачок" onerror="this.style.display='none'; this.parentNode.innerHTML='🐷';">
            `;
        } else {
            const pigNumber = Math.min(20, Math.max(1, currentLevel));
            const pigNumStr = pigNumber.toString().padStart(2, '0');
            const pigImg = `img/pig/pig_${pigNumStr}.png`;
            
            els.avatar.innerHTML = `
                <img src="${pigImg}" alt="Свинка" onerror="this.style.display='none'; this.parentNode.innerHTML='🐷';">
            `;
        }
    }

    function popAvatar() {
        els.avatar.classList.remove('pop');
        void els.avatar.offsetWidth;
        els.avatar.classList.add('pop');
    }

    function renderStats() {
        els.totalCrystals.textContent = totalCrystals.toLocaleString('ru-RU');
        els.totalAttempts.textContent = totalAttempts.toLocaleString('ru-RU');

        els.resourcesUsed.innerHTML = '';
        resources.forEach(r => {
            const spent = resourcesSpent[r.id] || 0;
            if (spent > 0) {
                const div = document.createElement('div');
                div.className = 'res-row';
                div.innerHTML = `
                    <span class="res-name">${r.icon} ${r.name}</span>
                    <span class="res-amount">${spent.toLocaleString('ru-RU')}</span>
                `;
                els.resourcesUsed.appendChild(div);
            }
        });

        if (els.resourcesUsed.children.length === 0) {
            els.resourcesUsed.innerHTML = '<div style="text-align:center;color:#666;padding:5px;font-size:11px;">Нет трат</div>';
        }
    }

    // === ЗАЧАРОВАНИЕ ===
    function doEnchant() {
        if (!selectedResId || currentLevel >= MAX_LEVEL) return;

        const res = resources.find(r => r.id === selectedResId);
        if (!res) return;

        const qtyToSpend = overrideMode ? selectedResQty : res.required;
        const have = getInventoryQty(selectedResId);

        if (have < qtyToSpend) {
            alert(`Недостаточно ${res.name}! В инвентаре: ${have}, нужно: ${qtyToSpend}`);
            return;
        }

        // Если используется не дефолтное количество - блокируем поросят
        if (overrideMode && qtyToSpend !== res.required) {
            changePig = false;
        }

        spendFromInventory(selectedResId, qtyToSpend);
        
        resourcesSpent[selectedResId] = (resourcesSpent[selectedResId] || 0) + qtyToSpend;
        totalCrystals += qtyToSpend * (costState[selectedResId] || 0);
        totalAttempts++;

        const xpGained = (qtyToSpend / res.required) * res.baseXp;
        currentXp += xpGained;

        let leveledUp = false;
        while (currentLevel < MAX_LEVEL && currentXp >= experienceTable[currentLevel]) {
            currentXp -= experienceTable[currentLevel];
            currentLevel++;
            leveledUp = true;
        }

        if (currentLevel >= MAX_LEVEL) {
            currentLevel = MAX_LEVEL;
            currentXp = 0;
        }

        renderProgress();
        updateAvatar();
        renderStats();
        renderInventory();
        updateSlotPreview();
        updateEnchantButton();
        els.levelSelect.value = currentLevel;

        if (leveledUp) popAvatar();
    }

    function setLevel(newLevel) {
        newLevel = Math.max(1, Math.min(MAX_LEVEL, newLevel));
        currentLevel = newLevel;
        currentXp = 0;
        changePig = false; // Ручное изменение -> блокируем поросят
        renderProgress();
        updateAvatar();
        updateEnchantButton();
        els.levelSelect.value = currentLevel;
    }

    function resetAll() {
        if (!confirm('Сбросить весь опыт и статистику?')) return;
        currentLevel = 1;
        currentXp = 0;
        totalCrystals = 0;
        totalAttempts = 0;
        changePig = true; // Сброс -> разрешаем поросят
        resourcesSpent = {};
        
        inventorySlots = new Array(INVENTORY_SIZE).fill(null);
        
        resources.forEach(r => {
            resourcesSpent[r.id] = 0;
        });
        
        els.settingsRows.querySelectorAll('input[data-field="inputQty"]').forEach(inp => inp.value = 0);
        
        selectedResId = null;
        overrideMode = false;
        els.overrideCheckbox.checked = false;
        els.overrideField.style.display = 'none';

        renderProgress();
        updateAvatar();
        renderStats();
        renderInventory();
        updateSlotPreview();
        updateEnchantButton();
        els.levelSelect.value = currentLevel;
    }

    // === ИНИЦИАЛИЗАЦИЯ ===
    initLevelSelect();
    initSettingsTable();
    renderInventory();
    renderProgress();
    updateAvatar();
    renderStats();
    updateSlotPreview();
    updateEnchantButton();

    // === ОБРАБОТЧИКИ ===
    els.enchantBtn.addEventListener('click', doEnchant);
    
    els.levelSelect.addEventListener('change', (e) => {
        setLevel(parseInt(e.target.value));
    });
    
    els.resetBtn.addEventListener('click', resetAll);

    els.overrideCheckbox.addEventListener('change', (e) => {
        overrideMode = e.target.checked;
        els.overrideField.style.display = overrideMode ? 'flex' : 'none';
        if (overrideMode && selectedResId) {
            selectedResQty = parseInt(els.overrideQty.value) || 1;
            updateSlotPreview();
            updateEnchantButton();
            
            // Как только нажали галочку - сразу блокируем поросят
            changePig = false;
            updateAvatar();
        }
    });

    els.overrideQty.addEventListener('input', (e) => {
        selectedResQty = Math.max(1, parseInt(e.target.value) || 1);
        updateSlotPreview();
        updateEnchantButton();
    });

    // Защита от сохранения картинок
    document.addEventListener('contextmenu', function(e) {
        if (e.target.tagName === 'IMG') {
            e.preventDefault();
        }
    });
    document.addEventListener('dragstart', function(e) {
        if (e.target.tagName === 'IMG') {
            e.preventDefault();
        }
    });
})();