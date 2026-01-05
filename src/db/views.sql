USE ReservationSystem;
GO

-- View ResourceAvailability
IF OBJECT_ID('ResourceAvailability', 'V') IS NOT NULL
    DROP VIEW ResourceAvailability;
GO

CREATE VIEW ResourceAvailability AS
SELECT 
    r.ResourceID,
    r.ResourceName,
    r.Quantity as Celkem,
    ISNULL(SUM(rd.Quantity),0) as Rezervovano,
    (r.Quantity - ISNULL(SUM(rd.Quantity),0)) as Volne,
    rc.CategoryName
FROM Resources r
LEFT JOIN ReservationDetails rd ON r.ResourceID = rd.ResourceID
LEFT JOIN ResourceCategories rc ON r.CategoryID = rc.CategoryID
WHERE r.IsActive = 1
GROUP BY r.ResourceID, r.ResourceName, r.Quantity, rc.CategoryName;
GO

-- View ReservationOverview
IF OBJECT_ID('ReservationOverview', 'V') IS NOT NULL
    DROP VIEW ReservationOverview;
GO

CREATE VIEW ReservationOverview AS
SELECT r.ReservationID, u.UserName, rd.ResourceID, res.ResourceName, rd.Quantity, r.ReservationDate
FROM Reservations r
JOIN Users u ON r.UserID = u.UserID
JOIN ReservationDetails rd ON r.ReservationID = rd.ReservationID
JOIN Resources res ON rd.ResourceID = res.ResourceID;
GO
