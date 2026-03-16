import { jest } from '@jest/globals';
import mongoose from 'mongoose';
import Napredak from '../models/Napredak.js';
import { createNapredak } from '../controllers/napredak.js';

describe('Napredak Controller', () => {
    beforeAll(async () => {
        await mongoose.connect(process.env.MONGO_URL || 'mongodb://localhost:27017/testdb');
    });

    afterAll(async () => {
        await mongoose.connection.close();
    });

    it('should create napredak with valid data', async () => {
        const req = {
            body: {
                korisnikId: '507f1f77bcf86cd799439011',
                tezina: 70,
                obim: 90,
                datum: new Date(),
                napomena: 'Test'
            }
        };
        const res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };

        await createNapredak(req, res);

        expect(res.status).toHaveBeenCalledWith(201);
        expect(res.json).toHaveBeenCalled();
    });

    it('should return error for invalid data', async () => {
        const req = {
            body: {
                korisnikId: '',
                tezina: -10
            }
        };
        const res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };

        await createNapredak(req, res);

        expect(res.status).toHaveBeenCalledWith(400);
    });
});