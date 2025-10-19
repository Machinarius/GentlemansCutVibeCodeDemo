import { BARBERS } from '@/constants/barbers';

export const barberRepository = {
  async findAll() {
    return BARBERS;
  },

  async findById(id: string) {
    return BARBERS.find((b) => b.id === id) || null;
  },

  async findByName(name: string) {
    return BARBERS.find((b) => b.name.toLowerCase() === name.toLowerCase()) || null;
  },
};
