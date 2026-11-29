
let currentNumber = "0";
let firstNumber = "";
let operator = "";
let newNumber = true;

const display = document.querySelector(".current-operand");
const previousDisplay = document.querySelector(".previous-operand");

function updateDisplay() {
    display.textContent = currentNumber;
    previousDisplay.textContent = operator ? firstNumber + " " + operator : "";
}

function addNumber(number) {
    if (newNumber) {
        currentNumber = number;
        newNumber = false;
    } else if (currentNumber === "0") {
        currentNumber = number;
    } else {
        currentNumber += number;
    }

    updateDisplay();
}

function addDecimal() {
    if (newNumber) {
        currentNumber = "0";
        newNumber = false;
    }

    if (!currentNumber.includes(".")) {
        currentNumber += ".";
    }

    updateDisplay();
}

function chooseOperator(symbol) {
    if (operator !== "" && !newNumber) {
        calculate();
    }

    firstNumber = currentNumber;
    operator = symbol;
    newNumber = true;

    updateDisplay();
}

function calculate() {
    let a = Number(firstNumber);
    let b = Number(currentNumber);
    let answer;

    if (operator === "+") {
        answer = a + b;
    } else if (operator === "-") {
        answer = a - b;
    } else if (operator === "*") {
        answer = a * b;
    } else if (operator === "/") {
        if (b === 0) {
            currentNumber = "Error";
            operator = "";
            firstNumber = "";
            updateDisplay();
            return;
        }
        answer = a / b;
    }

    currentNumber = String(Number(answer.toFixed(8)));
    operator = "";
    firstNumber = "";
    newNumber = true;

    updateDisplay();
}

function clearCalculator() {
    currentNumber = "0";
    firstNumber = "";
    operator = "";
    newNumber = true;
    updateDisplay();
}

function deleteNumber() {
    if (newNumber) {
        currentNumber = "0";
    } else {
        currentNumber = currentNumber.slice(0, -1);

        if (currentNumber === "" || currentNumber === "-") {
            currentNumber = "0";
        }
    }

    updateDisplay();
}

function changeSign() {
    currentNumber = String(Number(currentNumber) * -1);
    newNumber = false;
    updateDisplay();
}

function percentage() {
    currentNumber = String(Number(currentNumber) / 100);
    newNumber = false;
    updateDisplay();
}

document.querySelectorAll(".buttons button").forEach(function(button) {
    button.addEventListener("click", function() {
        if (button.dataset.number !== undefined) {
            addNumber(button.dataset.number);
        } else if (button.dataset.operator !== undefined) {
            chooseOperator(button.dataset.operator);
        } else if (button.dataset.action === "clear") {
            clearCalculator();
        } else if (button.dataset.action === "delete") {
            deleteNumber();
        } else if (button.dataset.action === "decimal") {
            addDecimal();
        } else if (button.dataset.action === "equals") {
            calculate();
        } else if (button.dataset.action === "sign") {
            changeSign();
        } else if (button.dataset.action === "percent") {
            percentage();
        }
    });
});

updateDisplay();
