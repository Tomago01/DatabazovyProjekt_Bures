const sql = require('mssql');

class UserRepository {
    constructor(pool) {
        this.pool = pool;
    }

    // vrati vsechny uzivatele
    async getAll() {
        const result = await this.pool.request().query('SELECT * FROM Users');
        return result.recordset;
    }

    // vrati uzi podle id
    async getById(id) {
        const result = await this.pool.request()
            .input('id', sql.Int, id)
            .query('SELECT * FROM Users WHERE UserID = @id');
        return result.recordset[0];
    }

    // existuje uzi podle jmena
    async existsByName(name) {
        const result = await this.pool.request()
            .input('name', sql.NVarChar, name)
            .query('SELECT 1 FROM Users WHERE UserName = @name');
        return result.recordset.length > 0;
    }

    // vlozeni noveho uzivatele jen pokud neexistuje
    async insert(user) {
        if (await this.existsByName(user.UserName)) {
            return null;
        }
        const result = await this.pool.request()
            .input('name', sql.NVarChar, user.UserName)
            .query('INSERT INTO Users (UserName) VALUES (@name); SELECT SCOPE_IDENTITY() AS id;');
        return result.recordset[0].id;
    }

    // aktualizuje uzi
    async update(user) {
        await this.pool.request()
            .input('id', sql.Int, user.UserID)
            .input('name', sql.NVarChar, user.UserName)
            .query('UPDATE Users SET UserName=@name WHERE UserID=@id');
    }

    // smaze uzi
    async delete(id) {
        await this.pool.request()
            .input('id', sql.Int, id)
            .query('DELETE FROM Users WHERE UserID=@id');
    }
}

module.exports = UserRepository;
