class ReservationService {
    constructor(reservationRepo, resourceRepo) {
        this.reservationRepo = reservationRepo;
        this.resourceRepo = resourceRepo;
    }

    async createReservation(userId, items) {
        for (const item of items) {
            const resource = await this.resourceRepo.getById(item.ResourceID);
            const reserved = await this.reservationRepo.getReservedQuantity(item.ResourceID);

            const available = resource.Quantity - reserved;

            if (item.Quantity > available) {
                throw new Error(
                    `Nelze rezervovat ${item.Quantity} ks zdroje "${resource.ResourceName}". Dostupné množství: ${available}.`
                );
            }
        }

        const reservation = {
            UserID: userId,
            ReservationDate: new Date()
        };

        return await this.reservationRepo.insert(reservation, items);
    }
}

module.exports = ReservationService;
