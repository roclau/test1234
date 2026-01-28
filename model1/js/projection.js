document.addEventListener('DOMContentLoaded', () => {
    // 1. Data Retrieval
    const baseData = localStorage.getItem('financeData_v1.1');
    const calcData = localStorage.getItem('financeCalculations_v1.1');

    if (!baseData || !calcData) {
        alert('暂无前序计算数据，分析失效');
        window.location.href = 'Operational_Inputs.html';
        return;
    }

    const D = JSON.parse(baseData);
    const C = JSON.parse(calcData);

    // Inputs (C-series & E-series)
    const C3 = D.fixedCost;          // 固定成本（含固定人力）
    const C5 = D.packageHours;       // 套餐课时量
    const C6 = D.giftHours;          // 赠送课时
    const C8 = D.currentStudents;    // 目前学员总量
    const C10 = D.weeklyHours;       // 每周上课课时
    const C11 = D.targetProfitRate / 100; // 目标利润率
    const E5 = D.avgCourseFee;       // 平均课时费
    const E6 = D.commissionRate / 100; // 提成推广比例
    const E7 = D.avgClassSize;       // 平均班级配置人数

    // Intermediate Analysis Results
    const C13 = C.C13; // 折后单价
    const E20 = C.E20; // 盈亏平衡点月收入

    // Common Variables
    const MonthsInYear = 12;
    const WeeklyFactor = 4;

    // --- TAB 1: Currently Operating (C57-C63, E57-E62) ---
    const C57 = C8 * C10 * WeeklyFactor * C13 * MonthsInYear; // 课消收入
    const C63 = Math.ceil((C10 * WeeklyFactor * MonthsInYear) / (C5 + C6)); // 缴费次数
    const E57 = C63 * C13 * (C5 + C6) * C8; // 营收流入
    const C58 = E57 * E6; // 提成推广
    const C59 = E5 * C10 * (C8 / E7) * WeeklyFactor * MonthsInYear; // 课时费
    const C60 = C3 * MonthsInYear; // 年度固定成本
    const C61 = C57 - C58 - C59 - C60; // 利润额
    const C62 = C57 !== 0 ? (C61 / C57) * 100 : 0; // 销售利润率
    const E58 = E57 - C58 - C59 - C60; // 资金净流入
    const E59 = E57 - C57; // 本年未消课累计额
    const E60 = Math.max(0, E59 - E58); // 实际流动负债
    const E61 = E20 * 2; // 保障运营资金
    const E62 = Math.max(0, E58 - E59 - E61); // 可供分红

    // --- TAB 2: Target Operating (C65-C71, E65-E70) ---
    // Calculate E43 and E44 based on target profit rate C11
    // E43 (Target Student count) = C3 / [C10 * 4 * (C13 * (1 - E6 - C11) - E5/E7)]
    const denominator = C10 * WeeklyFactor * (C13 * (1 - E6 - C11) - (E5 / E7));
    const E43 = denominator > 0 ? (C3 / denominator) : (C8 * 1.5); // Fallback to 1.5x current if rate unreachable
    const E44 = E43 * C10; // Total Weekly Lessons

    const C65 = E44 * WeeklyFactor * C13 * MonthsInYear; // 课消收入
    const C71 = C63; // 缴费次数 (same formula)
    const E65 = C71 * C13 * (C5 + C6) * E43; // 营收流入
    const C66 = E65 * E6; // 提成推广
    const C67 = E5 * C10 * (E43 / E7) * WeeklyFactor * MonthsInYear; // 课时费
    const C68 = C60; // 固定成本 (same)
    const C69 = C65 - C66 - C67 - C68; // 利润额
    const C70 = C65 !== 0 ? (C69 / C65) * 100 : 0; // 销售利润率
    const E66 = E65 - C66 - C67 - C68; // 资金净流入
    const E67 = E65 - C65; // 本年未消课累计额
    const E68 = Math.max(0, E67 - E66); // 实际流动负债
    const E69 = E61; // 保障运营资金 (same)
    const E70 = Math.max(0, E66 - E67 - E69); // 可供分红

    // 3. UI Display with Animation
    const animateAll = () => {
        // Current
        animateValue('C57', 0, C57, 1000, 0);
        animateValue('C58', 0, C58, 1000, 0);
        animateValue('C59', 0, C59, 1000, 0);
        animateValue('C60', 0, C60, 1000, 0);
        animateValue('C61', 0, C61, 1000, 0);
        animateValue('C62', 0, C62, 1000, 1);
        animateValue('C63', 0, C63, 1000, 0);
        animateValue('E57', 0, E57, 1000, 0);
        animateValue('E58', 0, E58, 1000, 0);
        animateValue('E59', 0, E59, 1000, 0);
        animateValue('E60', 0, E60, 1000, 0);
        animateValue('E61', 0, E61, 1000, 0);
        animateValue('E62', 0, E62, 1000, 0);

        // Target
        animateValue('C65', 0, C65, 1000, 0);
        animateValue('C66', 0, C66, 1000, 0);
        animateValue('C67', 0, C67, 1000, 0);
        animateValue('C68', 0, C68, 1000, 0);
        animateValue('C69', 0, C69, 1000, 0);
        animateValue('C70', 0, C70, 1000, 1);
        animateValue('C71', 0, C71, 1000, 0);
        animateValue('E65', 0, E65, 1000, 0);
        animateValue('E66', 0, E66, 1000, 0);
        animateValue('E67', 0, E67, 1000, 0);
        animateValue('E68', 0, E68, 1000, 0);
        animateValue('E69', 0, E69, 1000, 0);
        animateValue('E70', 0, E70, 1000, 0);
    };

    animateAll();

    // 4. Tab Switching Logic
    const tabs = document.querySelectorAll('.tab-item');
    const indicator = document.querySelector('.tab-indicator');
    const panes = document.querySelectorAll('.tab-pane');

    tabs.forEach((tab, index) => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            panes.forEach(p => p.classList.remove('active'));

            tab.classList.add('active');
            panes[index].classList.add('active');

            // Move indicator
            const offset = tab.offsetLeft;
            const width = tab.offsetWidth;
            indicator.style.left = `${offset}px`;
            indicator.style.width = `${width}px`;

            // Update AI Insight for the current tab
            updateInsight(tab.dataset.tab);
        });
    });

    // Initialize indicator position
    setTimeout(() => {
        const activeTab = document.querySelector('.tab-item.active');
        indicator.style.left = `${activeTab.offsetLeft}px`;
        indicator.style.width = `${activeTab.offsetWidth}px`;
    }, 100);

    const updateInsight = (tabName) => {
        const insightEl = document.getElementById('projectionInsight');
        let message = '';
        if (tabName === 'current') {
            message = `📊 <strong>目前经营画像</strong>：目前生量下年度利润约为 <strong>${Math.round(C61).toLocaleString()}元</strong>，利润率 ${C62.toFixed(1)}%。`;
            if (E62 > 0) message += ` 预计年底可分红 <strong>${Math.round(E62).toLocaleString()}元</strong>。`;
            if (E60 > 0) message += ` <br>🚩 请注意，当前现金流难以覆盖未消课负债，缺口 ${Math.round(E60).toLocaleString()}元。`;
        } else {
            message = `🎯 <strong>目标经营规划</strong>：为达成 ${Math.round(C11 * 100)}% 利润率，需将存量学生提升至 <strong>${Math.ceil(E43)}人</strong>。此时年度营收将达到 <strong>${Math.round(E65).toLocaleString()}元</strong>，可分红 <strong>${Math.round(E70).toLocaleString()}元</strong>。`;
        }
        insightEl.innerHTML = message;
    };

    updateInsight('current');

    // Navigation
    const backBtn = document.getElementById('backBtn');
    if (backBtn) {
        backBtn.addEventListener('click', () => window.history.back());
    }

    const optimizeBtn = document.getElementById('optimizeBtn');
    if (optimizeBtn) {
        optimizeBtn.addEventListener('click', () => {
            if (typeof AILoader !== 'undefined') {
                AILoader.show('strategy', () => {
                    window.location.href = 'Efficiency_Optimization.html';
                });
            } else {
                window.location.href = 'Efficiency_Optimization.html';
            }
        });
    }

    window.addEventListener('pageshow', () => {
        if (typeof AILoader !== 'undefined') AILoader.hide();
    });
});
