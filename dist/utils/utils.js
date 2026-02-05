"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.calculateDigitalRoot = void 0;
const calculateDigitalRoot = (mobile) => {
    if (!mobile)
        return 0;
    let sum = mobile
        .toString()
        .split('')
        .map(Number)
        .reduce((a, b) => a + b, 0);
    while (sum > 9) {
        sum = sum
            .toString()
            .split('')
            .map(Number)
            .reduce((a, b) => a + b, 0);
    }
    return sum;
};
exports.calculateDigitalRoot = calculateDigitalRoot;
