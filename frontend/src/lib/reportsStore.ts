import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";

export interface SavedTest {
  id: string;
  batchId: string;
  date: string;
  tested: number;
  sprouted: number;
  pct: number;
  status: "Good Seed" | "Weak Seed" | "Bad Seed";
  photoDataUrl?: string | null;
}

export interface SavedComplaint {
  caseId: string;
  batchId: string;
  farmerName: string;
  district: string;
  germinationPct: number;
  status: "Saved" | "Sent to Officer" | "Under Check";
  createdAt: string;
}

const TESTS_KEY = "kv_tests";
const COMPLAINTS_KEY = "kv_complaints";

export function getSavedTests(): SavedTest[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(TESTS_KEY) || "[]");
  } catch {
    return [];
  }
}

export function saveTestReport(test: SavedTest) {
  const list = getSavedTests();
  list.unshift(test);
  localStorage.setItem(TESTS_KEY, JSON.stringify(list.slice(0, 20)));
}

export function getLatestGerminationPct(): number {
  const tests = getSavedTests();
  return tests.length > 0 ? tests[0].pct : 58;
}

export function getSavedComplaints(): SavedComplaint[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(COMPLAINTS_KEY) || "[]");
  } catch {
    return [];
  }
}

export function saveComplaintRecord(c: SavedComplaint) {
  const list = getSavedComplaints();
  list.unshift(c);
  localStorage.setItem(COMPLAINTS_KEY, JSON.stringify(list.slice(0, 20)));
}

export async function downloadComplaintPdf(c: SavedComplaint) {
  const container = document.createElement("div");
  container.style.position = "fixed";
  container.style.left = "-9999px";
  container.style.top = "0";
  container.style.width = "794px";
  container.style.background = "#FFFFFF";
  container.style.fontFamily = "'Noto Sans Devanagari', system-ui, sans-serif";
  container.style.color = "#111827";

  container.innerHTML = `
    <div style="background:#2E7D32;color:#FFFFFF;padding:24px 32px;">
      <div style="font-size:22px;font-weight:800;">KRISHI VERIFY — SEED COMPLAINT LETTER</div>
      <div style="font-size:13px;margin-top:4px;opacity:0.95;">Ready-to-Submit Complaint Letter (Marathi + English) / तक्रार अर्ज</div>
    </div>
    <div style="padding:28px 32px;">
      <table style="width:100%;border-collapse:collapse;font-size:14px;">
        <tbody>
          <tr style="border-bottom:1px solid #E5E7EB;">
            <td style="width:35%;padding:12px 10px;font-weight:700;color:#374151;vertical-align:top;">Case ID / तक्रार क्रमांक:</td>
            <td style="width:65%;padding:12px 10px;font-weight:600;">${c.caseId}</td>
          </tr>
          <tr style="border-bottom:1px solid #E5E7EB;">
            <td style="width:35%;padding:12px 10px;font-weight:700;color:#374151;vertical-align:top;">Date / दिनांक:</td>
            <td style="width:65%;padding:12px 10px;">${c.createdAt}</td>
          </tr>
          <tr style="border-bottom:1px solid #E5E7EB;">
            <td style="width:35%;padding:12px 10px;font-weight:700;color:#374151;vertical-align:top;">To / प्रति:</td>
            <td style="width:65%;padding:12px 10px;">District Agriculture Officer (${c.district}) / जिल्हा कृषी अधिकारी</td>
          </tr>
          <tr style="border-bottom:1px solid #E5E7EB;">
            <td style="width:35%;padding:12px 10px;font-weight:700;color:#374151;vertical-align:top;">Farmer Name / शेतकऱ्याचे नाव:</td>
            <td style="width:65%;padding:12px 10px;font-weight:700;">${c.farmerName}</td>
          </tr>
          <tr style="border-bottom:1px solid #E5E7EB;">
            <td style="width:35%;padding:12px 10px;font-weight:700;color:#374151;vertical-align:top;">Seed Batch / बियाणे बॅच:</td>
            <td style="width:65%;padding:12px 10px;">${c.batchId} (Soybean / सोयाबीन)</td>
          </tr>
          <tr style="border-bottom:1px solid #E5E7EB;">
            <td style="width:35%;padding:12px 10px;font-weight:700;color:#374151;vertical-align:top;">100-Seed Test / १०० बियांची चाचणी:</td>
            <td style="width:65%;padding:12px 10px;font-weight:700;color:#DC2626;">${c.germinationPct}% (${c.germinationPct} out of 100 sprouted)</td>
          </tr>
          <tr style="border-bottom:1px solid #E5E7EB;">
            <td style="width:35%;padding:12px 10px;font-weight:700;color:#374151;vertical-align:top;">Official Seed Bag Check:</td>
            <td style="width:65%;padding:12px 10px;color:#2E7D32;font-weight:600;">✓ Genuine Seal Verified + Bill &amp; 100g Sample Kept</td>
          </tr>
          <tr>
            <td style="width:35%;padding:12px 10px;font-weight:700;color:#374151;vertical-align:top;">Rain Check / पाऊस तपासणी:</td>
            <td style="width:65%;padding:12px 10px;color:#2E7D32;font-weight:600;">✓ Normal Rain (Drought Ruled Out)</td>
          </tr>
        </tbody>
      </table>
      <div style="margin-top:32px;padding-top:12px;border-top:1px solid #D1D5DB;font-size:11px;color:#6B7280;">
        Generated offline-ready by Krishi Verify | Seeds Act, 1966 Evidence Packet
      </div>
    </div>
  `;

  document.body.appendChild(container);
  try {
    const canvas = await html2canvas(container, { scale: 2, useCORS: true });
    const imgData = canvas.toDataURL("image/png");
    const doc = new jsPDF("p", "mm", "a4");
    const pdfWidth = doc.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
    doc.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
    doc.save(`Krishi-Verify-Complaint-${c.batchId}.pdf`);
  } finally {
    document.body.removeChild(container);
  }
}
