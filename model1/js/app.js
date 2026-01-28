document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('financeForm');
    const nextBtn = document.getElementById('nextBtn');
    const demoBtn = document.getElementById('demoFillBtn');
    const inputs = form.querySelectorAll('input');

    // Reset Loader on Page Show (Fixes Back Button Issue)
    window.addEventListener('pageshow', (event) => {
        if (typeof AILoader !== 'undefined' && AILoader.overlay) {
            AILoader.hide();
        }
    });

    // Handle Demo Fill
    demoBtn.addEventListener('click', () => {
        const demoData = {
            fixedCost: 30000,       // C3
            classroomCount: 2,      // C4
            packageHours: 30,       // C5
            giftHours: 5,          // C6
            fullTimeCost: 4000,     // C7
            currentStudents: 80,    // C8
            rentUnitPrice: 60,      // C9
            weeklyHours: 2,         // C10
            targetProfitRate: 20,   // C11
            teachingArea: 60,       // E3
            coursePrice: 80,        // E4
            avgCourseFee: 90,       // E5
            commissionRate: 8,      // E6
            avgClassSize: 6,        // E7
            maxClassSize: 10,       // E8
            maxWeeklyPeriods: 7,    // E9
            maxTeacherCapacity: 7,  // E10
            teacherCapacity: 4      // E11
        };

        for (const [key, value] of Object.entries(demoData)) {
            const input = form.querySelector(`[name="${key}"]`);
            if (input) {
                input.value = value;
                input.parentElement.classList.remove('error');
                input.parentElement.classList.add('focused');
            }
        }
    });

    // Entrance Animation with Stagger
    inputs.forEach((input, index) => {
        const wrapper = input.parentElement;
        wrapper.style.opacity = '0';
        wrapper.style.transform = 'translateY(20px)';
        wrapper.style.transition = 'all 0.5s cubic-bezier(0.2, 0.8, 0.2, 1)';
        wrapper.style.transitionDelay = `${Math.min(index * 30, 600)}ms`;

        setTimeout(() => {
            wrapper.style.opacity = '1';
            wrapper.style.transform = 'translateY(0)';
        }, 100);
    });

    // Input interaction effects
    inputs.forEach(input => {
        input.addEventListener('focus', () => {
            input.parentElement.classList.add('focused');
        });
        input.addEventListener('blur', () => {
            if (!input.value) {
                input.parentElement.classList.remove('focused');
            }
        });
    });

    // Handle "Generate" button
    nextBtn.addEventListener('click', () => {
        const formData = new FormData(form);
        const data = {};
        let isValid = true;
        let firstErrorInput = null;

        inputs.forEach(input => input.parentElement.classList.remove('error'));
        document.querySelectorAll('.error-msg').forEach(el => el.remove());

        // Field mapping for validation messages
        const rules = {
            fixedCost: { label: '固定成本（含固定人力）', min: 0, code: 'C3' },
            classroomCount: { label: '教室数量', min: 1, code: 'C4' },
            packageHours: { label: '套餐课时量', min: 1, code: 'C5' },
            giftHours: { label: '赠送课时', min: 0, code: 'C6' },
            fullTimeCost: { label: '全职基础成本（含社保）', min: 0, code: 'C7' },
            currentStudents: { label: '目前学员总量', min: 0, code: 'C8' },
            rentUnitPrice: { label: '目前租金单价', min: 0, code: 'C9' },
            weeklyHours: { label: '每周上课课时', min: 1, code: 'C10' },
            targetProfitRate: { label: '目标利润率', min: -100, max: 1000, code: 'C11' },
            teachingArea: { label: '教学面积', min: 1, code: 'E3' },
            coursePrice: { label: '课单价', min: 0, code: 'E4' },
            avgCourseFee: { label: '平均课时费', min: 0, code: 'E5' },
            commissionRate: { label: '提成推广比例', min: 0, max: 100, code: 'E6' },
            avgClassSize: { label: '平均班级配置人数', min: 0, code: 'E7' },
            maxClassSize: { label: '满班配置人数', min: 1, code: 'E8' },
            maxWeeklyPeriods: { label: '教室周课时段利用量', min: 1, code: 'E9' },
            maxTeacherCapacity: { label: '教师带班最大承载量', min: 1, code: 'E10' },
            teacherCapacity: { label: '目前教师带班承载量', min: 1, code: 'E11' }
        };

        for (let [key, value] of formData.entries()) {
            const input = form.querySelector(`[name="${key}"]`);
            const numValue = parseFloat(value);
            const rule = rules[key];

            if (!value || value.trim() === '') {
                isValid = false;
                setInputError(input, '请输入数值');
                if (!firstErrorInput) firstErrorInput = input;
                continue;
            }

            if (isNaN(numValue)) {
                isValid = false;
                setInputError(input, '必须是有效数字');
                if (!firstErrorInput) firstErrorInput = input;
                continue;
            }

            if (rule) {
                if (rule.min !== undefined && numValue < rule.min) {
                    isValid = false;
                    setInputError(input, `不能小于 ${rule.min}`);
                    if (!firstErrorInput) firstErrorInput = input;
                }
                if (rule.max !== undefined && numValue > rule.max) {
                    isValid = false;
                    setInputError(input, `不能大于 ${rule.max}`);
                    if (!firstErrorInput) firstErrorInput = input;
                }
            }

            data[key] = numValue;
        }

        if (!isValid) {
            if (firstErrorInput) {
                firstErrorInput.focus();
                firstErrorInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
            nextBtn.classList.add('shake');
            setTimeout(() => nextBtn.classList.remove('shake'), 500);
            return;
        }

        if (typeof AILoader !== 'undefined') {
            AILoader.show('analysis', () => {
                localStorage.setItem('financeData_v1.1', JSON.stringify(data));
                window.location.href = 'Performance_Analysis.html';
            });
        }
    });

    function setInputError(input, message) {
        const wrapper = input.parentElement;
        wrapper.classList.add('error');
        let msgEl = wrapper.querySelector('.error-msg');
        if (!msgEl) {
            msgEl = document.createElement('div');
            msgEl.className = 'error-msg';
            wrapper.appendChild(msgEl);
        }
        msgEl.textContent = message;
    }
});
