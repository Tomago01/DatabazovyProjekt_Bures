USE ReservationSystem;
GO

-- pokud neexistuje tak vytvoreni dvou kategorii
IF NOT EXISTS (SELECT 1 FROM ResourceCategories)
BEGIN
    INSERT INTO ResourceCategories (CategoryName, CategoryType) 
    VALUES 
        ('Elektronika', 'ELEKTRONIKA'),
        ('Nábytek', 'NÁBYTEK');
END
GO

--vlozeni dvou uzivatelu
IF NOT EXISTS (SELECT 1 FROM Users)
BEGIN
    INSERT INTO Users (UserName) 
    VALUES 
        ('Tomáš Novák'),
        ('Anna Svobodová');
END
GO

--vlozeni dvou zdroju
DECLARE @catId INT = (SELECT TOP 1 CategoryID FROM ResourceCategories WHERE CategoryType = 'ELEKTRONIKA');

IF NOT EXISTS (SELECT 1 FROM Resources)
BEGIN
    INSERT INTO Resources (ResourceName, Quantity, IsActive, CategoryID)
    VALUES 
        ('Projektor Epson', 5, 1, @catId),
        ('Notebook Dell', 10, 1, @catId);
END
GO

-- jedna rezervace pro test
BEGIN TRANSACTION;
BEGIN TRY
    DECLARE @UserID INT = (SELECT TOP 1 UserID FROM Users);
    DECLARE @ResourceID INT = (SELECT TOP 1 ResourceID FROM Resources);
    
    INSERT INTO Reservations (UserID) VALUES (@UserID);
    DECLARE @ReservationID INT = SCOPE_IDENTITY();
    
    INSERT INTO ReservationDetails (ReservationID, ResourceID, Quantity)
    VALUES (@ReservationID, @ResourceID, 1);
    
    COMMIT TRANSACTION;
END TRY
BEGIN CATCH
    ROLLBACK TRANSACTION;
    THROW;
END CATCH
GO