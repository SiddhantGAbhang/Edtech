import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function forceSeed() {
  console.log("Wiping existing DB...");
  await prisma.chatHistory.deleteMany();
  await prisma.studentProgress.deleteMany();
  await prisma.user.deleteMany();

  console.log("Seeding JEE Domain Data...");
  
  const hashedStudentPass = await bcrypt.hash('student123', 10);
  const hashedTeacherPass = await bcrypt.hash('teacher123', 10);

  const student1 = await prisma.user.create({
    data: { id: 'student-1', name: 'Ayush Kumar', email: 'ayush@akash.edu', password: hashedStudentPass, role: 'STUDENT' }
  });
  await prisma.user.create({
    data: { id: 'teacher-1', name: 'HC Verma', email: 'hcverma@iit.edu', password: hashedTeacherPass, role: 'TEACHER' }
  });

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

  console.log("FORCE SEED SUCCESSFUL.");
}

forceSeed()
  .catch(e => console.error(e))
  .finally(() => prisma.$disconnect());
