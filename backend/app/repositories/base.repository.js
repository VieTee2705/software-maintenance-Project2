/**
 * Lớp Repository cơ sở đóng gói các thao tác truy vấn Mongoose dùng chung
 */
export default class BaseRepository {
  constructor(model) {
    this.model = model;
  }

  async create(data) {
    const doc = new this.model(data);
    return await doc.save();
  }

  async findAll(filter = {}, options = {}) {
    let query = this.model.find(filter);
    if (options.select) query = query.select(options.select);
    if (options.sort) query = query.sort(options.sort);
    if (options.populate) {
      const pops = Array.isArray(options.populate)
        ? options.populate
        : [options.populate];
      for (const pop of pops) {
        query = query.populate(pop);
      }
    }
    return await query;
  }

  async findById(id, options = {}) {
    let query = this.model.findById(id);
    if (options.select) query = query.select(options.select);
    if (options.populate) {
      const pops = Array.isArray(options.populate)
        ? options.populate
        : [options.populate];
      for (const pop of pops) {
        query = query.populate(pop);
      }
    }
    return await query;
  }

  async findOne(filter, options = {}) {
    let query = this.model.findOne(filter);
    if (options.select) query = query.select(options.select);
    return await query;
  }

  async updateById(id, data, options = {}) {
    return await this.model.findByIdAndUpdate(id, data, {
      new: true,
      runValidators: true,
      ...options,
    });
  }

  async deleteById(id) {
    return await this.model.findByIdAndDelete(id);
  }

  async deleteMany(filter = {}) {
    const res = await this.model.deleteMany(filter);
    return res.deletedCount || 0;
  }
}
