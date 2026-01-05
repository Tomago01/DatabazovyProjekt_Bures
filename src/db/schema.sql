USE ReservationSystem;
GO

--vytvoreni tabulka uzivatelu
IF OBJECT_ID('Users') IS NULL
BEGIN
    CREATE TABLE Users (
        UserID INT IDENTITY PRIMARY KEY,
        UserName NVARCHAR(50) NOT NULL
    );
END

--vytvoreni tabulky zdroju
IF OBJECT_ID('Resources') IS NULL
BEGIN
    CREATE TABLE Resources (
        ResourceID INT IDENTITY PRIMARY KEY,
        ResourceName NVARCHAR(50) NOT NULL,
        Quantity INT NOT NULL,
        IsActive BIT DEFAULT 1,
        CategoryID INT NULL
    );
END

--vytvoreni tabulky reservaci
IF OBJECT_ID('Reservations') IS NULL
BEGIN
    CREATE TABLE Reservations (
        ReservationID INT IDENTITY PRIMARY KEY,
        UserID INT FOREIGN KEY REFERENCES Users(UserID),
        ReservationDate DATETIME DEFAULT GETDATE()
    );
END

--vytvoreni tabulky pro detail rezervace
IF OBJECT_ID('ReservationDetails') IS NULL
BEGIN
    CREATE TABLE ReservationDetails (
        ReservationDetailID INT IDENTITY PRIMARY KEY,
        ReservationID INT FOREIGN KEY REFERENCES Reservations(ReservationID),
        ResourceID INT FOREIGN KEY REFERENCES Resources(ResourceID),
        Quantity INT NOT NULL
    );
END

--vytvoreni tabulky kategorii na zdroje
IF OBJECT_ID('ResourceCategories') IS NULL
BEGIN
    CREATE TABLE ResourceCategories (
        CategoryID INT IDENTITY PRIMARY KEY,
        CategoryName NVARCHAR(50) NOT NULL,
        CategoryType NVARCHAR(20) NOT NULL CHECK (CategoryType IN ('ELEKTRONIKA', 'NÁBYTEK', 'POMÙCKY'))
    );
END

-- FK Resources ----> ResourceCategories
ALTER TABLE Resources
ADD CONSTRAINT FK_Resources_Categories FOREIGN KEY (CategoryID) REFERENCES ResourceCategories(CategoryID);
GO

--odstraneni duplicit pokud se nejake omylem dostaly
WITH cte_users AS (
    SELECT UserID, ROW_NUMBER() OVER(PARTITION BY UserName ORDER BY UserID) AS rn
    FROM Users
)
DELETE FROM cte_users WHERE rn > 1;

WITH cte_resources AS (
    SELECT ResourceID, ROW_NUMBER() OVER(PARTITION BY ResourceName ORDER BY ResourceID) AS rn
    FROM Resources
)
DELETE FROM cte_resources WHERE rn > 1;
GO

-- Pøidání UNIQUE constraintù
ALTER TABLE Users ADD CONSTRAINT UQ_UserName UNIQUE(UserName);
ALTER TABLE Resources ADD CONSTRAINT UQ_ResourceName UNIQUE(ResourceName);
GO
