import BaseRepository from "./base.repository.js";
import YeuCauMuonSach from "../models/YeuCauMuonSach.js";

class YeuCauMuonSachRepository extends BaseRepository {
  constructor() {
    super(YeuCauMuonSach);
  }

  async findAllPopulated() {
    return await this.findAll(
      {},
      {
        populate: ["ThongTinDocGia", "DanhSachSach.ThongTinSach"],
        sort: { NgayYeuCau: -1 },
      }
    );
  }

  async findByMaDocGia(maDocGia) {
    return await this.findAll(
      { MaDocGia: maDocGia },
      {
        populate: {
          path: "DanhSachSach.ThongTinSach",
          select: "TenSach HinhAnh DonGia TacGia",
        },
        sort: { NgayYeuCau: -1 },
      }
    );
  }

  async transitionStatus(id, expectedStatus, updateFields) {
    return await YeuCauMuonSach.findOneAndUpdate(
      { _id: id, TrangThai: expectedStatus },
      updateFields,
      { new: true }
    );
  }
}

export default new YeuCauMuonSachRepository();
