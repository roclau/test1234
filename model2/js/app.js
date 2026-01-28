document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('simulationForm');
    const nextBtn = document.getElementById('nextBtn');
    const demoBtn = document.getElementById('demoFillBtn');
    const inputs = form.querySelectorAll('input');

    // Handle Demo Fill
    demoBtn.addEventListener('click', () => {
        const demoData = {
            C4: 60,
            C5: 60,
            C6: 8,
            C7: 90,
            C8: 8,
            C9: 20,
            C10: 7,
            C11: 4000,
            C12: 25000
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

    // Reset Loader on Page Show
    window.addEventListener('pageshow', (event) => {
        if (typeof AILoader !== 'undefined' && AILoader.overlay) {
            AILoader.hide();
        }
    });

    // Entrance Animation with Stagger
    inputs.forEach((input, index) => {
        const wrapper = input.parentElement;
        wrapper.style.opacity = '0';
        wrapper.style.transform = 'translateY(20px)';
        wrapper.style.transition = 'all 0.5s cubic-bezier(0.2, 0.8, 0.2, 1)';
        wrapper.style.transitionDelay = `${Math.min(index * 40, 600)}ms`;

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

    // Handle "Complete" button
    nextBtn.addEventListener('click', () => {
        const formData = new FormData(form);
        const data = {};
        let isValid = true;
        let firstErrorInput = null;

        inputs.forEach(input => input.parentElement.classList.remove('error'));
        document.querySelectorAll('.error-msg').forEach(el => el.remove());

        // Simple validation
        for (let [key, value] of formData.entries()) {
            const input = form.querySelector(`[name="${key}"]`);
            const numValue = parseFloat(value);

            if (!value || value.trim() === '') {
                isValid = false;
                setInputError(input, '在此输入数值');
                if (!firstErrorInput) firstErrorInput = input;
                continue;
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

        // Show AI Loader then proceed
        if (typeof AILoader !== 'undefined') {
            AILoader.show('analysis', () => {
                localStorage.setItem('model2_operating_params', JSON.stringify(data));
                window.location.href = 'base_metrics.html';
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
