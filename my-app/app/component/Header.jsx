export default function Header() {
    return (
        <header className="p-4 lg:p-6 border-b border-gray-500 flex justify-between text-white">
            <h1 className="font-semibold text-white">AI File Extractor</h1>
            <span className="text-sm text-gray-400 ">
                PDF / CSV / XLSX → Gemini → Firestore
            </span>
        </header>
    );
}