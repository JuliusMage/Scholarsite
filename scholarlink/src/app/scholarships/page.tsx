'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import type { Scholarship } from '@/types';

export default function ScholarshipsPage() {
  const [scholarships, setScholarships] = useState<Scholarship[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [country, setCountry] = useState('');
  const [degreeLevel, setDegreeLevel] = useState('');

  useEffect(() => {
    const fetchScholarships = async () => {
      try {
        const res = await fetch('/api/scholarships');
        const data = await res.json();
        setScholarships(data);
      } catch (error) {
        console.error('Failed to fetch scholarships:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchScholarships();
  }, []);

  const filteredScholarships = scholarships.filter((scholarship) => {
    return (
      scholarship.title.toLowerCase().includes(searchTerm.toLowerCase()) &&
      (country ? scholarship.country === country : true) &&
      (degreeLevel ? scholarship.degree_level === degreeLevel : true)
    );
  });

  if (loading) {
    return <div className="text-center py-10">Loading...</div>;
  }

  return (
    <div className="container mx-auto p-8">
      <h1 className="text-4xl font-bold text-gray-800 mb-8">Scholarship Listings</h1>

      <div className="mb-8 flex flex-wrap gap-4">
        <input
          type="text"
          placeholder="Search by title..."
          className="px-4 py-2 border rounded-md"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <select
          className="px-4 py-2 border rounded-md"
          value={country}
          onChange={(e) => setCountry(e.target.value)}
        >
          <option value="">All Countries</option>
          {[...new Set(scholarships.map(s => s.country))].map(c => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <select
          className="px-4 py-2 border rounded-md"
          value={degreeLevel}
          onChange={(e) => setDegreeLevel(e.target.value)}
        >
          <option value="">All Degree Levels</option>
          {[...new Set(scholarships.map(s => s.degree_level))].map(d => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredScholarships.map((scholarship) => (
          <div key={scholarship.id} className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow">
            <h2 className="text-2xl font-bold mb-2 text-gray-800">
              <Link href={`/scholarships/${scholarship.id}`} className="hover:text-blue-600">
                {scholarship.title}
              </Link>
            </h2>
            <p className="text-gray-600 mb-2"><strong>Provider:</strong> {scholarship.provider}</p>
            <p className="text-gray-600 mb-2"><strong>Location:</strong> {scholarship.country}</p>
            <p className="text-gray-600 mb-2"><strong>Degree:</strong> {scholarship.degree_level}</p>
            <p className="text-gray-600 mb-4"><strong>Deadline:</strong> {new Date(scholarship.deadline).toLocaleDateString()}</p>
            <Link href={`/scholarships/${scholarship.id}`} className="text-blue-600 hover:underline">
              View Details
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}