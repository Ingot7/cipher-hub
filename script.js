/**
 * CIPHER_TERMINAL
 * Logic for encoding and decoding messages
 */

document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const cipherSelect = document.getElementById('cipherSelect');
    const keyInput = document.getElementById('keyInput');
    const keyGroup = document.getElementById('keyGroup');
    const encodeBtn = document.getElementById('encodeBtn');
    const decodeBtn = document.getElementById('decodeBtn');
    const inputText = document.getElementById('inputText');
    const outputText = document.getElementById('outputText');
    const processBtn = document.getElementById('processBtn');
    const copyBtn = document.getElementById('copyBtn');

    // State
    let currentMode = 'encode'; // 'encode' or 'decode'

    // Morse Code Map
    const MORSE_CODE = {
        'A': '.-', 'B': '-...', 'C': '-.-.', 'D': '-..', 'E': '.', 'F': '..-.',
        'G': '--.', 'H': '....', 'I': '..', 'J': '.---', 'K': '-.-', 'L': '.-..',
        'M': '--', 'N': '-.', 'O': '---', 'P': '.--.', 'Q': '--.-', 'R': '.-.',
        'S': '...', 'T': '-', 'U': '..-', 'V': '...-', 'W': '.--', 'X': '-..-',
        'Y': '-.--', 'Z': '--..', '1': '.----', '2': '..---', '3': '...--',
        '4': '....-', '5': '.....', '6': '-....', '7': '--...', '8': '---..',
        '9': '----.', '0': '-----', ' ': '/'
    };

    const REVERSE_MORSE = Object.fromEntries(
        Object.entries(MORSE_CODE).map(([key, value]) => [value, key])
    );

    // --- Event Listeners ---

    // Toggle Key Input visibility based on cipher
    cipherSelect.addEventListener('change', () => {
        const cipher = cipherSelect.value;
        if (cipher === 'caesar' || cipher === 'vigenere') {
            keyGroup.classList.add('visible');
        } else {
            keyGroup.classList.remove('visible');
        }
    });

    // Initialize key visibility
    cipherSelect.dispatchEvent(new Event('change'));

    // Mode Toggles
    encodeBtn.addEventListener('click', () => setMode('encode'));
    decodeBtn.addEventListener('click', () => setMode('decode'));

    function setMode(mode) {
        currentMode = mode;
        if (mode === 'encode') {
            encodeBtn.classList.add('active');
            decodeBtn.classList.remove('active');
        } else {
            decodeBtn.classList.add('active');
            encodeBtn.classList.remove('active');
        }
    }

    // Process Button
    processBtn.addEventListener('click', processMessage);

    // Copy Button
    copyBtn.addEventListener('click', () => {
        if (outputText.value) {
            navigator.clipboard.writeText(outputText.value);
            
            // Visual feedback
            const originalIcon = copyBtn.innerHTML;
            copyBtn.innerHTML = '✓';
            setTimeout(() => {
                copyBtn.innerHTML = originalIcon;
            }, 1000);
        }
    });

    // --- Cipher Logic ---

    function processMessage() {
        const text = inputText.value;
        const cipher = cipherSelect.value;
        const key = keyInput.value;
        let result = '';

        if (!text) return;

        try {
            switch (cipher) {
                case 'caesar':
                    result = caesarCipher(text, key, currentMode === 'decode');
                    break;
                case 'vigenere':
                    result = vigenereCipher(text, key, currentMode === 'decode');
                    break;
                case 'morse':
                    result = morseCipher(text, currentMode === 'decode');
                    break;
                case 'base64':
                    result = base64Cipher(text, currentMode === 'decode');
                    break;
                case 'rot13':
                    result = rot13Cipher(text);
                    break;
            }
            outputText.value = result;
        } catch (e) {
            outputText.value = 'ERROR: ' + e.message;
        }
    }

    // 1. Caesar Cipher
    function caesarCipher(text, key, decode) {
        const shift = parseInt(key) || 0;
        const s = decode ? (26 - (shift % 26)) : shift;
        
        return text.replace(/[a-zA-Z]/g, (char) => {
            const base = char <= 'Z' ? 65 : 97;
            return String.fromCharCode(((char.charCodeAt(0) - base + s) % 26) + base);
        });
    }

    // 2. Vigenère Cipher
    function vigenereCipher(text, key, decode) {
        if (!key) return text;
        const cleanKey = key.toUpperCase().replace(/[^A-Z]/g, '');
        if (!cleanKey) return text;

        let result = '';
        let keyIndex = 0;

        for (let i = 0; i < text.length; i++) {
            const char = text[i];
            if (/[a-zA-Z]/.test(char)) {
                const base = char <= 'Z' ? 65 : 97;
                const shift = cleanKey[keyIndex % cleanKey.length].charCodeAt(0) - 65;
                const charCode = char.toUpperCase().charCodeAt(0) - 65;
                
                let newCode;
                if (decode) {
                    newCode = (charCode - shift + 26) % 26;
                } else {
                    newCode = (charCode + shift) % 26;
                }
                
                result += String.fromCharCode(newCode + base);
                keyIndex++;
            } else {
                result += char;
            }
        }
        return result;
    }

    // 3. Morse Code
    function morseCipher(text, decode) {
        if (decode) {
            return text.split(' ').map(code => REVERSE_MORSE[code] || code).join('');
        } else {
            return text.toUpperCase().split('').map(char => MORSE_CODE[char] || char).join(' ');
        }
    }

    // 4. Base64
    function base64Cipher(text, decode) {
        if (decode) {
            return atob(text);
        } else {
            return btoa(text);
        }
    }

    // 5. ROT13
    function rot13Cipher(text) {
        return caesarCipher(text, 13, false);
    }
});