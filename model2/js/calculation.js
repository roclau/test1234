/**
 * 经营基础数据计算引擎
 */
const CalculationEngine = {
    calculateBaseMetrics: function () {
        const params = JSON.parse(localStorage.getItem('model2_operating_params') || '{}');
        const rows = window.Model2RawData || [];

        // C15: 目前学员总量 = SUM(H14:H25)
        const C15 = rows.reduce((sum, row) => sum + (row['人数'] || 0), 0);

        // E15: 班级数量 = UNIQUE(班名)
        const uniqueClasses = new Set(rows.map(row => row['班名']));
        const E15 = uniqueClasses.size;

        // C16: 平均班配人数 = ROUNDUP(C15/E15, 0)
        const C16 = Math.ceil(C15 / E15);

        // E16: 标准套餐课时量 = ROUNDDOWN(AVERAGE(N14:N25), 0)
        const E16 = Math.floor(rows.reduce((sum, row) => sum + (row['套餐课时量'] || 0), 0) / rows.length);

        // C17: 学员周课时量 = ROUNDDOWN(AVERAGE(P14:P25), 0)
        const C17 = Math.floor(rows.reduce((sum, row) => sum + (row['标准周课时量/人'] || 0), 0) / rows.length);

        // E17: 平均赠送课时 = ROUNDUP(AVERAGE(O14:O25), 0)
        const E17 = Math.ceil(rows.reduce((sum, row) => sum + (row['赠送课时'] || 0), 0) / rows.length);

        // C18: 全职教师数量 = UNIQUE(固定教师)
        const uniqueTeachers = new Set(rows.map(row => row['固定教师']));
        const C18 = uniqueTeachers.size;

        // E18: 平均折后课单价 = ROUNDUP(AVERAGE(R14:R25), 0)
        const E18 = Math.ceil(rows.reduce((sum, row) => sum + (row['折后课单价'] || 0), 0) / rows.length);

        // C19: 教师平均带班量 = ROUNDUP(E15/C18, 0)
        const C19 = Math.ceil(E15 / C18);

        // E19: 教室数量 = UNIQUE(教室)
        const uniqueRooms = new Set(rows.map(row => row['教室']));
        const E19 = uniqueRooms.size;

        // C8: 提成推广比例 (from params)
        const C8 = (params.C8 || 0) / 100;
        // C7: 平均课时费 (from params)
        const C7 = params.C7 || 0;
        // C12: 平均月固定成本 (from params)
        const C12 = params.C12 || 0;

        // C21: 目前标准月收入 = E18*C15*C17*4
        const C21 = E18 * C15 * C17 * 4;

        // C20: 目前标准月利润 = E18*C15*C17*4*(1-C8)-E15*C17*4*C7-C12
        // 注：利润公式 = 总收入 * (1 - 提成比) - 总课酬成本 - 固定成本
        // 总收入 = C21
        // 总课酬成本 = 班级数 * 每班周课时 * 4 * 每节课酬
        const costTeacher = E15 * C17 * 4 * C7;
        const C20 = C21 * (1 - C8) - costTeacher - C12;

        // E20: 教室周课时段最大量 = UNIQUE(上课时段)
        const uniqueTimeSlots = new Set(rows.map(row => row['上课时段']));
        const E20 = uniqueTimeSlots.size;

        // E21: 项目利润率（标准测算） = C20/C21
        const E21 = C21 !== 0 ? (C20 / C21) : 0;

        return { C15, E15, C16, E16, C17, E17, C18, E18, C19, E19, C20, E20, C21, E21 };
    },

    calculateDiagnosisMetrics: function () {
        const base = this.calculateBaseMetrics();
        const params = JSON.parse(localStorage.getItem('model2_operating_params') || '{}');

        // Input variables
        const C7 = params.C7 || 0;
        const C8 = (params.C8 || 0) / 100;
        const C9 = (params.C9 || 0) / 100;
        const C12 = params.C12 || 0;

        // Base metrics needed
        const { C15, E15, C17, E18, E21 } = base;

        // C25: 目前人数下最低单价 = (C12+E15*C17*4*C7)/(C15*C17*4*(1-C8))
        const C25 = (C12 + E15 * C17 * 4 * C7) / (C15 * C17 * 4 * (1 - C8));

        // C26: 盈亏平衡点学员总量 = ROUNDUP((C12+E15*C17*4*C7)/(C17*4*E18*(1-C8)),0)
        const C26 = Math.ceil((C12 + E15 * C17 * 4 * C7) / (C17 * 4 * E18 * (1 - C8)));

        // C27: 最低班级出勤人数 = ROUNDUP(C26/E15,0)
        const C27 = Math.ceil(C26 / E15);

        // C28: 盈亏平衡点周总课消量 = C26*C17
        const C28 = C26 * C17;

        // C29: 盈亏平衡点月收入 = C28*4*E18
        const C29 = C28 * 4 * E18;

        // C30: 目前经营状态诊断 = IF(C26<C15,"健康","亚健康")
        const C30 = C26 < C15 ? "健康" : "亚健康";

        // C31: 目标利润率生量 = ROUNDUP((C12+E15*C17*4*C7)/(C17*4*E18*(1-C8-C9)),0)
        // Note: protect against division by zero if (1-C8-C9) <= 0
        let C31 = 0;
        const denominator = (1 - C8 - C9);
        if (denominator > 0) {
            C31 = Math.ceil((C12 + E15 * C17 * 4 * C7) / (C17 * 4 * E18 * denominator));
        } else {
            C31 = Infinity; // Or some high error indicator
        }

        // C32: 目标利润率月收入 = C31*4*E18*C17
        const C32 = C31 * 4 * E18 * C17;

        // C33: 目标利润率月利润 = C31*C17*4*E18*(1-C8)-E15*C17*4*C7-C12
        const C33 = C31 * C17 * 4 * E18 * (1 - C8) - E15 * C17 * 4 * C7 - C12;

        // C34: 本年是否达到目标利润率 = IF(E21<C9,"否","是")
        const C34 = E21 < (params.C9 / 100) ? "否" : "是";

        return { C25, C26, C27, C28, C29, C30, C31, C32, C33, C34 };
    },

    /**
     * 计算招生扩张目标及收益
     */
    calculateEnrollmentExpansion: function () {
        const rows = window.Model2RawData || [];
        const params = JSON.parse(localStorage.getItem('model2_operating_params') || '{}');
        const base = this.calculateBaseMetrics();

        const C6 = params.C6 || 0; // 满班配置人数
        const C8 = (params.C8 || 0) / 100; // 提成比例
        const C17 = base.C17; // 学员周课时量
        const E18 = base.E18; // 平均折后课单价

        let totalPotentialStudents = 0;
        const classDetails = rows.map(row => {
            const currentStudents = row['人数'] || 0;
            const canAdd = Math.max(0, C6 - currentStudents);
            totalPotentialStudents += canAdd;
            return {
                className: row['班名'],
                current: currentStudents,
                capacity: C6,
                canAdd: canAdd
            };
        });

        // E39: 可增加的收益额/月 = 总增加人数 * 周课时 * 4 * 折后单价 * (1 - 提成比)
        const totalPotentialRevenue = totalPotentialStudents * C17 * 4 * E18 * (1 - C8);

        return {
            classDetails,
            totalPotentialStudents,
            totalPotentialRevenue
        };
    },

    /**
     * 计算班级优化（并班减项）
     */
    calculateClassOptimization: function () {
        const rows = window.Model2RawData || [];
        const params = JSON.parse(localStorage.getItem('model2_operating_params') || '{}');
        const base = this.calculateBaseMetrics();

        const C6 = params.C6 || 0; // 满班配置人数
        const C7 = params.C7 || 0; // 平均课时费
        const C17 = base.C17;      // 学员周课时量

        const phases = ["少儿4-5岁", "少儿6-7岁", "少儿8-9岁", "少儿10-11岁", "少儿12-14岁"];

        const phaseData = phases.map(phase => {
            const phaseRows = rows.filter(r => r['阶段'] === phase);
            const currentClasses = phaseRows.length;
            const totalStudents = phaseRows.reduce((sum, r) => sum + (r['人数'] || 0), 0);

            // 优化后班级数 = ROUNDUP(总人数 / 满班配置, 0)
            const optimizedClasses = currentClasses > 0 ? Math.ceil(totalStudents / C6) : 0;
            const reducibleCount = Math.max(0, currentClasses - optimizedClasses);

            return {
                phase,
                currentClasses,
                totalStudents,
                reducibleCount
            };
        });

        const totalReducible = phaseData.reduce((sum, p) => sum + p.reducibleCount, 0);

        // E46: 可增加的收益额/月 (本质是节省的课酬成本) = 减少班级数 * 4周 * 周课时 * 课时费
        const monthlySavings = totalReducible * 4 * C17 * C7;

        return {
            phaseData,
            totalReducible,
            monthlySavings
        };
    },

    /**
     * 计算人力成本优化
     */
    calculateHROptimization: function () {
        const params = JSON.parse(localStorage.getItem('model2_operating_params') || '{}');
        const base = this.calculateBaseMetrics();

        const C10 = params.C10 || 0; // 核心带班量
        const C11 = params.C11 || 0; // 平均薪酬
        const C7 = params.C7 || 0;   // 平均课酬
        const C8 = (params.C8 || 0) / 100; // 提成比例

        const E15 = base.E15; // 班级数量
        const C19 = base.C19; // 教师平均带班量
        const C17 = base.C17; // 学员周课时量
        const E18 = base.E18; // 平均折后课单价
        const C16 = base.C16; // 平均班配人数

        // E48: 教师平均带班量增加 = C10 - C19
        const E48 = C10 - C19;

        // E49: 可减少的全职教师数量 = ROUNDDOWN(E15/C19 - E15/C10, 0)
        // 注意：E15/C19 其实就是当前教师数。此处公式表达的是优化空间。
        const E49 = Math.floor((E15 / C19) - (E15 / C10));

        // E50: 可减少的全职固定成本/月 = E49 * C11
        const E50 = Math.max(0, E49 * C11);

        // 每超员1名全职教师的负担分析
        // E52: 需增加生量 = C11 / (C17*4*E18*(1-C8) - C17*4*C7/C16)
        // 分母含义：单个学员带来的毛利 - 单个学员分摊的课酬成本
        const denominator = (C17 * 4 * E18 * (1 - C8)) - (C17 * 4 * C7 / C16);
        const E52 = denominator > 0 ? (C11 / denominator) : 0;

        // E53: 需增加收入/月 = E52 * C17 * 4 * E18
        const E53 = E52 * C17 * 4 * E18;

        return { E48, E49, E50, E52, E53 };
    },

    /**
     * 计算补课及出勤优化
     */
    calculateMakeUpOptimization: function () {
        const rows = window.Model2RawData || [];
        const params = JSON.parse(localStorage.getItem('model2_operating_params') || '{}');
        const base = this.calculateBaseMetrics();

        const C17 = base.C17; // 学员周课时量
        const C7 = params.C7 || 0; // 平均课时费
        const C15 = base.C15; // 目前学员总量
        const E18 = base.E18; // 平均折后课单价
        const C8 = (params.C8 || 0) / 100; // 提成比例
        const E15 = base.E15; // 班级数量

        // E57: 补课次数合计 = SUM(补课课程数)
        const E57 = rows.reduce((sum, row) => sum + (row['补课课程数'] || 0), 0);

        // E58: 加强统一出勤可减少的成本 = E57 * C17 * C7
        // 注：假设补课是由于非统一出勤造成的成本冗余
        const E58 = E57 * C17 * C7;

        // E60: 周课时量每增加1节，利润增加 = C15 * E18 * (1 - C8) - E15 * C7
        // 逻辑：全员增课收入(扣提成) - 全员增课所需支付的老师课酬
        const E60 = (C15 * E18 * (1 - C8)) - (E15 * C7);

        return { E57, E58, E60 };
    },

    /**
     * 计算空间及课时段利用率优化
     */
    calculateSpaceOptimization: function () {
        const params = JSON.parse(localStorage.getItem('model2_operating_params') || '{}');
        const base = this.calculateBaseMetrics();
        const classOpt = this.calculateClassOptimization();

        const E20 = base.E20; // 教室周课时段总量
        const E19 = base.E19; // 教室数量
        const E15 = base.E15; // 班级数量
        const C6 = params.C6 || 0; // 满班配置人数
        const C17 = base.C17; // 学员周课时量
        const E18 = base.E18; // 平均折后课单价
        const C8 = (params.C8 || 0) / 100; // 提成比例
        const C7 = params.C7 || 0; // 平均课时费
        const E45 = classOpt.totalReducible; // 班级合并可减少量

        const C4 = params.C4 || 0; // 总教学面积
        const C5 = params.C5 || 0; // 租金单价

        // E62: 目前空置的课时段 = E20 * E19 - E15
        const E62 = E20 * E19 - E15;

        // E63: 可增加的招生目标 = E62 * C6
        const E63 = E62 * C6;

        // E64: 可增加的收益额/月 = E63*C17*4*E18*(1-C8) - E62*C17*4*C7
        const E64 = (E63 * C17 * 4 * E18 * (1 - C8)) - (E62 * C17 * 4 * C7);

        // E65: 现有班配人数下教室数量减少 = ROUND(E19-((E15-E45)/E20),0)
        const E65 = Math.round(E19 - ((E15 - E45) / E20));

        // E66: 教学面积可减少 = E65 * C4 / E19
        const E66 = E19 > 0 ? (E65 * C4 / E19) : 0;

        // E67: 场地成本可减少/月 = E66 * C5
        const E67 = E66 * C5;

        return { E62, E63, E64, E65, E66, E67 };
    },

    /**
     * 计算新产品（如成人空中蹦极）推演
     */
    calculateNewProductSimulation: function () {
        const params = JSON.parse(localStorage.getItem('model2_operating_params') || '{}');
        const base = this.calculateBaseMetrics();

        const C8 = (params.C8 || 0) / 100;
        const C4 = params.C4 || 0;
        const E19 = base.E19;

        const E70 = 120; // 课单价
        const E71 = 2 * 7; // 月课时量
        const E72 = 100; // 课时费
        const E74 = 10; // 人均面积（平米）

        // E75: 班配人数 = ROUNDDOWN(C4/E19/E74, 0)
        const E75 = E19 > 0 ? Math.floor((C4 / E19) / E74) : 0;

        // E73: 材料成本 = 300 * E75
        const E73 = 300 * E75;

        // E76: 净收益增加/班/年 = (E70*E71*E75*(1-C8)-E71*E72)*12 - E73
        const E76 = ((E70 * E71 * E75 * (1 - C8)) - (E71 * E72)) * 12 - E73;

        return { E70, E71, E72, E73, E74, E75, E76 };
    },

    /**
     * 计算套餐课时量配置优化
     */
    calculatePackageOptimization: function () {
        const base = this.calculateBaseMetrics();
        const C17 = base.C17; // 学员周课时量

        // E77: 目前年课时量基数 = C17*4*12
        const E77 = C17 * 4 * 12;

        // 配置1：目标1年缴费2次 (实际推向3次)
        // E78: 临界点 = E77/2
        const E78 = E77 / 2;
        // D79: 最优配置 = (E77 - C17*4) / 2
        const D79 = (E77 - (C17 * 4)) / 2;

        // 配置2：目标1年缴费3次 (实际推向4次)
        // E80: 临界点 = E77/3
        const E80 = E77 / 3;
        // D81: 最优配置 = ROUNDUP((E77 - C17*4)/3, 0)
        const D81 = Math.ceil((E77 - (C17 * 4)) / 3);

        return { E77, E78, D79, E80, D81 };
    },

    /**
     * 计算年度销售预算 (1月-12月)
     */
    calculateAnnualBudget: function () {
        const rows = window.Model2RawData || [];
        const params = JSON.parse(localStorage.getItem('model2_operating_params') || '{}');
        const base = this.calculateBaseMetrics();

        const C6 = params.C6 || 0;    // 满班配置人数
        const E16 = base.E16;         // 标准套餐课时量
        const E18 = base.E18;         // 平均折后课单价

        const months = Array.from({ length: 12 }, (_, i) => i + 1);
        const paymentMonths = [1, 4, 8, 12]; // 1月, 4月, 8月, 12月缴费

        const budgetData = rows.map(row => {
            const className = row['班名'];
            const H_row = row['人数'] || 0;
            const monthlyValues = months.map(m => {
                let existing = 0;
                let planned = 0;
                let revenue = 0;

                if (m === 1) {
                    existing = H_row;
                    planned = C6 - H_row;
                    revenue = (existing + planned) * E18 * E16;
                } else if (paymentMonths.includes(m)) {
                    existing = C6; // 假定1月补齐后后续都维持满额
                    planned = 0;
                    revenue = (existing + planned) * E16 * E18;
                } else {
                    existing = C6;
                    planned = 0;
                    revenue = 0; // 非缴费月份业绩为空
                }

                return {
                    month: m,
                    existing,
                    planned,
                    revenue
                };
            });

            // 合计计算 (U列)
            const totalExisting = monthlyValues[11].existing; // T84
            const totalPlanned = 0; // U85
            const totalRevenue = monthlyValues.reduce((sum, mv) => sum + mv.revenue, 0); // U86

            return {
                className,
                monthlyValues,
                totalExisting,
                totalPlanned,
                totalRevenue
            };
        });

        return budgetData;
    },

    /**
     * 计算年度课消预算 (1月-12月)
     */
    calculateConsumptionBudget: function () {
        const rows = window.Model2RawData || [];
        const params = JSON.parse(localStorage.getItem('model2_operating_params') || '{}');
        const base = this.calculateBaseMetrics();

        const C6 = params.C6 || 0;    // 满班配置人数
        const C17 = base.C17;         // 学员周课时量
        const E18 = base.E18;         // 平均折后课单价

        const months = Array.from({ length: 12 }, (_, i) => i + 1);

        const consumptionData = rows.map(row => {
            const className = row['班名'];
            const H_row = row['人数'] || 0;

            const monthlyValues = months.map(m => {
                let existing = 0;
                let planned = 0;
                let revenue = 0;

                if (m === 1) {
                    existing = H_row;
                    planned = C6 - H_row;
                } else {
                    existing = C6;
                    planned = 0;
                }

                // 课消收入 = (现有 + 计划) * 周课时 * 4 * 课单价
                revenue = (existing + planned) * C17 * 4 * E18;

                return {
                    month: m,
                    existing,
                    planned,
                    revenue
                };
            });

            const totalExisting = monthlyValues[11].existing;
            const totalPlanned = 0;
            const totalRevenue = monthlyValues.reduce((sum, mv) => sum + mv.revenue, 0);

            return {
                className,
                monthlyValues,
                totalExisting,
                totalPlanned,
                totalRevenue
            };
        });

        return consumptionData;
    },

    /**
     * 计算年度资金预算 (未达到目标利润率)
     */
    calculateCashBudget: function () {
        const params = JSON.parse(localStorage.getItem('model2_operating_params') || '{}');
        const base = this.calculateBaseMetrics();
        const diagnosis = this.calculateDiagnosisMetrics();

        const C31 = diagnosis.C31; // 招生目标 (从诊断指标中获取)
        const E16 = base.E16; // 套餐课时
        const E18 = base.E18; // 课单价
        const E15 = base.E15; // 班级数
        const C17 = base.C17; // 周课时
        const C7 = params.C7 || 0; // 课酬
        const C8 = (params.C8 || 0) / 100; // 提成比
        const C12 = params.C12 || 0; // 固定月开支
        const C29 = diagnosis.C29; // 盈亏平衡点月收入 (从诊断指标中获取)

        const paymentMonths = [1, 4, 8, 12];
        const months = Array.from({ length: 12 }, (_, i) => i + 1);

        // 基础指标计算
        const salesBudget = months.map(m => paymentMonths.includes(m) ? (C31 * E16 * E18) : 0);
        const lessonPay = months.map(() => E15 * C17 * 4 * C7);
        const commission = months.map((m, i) => salesBudget[i] * C8);
        const fixedExpenses = months.map(() => C12);

        // 净流入与可用资金
        const netInflow = months.map((_, i) => salesBudget[i] - lessonPay[i] - commission[i] - fixedExpenses[i]);
        let cumInflow = 0;
        const availableCash = netInflow.map(val => {
            cumInflow += val;
            return cumInflow;
        });

        // 课消收入与未耗课金额
        const consumptionRevenue = months.map(() => C31 * C17 * 4 * E18);
        let cumUnprocessed = 0;
        const unprocessedAmount = months.map((_, i) => {
            cumUnprocessed = cumUnprocessed + salesBudget[i] - consumptionRevenue[i];
            return cumUnprocessed;
        });

        // 利润推演
        const profit = months.map((_, i) => consumptionRevenue[i] - lessonPay[i] - commission[i] - fixedExpenses[i]);

        // 资金需求与分红
        const cashDemand = months.map(() => C29 * 2);
        const dividends = [];
        let totalDividendsSoFar = 0;
        for (let i = 0; i < 12; i++) {
            const potential = availableCash[i] - unprocessedAmount[i] - cashDemand[i] - totalDividendsSoFar;
            const currentDividend = potential < 0 ? 0 : potential;
            dividends.push(currentDividend);
            totalDividendsSoFar += currentDividend;
        }

        const createRow = (label, data, options = {}) => {
            const sum = data.reduce((a, b) => a + b, 0);
            return { label, data, total: options.isCumulative ? data[11] : sum, ...options };
        };

        return [
            createRow('销售预算', salesBudget),
            createRow('课时工资', lessonPay),
            createRow('提成推广', commission),
            createRow('固定支出', fixedExpenses),
            createRow('预计资金净流入', netInflow, { isSummary: true }),
            createRow('可用资金', availableCash, { isSummary: true, isCumulative: true }),
            createRow('预计课消收入', consumptionRevenue),
            createRow('未耗课金额', unprocessedAmount, { isCumulative: true }),
            createRow('预计利润', profit, { isSummary: true }),
            createRow('期末资金需求', cashDemand),
            createRow('可供分红', dividends, { isSummary: true, highlight: true })
        ];
    },

    /**
     * 计算年度资金预算 (基于目前经营/满班数据)
     */
    calculateFullCapacityCashBudget: function () {
        const params = JSON.parse(localStorage.getItem('model2_operating_params') || '{}');
        const base = this.calculateBaseMetrics();
        const diagnosis = this.calculateDiagnosisMetrics();

        const E15 = base.E15;
        const C6 = params.C6 || 0;
        const headCount = E15 * C6; // 满班总人数 (目前经营数据基数)

        const E16 = base.E16;
        const E18 = base.E18;
        const C17 = base.C17;
        const C7 = params.C7 || 0;
        const C8 = (params.C8 || 0) / 100;
        const C12 = params.C12 || 0;
        const C29 = diagnosis.C29;

        const paymentMonths = [1, 4, 8, 12];
        const months = Array.from({ length: 12 }, (_, i) => i + 1);

        // 1. 销售预算 (1,4,8,12月)
        const salesBudget = months.map(m => paymentMonths.includes(m) ? (headCount * E16 * E18) : 0);
        // 2. 课时工资 (全月)
        const lessonPay = months.map(() => E15 * C17 * 4 * C7);
        // 3. 提成推广 (对应销售月)
        const commission = months.map((m, i) => salesBudget[i] * C8);
        // 4. 固定支出
        const fixedExpenses = months.map(() => C12);

        // 预计资金净流入
        const netInflow = months.map((_, i) => salesBudget[i] - lessonPay[i] - commission[i] - fixedExpenses[i]);
        let cumInflow = 0;
        const availableCash = netInflow.map(val => { cumInflow += val; return cumInflow; });

        // 预计课消收入
        const consumptionRevenue = months.map(() => headCount * C17 * 4 * E18);
        // 未耗课金额 (累计 Sales - Consumption)
        let cumUnprocessed = 0;
        const unprocessedAmount = months.map((_, i) => {
            cumUnprocessed = cumUnprocessed + salesBudget[i] - consumptionRevenue[i];
            return cumUnprocessed;
        });

        // 预计利润
        const profit = months.map((_, i) => consumptionRevenue[i] - lessonPay[i] - commission[i] - fixedExpenses[i]);
        // 期末资金需求
        const cashDemand = months.map(() => C29 * 2);

        // 可供分红
        const dividends = [];
        let totalDividendsSoFar = 0;
        for (let i = 0; i < 12; i++) {
            const potential = availableCash[i] - unprocessedAmount[i] - cashDemand[i] - totalDividendsSoFar;
            const currentDividend = potential < 0 ? 0 : potential;
            dividends.push(currentDividend);
            totalDividendsSoFar += currentDividend;
        }

        const createRow = (label, data, options = {}) => {
            const sum = data.reduce((a, b) => a + b, 0);
            return { label, data, total: options.isCumulative ? data[11] : sum, ...options };
        };

        return [
            createRow('销售预算', salesBudget),
            createRow('课时工资', lessonPay),
            createRow('提成推广', commission),
            createRow('固定支出', fixedExpenses),
            createRow('预计资金净流入', netInflow, { isSummary: true }),
            createRow('可用资金', availableCash, { isSummary: true, isCumulative: true }),
            createRow('预计课消收入', consumptionRevenue),
            createRow('未耗课金额', unprocessedAmount, { isCumulative: true }),
            createRow('预计利润', profit, { isSummary: true }),
            createRow('期末资金需求', cashDemand),
            createRow('可供分红', dividends, { isSummary: true, highlight: true })
        ];
    }
};
