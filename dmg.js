(function () {
    const $ = (id) => document.getElementById(id);

    const els = {
        weaponType: $('weaponType'),
        atk: $('atk'),
        ppen: $('ppen'),
        finalPdmgBonus: $('finalPdmgBonus'),
        elementalCounter: $('elementalCounter'),
        elementEnhance: $('elementEnhance'),
        attributeDmg: $('attributeDmg'),
        passiveBonus: $('passiveBonus'),
        raceBonus: $('raceBonus'),
        sizeBonus: $('sizeBonus'),
        critBonus: $('critBonus'),
        pvpToggle: $('pvpToggle'),
        pvpField: $('pvpField'),
        pvpDmgBonus: $('pvpDmgBonus'),
        
        targetSize: $('targetSize'),
        targetDef: $('targetDef'),
        targetFinalPdmgRed: $('targetFinalPdmgRed'),
        targetElementRed: $('targetElementRed'),
        targetRaceRed: $('targetRaceRed'),
        targetSizeRed: $('targetSizeRed'),
        targetCritRed: $('targetCritRed'),
        targetFinalDmgRed: $('targetFinalDmgRed'),
        targetReduction: $('targetReduction'),
        
        targetReductionValue: $('targetReductionValue'),
        whiteDamage: $('whiteDamage'),
        critDamage: $('critDamage')
    };

    const num = (el) => {
        const v = parseFloat(el.value);
        return isNaN(v) ? 0 : v;
    };

    const fmt = (x) => {
        if (!isFinite(x)) return '0';
        return Math.round(x).toLocaleString('ru-RU');
    };

    // Таблица размеров оружия из вашего скриншота
    const weaponSizeTable = {
        none:            { Large: 50,  Medium: 50,  Small: 50  },
        dagger:          { Large: 50,  Medium: 75,  Small: 100 },
        katar:           { Large: 75,  Medium: 100, Small: 75  },
        sword_1h:        { Large: 75,  Medium: 100, Small: 75  },
        sword_2h:        { Large: 100, Medium: 75,  Small: 75  },
        spear_2h:        { Large: 100, Medium: 75,  Small: 75  },
        spear_1h:        { Large: 75,  Medium: 75,  Small: 100 },
        axe_1h:          { Large: 100, Medium: 75,  Small: 75  },
        axe_2h:          { Large: 100, Medium: 75,  Small: 75  },
        mace:            { Large: 100, Medium: 100, Small: 75  },
        knuckle_light:   { Large: 75,  Medium: 75,  Small: 100 },
        knuckle_heavy:   { Large: 100, Medium: 75,  Small: 75  },
        book:            { Large: 100, Medium: 100, Small: 100 },
        staff_1h:        { Large: 100, Medium: 100, Small: 100 },
        staff_2h:        { Large: 100, Medium: 100, Small: 100 },
        bow:             { Large: 75,  Medium: 100, Small: 100 },
        instrument:      { Large: 75,  Medium: 100, Small: 75  },
        whip:            { Large: 75,  Medium: 100, Small: 75  }
    };

    function calculate() {
        // Значения персонажа
        const atk = num(els.atk);
        const ppen = num(els.ppen);
        const finalPdmgBonus = num(els.finalPdmgBonus);
        const elementalCounter = num(els.elementalCounter);
        const elementEnhance = num(els.elementEnhance);
        const attributeDmg = num(els.attributeDmg);
        const passiveBonus = num(els.passiveBonus);
        const raceBonus = num(els.raceBonus);
        const sizeBonus = num(els.sizeBonus);
        const critBonus = num(els.critBonus);
        
        const isPvp = els.pvpToggle.checked;
        const pvpDmgBonus = isPvp ? num(els.pvpDmgBonus) : 0;

        // Значения цели
        const targetDef = num(els.targetDef);
        const targetFinalPdmgRed = num(els.targetFinalPdmgRed);
        const targetElementRed = num(els.targetElementRed);
        const targetRaceRed = num(els.targetRaceRed);
        const targetSizeRed = num(els.targetSizeRed);
        const targetCritRed = num(els.targetCritRed);
        let targetFinalDmgRed = num(els.targetFinalDmgRed);
        const targetReductionSlider = num(els.targetReduction);

        // Складываем общее снижение урона из поля и ползунка
        targetFinalDmgRed += targetReductionSlider;

        // UI обновления
        els.pvpField.classList.toggle('visible', isPvp);
        els.targetReductionValue.textContent = targetReductionSlider.toFixed(1);

        // 1. Множитель размера оружия (Weapon's Size Modifier)
        const weapon = els.weaponType.value;
        const size = els.targetSize.value;
        const weaponSizeModifier = weaponSizeTable[weapon][size] || 100;

        // 2. Пробой vs Защита (с капом 150%)
        let penDiff = ppen - targetDef;
        if (penDiff > 150) {
            penDiff = penDiff * 2 - 150;
        }
        const penFactor = (100 + penDiff) / 100;

        // 3. Факторы (скобки из формулы)
        const pDmgFactor = (100 + finalPdmgBonus - targetFinalPdmgRed) / 100;
        const elementCounterFactor = (elementalCounter + elementEnhance) / 100;
        const bonusElementFactor = (100 + attributeDmg - targetElementRed) / 100;
        const passiveFactor = (100 + passiveBonus) / 100;
        const raceFactor = (100 + raceBonus - targetRaceRed) / 100;
        const sizeFactor = (weaponSizeModifier + sizeBonus - targetSizeRed) / 100;
        const finalDmgFactor = (100 - targetFinalDmgRed) / 100;

        // --- БЕЛЫЙ УРОН ---
        let white = atk * penFactor * pDmgFactor * elementCounterFactor * bonusElementFactor * passiveFactor * raceFactor * sizeFactor * finalDmgFactor;

        // --- КРИТ УРОН ---
        // Важно: Крит игнорирует penFactor (P.DEF), но использует (Crit DMG Bonus - Target's Crit DMG Reduction)
        const critFactor = (critBonus - targetCritRed) / 100;
        let crit = atk * critFactor * pDmgFactor * elementCounterFactor * bonusElementFactor * passiveFactor * raceFactor * sizeFactor * finalDmgFactor;

        // --- PVP ---
        if (isPvp) {
            const pvpFactor = (100 + pvpDmgBonus) / 100;
            white = Math.pow(24 * Math.max(white, 0), 0.6) * pvpFactor;
            crit = Math.pow(24 * Math.max(crit, 0), 0.6) * pvpFactor;
        }

        white = Math.max(0, white);
        crit = Math.max(0, crit);

        els.whiteDamage.textContent = fmt(white);
        els.critDamage.textContent = fmt(crit);
    }

    // Слушатели
    const inputs = document.querySelectorAll('input, select');
    inputs.forEach(el => {
        el.addEventListener('input', calculate);
        el.addEventListener('change', calculate);
    });

    // Стартовый расчёт
    calculate();
})();