import { Link } from "react-router-dom";
import { ArrowLeft, Home } from "lucide-react";

export function NotFoundPage() {
  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-6">
      <div className="max-w-md text-center">
        {/* 404 Text */}
        <div className="mb-8">
          <h1 className="text-9xl font-bold text-black mb-2">404</h1>
          <p className="text-2xl font-semibold text-gray-800">
            Page Not Found
          </p>
        </div>

        {/* Description */}
        <p className="text-gray-600 mb-8 text-lg">
          Sorry, the page you're looking for doesn't exist. It might have been
          moved or deleted.
        </p>

        {/* Action Buttons */}
        <div className="space-y-3">
          <Link
            to="/"
            className="flex items-center justify-center gap-2 w-full py-3 rounded-lg bg-black text-white hover:bg-gray-800 transition-colors font-medium"
          >
            <Home size={20} />
            Go to Home
          </Link>
          <button
            onClick={() => window.history.back()}
            className="flex items-center justify-center gap-2 w-full py-3 rounded-lg border-2 border-black text-black hover:bg-black hover:text-white transition-colors font-medium"
          >
            <ArrowLeft size={20} />
            Go Back
          </button>
        </div>

        {/* Quick Links */}
        <div className="mt-12 pt-8 border-t border-gray-200">
          <p className="text-sm text-gray-600 mb-4">Quick Links:</p>
          <div className="flex flex-col gap-2">
            <Link
              to="/browse"
              className="text-blue-600 hover:text-blue-800 transition-colors"
            >
              Browse New Cars
            </Link>
            <Link
              to="/used-cars"
              className="text-blue-600 hover:text-blue-800 transition-colors"
            >
              Browse Used Cars
            </Link>
            <Link
              to="/spare-parts"
              className="text-blue-600 hover:text-blue-800 transition-colors"
            >
              Browse Spare Parts
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
