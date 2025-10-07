'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Scholarship } from '@/types';

type ScholarshipForm = Omit<Scholarship, 'id' | 'tags'> & { tags: string };

export default function NewScholarshipPage() {
  const router = useRouter();
  const [formData, setFormData] = useState<ScholarshipForm>({
    title: '',
    description: '',
    country: '',
    category: '',
    degree_level: '',
    deadline: '',
    link: '',
    provider: '',
    tags: '',
  });
  const [status, setStatus] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('Submitting...');

    // Note: This requires a POST endpoint on /api/scholarships
    try {
      const res = await fetch('/api/scholarships', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          tags: formData.tags.split(',').map(tag => tag.trim()),
        }),
      });

      if (res.ok) {
        setStatus('Scholarship created successfully!');
        router.push('/admin');
      } else {
        const data = await res.json();
        setStatus(data.message || 'Failed to create scholarship.');
      }
    } catch (error) {
      setStatus('An error occurred.');
    }
  };

  return (
    <div className="container mx-auto p-8 max-w-2xl">
      <h1 className="text-4xl font-bold text-gray-800 mb-8">Add New Scholarship</h1>
      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-lg shadow-md space-y-6">
        <div>
          <label className="block text-gray-700 mb-2" htmlFor="title">Title</label>
          <input type="text" name="title" id="title" value={formData.title} onChange={handleChange} className="w-full px-4 py-2 border rounded-md" required />
        </div>
        {/* Add other form fields similarly */}
        <div>
          <label className="block text-gray-700 mb-2" htmlFor="provider">Provider</label>
          <input type="text" name="provider" id="provider" value={formData.provider} onChange={handleChange} className="w-full px-4 py-2 border rounded-md" required />
        </div>
        <div>
          <label className="block text-gray-700 mb-2" htmlFor="deadline">Deadline</label>
          <input type="date" name="deadline" id="deadline" value={formData.deadline} onChange={handleChange} className="w-full px-4 py-2 border rounded-md" required />
        </div>
        <div>
          <label className="block text-gray-700 mb-2" htmlFor="country">Country</label>
          <input type="text" name="country" id="country" value={formData.country} onChange={handleChange} className="w-full px-4 py-2 border rounded-md" required />
        </div>
        <div>
          <label className="block text-gray-700 mb-2" htmlFor="link">Application Link</label>
          <input type="url" name="link" id="link" value={formData.link} onChange={handleChange} className="w-full px-4 py-2 border rounded-md" required />
        </div>
        <div>
          <label className="block text-gray-700 mb-2" htmlFor="description">Description</label>
          <textarea name="description" id="description" value={formData.description} onChange={handleChange} className="w-full px-4 py-2 border rounded-md" rows={4} required></textarea>
        </div>

        <button type="submit" className="w-full bg-blue-600 text-white py-3 rounded-md hover:bg-blue-700 transition-colors">
          Submit
        </button>
        {status && <p className="mt-4 text-center">{status}</p>}
      </form>
    </div>
  );
}