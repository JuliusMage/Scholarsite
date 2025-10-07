import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center items-center">
      <main className="text-center p-8">
        <h1 className="text-5xl font-bold text-gray-800 mb-4">
          ScholarLink
        </h1>
        <p className="text-xl text-gray-600 mb-8">
          Discover and apply for scholarships that match your goals.
        </p>
        <div className="flex justify-center items-center gap-4">
          <input
            type="text"
            placeholder="Search for scholarships..."
            className="w-full max-w-md px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <Link href="/scholarships" className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition-colors">
            View All Scholarships
          </Link>
        </div>
      </main>
    </div>
  );
}