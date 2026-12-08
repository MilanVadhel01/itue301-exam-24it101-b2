require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Doctor = require('./models/Doctor');
const User = require('./models/User');

const doctors = [
  { name: 'Dr. Aarti Mehta', specialization: 'Cardiology', consultationFee: 500, isAvailable: true },
  { name: 'Dr. Rohan Desai', specialization: 'Dermatology', consultationFee: 400, isAvailable: true },
  { name: 'Dr. Kavita Shah', specialization: 'Pediatrics', consultationFee: 600, isAvailable: true },
  { name: 'Dr. Vikram Patel', specialization: 'Orthopedics', consultationFee: 800, isAvailable: false },
];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB for seeding');

  await Doctor.deleteMany({});
  const insertedDoctors = await Doctor.insertMany(doctors);
  console.log(`Seeded ${insertedDoctors.length} doctors`);

  // Ensure one doctor login account exists (role: 'doctor')
  const doctorEmail = 'doctor@medislot.com';
  const existingDoctorUser = await User.findOne({ email: doctorEmail });
  if (!existingDoctorUser) {
    const hashedPassword = await bcrypt.hash('doctor123', 10);
    await User.create({
      name: 'Dr. Aarti Mehta',
      email: doctorEmail,
      password: hashedPassword,
      phone: '9876543210',
      role: 'doctor',
    });
    console.log('Seeded doctor user: doctor@medislot.com / doctor123');
  } else {
    console.log('Doctor user already exists');
  }

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
