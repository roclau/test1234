const AILoader = {
    overlay: null,
    titleEl: null,
    statusEl: null,

    init() {
        if (this.overlay) return;

        // Create DOM structure
        const overlay = document.createElement('div');
        overlay.id = 'ai-overlay';

        overlay.innerHTML = `
            <div class="ai-grid"></div>
            <div class="ai-core">
                <div class="ai-core-circle"></div>
            </div>
            <div class="ai-text-container">
                <div class="ai-title">AI INTELLIGENCE</div>
                <div class="ai-status">Initializing...</div>
            </div>
        `;

        document.body.appendChild(overlay);

        this.overlay = overlay;
        this.titleEl = overlay.querySelector('.ai-title');
        this.statusEl = overlay.querySelector('.ai-status');
    },

    show(mode, onComplete) {
        this.init();
        this.overlay.classList.add('active');

        let messages = [];
        let duration = 2500; // Total duration ms

        if (mode === 'analysis') {
            this.titleEl.textContent = '数据模型测算中';
            messages = [
                '正在提取核心参数...',
                '构建经营能效模型...',
                '计算盈亏平衡指标...',
                '生成模型测算报告...'
            ];
        } else if (mode === 'cashflow') {
            this.titleEl.textContent = '现金流推演中';
            messages = [
                '模拟年度收支变动...',
                '计算资金沉淀与净值...',
                '评估投资回收周期...',
                '生成季度现金流量表...'
            ];
        } else if (mode === 'strategy') {
            this.titleEl.textContent = '经营策略寻优';
            messages = [
                '分析能效瓶颈...',
                '模拟排课方案...',
                '计算利润增量...',
                '生成优化建议...'
            ];
        }

        // Play message sequence
        let step = 0;
        const intervalTime = duration / messages.length;

        this.statusEl.textContent = messages[0];

        const interval = setInterval(() => {
            step++;
            if (step < messages.length) {
                this.statusEl.textContent = messages[step];
            } else {
                clearInterval(interval);
            }
        }, intervalTime);

        // Completion
        setTimeout(() => {
            clearInterval(interval);
            if (onComplete) onComplete();
        }, duration);
    },

    hide() {
        if (this.overlay) {
            this.overlay.classList.remove('active');
        }
    }
};

// Number Animation Helper
function animateValue(id, start, end, duration, decimals = 0) {
    const obj = document.getElementById(id);
    if (!obj) return;

    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        const ease = 1 - Math.pow(1 - progress, 4); // EaseOutQuart
        const current = start + (end - start) * ease;

        obj.textContent = current.toLocaleString('zh-CN', {
            minimumFractionDigits: decimals,
            maximumFractionDigits: decimals
        });

        if (progress < 1) {
            window.requestAnimationFrame(step);
        }
    };
    window.requestAnimationFrame(step);
}

// Flexible Animation Helper with Callback
function animateValueWithFormatter(id, start, end, duration, formatter) {
    const obj = document.getElementById(id);
    if (!obj) return;

    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        const ease = 1 - Math.pow(1 - progress, 4); // EaseOutQuart
        const current = start + (end - start) * ease;

        if (formatter) {
            obj.textContent = formatter(current);
        } else {
            obj.textContent = current.toFixed(2);
        }

        if (progress < 1) {
            window.requestAnimationFrame(step);
        }
    };
    window.requestAnimationFrame(step);
}
