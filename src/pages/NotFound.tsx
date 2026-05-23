import { Link } from "react-router";
import { Home } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#121212] flex flex-col items-center justify-center px-4">
      <h1 className="text-6xl font-bold text-white mb-4">404</h1>
      <p className="text-[#7a7a7a] text-sm mb-8">This page doesn't exist.</p>
      <Link to="/" className="btn-primary text-sm py-2.5 px-6 inline-flex">
        <Home size={16} /> Go Home
      </Link>
    </div>
  );
}
