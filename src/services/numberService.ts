
import { db } from '../config/firebase';
import { calculateDigitalRoot } from '../utils/utils';
import { addActivity } from './activityService';
import { Timestamp } from 'firebase-admin/firestore';

export const addNumber = async (numberData: any, username: string) => {
    const numberRef = db.collection('numbers').doc();
    const newNumber = {
        ...numberData,
        purchaseDate: numberData.purchaseDate ? Timestamp.fromDate(new Date(numberData.purchaseDate)) : null,
        rtsDate: numberData.rtsDate ? Timestamp.fromDate(new Date(numberData.rtsDate)) : null,
        safeCustodyDate: numberData.safeCustodyDate ? Timestamp.fromDate(new Date(numberData.safeCustodyDate)) : null,
        billDate: numberData.billDate ? Timestamp.fromDate(new Date(numberData.billDate)) : null,
        srNo: (await db.collection('numbers').get()).size + 1,
        sum: calculateDigitalRoot(numberData.mobile),
        createdBy: username,
    };
    await numberRef.set(newNumber);
    await addActivity(username, 'Added Number', `Added new number ${numberData.mobile}`);
    return newNumber;
};

export const sellNumber = async (numberId: string, saleData: any, username: string) => {
    const numberRef = db.collection('numbers').doc(numberId);
    const numberDoc = await numberRef.get();

    if (!numberDoc.exists) {
        throw new Error('Number not found');
    }

    const saleRef = db.collection('sales').doc();
    const newSale = {
        ...saleData,
        saleDate: saleData.saleDate ? Timestamp.fromDate(new Date(saleData.saleDate)) : null,
        originalNumberData: numberDoc.data(),
        srNo: (await db.collection('sales').get()).size + 1,
    };

    await saleRef.set(newSale);
    await numberRef.delete();
    await addActivity(username, 'Sold Number', `Sold number ${numberDoc.data()?.mobile}`);
    return newSale;
};
