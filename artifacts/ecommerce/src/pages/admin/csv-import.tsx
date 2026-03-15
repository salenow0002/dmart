import { useState, useRef } from "react";
import { AdminLayout } from "@/components/layout/admin-layout";
import { adminApi } from "@/lib/admin-api";
import { Upload, FileText, CheckCircle, XCircle, Download, AlertTriangle, Eye } from "lucide-react";

interface PreviewRow {
  row: number;
  data: Record<string, string>;
  valid: boolean;
  error?: string;
}

interface ImportResult {
  total: number;
  imported: number;
  errors: number;
  results: Array<{ row: number; product?: { name: string } }>;
  errorDetails: Array<{ row: number; error: string }>;
}

function parseCSV(text: string): { headers: string[]; rows: string[][] } {
  const lines = text.split("\n").map(l => l.trim()).filter(Boolean);
  if (lines.length < 2) return { headers: [], rows: [] };
  const headers = lines[0].split(",").map(h => h.trim().replace(/^"|"$/g, ""));
  const rows = lines.slice(1).map(line => {
    const vals: string[] = [];
    let current = "";
    let inQuotes = false;
    for (const char of line) {
      if (char === '"') { inQuotes = !inQuotes; continue; }
      if (char === "," && !inQuotes) { vals.push(current.trim()); current = ""; continue; }
      current += char;
    }
    vals.push(current.trim());
    return vals;
  });
  return { headers, rows };
}

const REQUIRED_FIELDS = ["name", "price"];

function validateRow(headers: string[], values: string[], rowNum: number): PreviewRow {
  const data: Record<string, string> = {};
  headers.forEach((h, i) => { data[h] = values[i] || ""; });

  const missingFields = REQUIRED_FIELDS.filter(f => !data[f]?.trim());
  if (missingFields.length) {
    return { row: rowNum, data, valid: false, error: `Missing: ${missingFields.join(", ")}` };
  }
  if (isNaN(Number(data.price)) || Number(data.price) <= 0) {
    return { row: rowNum, data, valid: false, error: "Invalid price" };
  }
  return { row: rowNum, data, valid: true };
}

export default function AdminCSVImport() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<PreviewRow[] | null>(null);
  const [previewHeaders, setPreviewHeaders] = useState<string[]>([]);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [step, setStep] = useState<"upload" | "preview" | "result">("upload");
  const fileRef = useRef<HTMLInputElement>(null);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const f = e.dataTransfer.files[0];
    if (f && f.name.endsWith(".csv")) handleFileSelect(f);
  };

  const handleFileSelect = async (f: File) => {
    setFile(f);
    setError("");
    setResult(null);
    try {
      const text = await f.text();
      const { headers, rows } = parseCSV(text);
      if (!headers.length || !rows.length) {
        setError("CSV file is empty or has no data rows");
        return;
      }
      setPreviewHeaders(headers);
      setPreview(rows.map((r, i) => validateRow(headers, r, i + 2)));
      setStep("preview");
    } catch {
      setError("Failed to parse CSV file");
    }
  };

  const handleImport = async () => {
    if (!file) return;
    setLoading(true);
    setError("");
    try {
      const data = await adminApi.importCSV(file);
      setResult(data);
      setStep("result");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Import failed";
      setError(msg);
    }
    setLoading(false);
  };

  const handleReset = () => {
    setFile(null);
    setPreview(null);
    setResult(null);
    setError("");
    setStep("upload");
  };

  const validCount = preview?.filter(r => r.valid).length || 0;
  const invalidCount = preview?.filter(r => !r.valid).length || 0;

  return (
    <AdminLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">CSV Import</h1>
        <p className="text-sm text-gray-500">Bulk import products from CSV file</p>
      </div>

      <div className="flex items-center gap-3 mb-6">
        {["Upload", "Preview", "Result"].map((label, i) => (
          <div key={label} className="flex items-center gap-2">
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
              i === ["upload", "preview", "result"].indexOf(step) ? "bg-[#E31E24] text-white" :
              i < ["upload", "preview", "result"].indexOf(step) ? "bg-green-500 text-white" : "bg-gray-200 text-gray-500"
            }`}>{i + 1}</div>
            <span className="text-sm font-medium text-gray-700">{label}</span>
            {i < 2 && <div className="w-8 h-px bg-gray-300" />}
          </div>
        ))}
      </div>

      {step === "upload" && (
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div
              onDrop={handleDrop}
              onDragOver={e => e.preventDefault()}
              onClick={() => fileRef.current?.click()}
              className="bg-white border-2 border-dashed border-gray-300 rounded-xl p-12 text-center cursor-pointer hover:border-[#E31E24] hover:bg-red-50/30 transition-colors"
            >
              <Upload className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600 font-medium">Drag & drop your CSV file here</p>
              <p className="text-sm text-gray-400 mt-1">or click to browse</p>
              <input ref={fileRef} type="file" accept=".csv" className="hidden"
                onChange={e => { if (e.target.files?.[0]) handleFileSelect(e.target.files[0]); }} />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" /> {error}
              </div>
            )}

            <a href={adminApi.getCSVTemplate()} download
              className="inline-flex items-center gap-2 text-sm text-[#E31E24] hover:underline">
              <Download className="w-4 h-4" /> Download sample CSV template
            </a>
          </div>

          <div className="bg-white rounded-xl border p-6">
            <h3 className="font-bold text-gray-800 mb-3">CSV Format Guide</h3>
            <p className="text-sm text-gray-600 mb-2">Required columns: <strong>name</strong>, <strong>price</strong></p>
            <p className="text-sm text-gray-600 mb-3">Optional: description, originalPrice, stock, categoryId, imageUrl, rating, featured, weight, unit</p>
            <div className="text-xs text-gray-500 bg-gray-50 p-3 rounded font-mono">
              name,price,originalPrice,stock<br />
              "Premium Almonds",599,899,100<br />
              "Raw Cashews",749,999,50
            </div>
          </div>
        </div>
      )}

      {step === "preview" && preview && (
        <div className="space-y-4">
          <div className="flex items-center gap-4 flex-wrap">
            {file && (
              <div className="bg-white rounded-xl border border-gray-200 px-4 py-2 flex items-center gap-3">
                <FileText className="w-5 h-5 text-[#E31E24]" />
                <div>
                  <p className="font-medium text-sm text-gray-800">{file.name}</p>
                  <p className="text-[10px] text-gray-400">{(file.size / 1024).toFixed(1)} KB</p>
                </div>
              </div>
            )}
            <div className="flex gap-3">
              <div className="bg-green-50 border border-green-200 rounded-lg px-3 py-1.5 text-sm">
                <span className="font-bold text-green-700">{validCount}</span> <span className="text-green-600">valid rows</span>
              </div>
              <div className="bg-red-50 border border-red-200 rounded-lg px-3 py-1.5 text-sm">
                <span className="font-bold text-red-700">{invalidCount}</span> <span className="text-red-600">errors</span>
              </div>
            </div>
            <div className="flex-1" />
            <button onClick={handleReset} className="text-sm text-gray-500 hover:text-gray-700">Cancel</button>
            <button onClick={handleImport} disabled={loading || validCount === 0}
              className="px-5 py-2 bg-[#E31E24] text-white font-semibold rounded-lg hover:bg-red-700 disabled:opacity-50 flex items-center gap-2">
              <Eye className="w-4 h-4" /> {loading ? "Importing..." : `Import ${validCount} Products`}
            </button>
          </div>

          <div className="bg-white rounded-xl border overflow-hidden">
            <div className="overflow-x-auto max-h-96">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 sticky top-0">
                  <tr>
                    <th className="px-3 py-2 text-left text-xs font-bold text-gray-600">Row</th>
                    <th className="px-3 py-2 text-left text-xs font-bold text-gray-600">Status</th>
                    {previewHeaders.slice(0, 6).map(h => (
                      <th key={h} className="px-3 py-2 text-left text-xs font-bold text-gray-600">{h}</th>
                    ))}
                    {previewHeaders.length > 6 && <th className="px-3 py-2 text-xs text-gray-400">+{previewHeaders.length - 6} more</th>}
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {preview.map(row => (
                    <tr key={row.row} className={row.valid ? "hover:bg-gray-50" : "bg-red-50/50"}>
                      <td className="px-3 py-2 text-xs text-gray-500">{row.row}</td>
                      <td className="px-3 py-2">
                        {row.valid ? (
                          <CheckCircle className="w-4 h-4 text-green-500" />
                        ) : (
                          <span className="text-[10px] text-red-600 font-medium">{row.error}</span>
                        )}
                      </td>
                      {previewHeaders.slice(0, 6).map(h => (
                        <td key={h} className="px-3 py-2 text-xs text-gray-700 max-w-32 truncate">{row.data[h] || "—"}</td>
                      ))}
                      {previewHeaders.length > 6 && <td />}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {step === "result" && result && (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-white rounded-xl border p-4 text-center">
              <p className="text-2xl font-bold text-gray-800">{result.total}</p>
              <p className="text-xs text-gray-500">Total Rows</p>
            </div>
            <div className="bg-green-50 rounded-xl border border-green-200 p-4 text-center">
              <p className="text-2xl font-bold text-green-700">{result.imported}</p>
              <p className="text-xs text-green-600">Imported</p>
            </div>
            <div className="bg-red-50 rounded-xl border border-red-200 p-4 text-center">
              <p className="text-2xl font-bold text-red-700">{result.errors}</p>
              <p className="text-xs text-red-600">Errors</p>
            </div>
          </div>

          {result.results?.length > 0 && (
            <div className="bg-white rounded-xl border overflow-hidden">
              <div className="px-4 py-3 bg-green-50 border-b font-medium text-green-800 text-sm flex items-center gap-2">
                <CheckCircle className="w-4 h-4" /> Imported Products
              </div>
              <div className="max-h-48 overflow-y-auto divide-y">
                {result.results.map(r => (
                  <div key={r.row} className="px-4 py-2 text-sm flex justify-between">
                    <span>Row {r.row}: {r.product?.name}</span>
                    <span className="text-green-600">✓</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {result.errorDetails?.length > 0 && (
            <div className="bg-white rounded-xl border overflow-hidden">
              <div className="px-4 py-3 bg-red-50 border-b font-medium text-red-800 text-sm flex items-center gap-2">
                <XCircle className="w-4 h-4" /> Errors
              </div>
              <div className="max-h-48 overflow-y-auto divide-y">
                {result.errorDetails.map((e, i) => (
                  <div key={i} className="px-4 py-2 text-sm">
                    <span className="font-medium">Row {e.row}:</span> <span className="text-red-600">{e.error}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <button onClick={handleReset}
            className="px-5 py-2 bg-[#E31E24] text-white font-semibold rounded-lg hover:bg-red-700">
            Import Another File
          </button>
        </div>
      )}
    </AdminLayout>
  );
}
