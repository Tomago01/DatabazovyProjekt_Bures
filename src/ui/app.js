const express = require('express');
const sql = require('mssql');
const path = require('path');
const bodyParser = require('body-parser');
const config = require('../../config/config.json');

const UserRepository = require('../repositories/UserRepository');
const ResourceRepository = require('../repositories/ResourceRepository');
const ReservationRepository = require('../repositories/ReservationRepository');
const ReservationService = require('../services/ReservationService');
const ImportService = require('../services/ImportService');
const ReportService = require('../services/ReportService');

const app = express();
const PORT = 3000;

//zaklad
app.use(bodyParser.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, 'public')));
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

let userRepo, resourceRepo, reservationRepo, reservationService, reportService, importService;


//db
async function start() {
    try {
        const pool = await sql.connect(config.db);

        userRepo = new UserRepository(pool);
        resourceRepo = new ResourceRepository(pool);
        reservationRepo = new ReservationRepository(pool);
        reservationService = new ReservationService(reservationRepo, resourceRepo); // ← ZDE OPRAVA
        reportService = new ReportService(pool);
        importService = new ImportService(userRepo, resourceRepo);

        console.log('Připojeno k databázi');
    } catch (err) {
        console.error('Chyba DB:', err.message);
    }
}

start();

//routy

//domovska stranka
app.get('/', (req, res) => {
    res.render('index');
});

//stranka uzivatele
app.get('/users', async (req, res) => {
    const users = await userRepo.getAll();
    res.render('users', { users });
});

//stranka zdroje
app.get('/resources', async (req, res) => {
    const resources = await resourceRepo.getAllWithCategory();
    res.render('resources', { resources });
});

//rezervace get
app.get('/reservations', async (req, res) => {
    try {
        const reservations = await reservationRepo.getAllWithDetails();
        const users = await userRepo.getAll();
        const resources = await resourceRepo.getAll();

        res.render('reservations', {
            reservations,
            users,
            resources,
            errorMsg: null
        });
    } catch (err) {
        res.send('❌ Chyba: ' + err.message);
    }
});

//rezervace post
app.post('/reservations', async (req, res) => {
    try {
        const { userId, resourceId, quantity } = req.body;

        if (!userId || !resourceId || !quantity) {
            throw new Error('Vyplňte všechna pole.');
        }

        await reservationService.createReservation(
            parseInt(userId),
            [{ ResourceID: parseInt(resourceId), Quantity: parseInt(quantity) }]
        );

        res.redirect('/reservations');
    } catch (err) {
        const reservations = await reservationRepo.getAllWithDetails();
        const users = await userRepo.getAll();
        const resources = await resourceRepo.getAll();

        res.render('reservations', {
            reservations,
            users,
            resources,
            errorMsg: err.message
        });
    }
});

//report stranka
app.get('/report', async (req, res) => {
    const report = await reportService.getReservationReport();
    res.render('report', { report });
});

//import json stranka
app.get('/import', async (req, res) => {
    try {
        const filePath = path.join(__dirname, '../../data/import.json');
        const result = await importService.importFromJson(filePath);
        
        res.render('import', { 
            success: true, 
            count: result.count,
            message: null 
        });
    } catch (err) {
        res.render('import', { 
            success: false, 
            count: 0,
            message: err.message.includes('UNIQUE KEY') 
                ? 'JSON obsahuje duplicity, které již existují v databázi. Zkontrolujte jestli už není importovaný' 
                : err.message
        });
    }
});

//404
app.use((req, res) => {
    res.status(404).render('404');
});

//start serveru
app.listen(PORT, () => {
    console.log(`🌐 Web UI běží na http://localhost:${PORT}`);
});