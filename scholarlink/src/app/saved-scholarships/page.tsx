'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import type { Scholarship } from '@/types';

export default function SavedScholarshipsPage() {
  const [savedScholarships, setSavedScholarships] = useState<Scholarship[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchSavedScholarships = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        setError('You must be logged in to view saved scholarships.');
        setLoading(false);
        return;
      }

      try {
        const res = await fetch('/api/saved-scholarships', {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });

        if (res.ok) {
          const data = await res.json();
          setSavedScholarships(data);
        } else {
          const data = await res.json();
          setError(data.message || 'Failed to fetch saved scholarships.');
        }
      } catch (err) {
        setError('An unexpected error occurred.');
      } finally {
        setLoading(false);
      }
    };

    fetchSavedScholarships();
  }, []);

  if (loading) {
    return <div className="text-center py-10">Loading...</div>;
  }

  if (error) {
    return <div className="text-center py-10 text-red-500">{error}</div>;
  }

  return (
    <div className="container mx-auto p-8">
      <h1 className="text-4xl font-bold text-gray-800 mb-8">Your Saved Scholarships</h1>
      {savedScholarships.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {savedScholarships.map((scholarship) => (
            <div key={scholarship.id} className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow">
              <h2 className="text-2xl font-bold mb-2 text-gray-800">
                <Link href={`/scholarships/${scholarship.id}`} className="hover:text-blue-600">
                  {scholarship.title}
                </Link>
              </h2>
              <p className="text-gray-600 mb-2"><strong>Provider:</strong> {scholarship.provider}</p>
              <p className="text-gray-600 mb-4"><strong>Deadline:</strong> {new Date(scholarship.deadline).toLocaleDateString()}</p>
              <Link href={`/scholarships/${scholarship.id}`} className="text-blue-600 hover:underline">
                View Details
              </Link>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-center text-gray-600">You haven't saved any scholarships yet.</p>
      )}
    </div>
  );
}