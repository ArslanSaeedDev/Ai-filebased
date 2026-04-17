"use client";

import { useState } from "react";

export default function UploadCard({ setResult, setHistory }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const uploadFile = async () => {
    if (!file || loading) return;

    setLoading(true);

    try {
      const fd = new FormData();
      fd.append("file", file);

      const res = await fetch("http://localhost:5000/api/files/upload", {
        method: "POST",
        body: fd,
      });

      const json = await res.json();

      if (!json.success) throw new Error("Upload failed");

      setResult(json.data);

      const historyRes = await fetch("http://localhost:5000/api/files");
      const historyJson = await historyRes.json();
      setHistory(historyJson.data);
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="p-6 rounded-2xl bg-[#111A2E] border border-[#22314F] shadow-lg">

      <h2 className="text-lg font-semibold text-white">
        Upload a file
      </h2>

      <p className="text-sm text-gray-400 mt-1">
        PDF, CSV, XLSX supported
      </p>

      <div className="mt-4 flex items-center gap-4">

        <label className="cursor-pointer px-4 py-2 rounded-xl bg-[#1F2A44] border border-[#22314F] text-sm text-gray-300 hover:bg-[#243250] transition">
          Choose File
          <input
            type="file"
            accept=".pdf,.csv,.xls,.xlsx"
            onChange={(e) => setFile(e.target.files[0])}
            className="hidden"
          />
        </label>

        <span className="text-sm text-gray-400 truncate max-w-[200px]">
          {file ? file.name : "No file selected"}
        </span>
      </div>
      <button
        onClick={uploadFile}
        disabled={!file || loading}
        className={`mt-5 w-full flex items-center justify-center gap-2 py-3 rounded-xl font-medium transition
        ${
          loading || !file
            ? "bg-gray-600 cursor-not-allowed text-gray-300"
            : "bg-[#38BDF8] hover:bg-[#22A9E0] text-black"
        }`}
      >
        {loading ? (
          <>
            <Spinner />
            Uploading...
          </>
        ) : (
          "Upload & Extract"
        )}
      </button>
    </section>
  );
}

function Spinner() {
  return (
    <div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
  );
}