require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./db');

const User = require('../models/User');
const Event = require('../models/Event');

const seed = async () => {
  await connectDB();

  try {
    await User.deleteMany({});
    await Event.deleteMany({});

    const adminPass = 'admin123';
    const volPass = 'volunteer123';

    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@ngo.org',
      phone: '9000000001',
      password: adminPass,
      role: 'admin',
      volunteerId: 'ADM-001',
      taluka: 'Ahmedabad City',
      district: 'Ahmedabad',
    });

    const vol1 = await User.create({
      name: 'Rahul Patel',
      email: 'rahul@ngo.org',
      phone: '9000000002',
      password: volPass,
      role: 'volunteer',
      volunteerId: 'VOL-001',
      taluka: 'Gandhinagar',
      district: 'Gandhinagar',
    });

    const vol2 = await User.create({
      name: 'Priya Shah',
      email: 'priya@ngo.org',
      phone: '9000000003',
      password: volPass,
      role: 'volunteer',
      volunteerId: 'VOL-002',
      taluka: 'Surat City',
      district: 'Surat',
    });

    // Sample events
    await Event.create([
      {
        title: 'Tree Plantation Drive',
        description: 'Planted 500 trees in the local community park to promote greenery.',
        location: { taluka: 'Gandhinagar', district: 'Gandhinagar' },
        date: new Date('2024-11-15'),
        postedBy: vol1._id,
        status: 'approved',
        platforms: ['instagram', 'facebook'],
        isHighlighted: true,
        approvedBy: admin._id,
        approvedAt: new Date('2024-11-16'),
        media: [],
        isUpcoming: false,
      },
      {
        title: 'Blood Donation Camp',
        description: 'Organized a blood donation camp collecting 120 units of blood for local hospitals.',
        location: { taluka: 'Surat City', district: 'Surat' },
        date: new Date('2024-12-05'),
        postedBy: vol2._id,
        status: 'approved',
        platforms: ['instagram', 'facebook', 'whatsapp'],
        isHighlighted: true,
        approvedBy: admin._id,
        approvedAt: new Date('2024-12-06'),
        media: [],
        isUpcoming: false,
      },
      {
        title: 'Literacy Workshop',
        description: 'Educational workshop for underprivileged children to improve literacy skills.',
        location: { taluka: 'Ahmedabad City', district: 'Ahmedabad' },
        date: new Date('2025-01-20'),
        postedBy: vol1._id,
        status: 'pending',
        platforms: ['whatsapp'],
        isHighlighted: false,
        media: [],
        isUpcoming: true,
      },
      {
        title: 'Health Awareness Camp',
        description: 'Free health check-up and awareness camp for rural communities.',
        location: { taluka: 'Gandhinagar', district: 'Gandhinagar' },
        date: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000), // 15 days from now
        postedBy: vol1._id,
        status: 'approved',
        platforms: ['instagram', 'whatsapp'],
        isHighlighted: false,
        approvedBy: admin._id,
        approvedAt: new Date(),
        media: [],
        isUpcoming: true,
      },
    ]);

    console.log('✅ Database seeded successfully!');
    console.log('Admin Login: admin@ngo.org / admin123');
    console.log('Volunteer Login: rahul@ngo.org / volunteer123');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed error:', err);
    process.exit(1);
  }
};

seed();
