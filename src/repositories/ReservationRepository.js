const sql = require('mssql');

class ReservationRepository {
    constructor(pool) {
        this.pool = pool;
    }

    async getAll() {
        const result = await this.pool
            .request()
            .query('SELECT * FROM Reservations');
        return result.recordset;
    }

    async getAllWithDetails() {
        const query = `
            SELECT 
                res.ReservationID,
                res.ReservationDate,
                u.UserName,
                r.ResourceName,
                rd.Quantity
            FROM Reservations res
            JOIN Users u ON res.UserID = u.UserID
            JOIN ReservationDetails rd ON res.ReservationID = rd.ReservationID
            JOIN Resources r ON rd.ResourceID = r.ResourceID
            ORDER BY res.ReservationDate DESC
        `;

        const result = await this.pool.request().query(query);
        return result.recordset;
    }

    async getReservedQuantity(resourceId) {
        const result = await this.pool.request()
            .input('id', sql.Int, resourceId)
            .query(`
                SELECT ISNULL(SUM(Quantity), 0) AS total
                FROM ReservationDetails
                WHERE ResourceID = @id
            `);

        return result.recordset[0].total;
    }


async getById(id) {
    const result = await this.pool.request()
        .input('id', sql.Int, id)
        .query('SELECT * FROM Reservations WHERE ReservationID = @id');
    return result.recordset[0];
}
/*
// Připraveno pro případné rozšíření administrátorského rozhraní
// (zobrazení detailu rezervace).

async getDetailsByReservationId(reservationId) {
    const result = await this.pool.request()
        .input('id', sql.Int, reservationId)
        .query('SELECT * FROM ReservationDetails WHERE ReservationID = @id');
    return result.recordset;
}

// Připravená metoda pro mazání rezervace včetně vazebních záznamů.
// Aktuálně není využita v UI.

async delete(id) {
    const transaction = new sql.Transaction(this.pool);
    await transaction.begin();
    try {
        const request = new sql.Request(transaction);
        
        // Nejprve smaž detaily
        await request.input('id', sql.Int, id)
            .query('DELETE FROM ReservationDetails WHERE ReservationID = @id');
        
        // Pak smaž rezervaci
        await request.query('DELETE FROM Reservations WHERE ReservationID = @id');
        
        await transaction.commit();
    } catch (err) {
        await transaction.rollback();
        throw err;
    }
}
*/

    async insert(reservation, items) {
        const transaction = new sql.Transaction(this.pool);
        await transaction.begin();

        try {
            const request = new sql.Request(transaction);

            const insertRes = await request
                .input('userId', sql.Int, reservation.UserID)
                .input('date', sql.DateTime, reservation.ReservationDate)
                .query(`
                    INSERT INTO Reservations (UserID, ReservationDate)
                    VALUES (@userId, @date);
                    SELECT SCOPE_IDENTITY() AS id;
                `);

            const reservationId = insertRes.recordset[0].id;

            for (const item of items) {
                await request
                    .input('resvId', sql.Int, reservationId)
                    .input('resId', sql.Int, item.ResourceID)
                    .input('qty', sql.Int, item.Quantity)
                    .query(`
                        INSERT INTO ReservationDetails
                        (ReservationID, ResourceID, Quantity)
                        VALUES (@resvId, @resId, @qty)
                    `);
            }

            await transaction.commit();
            return reservationId;

        } catch (err) {
            await transaction.rollback();
            throw err;
        }
    }
}

module.exports = ReservationRepository;
