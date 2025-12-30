import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-8">Laravel Breeze + Next.js</h1>
        <div className="space-x-4">
          <Link
            href="/login"
            className="inline-block bg-blue-500 text-white px-6 py-3 rounded-md hover:bg-blue-600 font-semibold"
          >
            Login
          </Link>
          <Link
            href="/register"
            className="inline-block bg-green-500 text-white px-6 py-3 rounded-md hover:bg-green-600 font-semibold"
          >
            Register
          </Link>
        </div>
      </div>
    </div>
  );
}