import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';
import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();
app.use(cors());
app.use(express.json());

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_jee_key';

// === SEED DATABASE ON START (For Hackathon/Demonstration) ===
async function seedDatabase() {
  const usersCount = await prisma.user.count();
  if (usersCount === 0) {
    console.log("Seeding JEE Domain Data...");
    
    const hashedStudentPass = await bcrypt.hash('student123', 10);
    const hashedTeacherPass = await bcrypt.hash('teacher123', 10);

    const student1 = await prisma.user.create({
      data: { id: 'student-1', name: 'Ayush Kumar', email: 'ayush@akash.edu', password: hashedStudentPass, role: 'STUDENT' }
    });
    await prisma.user.create({
      data: { id: 'teacher-1', name: 'HC Verma', email: 'hcverma@iit.edu', password: hashedTeacherPass, role: 'TEACHER' }
    });

    // JEE Physics Topics mapped chronologically
    const topics = [
      { topic: 'Basic Math (Vectors)', status: 'mastered' },
      { topic: 'Kinematics', status: 'mastered' },
      { topic: 'Newton Laws of Motion', status: 'mastered' },
      { topic: 'Work, Power, Energy', status: 'mastered' },
      { topic: 'Center of Mass', status: 'root_cause' },
      { topic: 'Rotational Dynamics', status: 'failed' },
      { topic: 'Fluid Mechanics', status: 'pending' },
      { topic: 'Thermodynamics', status: 'pending' },
    ];

    for (const t of topics) {
      await prisma.studentProgress.create({
        data: {
          studentId: student1.id,
          topic: t.topic,
          status: t.status
        }
      });
    }

    // Seed chat history for JEE
    await prisma.chatHistory.create({
      data: {
        studentId: student1.id,
        role: 'tutor',
        content: 'Namaste Ayush. I saw you failed the Rotational Dynamics mock test. Before rolling bodies, tell me: how do we calculate the position of the Center of Mass for a uniform semi-circular ring?'
      }
    });
    await prisma.chatHistory.create({
      data: {
        studentId: student1.id,
        role: 'user',
        content: 'Is it 4R/3pi from the center?'
      }
    });

    console.log("Database seeded successfully with JEE data!");
  }
}
seedDatabase();

// === AUTH ROUTES ===

app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    
    // Check if exists
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(400).json({ error: 'Email already in use for JEE preparation.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { name, email, password: hashedPassword, role }
    });

    const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '1d' });
    // Remove password from response
    const { password: _, ...userWithoutPass } = user;
    res.json({ user: userWithoutPass, token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to register.' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(404).json({ error: 'Student/Teacher record not found.' });
    }

    const validPass = await bcrypt.compare(password, user.password);
    if (!validPass) {
      return res.status(401).json({ error: 'Invalid password. Check your calculations.' });
    }

    const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '1d' });
    const { password: _, ...userWithoutPass } = user;
    res.json({ user: userWithoutPass, token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to login.' });
  }
});

// === APP ROUTES ===

// Diagnostic Tree
app.get('/api/students/:id/tree', async (req, res) => {
  const { id } = req.params;
  const progress = await prisma.studentProgress.findMany({
    where: { studentId: id }
  });
  
  const progressMap = {};
  progress.forEach(p => {
    progressMap[p.topic] = p.status;
  });

  res.json({ progress: progressMap });
});

// Socratic Chat
app.get('/api/students/:id/chat', async (req, res) => {
  const { id } = req.params;
  const history = await prisma.chatHistory.findMany({
    where: { studentId: id },
    orderBy: { createdAt: 'asc' }
  });
  
  res.json({ history });
});

app.post('/api/chat', async (req, res) => {
  const { studentId, message } = req.body;
  
  await prisma.chatHistory.create({
    data: { studentId, role: 'user', content: message }
  });

  try {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error("Missing Gemini API Key in .env");
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash-8b" });

    const history = await prisma.chatHistory.findMany({
      where: { studentId },
      orderBy: { createdAt: 'asc' }
    });

    let transcript = history.map(h => `${h.role === 'tutor' ? 'H.C. VERMA (SIR)' : 'STUDENT'}: ${h.content}`).join("\n");
    
    const systemPrompt = `You are a strict, incredibly brilliant, and intensely focused faculty member from a top IIT-JEE coaching institute in Kota (similar to H.C. Verma). Your goal is to guide the student toward mastering JEE Advanced level Physics, specifically around Center of Mass and Rotational Dynamics.
    
Rules:
1. NEVER spoon-feed the mathematical answer. Force the student to think.
2. If their concepts are flawed, point out the root-cause physics violation directly (e.g. "Have you forgotten that torque requires a perpendicular force component?").
3. Keep responses under 2-3 sentences. Short, intense, focused.
4. If they get it right, be brief but encouraging, and give a slightly harder follow-up.
5. Address them respectfully but firmly as a prospective IITian.

Here is the conversation so far:
${transcript}

H.C. VERMA (SIR):`;

    const result = await model.generateContent(systemPrompt);
    const responseText = result.response.text();

    const tutorMsg = await prisma.chatHistory.create({
      data: { studentId, role: 'tutor', content: responseText.replace(/^(H\.C\. VERMA \(SIR\)|TUTOR):\s*/i, '').trim() }
    });

    res.json({ message: tutorMsg });
  } catch (error) {
    console.error("Chat Error:", error);
    const fallbackMsg = await prisma.chatHistory.create({
      data: { 
        studentId, 
        role: 'tutor', 
        content: 'Student! Draw the Free Body Diagram again. Observe the axis of rotation carefully.' 
      }
    });
    res.json({ message: fallbackMsg });
  }
});

// Update Progress (Quiz Simulation)
app.post('/api/students/:id/progress', async (req, res) => {
  const { id } = req.params;
  const { topic, status } = req.body;
  
  const updated = await prisma.studentProgress.upsert({
    where: {
      studentId_topic: { studentId: id, topic: topic }
    },
    update: { status },
    create: { studentId: id, topic, status }
  });
  
  res.json({ success: true, progress: updated });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
