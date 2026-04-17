"use client";



import { useState } from "react";
import Header from './component/Header';
import UploadCard from './component/UploadCard';
import ResultSection from './component/ResultSection';
import HistorySection from './component/HistorySection';

export default function Page() {
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);

  return (
    <div className="bg-[#0f172a]">

  <Header/>

      <main className="max-w-7xl w-full mx-auto p-6 space-y-6 ">

        <UploadCard setResult={setResult} setHistory={setHistory} />

        <ResultSection data={result} />

        <HistorySection setResult={setResult} history={history} setHistory={setHistory} />

      </main>
    </div>
   
  );
}