let hasCalculated = false;
const FIXED_TURKEY_AMOUNT = 265.02;
const FIXED_GIFTS_AMOUNT = 20.71;

const editableFields = [
    { inputId: 'val2', wrapperId: 'wrapper2' },
    { inputId: 'val4', wrapperId: 'wrapper4' }
];

const form = document.getElementById('calculatorForm');
const calculateButton = document.getElementById('calcBtn');
const clearButton = document.getElementById('clearBtn');
const resultContainer = document.getElementById('resultContainer');
const resultElement = document.getElementById('result');
const messageContainer = document.getElementById('messageContainer');

function showMessage(message, type) {
    messageContainer.textContent = message;
    messageContainer.className = 'message-container ' + type;
    messageContainer.setAttribute('aria-live', type === 'error' ? 'assertive' : 'polite');

    setTimeout(() => {
        messageContainer.classList.add('show');
    }, 100);
}

function hideMessage() {
    messageContainer.classList.remove('show');
}

function validateInputs() {
    let hasError = false;
    let errorMessage = '';

    editableFields.forEach(field => {
        const input = document.getElementById(field.inputId);
        const wrapper = document.getElementById(field.wrapperId);
        const value = input.value.trim();

        wrapper.classList.remove('error');

        if (value !== '' && (isNaN(value) || parseFloat(value) < 0)) {
            wrapper.classList.add('error');
            hasError = true;
            errorMessage = 'Use numbers 0 or higher only';
        }
    });

    return {
        valid: !hasError,
        message: errorMessage
    };
}

function calculate() {
    hideMessage();

    const validation = validateInputs();
    if (!validation.valid) {
        showMessage(validation.message, 'error');
        return;
    }

    const val2 = Math.max(0, parseFloat(document.getElementById('val2').value) || 0);
    const val4 = Math.max(0, parseFloat(document.getElementById('val4').value) || 0);
    const allZero = val2 === 0 && val4 === 0;

    if (allZero && !hasCalculated) {
        showMessage('Enter Malaysia and/or Amount Paid to calculate', 'info');
        return;
    }

    calculateButton.classList.add('calculating');

    setTimeout(() => {
        calculateButton.classList.remove('calculating');

        const innerSum = FIXED_TURKEY_AMOUNT + val2 - FIXED_GIFTS_AMOUNT;
        const afterPercentage = innerSum * 0.8;
        const finalResult = afterPercentage - val4;

        resultElement.classList.remove('animate');
        void resultElement.offsetWidth;
        resultElement.classList.add('animate');
        resultElement.textContent = '€' + finalResult.toFixed(2);

        resultContainer.classList.remove('debt', 'no-debt', 'neutral', 'calculated');
        setTimeout(() => {
            resultContainer.classList.add('calculated');
        }, 50);

        hasCalculated = true;

        if (finalResult > 0) {
            resultContainer.classList.add('debt');
            if (finalResult > 500) {
                showMessage('High debt detected. You owe €' + finalResult.toFixed(2), 'warning');
            } else {
                showMessage('You currently owe €' + finalResult.toFixed(2), 'warning');
            }
        } else if (finalResult < 0) {
            resultContainer.classList.add('no-debt');
            showMessage('Great news! You have a surplus of €' + Math.abs(finalResult).toFixed(2), 'success');
        } else {
            resultContainer.classList.add('neutral');
            showMessage('All settled! No debt remaining', 'success');
        }
    }, 250);
}

function clearAll() {
    document.getElementById('val2').value = '';
    document.getElementById('val4').value = '';

    resultElement.textContent = '€0.00';
    resultContainer.classList.remove('debt', 'no-debt', 'calculated');
    resultContainer.classList.add('neutral');
    hideMessage();
    hasCalculated = false;

    document.querySelectorAll('.input-wrapper').forEach(wrapper => {
        wrapper.classList.remove('error');
    });
}

editableFields.forEach(field => {
    const input = document.getElementById(field.inputId);
    const wrapper = document.getElementById(field.wrapperId);

    input.addEventListener('input', function () {
        if (this.value < 0) {
            this.value = 0;
            wrapper.classList.add('error');
            showMessage('Use numbers 0 or higher only', 'error');
            setTimeout(() => {
                wrapper.classList.remove('error');
            }, 1500);
        } else {
            wrapper.classList.remove('error');
        }

        if (hasCalculated) {
            hideMessage();
        }
    });
});

form.addEventListener('submit', function (event) {
    event.preventDefault();
    calculate();
});

clearButton.addEventListener('click', clearAll);
