const sql = require('mssql');

class ResourceRepository {
    constructor(pool) {
        this.pool = pool;
    }

    // vrati vsechny zdroje ale ignoruje kategorii
    async getAll() {
        const result = await this.pool.request().query('SELECT * FROM Resources');
        return result.recordset;
    }

    // vrati vsechny zdroje i s nazvem kategorie
    async getAllWithCategory() {
        const result = await this.pool.request().query(`
            SELECT r.ResourceID, r.ResourceName, r.Quantity, r.IsActive, r.CategoryID, rc.CategoryName
            FROM Resources r
            LEFT JOIN ResourceCategories rc ON r.CategoryID = rc.CategoryID
            ORDER BY r.ResourceID
        `);
        return result.recordset;
    }
    async getById(id) {
    const result = await this.pool.request()
        .input('id', sql.Int, id)
        .query('SELECT * FROM Resources WHERE ResourceID = @id');

    return result.recordset[0];
}


    // pridani noveho zdroje
    async insert(resource) {
        const result = await this.pool.request()
            .input('name', sql.NVarChar, resource.ResourceName)
            .input('qty', sql.Int, resource.Quantity)
            .input('active', sql.Bit, resource.IsActive)
            .input('cat', sql.Int, resource.CategoryID)
            .query(`
                INSERT INTO Resources (ResourceName, Quantity, IsActive, CategoryID)
                VALUES (@name, @qty, @active, @cat);
                SELECT SCOPE_IDENTITY() AS id;
            `);
        return result.recordset[0].id;
    }
}

module.exports = ResourceRepository;
