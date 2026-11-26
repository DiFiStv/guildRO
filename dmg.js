(function () {
    const $ = (id) => document.getElementById(id);

    const els = {
        weaponType: $('weaponType'),
        atk: $('atk'),
        penetration: $('penetration'),
        finalPdmgBonus: $('finalPdmgBonus'),
        critBonus: $('critBonus'),
        raceBonus: $('raceBonus'),
        sizeBonus: $('sizeBonus'),
        elementBonus: $('elementBonus'),
        passiveBonus: $('passiveBonus'),
        pvpToggle: $('pvpToggle'),
        pvpField: $('pvpField'),
        pvpDmgBonus: $('pvpDmgBonus'),
        
        targetSize: $('targetSize'),
        targetDef: $('targetDef'),
        targetCritRed: $('targetCritRed'),
        targetReduction: $('targetReduction'),
        
        targetReductionValue: $('targetReductionValue'),
        whiteDamage: $('whiteDamage'),
        critDamage: $('critDamage'),
        pvpNote: $('pvpNote')
    };

    const num = (el) => {
        const v = parseFloat(el.value);
        return isNaN(v) ? 0 : v;
    };

    const fmt = (x) => {
        if (!isFinite(x)) return '0';
        return Math.round(x).toLocaleString('ru-RU');
    };

    // Таблица модификаторов оружия по размеру цели (в процентах)
    const weaponSizeTable = {
        none:            { Large: 50,  Medium: 50,  Small: 50  },
        dagger:          { Large: 50,  Medium: 75,  Small: 100 },
        katar:           { Large: 75,  Medium: 100, Small: 75  },
        sword_1h:        { Large: 75,  Medium: 100, Small: 75  }, // Исправлено по скрину (одноручный меч: 75 / 100 / 75)
        sword_2h:        { Large: 100, Medium: 75,  Small: 75  },
        spear_2h:        { Large: 100, Medium: 75,  Small: 75  },
        axe_1h:          { Large: 100, Medium: 75,  Small: 75  }, // На скрине одноручный топор 100/75/75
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
        const atk = num(els.atk);
        const penetration = num(els.penetration);
        const targetDef = num(els.targetDef);
        const finalPdmgBonus = num(els.finalPdmgBonus);
        const critBonus = num(els.critBonus);
        const raceBonus = num(els.raceBonus);
        const sizeBonus = num(els.sizeBonus);
        const elementBonus = num(els.elementBonus);
        const passiveBonus = num(els.passiveBonus);
        const targetReduction = num(els.targetReduction);
        const targetCritRed = num(els.targetCritRed);
        
        const isPvp = els.pvpToggle.checked;
        const pvpDmgBonus = isPvp ? num(els.pvpDmgBonus) : 0;

        // UI обновления
        els.pvpField.classList.toggle('visible', isPvp);
        els.pvpNote.style.display = isPvp ? 'block' : 'none';
        els.targetReductionValue.textContent = targetReduction.toFixed(1);

        // 1. Множитель размера оружия
        const weapon = els.weaponType.value;
        const size = els.targetSize.value;
        const sizeModifier = weaponSizeTable[weapon][size] || 100; // в процентах

        // 2. Пробой vs Защита (по формуле Turn Guild с капом 150%)
        let penDiff = penetration - targetDef;
        if (penDiff > 150) {
            penDiff = penDiff * 2 - 150; // Излишек удваивается, минус 150%
        }
        const penFactor = (100 + penDiff) / 100;

        // 3. Остальные бонусы
        const finalPdmgFactor = (100 + finalPdmgBonus) / 100;
        const raceFactor = (100 + raceBonus) / 100;
        // Урон по размеру (%) - это Size Counter из оригинала
        const sizeBonusFactor = (100 + sizeBonus) / 100;
        const elementFactor = (100 + elementBonus) / 100;
        const passiveFactor = (100 + passiveBonus) / 100;
        const targetFactor = (100 - targetReduction) / 100;

        // Белый урон
        // ATK * PenFactor * WeaponSize * PDMG * Race * SizeBonus * Element * Passive * TargetReduction
        let white = atk * penFactor * (sizeModifier / 100) * finalPdmgFactor * raceFactor * sizeBonusFactor * elementFactor * passiveFactor * targetFactor;

        // Крит урон
        // Крит игнорирует защиту (Penetration/Defense)!
        // Вместо этого используется (CritBonus - TargetCritRed).
        const critFactor = (critBonus - targetCritRed) / 100;
        let crit = atk * critFactor * (sizeModifier / 100) * finalPdmgFactor * raceFactor * sizeBonusFactor * elementFactor * passiveFactor * targetFactor;

        // PVP: используем формулу Turn Guild ((24 * base)^0.6 * pvpFactor)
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