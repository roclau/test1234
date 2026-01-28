/**
 * Model 3 Calculation Engine
 * Dedicated for estimating revenue for new training institutions.
 */
const CalculationEngine3 = {
    // Config for each type
    types: {
        dance: { name: '舞蹈', id: 'type1', cols: { label: 'B', value: 'C', label2: 'D', value2: 'E' } },
        art: { name: '美术、主持', id: 'type2', cols: { label: 'G', value: 'H', label2: 'I', value2: 'J' } },
        music: { name: '器乐', id: 'type3', cols: { label: 'L', value: 'M', label2: 'N', value2: 'O' } }
    },

    /**
     * Calculate all values for a specific type
     * @param {string} typeKey 'dance', 'art', or 'music'
     * @param {Object} inputs Raw input values
     */
    calculate(typeKey, inputs) {
        const type = this.types[typeKey];
        const res = { ...inputs };

        // --- SECTION 1: Internal Input Calculations (Rows 5-20) ---

        // C6/H6/M6: 教学面积 = 教室面积 * 教室数量
        res.teachingArea = res.roomArea * res.roomCount; // C6 = C7 * C8

        // E6/J6/O6: 使用面积 = 教学面积 + 其他区域
        res.usableArea = res.teachingArea + res.otherArea; // E6 = C6 + C9

        // E8/J8/O8: 房租 (押2付3) = 使用面积 * 租金单价 * 5
        res.rentUpfront = res.usableArea * res.rentUnitPrice * 5; // E8 = E6 * E7 * 5

        // E9/J9/O9: 简装+设备
        // Note: Music has a special formula: O6*1000 + M8*5000 + 8000
        if (typeKey === 'music') {
            res.renovation = (res.usableArea * 1000) + (res.roomCount * 5000) + 8000;
        } else {
            res.renovation = res.usableArea * 1000; // E9 = E6 * 1000
        }

        // E11/J11/O11: 投资额 = 房租 + 简装设备 + 备用
        res.investment = res.rentUpfront + res.renovation + res.reserve; // E11 = SUM(E8:E10)

        // C13/H13/M13: 班级满配人数 = ROUNDUP(教室面积 / 学员人均占用面积)
        // Note: Music might have a fixed value or different logic. Excel shows M13 is manual? 
        // Excel M13 is 1. C13 is ROUNDUP(C7/C12,0). H13 is ROUNDUP(H7/H12,0).
        if (typeKey !== 'music') {
            res.classCapacity = Math.ceil(res.roomArea / res.avgAreaPerStudent);
        } else {
            // Keep classCapacity as input for Music (usually 1 for 1-on-1)
        }

        // --- SECTION 2: Operational Metrics (Rows 22-31) ---

        // Output 2: 班级数量 (C23/H23/M23)
        // Excel: C23 = C8 * C11 (Room count * Avg load). M23 = M8 (Just room count)
        if (typeKey === 'music') {
            res.classCount = res.roomCount;
        } else {
            res.classCount = res.roomCount * res.avgClassLoad;
        }

        // Output 7: 固定人力成本 (E23/J23/O23)
        // Note: For music, it seems it's M25 * M17.
        // Wait, C25 is full-time teachers.

        // Output 4: 全职教师数量 (C25/H25/M25)
        // Excel: C25 = ROUNDUP(C23 / C11, 0). M25 = M8
        if (typeKey === 'music') {
            res.fullTimeTeachers = res.roomCount;
        } else {
            res.fullTimeTeachers = Math.ceil(res.classCount / res.avgClassLoad);
        }

        res.fixedManpowerCost = res.fullTimeTeachers * res.fixedCostPerTeacher;

        // Output 8: 租金物业 (E24/J24/O24)
        res.monthlyRent = res.usableArea * res.rentUnitPrice;

        // Output 9: 合计月固定成本 (E27/J27/O27)
        res.totalMonthlyFixedCost = res.fixedManpowerCost + res.monthlyRent + res.dailyOps;

        // Output 1: 学员生量 (C22/H22/M22)
        // Formula is complex because it aims for target profit.
        // ROUNDUP((E27+C19*4*C15*C23)/(C14*C19*4*(1-C16-C20)),0)
        // Let's break it down:
        // Numerator: TotalMonthlyFixedCost + (WeeklyLessons * 4 weeks * LessonPayout * ClassCount)
        // Denominator: LessonPrice * WeeklyLessons * 4 weeks * (1 - CommissionRatio - TargetProfitRatio)
        const numerator = res.totalMonthlyFixedCost + (res.weeklyLessons * 4 * res.lessonPayout * res.classCount);
        const denominator = res.lessonPrice * res.weeklyLessons * 4 * (1 - res.commissionRatio - res.targetProfitRatio);

        if (typeKey === 'music') {
            // Special for music: ROUNDUP(O27/(M19*4*M14*(1-M16-M20)-M19*4*M15),0)
            const denMusic = (res.weeklyLessons * 4 * res.lessonPrice * (1 - res.commissionRatio - res.targetProfitRatio)) - (res.weeklyLessons * 4 * res.lessonPayout);
            res.studentVolume = Math.ceil(res.totalMonthlyFixedCost / denMusic);
        } else {
            res.studentVolume = Math.ceil(numerator / denominator);
        }

        // Output 3: 平均班配人数 (C24/H24/M24)
        res.avgStudentsPerClass = Math.ceil(res.studentVolume / res.classCount);

        // Output 6: 标准月收入 (C27/H27/M27)
        res.monthlyRevenue = res.studentVolume * res.weeklyLessons * 4 * res.lessonPrice;

        // Output 5: 标准月利润 (C26/H26/M26)
        // Revenue * (1-Comm) - FixedCost - (ClassCount * Weekly * 4 * Payout)
        res.monthlyProfit = (res.monthlyRevenue * (1 - res.commissionRatio)) - res.totalMonthlyFixedCost - (res.classCount * res.weeklyLessons * 4 * res.lessonPayout);
        if (typeKey === 'music') {
            // For music, classCount = studentVolume essentially? No, instruments can be one-on-one.
            // Excel M26: M22*M19*4*M14*(1-M16)-O27-M22*M19*4*M15
            res.monthlyProfit = (res.studentVolume * res.weeklyLessons * 4 * res.lessonPrice * (1 - res.commissionRatio)) - res.totalMonthlyFixedCost - (res.studentVolume * res.weeklyLessons * 4 * res.lessonPayout);
        }

        // Output 10: 最低单价 (C28/H28/M28)
        // ROUNDUP((E27+C23*C19*4*C15)/(C19*4*C22*(1-C16)),0)
        const payoutTotal = (typeKey === 'music' ? res.studentVolume : res.classCount) * res.weeklyLessons * 4 * res.lessonPayout;
        res.minPricePerLesson = Math.ceil((res.totalMonthlyFixedCost + payoutTotal) / (res.weeklyLessons * 4 * res.studentVolume * (1 - res.commissionRatio)));

        // Output 12: 最大优惠 (C29/H29/M29)
        res.maxDiscount = (res.lessonPrice - res.minPricePerLesson) / res.lessonPrice;

        // Output 11: 可赠送课时量上限 (E28/J28/O28)
        res.maxBonusLessons = Math.floor(res.maxDiscount * res.packageLessons);

        // Output 14: 盈亏平衡点学员总量 (C30/H30/M30)
        // Same formula as studentVolume but without targetProfitRatio (C20)
        const denBE = res.lessonPrice * res.weeklyLessons * 4 * (1 - res.commissionRatio);
        if (typeKey === 'music') {
            const denMusicBE = (res.weeklyLessons * 4 * res.lessonPrice * (1 - res.commissionRatio)) - (res.weeklyLessons * 4 * res.lessonPayout);
            res.breakevenStudents = Math.ceil(res.totalMonthlyFixedCost / denMusicBE);
        } else {
            res.breakevenStudents = Math.ceil((res.totalMonthlyFixedCost + payoutTotal) / denBE);
        }

        // Output 13: 盈亏平衡点周总课消量 (E29/J29/O29)
        res.breakevenWeeklyConsumption = res.breakevenStudents * res.weeklyLessons;

        // Output 15: 盈亏平衡点月收入 (E30/J30/O30)
        res.breakevenMonthlyRevenue = res.breakevenStudents * res.weeklyLessons * 4 * res.lessonPrice;

        // Output 16: 最低班配人数 (C31/H31/M31)
        res.minStudentsPerClass = Math.ceil(res.breakevenStudents / res.classCount);

        // --- SECTION 3: Cash Flow Budget (Rows 33-39) ---

        // CF 1: 课消收入 (C33/H33/M33)
        res.annualConsumptionRevenue = res.monthlyRevenue * 12;

        // CF 12: 缴费次数 (C39/H39/M39)
        res.paymentFrequency = Math.ceil((res.weeklyLessons * 4 * 12) / res.packageLessons);

        // CF 2: 营收流入 (E33/J33/O33)
        // Excel: C22 * C14 * C18 * C39
        res.annualCashInflow = res.studentVolume * res.lessonPrice * res.packageLessons * res.paymentFrequency;

        // CF 3: 提成推广 (C34/H34/M34)
        res.annualCommission = res.annualCashInflow * res.commissionRatio;

        // CF 5: 课时费 (C35/H35/M35)
        // For music, it's M22 based.
        const annualPayout = (typeKey === 'music' ? res.studentVolume : res.classCount) * res.weeklyLessons * 4 * 12 * res.lessonPayout;
        res.annualLessonPayout = annualPayout;

        // CF 7: 固定成本 (C36/H36/M36)
        res.annualFixedCost = res.totalMonthlyFixedCost * 12;

        // CF 8: 利润额 (C37/H37/M37)
        res.annualConsumptionProfit = res.annualConsumptionRevenue - (res.annualConsumptionRevenue * res.commissionRatio) - res.annualLessonPayout - res.annualFixedCost;
        // Wait, Excel says C33-C34-C35-C36. But C34 is based on E33 (Cash inflow).
        // Let's stick to Excel formula: res.annualConsumptionRevenue - res.annualCommission - res.annualLessonPayout - res.annualFixedCost
        res.annualProfit = res.annualConsumptionRevenue - res.annualCommission - res.annualLessonPayout - res.annualFixedCost;

        // CF 4: 本年资金净流入 (E34/J34/O34)
        res.annualNetCashFlow = res.annualCashInflow - res.annualCommission - res.annualLessonPayout - res.annualFixedCost;

        // CF 6: 本年未消课累计额 (E35/J35/O35)
        res.annualDeferredRevenue = res.annualCashInflow - res.annualConsumptionRevenue;

        // CF 9: 保障运营资金 (E37/J37/O37) - 2 months of breakeven revenue?
        // Excel: E30 * 2
        res.operationalBuffer = res.breakevenMonthlyRevenue * 2;

        // CF 10: 销售利润率 (C38/H38/M38)
        res.salesProfitMargin = res.annualProfit / res.annualConsumptionRevenue;

        // CF 11: 可供分红 (E38/J38/O38)
        // IF((E34-E35-E37)<0,0,E34-E35-E37)
        const dividend = res.annualNetCashFlow - res.annualDeferredRevenue - res.operationalBuffer;
        res.allocatableDividend = dividend < 0 ? 0 : dividend;

        // CF 13: 投资回收时间 (E39/J39/O39)
        res.paybackPeriod = res.investment / res.annualProfit;

        return res;
    }
};

window.CalculationEngine3 = CalculationEngine3;
