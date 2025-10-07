'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import type { Scholarship } from '@/types';
import Link from 'next/link';

export default function ScholarshipDetailPage() {
  const [scholarship, setScholarship] = useState<Scholarship | null>(null);
  const [loading, setLoading] = useState(true);
  const [saveStatus, setSaveStatus] = useState('');
  const params = useParams();
  const id = params.id as string;

  useEffect(() => {
    if (id) {
      const fetchScholarship = async () => {
        try {
          const res = await fetch(`/api/scholarships/${id}`);
          if (res.ok) {
            const data = await res.json();
            setScholarship(data);
          } else {
            console.error('Failed to fetch scholarship');
          }
        } catch (error) {
          console.error('Failed to fetch scholarship:', error);
        } finally {
          setLoading(false);
        }
      };

      fetchScholarship();
    }
  }, [id]);

  const handleSave = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setSaveStatus('You must be logged in to save scholarships.');
      return;
    }

    setSaveStatus('Saving...');
    try {
      const res = await fetch('/api/saved-scholarships', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ scholarshipId: id }),
      });

      if (res.ok) {
        setSaveStatus('Saved!');
      } else {
        const data = await res.json();
        setSaveStatus(data.message || 'Failed to save.');
      }
    } catch (error) {
      setSaveStatus('An error occurred.');
    }
  };

  if (loading) {
    return <div className="text-center py-10">Loading...</div>;
  }

  if (!scholarship) {
    return <div className="text-center py-10">Scholarship not found.</div>;
  }

  return (
    <div className="container mx-auto p-8">
      <div className="bg-white p-8 rounded-lg shadow-md">
        <h1 className="text-4xl font-bold text-gray-800 mb-4">{scholarship.title}</h1>
        <p className="text-lg text-gray-600 mb-2"><strong>Provider:</strong> {scholarship.provider}</p>
        <p className="text-lg text-gray-600 mb-2"><strong>Location:</strong> {scholarship.country}</p>
        <p className="text-lg text-gray-600 mb-2"><strong>Degree Level:</strong> {scholarship.degree_level}</p>
        <p className="text-lg text-gray-600 mb-6"><strong>Deadline:</strong> {new Date(scholarship.deadline).toLocaleDateString()}</p>

        <div className="prose max-w-none mb-6">
          <h2 className="text-2xl font-semibold mb-2">Description</h2>
          <p>{scholarship.description}</p>
        </div>

        <div className="flex items-center gap-4">
          <Link href={scholarship.link} target="_blank" rel="noopener noreferrer" className="bg-blue-600 text-white px-6 py-3 rounded-md hover:bg-blue-700 transition-colors">
              Apply Now
          </Link>
          <button
            onClick={handleSave}
            className="bg-gray-200 text-gray-800 px-6 py-3 rounded-md hover:bg-gray-300 transition-colors disabled:opacity-50"
            disabled={saveStatus === 'Saving...' || saveStatus === 'Saved!'}
          >
            {saveStatus === 'Saved!' ? 'Saved' : 'Save for Later'}
          </button>
        </div>
        {saveStatus && saveStatus !== 'Saving...' && <p className="mt-4 text-sm text-gray-600">{saveStatus}</p>}
      </div>
    </div>
  );
}