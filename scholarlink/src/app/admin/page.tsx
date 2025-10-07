'use client';

import { useState, useEffect } from 'react';
import type { Scholarship } from '@/types';
import Link from 'next/link';

export default function AdminDashboard() {
  const [scholarships, setScholarships] = useState<Scholarship[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchScholarships();
  }, []);

  const fetchScholarships = async () => {
    setLoading(true);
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

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this scholarship?')) {
      // Note: This requires a DELETE endpoint, which will be created.
      console.log(`Deleting scholarship ${id}`);
    }
  };

  if (loading) {
    return <div className="text-center py-10">Loading...</div>;
  }

  return (
    <div className="container mx-auto p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-bold text-gray-800">Admin Dashboard</h1>
        <Link href="/admin/new" className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700">
          Add New Scholarship
        </Link>
      </div>
      <div className="bg-white p-8 rounded-lg shadow-md">
        <table className="w-full text-left">
          <thead>
            <tr>
              <th className="p-4 border-b">Title</th>
              <th className="p-4 border-b">Provider</th>
              <th className="p-4 border-b">Deadline</th>
              <th className="p-4 border-b">Actions</th>
            </tr>
          </thead>
          <tbody>
            {scholarships.map((scholarship) => (
              <tr key={scholarship.id}>
                <td className="p-4 border-b">{scholarship.title}</td>
                <td className="p-4 border-b">{scholarship.provider}</td>
                <td className="p-4 border-b">{new Date(scholarship.deadline).toLocaleDateString()}</td>
                <td className="p-4 border-b">
                  <Link href={`/admin/edit/${scholarship.id}`} className="text-blue-600 hover:underline mr-4">
                    Edit
                  </Link>
                  <button onClick={() => handleDelete(scholarship.id)} className="text-red-600 hover:underline">
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}