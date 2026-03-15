import { Request, Response, NextFunction } from 'express';
import express from 'express';
import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';
import cors from 'cors';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

dotenv.config();
const prisma = new PrismaClient();

export const app = express();
export default prisma;

const port = 3010;

// Middlewares
app.use(cors());
app.use(express.json());

// Uploads folder
const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${unique}${path.extname(file.originalname)}`);
  },
});

const upload = multer({
  storage,
  fileFilter: (_req, file, cb) => {
    const allowed = ['.pdf', '.docx'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) cb(null, true);
    else cb(new Error('Solo se permiten archivos PDF o DOCX'));
  },
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
});

// Serve uploaded files
app.use('/uploads', express.static(uploadsDir));

// Health check
app.get('/', (_req, res) => {
  res.send('Hola LTI!');
});

// GET /candidates
app.get('/candidates', async (_req, res) => {
  const candidates = await prisma.candidate.findMany({ orderBy: { createdAt: 'desc' } });
  res.json(candidates);
});

// POST /candidates
app.post('/candidates', upload.single('cv'), async (req: Request, res: Response) => {
  const { firstName, lastName, email, phone, address, education, experience } = req.body;

  if (!firstName || !lastName || !email) {
    res.status(400).json({ error: 'Los campos nombre, apellido y email son obligatorios.' });
    return;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    res.status(400).json({ error: 'El formato del email no es válido.' });
    return;
  }

  const cvUrl = req.file ? `/uploads/${req.file.filename}` : null;

  try {
    const candidate = await prisma.candidate.create({
      data: { firstName, lastName, email, phone, address, education, experience, cvUrl },
    });
    res.status(201).json({ message: 'Candidato añadido exitosamente.', candidate });
  } catch (err: any) {
    if (err.code === 'P2002') {
      res.status(409).json({ error: 'Ya existe un candidato con ese email.' });
    } else {
      throw err;
    }
  }
});

// Error handler
app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err.stack);
  res.status(500).json({ error: err.message || 'Error interno del servidor.' });
});

app.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
});
