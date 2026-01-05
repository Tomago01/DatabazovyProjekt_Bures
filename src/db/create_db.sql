IF DB_ID('ReservationSystem') IS NULL
BEGIN
    CREATE DATABASE ReservationSystem;
END
GO

-- univerzalni login
IF NOT EXISTS (SELECT * FROM sys.server_principals WHERE name = 'appuser')
BEGIN
    CREATE LOGIN appuser WITH PASSWORD = 'Heslo123!';
END
GO

USE ReservationSystem;
GO

IF NOT EXISTS (SELECT * FROM sys.database_principals WHERE name = 'appuser')
BEGIN
    CREATE USER appuser FOR LOGIN appuser;
    ALTER ROLE db_owner ADD MEMBER appuser;
END
GO
