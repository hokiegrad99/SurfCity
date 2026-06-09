import Database from 'better-sqlite3';
import path from 'path';
import bcrypt from 'bcryptjs';

const DB_PATH = path.join(process.cwd(), 'surf-city-house.db');

let db: Database.Database;
let initialized = false;

export function getDb(): Database.Database {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
  }
  if (!initialized) {
    initializeDatabase(db);
    initialized = true;
  }
  return db;
}

function initializeDatabase(db: Database.Database) {
  // Create tables
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'guest',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS property (
      id INTEGER PRIMARY KEY DEFAULT 1,
      name TEXT NOT NULL DEFAULT 'Surf City House',
      description TEXT,
      address TEXT,
      bedrooms INTEGER DEFAULT 4,
      bathrooms INTEGER DEFAULT 3,
      max_guests INTEGER DEFAULT 10,
      amenities TEXT,
      rules TEXT,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS photos (
      id TEXT PRIMARY KEY,
      url TEXT NOT NULL,
      caption TEXT,
      sort_order INTEGER DEFAULT 0,
      is_primary INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS weeks (
      id TEXT PRIMARY KEY,
      year INTEGER NOT NULL,
      week_number INTEGER NOT NULL,
      start_date TEXT NOT NULL,
      end_date TEXT NOT NULL,
      price REAL,
      status TEXT NOT NULL DEFAULT 'available',
      blocked_reason TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(year, week_number)
    );

    CREATE TABLE IF NOT EXISTS reservations (
      id TEXT PRIMARY KEY,
      week_id TEXT NOT NULL,
      guest_name TEXT NOT NULL,
      guest_email TEXT NOT NULL,
      guest_phone TEXT,
      num_guests INTEGER,
      special_requests TEXT,
      status TEXT NOT NULL DEFAULT 'pending',
      total_price REAL,
      payment_status TEXT DEFAULT 'unpaid',
      square_payment_id TEXT,
      admin_notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (week_id) REFERENCES weeks(id)
    );

    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY,
      sender_name TEXT NOT NULL,
      sender_email TEXT NOT NULL,
      subject TEXT,
      content TEXT NOT NULL,
      is_read INTEGER DEFAULT 0,
      reply TEXT,
      replied_at DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      is_read INTEGER DEFAULT 0,
      related_id TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS home_content (
      id INTEGER PRIMARY KEY DEFAULT 1,
      hero TEXT,
      stats TEXT,
      features TEXT,
      about_heading TEXT,
      about_description TEXT,
      about_bullets TEXT,
      testimonial TEXT,
      footer TEXT,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS contact_content (
      id INTEGER PRIMARY KEY DEFAULT 1,
      header_title TEXT,
      header_subtitle TEXT,
      contact_items TEXT,
      response_time_title TEXT,
      response_time_text TEXT,
      booking_title TEXT,
      booking_text TEXT,
      form_heading TEXT,
      form_success_message TEXT,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS pricing_rules (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      start_week INTEGER NOT NULL,
      end_week INTEGER NOT NULL,
      price REAL NOT NULL,
      year INTEGER NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Seed admin user if not exists
  const adminExists = db.prepare('SELECT id FROM users WHERE email = ?').get('admin@surfcityhouse.com');
  if (!adminExists) {
    const hashedPassword = bcrypt.hashSync('admin123', 10);
    db.prepare(`
      INSERT INTO users (id, email, name, password, role)
      VALUES (?, ?, ?, ?, ?)
    `).run('admin-001', 'admin@surfcityhouse.com', 'Admin', hashedPassword, 'admin');
  }

  // Seed property info if not exists
  const propertyExists = db.prepare('SELECT id FROM property WHERE id = 1').get();
  if (!propertyExists) {
    db.prepare(`
      INSERT INTO property (id, name, description, address, bedrooms, bathrooms, max_guests, amenities, rules)
      VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      'Surf City House',
      'Welcome to Surf City House, your perfect shore house getaway! This beautiful beachfront property offers stunning ocean views, direct beach access, and all the amenities you need for a relaxing coastal vacation. Wake up to the sound of waves, enjoy morning coffee on the spacious deck, and end your days with breathtaking sunsets over the Atlantic.',
      '123 Ocean Avenue, Surf City, NJ 08008',
      3,
      1,
      12,
      JSON.stringify([
        'Direct beach access',
        'Ocean view deck',
        'Fully equipped kitchen',
        'Outdoor shower',
        'Gas grill',
        'Washer/Dryer',
        'Central A/C',
        'WiFi',
        'Smart TV',
        'Beach chairs & umbrellas',
        'Private parking for 2 cars',
        'Outdoor hot tub'
      ]),
      JSON.stringify([
        'Check-in: Saturday 2:00 PM / Check-out: Saturday 10:00 AM',
        'No smoking inside the house',
        'No pets allowed',
        'Maximum occupancy: 12 guests',
        'Quiet hours: 10:00 PM - 8:00 AM',
        'No parties or events',
        'Must be 25+ to rent',
        'Clean up after beach use',
        'Lock doors and turn off lights when leaving'
      ])
    );
  }

  // Seed home content if not exists
  const homeExists = db.prepare('SELECT id FROM home_content WHERE id = 1').get();
  if (!homeExists) {
    db.prepare(`
      INSERT INTO home_content (id, hero, stats, features, about_heading, about_description, about_bullets, testimonial, footer)
      VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      JSON.stringify({
        badge: 'Direct Beach Access',
        title: 'Surf City',
        titleAccent: 'House',
        subtitle: 'Your perfect shore house getaway on the beautiful Jersey Shore. Wake up to ocean views and fall asleep to the sound of waves.'
      }),
      JSON.stringify([
        { value: '3', label: 'Bedrooms' },
        { value: '1', label: 'Bathrooms' },
        { value: '12', label: 'Max Guests' },
        { value: '🏖️', label: 'Beach Access' }
      ]),
      JSON.stringify([
        { emoji: '🌊', title: 'Steps to the Beach', description: 'Direct beach access means no carrying gear through parking lots. Walk out your door and feel the sand between your toes in seconds.' },
        { emoji: '🌅', title: 'Ocean Views', description: 'Watch breathtaking sunsets from the spacious deck. Morning coffee with ocean breezes is the best way to start your day.' },
        { emoji: '🏠', title: 'Fully Equipped', description: 'Complete kitchen, outdoor grill, hot tub, and all the beach gear you need. Just bring your swimsuit and sunscreen!' }
      ]),
      'A Shore House Like No Other',
      'Surf City House combines classic Jersey Shore charm with modern amenities. Our beautifully maintained home offers the perfect blend of comfort and coastal living.',
      JSON.stringify([
        'Private hot tub overlooking the ocean',
        'Outdoor shower for sandy returns',
        'Beach chairs, umbrellas & wagon included',
        'Smart TVs in every room'
      ]),
      JSON.stringify({
        quote: "The perfect family beach house. We've been coming here for three summers and it feels like home. The kids love the beach access and we love the sunsets.",
        author: 'The Johnson Family, Repeat Guests'
      }),
      JSON.stringify({
        description: 'Your perfect shore house getaway on the beautiful Jersey Shore. Wake up to ocean views, walk to the beach, and create lasting memories with family and friends.',
        socialLinks: [
          { platform: 'Facebook', url: 'https://facebook.com' },
          { platform: 'Instagram', url: 'https://instagram.com' }
        ],
        paymentsText: 'Payments powered by Square'
      })
    );
  }

  // Seed contact content if not exists
  const contactExists = db.prepare('SELECT id FROM contact_content WHERE id = 1').get();
  if (!contactExists) {
    db.prepare(`
      INSERT INTO contact_content (id, header_title, header_subtitle, contact_items, response_time_title, response_time_text, booking_title, booking_text, form_heading, form_success_message)
      VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      'Contact Us',
      'Have questions about Surf City House? We\'d love to hear from you.',
      JSON.stringify([
        { icon: '📍', label: 'Address', value: '123 Ocean Avenue\nSurf City, NJ 08008' },
        { icon: '📧', label: 'Email', value: 'info@surfcityhouse.com' },
        { icon: '📞', label: 'Phone', value: '(732) 555-SURF' }
      ]),
      'Response Time',
      'We typically respond within 24 hours. For urgent inquiries, please call us directly at (732) 555-SURF.',
      'Ready to Book?',
      'Check our calendar for available weeks.',
      'Send Us a Message',
      'Thank you! Your message has been sent. We\'ll get back to you soon.'
    );
  }

  // Seed summer-only weeks (May–September) for current year if none exist
  const weekCount = db.prepare('SELECT COUNT(*) as count FROM weeks').get() as { count: number };
  if (weekCount.count === 0) {
    const currentYear = new Date().getFullYear();
    const insertWeek = db.prepare(`
      INSERT INTO weeks (id, year, week_number, start_date, end_date, price, status)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    // Generate Saturday-to-Saturday weeks for May–September
    // Find the first Saturday on or after May 1st
    const mayFirst = new Date(currentYear, 4, 1);
    const dayOfWeek = mayFirst.getDay();
    const daysUntilSaturday = (6 - dayOfWeek + 7) % 7;
    const firstSaturday = new Date(mayFirst);
    firstSaturday.setDate(mayFirst.getDate() + daysUntilSaturday);

    let weekNum = 0;
    let currentSaturday = new Date(firstSaturday);
    const septemberEnd = new Date(currentYear, 9, 1); // October 1st

    while (currentSaturday < septemberEnd) {
      weekNum++;
      const weekEnd = new Date(currentSaturday);
      weekEnd.setDate(weekEnd.getDate() + 7); // Saturday end (check-out day)

      const price = 1500;
      const weekId = `week-${currentYear}-sat-${String(weekNum).padStart(2, '0')}`;

      insertWeek.run(
        weekId,
        currentYear,
        weekNum,
        currentSaturday.toISOString().split('T')[0],
        weekEnd.toISOString().split('T')[0],
        price,
        'available'
      );

      currentSaturday.setDate(currentSaturday.getDate() + 7);
    }

    // Block a couple weeks for family use
    db.prepare(`UPDATE weeks SET status = 'blocked', blocked_reason = 'Family vacation' WHERE year = ? AND week_number IN (8, 9)`).run(currentYear);

    // Sample approved reservation
    const sampleWeekId = `week-${currentYear}-sat-04`;
    db.prepare(`UPDATE weeks SET status = 'reserved' WHERE id = ?`).run(sampleWeekId);
    db.prepare(`
      INSERT INTO reservations (id, week_id, guest_name, guest_email, guest_phone, num_guests, status, total_price, payment_status)
      VALUES (?, ?, ?, ?, ?, ?, 'approved', ?, 'paid')
    `).run('res-001', sampleWeekId, 'John Smith', 'john@example.com', '555-0123', 6, 1500);
  }
}

// Database query helpers
export function getProperty() {
  const db = getDb();
  const property = db.prepare('SELECT * FROM property WHERE id = 1').get() as any;
  if (property) {
    property.amenities = JSON.parse(property.amenities || '[]');
    property.rules = JSON.parse(property.rules || '[]');
  }
  return property;
}

export function getPhotos() {
  const db = getDb();
  return db.prepare('SELECT * FROM photos ORDER BY sort_order ASC, created_at DESC').all();
}

export function getWeeks(year?: number) {
  const db = getDb();
  const y = year || new Date().getFullYear();
  return db.prepare('SELECT * FROM weeks WHERE year = ? ORDER BY week_number ASC').all(y);
}

export function getHomeContent() {
  const db = getDb();
  const row = db.prepare('SELECT * FROM home_content WHERE id = 1').get() as any;
  if (row) {
    row.hero = JSON.parse(row.hero || '{}');
    row.stats = JSON.parse(row.stats || '[]');
    row.features = JSON.parse(row.features || '[]');
    row.about_bullets = JSON.parse(row.about_bullets || '[]');
    row.testimonial = JSON.parse(row.testimonial || '{}');
    row.footer = JSON.parse(row.footer || '{}');
  }
  return row;
}

export function getContactContent() {
  const db = getDb();
  const row = db.prepare('SELECT * FROM contact_content WHERE id = 1').get() as any;
  if (row) {
    row.contact_items = JSON.parse(row.contact_items || '[]');
  }
  return row;
}


