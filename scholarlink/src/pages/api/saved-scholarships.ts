import type { NextApiRequest, NextApiResponse } from 'next';
import path from 'path';
import { promises as fs } from 'fs';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-key';

interface JwtPayload {
  userId: string;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Authentication required' });
  }

  const token = authHeader.split(' ')[1];
  let userId;

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload;
    userId = decoded.userId;
  } catch (error) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }

  const jsonDirectory = path.join(process.cwd(), 'db');
  const savedFilePath = path.join(jsonDirectory, 'saved_scholarships.json');
  const scholarshipsFilePath = path.join(jsonDirectory, 'scholarships.json');

  let savedScholarships = [];
  try {
    const fileContents = await fs.readFile(savedFilePath, 'utf8');
    savedScholarships = JSON.parse(fileContents);
  } catch (error) {
    // File might not exist, which is fine
  }

  if (req.method === 'GET') {
    const userSaved = savedScholarships.filter((s: any) => s.user_id === userId);
    const scholarshipIds = userSaved.map((s: any) => s.scholarship_id);

    const scholarshipsFileContents = await fs.readFile(scholarshipsFilePath, 'utf8');
    const allScholarships = JSON.parse(scholarshipsFileContents);

    const savedDetails = allScholarships.filter((s: any) => scholarshipIds.includes(s.id));

    res.status(200).json(savedDetails);
  } else if (req.method === 'POST') {
    const { scholarshipId } = req.body;
    if (!scholarshipId) {
      return res.status(400).json({ message: 'Scholarship ID is required' });
    }

    const alreadyExists = savedScholarships.some(
      (s: any) => s.user_id === userId && s.scholarship_id === scholarshipId
    );

    if (alreadyExists) {
      return res.status(409).json({ message: 'Scholarship already saved' });
    }

    savedScholarships.push({ user_id: userId, scholarship_id: scholarshipId });
    await fs.writeFile(savedFilePath, JSON.stringify(savedScholarships, null, 2));

    res.status(201).json({ message: 'Scholarship saved successfully' });
  } else {
    res.setHeader('Allow', ['GET', 'POST']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}