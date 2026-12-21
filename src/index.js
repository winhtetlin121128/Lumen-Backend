import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import { inquiryRoutes } from './routes/inquiryRoutes';

dotenv.config();

app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());

app.use("/api/inquires", inquiryRoutes);

const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`API listening on port ${port}`))