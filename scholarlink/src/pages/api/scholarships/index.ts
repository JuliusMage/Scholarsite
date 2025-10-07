import type { NextApiRequest, NextApiResponse } from 'next';
import path from 'path';
import { promises as fs } from 'fs';
import { v4 as uuidv4 } from 'uuid';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const jsonDirectory = path.join(process.cwd(), 'db');
  const filePath = path.join(jsonDirectory, 'scholarships.json');

  if (req.method === 'GET') {
    try {
      const fileContents = await fs.readFile(filePath, 'utf8');
      const scholarships = JSON.parse(fileContents);
      res.status(200).json(scholarships);
    } catch (error) {
      res.status(500).json({ message: 'Failed to read scholarships data.' });
    }
  } else if (req.method === 'POST') {
    try {
      const { title, description, country, category, degree_level, deadline, link, provider, tags } = req.body;

      if (!title || !provider || !deadline || !link || !description) {
        return res.status(400).json({ message: 'Missing required fields' });
      }

      const fileContents = await fs.readFile(filePath, 'utf8');
      const scholarships = JSON.parse(fileContents);

      const newScholarship = {
        id: uuidv4(),
        title,
        description,
        country,
        category,
        degree_level,
        deadline,
        link,
        provider,
        tags,
      };

      scholarships.push(newScholarship);
      await fs.writeFile(filePath, JSON.stringify(scholarships, null, 2));

      res.status(201).json(newScholarship);
    } catch (error) {
      res.status(500).json({ message: 'Failed to create scholarship.' });
    }
  } else {
    res.setHeader('Allow', ['GET', 'POST']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}