const fs = require('fs').promises;

class ImportService {
    constructor(userRepo, resourceRepo) {
        this.userRepo = userRepo;
        this.resourceRepo = resourceRepo;
    }

    async importFromJson(filePath) {
        try {
            const data = await fs.readFile(filePath, 'utf8');
            const jsonData = JSON.parse(data);

            let count = 0;

            if (jsonData.users) {
                for (const user of jsonData.users) {
                    await this.userRepo.insert(user);
                    count++;
                }
            }

            if (jsonData.resources) {
                for (const resource of jsonData.resources) {
                    await this.resourceRepo.insert(resource);
                    count++;
                }
            }

            return { success: true, count };
        } catch (error) {
            throw new Error(`Import failed: ${error.message}`);
        }
    }
}

module.exports = ImportService;
