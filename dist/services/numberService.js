"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sellNumber = exports.addNumber = void 0;
const firebase_1 = require("../config/firebase");
const utils_1 = require("../utils/utils");
const activityService_1 = require("./activityService");
const firestore_1 = require("firebase-admin/firestore");
const addNumber = (numberData, username) => __awaiter(void 0, void 0, void 0, function* () {
    const numberRef = firebase_1.db.collection('numbers').doc();
    const newNumber = Object.assign(Object.assign({}, numberData), { purchaseDate: numberData.purchaseDate ? firestore_1.Timestamp.fromDate(new Date(numberData.purchaseDate)) : null, rtsDate: numberData.rtsDate ? firestore_1.Timestamp.fromDate(new Date(numberData.rtsDate)) : null, safeCustodyDate: numberData.safeCustodyDate ? firestore_1.Timestamp.fromDate(new Date(numberData.safeCustodyDate)) : null, billDate: numberData.billDate ? firestore_1.Timestamp.fromDate(new Date(numberData.billDate)) : null, srNo: (yield firebase_1.db.collection('numbers').get()).size + 1, sum: (0, utils_1.calculateDigitalRoot)(numberData.mobile), createdBy: username });
    yield numberRef.set(newNumber);
    yield (0, activityService_1.addActivity)(username, 'Added Number', `Added new number ${numberData.mobile}`);
    return newNumber;
});
exports.addNumber = addNumber;
const sellNumber = (numberId, saleData, username) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const numberRef = firebase_1.db.collection('numbers').doc(numberId);
    const numberDoc = yield numberRef.get();
    if (!numberDoc.exists) {
        throw new Error('Number not found');
    }
    const saleRef = firebase_1.db.collection('sales').doc();
    const newSale = Object.assign(Object.assign({}, saleData), { saleDate: saleData.saleDate ? firestore_1.Timestamp.fromDate(new Date(saleData.saleDate)) : null, originalNumberData: numberDoc.data(), srNo: (yield firebase_1.db.collection('sales').get()).size + 1 });
    yield saleRef.set(newSale);
    yield numberRef.delete();
    yield (0, activityService_1.addActivity)(username, 'Sold Number', `Sold number ${(_a = numberDoc.data()) === null || _a === void 0 ? void 0 : _a.mobile}`);
    return newSale;
});
exports.sellNumber = sellNumber;
