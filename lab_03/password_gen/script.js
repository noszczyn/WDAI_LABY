const LOWERCASE = "abcdefghijklmnopqrstuvwxyz";
const UPPERCASE = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const SPECIAL = "!@#$%^&*()_+-=[]{}|;:,.<>?";

const minInput = document.getElementById("minLength");
const maxInput = document.getElementById("maxLength");
const upperCheckbox = document.getElementById("includeUpper");
const specialCheckbox = document.getElementById("includeSpecial");
const generateBtn = document.getElementById("generateBtn");

function getRandomChar(chars) {
    return chars[Math.floor(Math.random() * chars.length)];
}

function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

generateBtn.addEventListener("click", () => {
    const min = Number(minInput.value.trim());
    const max = Number(maxInput.value.trim());

    if (!Number.isInteger(min) || !Number.isInteger(max) || min < 1 || max < min) {
        alert("Podaj poprawne liczby całkowite (min >= 1 oraz min <= max).");
    return;
    }

    const targetLength = Math.floor(Math.random() * (max - min + 1)) + min;

    let pool = LOWERCASE;
    const requiredChars = [];

    if (upperCheckbox.checked) {
        pool += UPPERCASE;
        requiredChars.push(getRandomChar(UPPERCASE));
    }

    if (specialCheckbox.checked) {
        pool += SPECIAL;
        requiredChars.push(getRandomChar(SPECIAL));
    }

    const passwordChars = [];

    if (targetLength >= requiredChars.length) {
        passwordChars.push(...requiredChars);
        while (passwordChars.length < targetLength) {
            passwordChars.push(getRandomChar(pool));
        }
        shuffle(passwordChars);
    } else {
        for (let i = 0; i < targetLength; i++) {
            passwordChars.push(getRandomChar(pool));
        }
    }

    alert(passwordChars.join(""));
});