document.addEventListener('DOMContentLoaded', () => {
    // 1. Data Retrieval
    const rawData = localStorage.getItem('financeData_v1.1');
    if (!rawData) {
        alert('暂无数据，正在返回首页');
        window.location.href = 'index.html';
        return;
    }
    const D = JSON.parse(rawData);

    // 2. Variable Mapping (V1.1 Codes)
    const C3 = D.fixedCost;          // 固定成本（含固定人力）
    const C4 = D.classroomCount;     // 教室数量
    const C5 = D.packageHours;       // 套餐课时量
    const C6 = D.giftHours;          // 赠送课时
    const C7 = D.fullTimeCost;       // 全职基础成本
    const C8 = D.currentStudents;    // 目前学员总量
    const C9 = D.rentUnitPrice;      // 目前租金单价
    const C10 = D.weeklyHours;       // 每周上课课时
    const C11 = D.targetProfitRate / 100; // 目标利润率

    const E3 = D.teachingArea;       // 教学面积
    const E4 = D.coursePrice;        // 课单价
    const E5 = D.avgCourseFee;       // 平均课时费
    const E6 = D.commissionRate / 100; // 提成推广比例
    const E7 = D.avgClassSize;       // 平均班级配置人数
    const E8 = D.maxClassSize;       // 满班配置人数
    const E9 = D.maxWeeklyPeriods;   // 教室周课时段利用量
    const E10 = D.maxTeacherCapacity; // 教师带班最大承载量
    const E11 = D.teacherCapacity;   // 目前教师带班承载量

    // 3. Calculations
    const MonthlyFactor = 4; // weeks per month

    // C13 = E4 * C5 / (C5 + C6) -> 目前折后单价
    const C13 = (E4 * C5) / (C5 + C6);

    // E14 = (C3 + C8/E7 * C10 * 4 * E5) / (C8 * C10 * 4 * (1 - E6)) -> 目前人数下最低单价
    const totalMonthlyLessons = C8 * C10 * MonthlyFactor;
    const classCount = C8 / E7;
    const E14_nom = C3 + (classCount * C10 * MonthlyFactor * E5);
    const E14_denom = totalMonthlyLessons * (1 - E6);
    const E14 = E14_denom !== 0 ? E14_nom / E14_denom : 0;

    // E15 = (C3 + C8/E8 * C10 * 4 * E5) / (C8 * C10 * 4 * (1 - E6)) -> 满班人数配置下最低单价
    const classCountMax = C8 / E8;
    const E15_nom = C3 + (classCountMax * C10 * MonthlyFactor * E5);
    const E15 = E14_denom !== 0 ? E15_nom / E14_denom : 0;

    // E13 = IF(C13 < E14, "亚健康", "健康")
    const isHealthy = C13 >= E14;
    const E13_text = isHealthy ? "健康" : "亚健康";

    // Discounts (C16, E16) - Ensure min value 0
    const C16 = Math.max(0, ((E4 - E14) / E4) * 100);
    const E16 = Math.max(0, ((E4 - E15) / E4) * 100);

    // Gift Hours range - based on non-negative ratios
    const C16_ratio = Math.max(0, (E4 - E14) / E4);
    const E16_ratio = Math.max(0, (E4 - E15) / E4);
    const C17 = C16_ratio < 1 ? (C5 * C16_ratio) / (1 - C16_ratio) : 0;
    const E17 = E16_ratio < 1 ? (C5 * E16_ratio) / (1 - E16_ratio) : 0;

    // Break-even
    const marginPerStudent = (C10 * MonthlyFactor * C13 * (1 - E6)) - ((C10 * MonthlyFactor * E5) / E7);
    const E18 = marginPerStudent > 0 ? C3 / marginPerStudent : 0;
    const E19 = E18 * C10;
    const E20 = E19 * MonthlyFactor * C13;

    // Store intermediate values for subsequent pages
    localStorage.setItem('financeCalculations_v1.1', JSON.stringify({ C13, E20 }));

    // 4. Display & Animations
    const fmtMoney = (n) => n.toLocaleString('zh-CN', { maximumFractionDigits: 2, minimumFractionDigits: 2 });
    const fmtInt = (n) => Math.ceil(n).toLocaleString('zh-CN');

    // Health Badge Update
    const healthEl = document.getElementById('E13');
    healthEl.textContent = E13_text;
    if (isHealthy) {
        healthEl.style.background = 'rgba(0, 184, 148, 0.2)';
        healthEl.style.color = '#00b894';
    } else {
        healthEl.style.background = 'rgba(255, 118, 117, 0.2)';
        healthEl.style.color = '#ff7675';
    }

    // Animating Values
    if (typeof animateValue !== 'undefined') {
        animateValue('C13', 0, C13, 1500, 2);
        animateValue('E14', 0, E14, 1500, 2);
        animateValue('E15', 0, E15, 1500, 2);
        animateValue('C16', 0, C16, 1500, 1);
        animateValue('E16', 0, E16, 1500, 1);
        animateValue('C17', 0, C17, 1500, 1);
        animateValue('E17', 0, E17, 1500, 1);
        animateValue('E18', 0, E18, 1500, 0);
        animateValue('E19', 0, E19, 1500, 0);
        animateValue('E20', 0, E20, 1500, 2);
    }

    // 5. AI Insight Generation (V1.1 Adapted)
    const insightEl = document.getElementById('aiInsight');
    let insightMsg = '';

    // 1. Pricing Analysis
    if (C13 < E14) {
        insightMsg += `⚠️ <strong style="color:#ff7675">价格预警</strong>：当前折后单价（${fmtMoney(C13)}）低于当前班均人数下的保本单价（${fmtMoney(E14)}）。这意味着每售出一节课都在亏损。建议立即调整定价或提升班均人数。\n\n`;
    } else {
        insightMsg += `✅ <strong style="color:#00b894">定价健康</strong>：当前折后单价能够覆盖运营成本。保持当前的班均人数即可盈利。\n\n`;
    }

    // 2. Break-even Analysis
    const studentDiff = E18 - C8;
    if (studentDiff > 0) {
        insightMsg += `📈 <strong style="color:#fdcb6e">招生目标</strong>：目前学员量尚未达到盈亏平衡点（${Math.ceil(E18)}人），还需招收 <strong>${Math.ceil(studentDiff)}</strong> 名学员才能持平。建议加大招生力度。\n`;
    } else {
        insightMsg += `🎯 <strong style="color:#74b9ff">运营舒适区</strong>：当前学员量已超过盈亏平衡点，处于盈利状态。建议关注提升满班率以扩大战果。`;
    }

    if (insightEl) {
        insightEl.innerHTML = '';
        insightMsg = insightMsg.replace(/\n/g, '<br>');
        insightEl.innerHTML = insightMsg;
        insightEl.style.opacity = 0;
        setTimeout(() => {
            insightEl.style.transition = 'opacity 1s ease';
            insightEl.style.opacity = 1;
        }, 500);
    }

    // Navigation
    const backBtn = document.getElementById('backBtn');
    if (backBtn) {
        backBtn.addEventListener('click', () => window.location.href = 'index.html');
    }

    const adviceBtn = document.getElementById('adviceBtn');
    if (adviceBtn) {
        adviceBtn.addEventListener('click', () => {
            if (typeof AILoader !== 'undefined') {
                AILoader.show('strategy', () => {
                    window.location.href = 'Annual_Metric_Projection.html';
                });
            } else {
                window.location.href = 'Annual_Metric_Projection.html';
            }
        });
    }

    window.addEventListener('pageshow', () => {
        if (typeof AILoader !== 'undefined') AILoader.hide();
    });
});
