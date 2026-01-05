class ReportService {
    constructor(pool) {
        this.pool = pool;
    }

    async getReservationReport() {
        const query = `
            SELECT 
                u.UserName,
                r.ResourceName,
                COUNT(rd.ReservationDetailID) as PocetRezervaci,
                SUM(rd.Quantity) as CelkemKusu,
                MIN(res.ReservationDate) as PrvniRezervace,
                MAX(res.ReservationDate) as PosledniRezervace
            FROM Users u
            JOIN Reservations res ON u.UserID = res.UserID
            JOIN ReservationDetails rd ON res.ReservationID = rd.ReservationID
            JOIN Resources r ON rd.ResourceID = r.ResourceID
            GROUP BY u.UserName, r.ResourceName
            ORDER BY PocetRezervaci DESC;
        `;
        const result = await this.pool.request().query(query);
        return result.recordset;
    }
}

module.exports = ReportService;
