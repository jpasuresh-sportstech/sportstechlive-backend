require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const mongoose        = require('mongoose');
const User            = require('../models/User');
const Workout         = require('../models/Workout');
const LiveSession     = require('../models/LiveSession');
const Challenge       = require('../models/Challenge');

const MONGO_URI = process.env.MONGO_URI;

// ── Seed data ─────────────────────────────────────────────────────────────────

const users = [
  { fullName: 'Alex Weber',       email: 'alex@sportstech.com',   password: 'password123', level: 'intermediate',
    stats: { workoutsCompleted: 48, totalMinutes: 2160, caloriesBurned: 18500, currentStreak: 18, longestStreak: 28, points: 7650 } },
  { fullName: 'Jordan Kim',       email: 'jordan@sportstech.com', password: 'password123', level: 'advanced',
    stats: { workoutsCompleted: 92, totalMinutes: 4800, caloriesBurned: 42000, currentStreak: 28, longestStreak: 45, points: 9840 } },
  { fullName: 'Maya Rodriguez',   email: 'maya@sportstech.com',   password: 'password123', level: 'advanced',
    stats: { workoutsCompleted: 74, totalMinutes: 3700, caloriesBurned: 33000, currentStreak: 21, longestStreak: 35, points: 8720 } },
  { fullName: 'Sam Chen',         email: 'sam@sportstech.com',    password: 'password123', level: 'intermediate',
    stats: { workoutsCompleted: 55, totalMinutes: 2750, caloriesBurned: 22000, currentStreak: 15, longestStreak: 22, points: 6920 } },
  { fullName: 'Riley Patel',      email: 'riley@sportstech.com',  password: 'password123', level: 'beginner',
    stats: { workoutsCompleted: 30, totalMinutes: 1200, caloriesBurned: 9000,  currentStreak: 12, longestStreak: 14, points: 6100 } }
];

const workouts = [
  { title: 'Full Body Power Blast', trainer: 'Max Weber', category: 'strength', difficulty: 'Intermediate',
    durationMin: 45, calories: 380, rating: 4.9, ratingCount: 234,
    gradientColors: ['#00D4FF','#7B2FBE'],
    exercises: [
      { name: 'Barbell Squat', sets: 4, reps: '8-10', restSec: 90 },
      { name: 'Bench Press',   sets: 4, reps: '8-10', restSec: 90 },
      { name: 'Deadlift',      sets: 3, reps: '6-8',  restSec: 120 }
    ] },
  { title: 'Cardio Inferno', trainer: 'Sarah Klein', category: 'cardio', difficulty: 'Advanced',
    durationMin: 30, calories: 290, rating: 4.8, ratingCount: 189,
    gradientColors: ['#FF3CAC','#FF6B35'],
    exercises: [
      { name: 'Jumping Jacks', sets: 3, reps: '60 sec', restSec: 30 },
      { name: 'Burpees',       sets: 3, reps: '45 sec', restSec: 30 }
    ] },
  { title: 'Morning Yoga Flow', trainer: 'Priya Sharma', category: 'yoga', difficulty: 'Beginner',
    durationMin: 30, calories: 120, rating: 4.7, ratingCount: 312,
    gradientColors: ['#7B2FBE','#FF3CAC'],
    exercises: [
      { name: 'Sun Salutation', sets: 3, reps: '5 rounds', restSec: 0 },
      { name: 'Warrior II',     sets: 2, reps: '60 sec',   restSec: 10 }
    ] },
  { title: 'HIIT Explosion', trainer: 'Jake Thompson', category: 'hiit', difficulty: 'Advanced',
    durationMin: 20, calories: 350, rating: 4.9, ratingCount: 421,
    gradientColors: ['#FFB830','#FF6B35'],
    exercises: [
      { name: 'Box Jumps',  sets: 4, reps: '30 sec', restSec: 20 },
      { name: 'Sprint',     sets: 6, reps: '20 sec', restSec: 10 }
    ] },
  { title: 'Core Crusher', trainer: 'Amy Liu', category: 'strength', difficulty: 'Intermediate',
    durationMin: 25, calories: 200, rating: 4.6, ratingCount: 178,
    gradientColors: ['#00D4FF','#00FF88'],
    exercises: [
      { name: 'Plank', sets: 3, reps: '60 sec', restSec: 30 },
      { name: 'Crunches', sets: 4, reps: '20', restSec: 20 }
    ] },
  { title: 'Beginner Strength', trainer: 'Tom Parker', category: 'strength', difficulty: 'Beginner',
    durationMin: 40, calories: 250, rating: 4.5, ratingCount: 145,
    gradientColors: ['#00D4FF','#7B2FBE'], exercises: [] },
  { title: 'Cycling Endurance', trainer: 'Sofia Gomez', category: 'cycling', difficulty: 'Intermediate',
    durationMin: 60, calories: 480, rating: 4.7, ratingCount: 203,
    gradientColors: ['#FFB830','#FF6B35'], exercises: [] },
  { title: 'Power Yoga', trainer: 'Priya Sharma', category: 'yoga', difficulty: 'Intermediate',
    durationMin: 45, calories: 180, rating: 4.8, ratingCount: 167,
    gradientColors: ['#7B2FBE','#FF3CAC'], exercises: [] },
  { title: 'Sprint Intervals', trainer: 'Jake Thompson', category: 'cardio', difficulty: 'Advanced',
    durationMin: 25, calories: 320, rating: 4.9, ratingCount: 289,
    gradientColors: ['#FF3CAC','#FF6B35'], exercises: [] },
  { title: 'Full Body Stretch', trainer: 'Amy Liu', category: 'stretch', difficulty: 'Beginner',
    durationMin: 20, calories: 80, rating: 4.6, ratingCount: 134,
    gradientColors: ['#00FF88','#00D4FF'], exercises: [] }
];

const liveSessions = [
  { title: 'Live Strength Circuit', trainer: 'Max Weber', category: 'strength',
    durationMin: 45, scheduledAt: new Date(), isLiveNow: true, participants: 234,
    gradientColors: ['#00D4FF','#7B2FBE'] },
  { title: 'Evening HIIT Burn', trainer: 'Jake Thompson', category: 'hiit',
    durationMin: 30, scheduledAt: new Date(Date.now() + 2 * 3600000), isLiveNow: false, participants: 0,
    gradientColors: ['#FFB830','#FF6B35'] },
  { title: 'Sunrise Yoga', trainer: 'Priya Sharma', category: 'yoga',
    durationMin: 45, scheduledAt: new Date(Date.now() + 18 * 3600000), isLiveNow: false, participants: 0,
    gradientColors: ['#7B2FBE','#FF3CAC'] },
  { title: 'Saturday Cardio Party', trainer: 'Sarah Klein', category: 'cardio',
    durationMin: 60, scheduledAt: new Date(Date.now() + 24 * 3600000), isLiveNow: false, participants: 0,
    gradientColors: ['#FF3CAC','#FF6B35'] },
  { title: 'Stretch & Recover', trainer: 'Amy Liu', category: 'stretch',
    durationMin: 30, scheduledAt: new Date(Date.now() + 36 * 3600000), isLiveNow: false, participants: 0,
    gradientColors: ['#00FF88','#00D4FF'] }
];

const challenges = [
  { title: '30-Day Shred', description: 'Daily HIIT + strength combo',
    emoji: '🔥', daysTotal: 30, gradientColors: ['#00D4FF','#7B2FBE'],
    startDate: new Date(Date.now() - 18 * 86400000), endDate: new Date(Date.now() + 12 * 86400000) },
  { title: 'Run 100K', description: 'Track every outdoor run this month',
    emoji: '🏃', daysTotal: 30, gradientColors: ['#00FF88','#00D4FF'],
    startDate: new Date(Date.now() - 22 * 86400000), endDate: new Date(Date.now() + 8 * 86400000) },
  { title: 'Zen Week', description: '7 days of mindfulness & yoga',
    emoji: '🧘', daysTotal: 7, gradientColors: ['#7B2FBE','#FF3CAC'],
    startDate: new Date(Date.now() - 4 * 86400000), endDate: new Date(Date.now() + 3 * 86400000) }
];

// ── Runner ────────────────────────────────────────────────────────────────────

async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log('Connected to MongoDB');

  // Clear
  await Promise.all([
    User.deleteMany({}), Workout.deleteMany({}),
    LiveSession.deleteMany({}), Challenge.deleteMany({})
  ]);
  console.log('Cleared existing data');

  // Seed users
  const createdUsers = await User.create(users);
  console.log(`✅  ${createdUsers.length} users created`);

  // Seed workouts
  const createdWorkouts = await Workout.create(workouts);
  console.log(`✅  ${createdWorkouts.length} workouts created`);

  // Seed live sessions
  await LiveSession.create(liveSessions);
  console.log(`✅  ${liveSessions.length} live sessions created`);

  // Seed challenges with first 3 users as participants
  const challengesWithParticipants = challenges.map(c => ({
    ...c,
    participants: createdUsers.slice(0, 3).map((u, i) => ({
      user: u._id, currentDay: [18, 22, 4][i] || 0, completed: false
    }))
  }));
  await Challenge.create(challengesWithParticipants);
  console.log(`✅  ${challenges.length} challenges created`);

  console.log('\n🎉  Seed complete!');
  console.log('   Login: alex@sportstech.com / password123');
  await mongoose.disconnect();
}

seed().catch(err => { console.error(err); process.exit(1); });
