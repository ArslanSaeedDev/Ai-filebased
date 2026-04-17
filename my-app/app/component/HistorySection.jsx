"use client";

import { useEffect, useState } from "react";

export default function HistorySection({ history, setHistory, setResult }) {
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    setLoading(true);

    try {
      const res = await fetch("http://localhost:5000/api/files");
      const json = await res.json();

      if (json.success) {
        setHistory(json.data);
      }
    } catch (err) {
      console.log(err.message);
    } finally {
      setLoading(false);
    }
  };

  const openFile = async (id) => {
    try {
      const res = await fetch(`http://localhost:5000/api/files/${id}`);
      const json = await res.json();

      if (json.success) {
        setResult(json.data);
      }
    } catch (err) {
      console.log(err.message);
    }
  };

  return (
    <section className="p-6 rounded-2xl bg-[#111A2E] border border-[#22314F] shadow-lg">

      <div className="flex justify-between items-center">
        <h2 className="text-white font-semibold">History</h2>

        <button
          onClick={loadHistory}
          className="px-3 py-1 text-xs rounded-lg bg-[#1F2A44] border border-[#22314F] text-gray-300 hover:bg-[#243250]"
        >
          Refresh
        </button>
      </div>

      <div className="mt-4 space-y-2">

        {loading ? (
          <>
            <Skeleton />
            <Skeleton />
            <Skeleton />
          </>
        ) : history.length === 0 ? (
          <p className="text-gray-400 text-sm">No files uploaded yet.</p>
        ) : (
          history.map((item) => (
            <div
              key={item.id}
              onClick={() => openFile(item.id)}
              className="p-3 rounded-xl bg-[#0F172A] border border-[#22314F] hover:border-[#38BDF8] cursor-pointer transition flex justify-between"
            >
              <span className="text-gray-200 font-medium truncate">
                {item.fileName}
              </span>

              <span className="text-xs text-gray-400">
                {item.kind}
              </span>
            </div>
          ))
        )}

      </div>
    </section>
  );
}

/* SKELETON LOADER */
function Skeleton() {
  return (
    <div className="h-12 rounded-xl bg-[#1F2A44] animate-pulse" />
  );
}