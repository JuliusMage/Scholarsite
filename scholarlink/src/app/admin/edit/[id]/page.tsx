'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import type { Scholarship } from '@/types';

type ScholarshipForm = Omit<Scholarship, 'id' | 'tags'> & { tags: string };

export default function EditScholarshipPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [formData, setFormData] = useState<ScholarshipForm | null>(null);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      const fetchScholarship = async () => {
        try {
          const res = await fetch(`/api/scholarships/${id}`);
          if (res.ok) {
            const data: Scholarship = await res.json();
            setFormData({ ...data, tags: data.tags.join(', ') });
          } else {
            setStatus('Failed to load scholarship data.');
          }
        } catch (error) {
          setStatus('An error occurred while loading data.');
        } finally {
          setLoading(false);
        }
      };
      fetchScholarship();
    }
  }, [id]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => prev ? { ...prev, [name]: value } : null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData) return;
    setStatus('Updating...');

    // Note: This requires a PUT endpoint on /api/scholarships/[id]
    try {
      const res = await fetch(`/api/scholarships/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          tags: formData.tags.split(',').map(tag => tag.trim()),
        }),
      });

      if (res.ok) {
        setStatus('Scholarship updated successfully!');
        router.push('/admin');
      } else {
        const data = await res.json();
        setStatus(data.message || 'Failed to update scholarship.');
      }
    } catch (error) {
      setStatus('An error occurred.');
    }
  };

  if (loading) return <div className="text-center py-10">Loading...</div>;
  if (!formData) return <div className="text-center py-10">{status || 'Scholarship not found.'}</div>;

  return (
    <div className="container mx-auto p-8 max-w-2xl">
      <h1 className="text-4xl font-bold text-gray-800 mb-8">Edit Scholarship</h1>
      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-lg shadow-md space-y-6">
        <div>
          <label className="block text-gray-700 mb-2" htmlFor="title">Title</label>
          <input type="text" name="title" id="title" value={formData.title} onChange={handleChange} className="w-full px-4 py-2 border rounded-md" required />
        </div>
        {/* Render other form fields similarly */}
        <div>
          <label className="block text-gray-700 mb-2" htmlFor="provider">Provider</label>
          <input type="text" name="provider" id="provider" value={formData.provider} onChange={handleChange} className="w-full px-4 py-2 border rounded-md" required />
        </div>
        <div>
          <label className="block text-gray-700 mb-2" htmlFor="deadline">Deadline</label>
          <input type="date" name="deadline" id="deadline" value={formData.deadline.split('T')[0]} onChange={handleChange} className="w-full px-4 py-2 border rounded-md" required />
        </div>
        <div>
          <label className="block text-gray-700 mb-2" htmlFor="description">Description</label>
          <textarea name="description" id="description" value={formData.description} onChange={handleChange} className="w-full px-4 py-2 border rounded-md" rows={4} required></textarea>
        </div>

        <button type="submit" className="w-full bg-blue-600 text-white py-3 rounded-md hover:bg-blue-700 transition-colors">
          Update Scholarship
        </button>
        {status && <p className="mt-4 text-center">{status}</p>}
      </form>
    </div>
  );
}