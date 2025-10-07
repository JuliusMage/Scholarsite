import type { NextApiRequest, NextApiResponse } from 'next';
import path from 'path';
import { promises as fs } from 'fs';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const {
    query: { id },
    method,
  } = req;

  const jsonDirectory = path.join(process.cwd(), 'db');
  const filePath = path.join(jsonDirectory, 'scholarships.json');

  let scholarships = [];
  try {
    const fileContents = await fs.readFile(filePath, 'utf8');
    scholarships = JSON.parse(fileContents);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to read scholarships data.' });
  }

  const scholarshipIndex = scholarships.findIndex((s: any) => s.id === id);

  if (scholarshipIndex === -1 && method !== 'GET') {
    return res.status(404).json({ message: 'Scholarship not found' });
  }

  if (method === 'GET') {
    const scholarship = scholarships.find((s: any) => s.id === id);
    if (scholarship) {
      res.status(200).json(scholarship);
    } else {
      res.status(404).json({ message: 'Scholarship not found' });
    }
  } else if (method === 'PUT') {
    const updatedScholarship = { ...scholarships[scholarshipIndex], ...req.body };
    scholarships[scholarshipIndex] = updatedScholarship;
    await fs.writeFile(filePath, JSON.stringify(scholarships, null, 2));
    res.status(200).json(updatedScholarship);
  } else if (method === 'DELETE') {
    scholarships.splice(scholarshipIndex, 1);
    await fs.writeFile(filePath, JSON.stringify(scholarships, null, 2));
    res.status(204).end();
  } else {
    res.setHeader('Allow', ['GET', 'PUT', 'DELETE']);
    res.status(405).end(`Method ${method} Not Allowed`);
  }
}