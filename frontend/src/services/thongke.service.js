import axios from "axios";

const API_BASE = "http://localhost:3000/api/v1/thongke";

class ThongKeService {
  async getOverview() {
    const res = await axios.get(`${API_BASE}/overview`);
    return res.data;
  }

  async downloadReport(type = "muonsach", format = "xlsx") {
    const res = await axios.get(`${API_BASE}/export`, {
      params: { type, format },
      responseType: "blob",
    });

    const ext = format === "csv" ? "csv" : "xlsx";
    const fileMap = {
      muonsach: `bao-cao-muon-tra.${ext}`,
      sach: `bao-cao-sach.${ext}`,
      docgia: `bao-cao-doc-gia.${ext}`,
    };
    const filename = fileMap[type] || `bao-cao.${ext}`;

    const blobUrl = URL.createObjectURL(new Blob([res.data]));
    const link = document.createElement("a");
    link.href = blobUrl;
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(blobUrl);
  }
}

export default new ThongKeService();
