document.addEventListener('DOMContentLoaded', () => {
    // 1. Data Retrieval
    const rawData = localStorage.getItem('financeData_v1.1');
    if (!rawData) {
        alert('暂无数据，正在返回首页');
        window.location.href = 'Operational_Inputs.html';
        return;
    }
    const D = JSON.parse(rawData);

    // 2. Variable Mapping
    const C3 = D.fixedCost;          // 固定成本（含固定人力）
    const C4 = D.classroomCount;     // 教室数量
    const C7 = D.fullTimeCost;       // 全职基础成本
    const C8 = D.currentStudents;    // 目前学员总量
    const C9 = D.rentUnitPrice;      // 目前租金单价
    const C10 = D.weeklyHours;       // 每周上课课时
    const C11 = (D.targetProfitRate || 0) / 100; // 目标利润率
    const E3 = D.teachingArea;       // 教学面积
    const E5 = D.avgCourseFee;       // 平均课时费
    const E7 = D.avgClassSize;       // 平均班级配置人数
    const E8 = D.maxClassSize;       // 满班配置人数
    const E9 = D.maxWeeklyPeriods;   // 教室周课时段利用量
    const E10 = D.maxTeacherCapacity; // 教师带班最大承载量
    const E11 = D.teacherCapacity;   // 目前教师带班承载量

    // Calculated values from previous Analysis page
    const calcData = localStorage.getItem('financeCalculations_v1.1');
    const C = calcData ? JSON.parse(calcData) : {};
    const C13 = C.C13 || 0;          // 折后单价

    const E6 = (D.commissionRate || 0) / 100; // 提成比例
    const WeeklyFactor = 4;

    // Helpers
    const fmtMoney = (n) => {
        const s = Math.abs(n).toLocaleString('zh-CN', { maximumFractionDigits: 0 });
        return n >= 0 ? `+${s}` : `-${s}`;
    };

    const setElem = (id, val, unit = '', isMoney = false) => {
        const el = document.getElementById(id);
        if (!el) return;

        if (typeof animateValueWithFormatter !== 'undefined') {
            const formatter = (n) => {
                if (isMoney) return fmtMoney(n) + unit;
                return (n > 0 ? "+" : "") + Math.round(n) + unit;
            };
            animateValueWithFormatter(id, 0, val, 1500, formatter);
        } else {
            el.textContent = Math.round(val).toLocaleString() + unit;
        }
    };

    // 3. Calculations

    // --- TAB 1: Current Operating Optimization ---
    const E21 = (E11 < E10) ? (E10 - E11) : 0;
    const E22 = Math.round((C8 / E7 / E10) - (C8 / E7 / E11));
    const E23 = E22 * C7;
    const E24 = -E23 * 12;

    const E25 = Math.round((C8 / E7 / E9) - C4);
    const E26 = C4 !== 0 ? (E25 * E3 / C4) : 0;
    const E27 = E26 * C9;
    const E28 = -E27 * 12;

    const E29 = Math.round((C8 / E8 / E10) - (C8 / E7 / E10));
    const E30 = E29 * C7;
    const E31 = Math.round((C8 / E8 / E9) - C4 - E25);
    const E32 = E31 * (C4 !== 0 ? (E3 / C4) : 0) * C9;
    const E33 = -(E30 + E32) * 12;

    const E34 = E8 - E7;
    const E35 = (C8 / E8) - (C8 / E7);
    const E36 = -E35 * C10 * WeeklyFactor * E5 * 12;

    const E37 = (C13 * C8 * (1 - E6)) - ((C8 / E7) * E5);
    const E38 = (C10 * WeeklyFactor * C13 * 12 * (1 - E6)) - (C10 * WeeklyFactor * E5 / E7 * 12);

    const E48 = C10 * WeeklyFactor * 12;
    const E49 = E48 / 2;
    const D50 = (E48 - (C10 * WeeklyFactor)) / 2;

    // --- TAB 2: Expansion Goals ---
    const E39 = E8 - E7;
    const E40 = E11 * E39 * C4 * C10 * WeeklyFactor * (1 - E6);

    // E42 (需增加生量) = C7 / (C10*4*C13*(1-E6) - (C10*4*E5)/E7)
    const e42_denom = (C10 * WeeklyFactor * C13 * (1 - E6)) - ((C10 * WeeklyFactor * E5) / E7);
    const E42 = e42_denom > 0 ? (C7 / e42_denom) : 0;
    const E41 = E42 * C10 * WeeklyFactor * C13;

    // E43 (目标利润率生量) = C3 / (C10*4*C13*(1-E6) - C10*4*C13*C11 - (C10*4*E5)/E7)
    const e43_denom = (C10 * WeeklyFactor * C13 * (1 - E6)) - (C10 * WeeklyFactor * C13 * C11) - ((C10 * WeeklyFactor * E5) / E7);
    const E43 = e43_denom > 0 ? (C3 / e43_denom) : 0;
    const E44 = E43 * C10;
    const E45 = E44 * WeeklyFactor * C13;

    // 4. Update UI
    const updateAllUI = () => {
        // Tab 1
        setElem('E21', E21, '个');
        setElem('E22', E22, '人');
        setElem('E23', E23, '元');
        setElem('E24', E24, '元', true);
        setElem('E25', E25, '间');
        setElem('E26', E26, 'm²');
        setElem('E27', E27, '元');
        setElem('E28', E28, '元', true);
        setElem('E29', E29, '人');
        setElem('E30', E30, '元');
        setElem('E31', E31, '间');
        setElem('E32', E32, '元');
        setElem('E33', E33, '元', true);
        setElem('E34', E34, '人');
        setElem('E35', E35, '个');
        setElem('E36', E36, '元', true);
        setElem('E37', E37, '元', true);
        setElem('E38', E38, '元', true);
        setElem('E48', E48, '节');
        setElem('E49', E49, '节');
        setElem('D50', D50, '节');

        // Tab 2
        setElem('E39', E39, '人');
        setElem('E40', E40, '元', true);
        setElem('E42', E42, '人');
        setElem('E41', E41, '元', true);
        setElem('E43', E43, '人');
        setElem('E44', E44, '节');
        setElem('E45', E45, '元', true);
    };

    updateAllUI();

    // 5. Tab Switching
    const tabs = document.querySelectorAll('.tab-item');
    const indicator = document.querySelector('.tab-indicator');
    const panes = document.querySelectorAll('.tab-pane');

    tabs.forEach((tab, index) => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            panes.forEach(p => p.classList.remove('active'));
            tab.classList.add('active');
            panes[index].classList.add('active');

            indicator.style.left = `${tab.offsetLeft}px`;
            indicator.style.width = `${tab.offsetWidth}px`;

            updateAIInsight(tab.dataset.tab);
        });
    });

    // Init indicator
    setTimeout(() => {
        const activeTab = document.querySelector('.tab-item.active');
        indicator.style.left = `${activeTab.offsetLeft}px`;
        indicator.style.width = `${activeTab.offsetWidth}px`;
    }, 100);

    const updateAIInsight = (tabName) => {
        const el = document.getElementById('strategyInsight');
        if (!el) return;

        let msg = "";
        if (tabName === 'current') {
            let totalPotential = E24 + E28 + E33 + E36;
            msg = `✨ <strong>目前潜力</strong>：通过内部效率优化，每年预计可释放净利润 <strong>${Math.abs(totalPotential).toLocaleString()}元</strong>。无需增加生量即可显著提升业绩。`;
        } else {
            msg = `📈 <strong>扩容目标</strong>：若要达成目标利润率 ${Math.round(C11 * 100)}%，建议生量规模应锁定在 <strong>${Math.ceil(E43)}人</strong> 左右。每新增一名全职教师，需增加 <strong>${Math.ceil(E42)}名</strong> 学员以抵消人力成本增量。`;
        }
        el.innerHTML = msg;
    };

    updateAIInsight('current');

    // 6. Navigation & Events
    const backBtn = document.getElementById('backBtn');
    if (backBtn) {
        backBtn.addEventListener('click', () => window.history.back());
    }
    const startOverBtn = document.getElementById('startOverBtn');
    if (startOverBtn) {
        startOverBtn.addEventListener('click', () => window.location.href = 'index.html');
    }
    window.addEventListener('pageshow', () => {
        if (typeof AILoader !== 'undefined') AILoader.hide();
    });
});
