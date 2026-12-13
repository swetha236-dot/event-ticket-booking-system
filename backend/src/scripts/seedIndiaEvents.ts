import 'dotenv/config';

import mongoose from 'mongoose';
import Event from '../models/event.model.js';
import User from '../models/user.model.js';
import {
  type EventCategory
} from '../models/event.model.js';

const cityData = [
  { city: 'Chennai', state: 'Tamil Nadu', venues: ['Chennai Trade Centre', 'The Music Academy', 'Phoenix Marketcity'] },
  { city: 'Coimbatore', state: 'Tamil Nadu', venues: ['Codissia Trade Fair Complex', 'Brookefields Mall', 'Sree Kanteerava Grounds'] },
  { city: 'Madurai', state: 'Tamil Nadu', venues: ['Tamukkam Grounds', 'Madurai Convention Centre', 'Gandhi Memorial Museum'] },
  { city: 'Ooty', state: 'Tamil Nadu', venues: ['Ooty Botanical Gardens', 'Fern Hill Palace', 'Nilgiri Gymkhana'] },
  { city: 'Tiruppur', state: 'Tamil Nadu', venues: ['Kumaran Nagar Auditorium', 'Tiruppur Trade Centre', 'Kongu Convention Hall'] },
  { city: 'Bengaluru', state: 'Karnataka', venues: ['Palace Grounds', 'Jayamahal Palace', 'KTPO Whitefield'] },
  { city: 'Hyderabad', state: 'Telangana', venues: ['HICC Novotel', 'Shilpakala Vedika', 'Hitex Exhibition Centre'] },
  { city: 'Mumbai', state: 'Maharashtra', venues: ['NESCO Exhibition Centre', 'Jio World Convention Centre', 'Prabhat Grounds'] },
  { city: 'Pune', state: 'Maharashtra', venues: ['Pune International Convention Centre', 'Balewadi Sports Complex', 'Shaniwar Wada Courtyard'] },
  { city: 'Delhi', state: 'Delhi', venues: ['Pragati Maidan', 'India Habitat Centre', 'Jawaharlal Nehru Stadium'] },
  { city: 'Kolkata', state: 'West Bengal', venues: ['Biswa Bangla Mela Prangan', 'Science City Auditorium', 'Salt Lake Stadium'] },
  { city: 'Kochi', state: 'Kerala', venues: ['Bolgatty Palace', 'Lulu Convention Centre', 'Marine Drive Walkway'] },
  { city: 'Goa', state: 'Goa', venues: ['Panaji Public Ground', 'Campal Heritage Precinct', 'Baga Beach Promenade'] },
  { city: 'Jaipur', state: 'Rajasthan', venues: ['Rajasthan International Centre', 'Jawahar Kala Kendra', 'Birla Auditorium'] },
  { city: 'Ahmedabad', state: 'Gujarat', venues: ['Gujarat University Convention Hall', 'Sabarmati Riverfront', 'Mahurat Convention Centre'] },
  { city: 'Chandigarh', state: 'Chandigarh', venues: ['Tagore Theatre', 'Sector 17 Plaza', 'Chandigarh Exhibition Hall'] },
  { city: 'Guwahati', state: 'Assam', venues: ['Srimanta Sankardev Kalakshetra', 'Guwahati Convention Centre', 'Latasil Field'] },
  { city: 'Lucknow', state: 'Uttar Pradesh', venues: ['Indira Gandhi Pratishthan', 'Janeshwar Mishra Park', 'KD Singh Babu Stadium'] },
  { city: 'Indore', state: 'Madhya Pradesh', venues: ['Brilliant Convention Centre', 'Holkar Stadium', 'Regional Park'] },
  { city: 'Bhubaneswar', state: 'Odisha', venues: ['Jayadev Bhawan', 'Odisha Convention Centre', 'Nicco Park Grounds'] }
] as const;

const categories: EventCategory[] = [
  'music',
  'festivals',
  'technology',
  'workshops',
  'sports',
  'art',
  'food',
  'business',
  'education',
  'comedy',
  'travel',
  'community'
];

const categoryNames: Record<EventCategory, readonly [string, string, string]> = {
  music: ['Music Evening', 'Live Indie Sessions', 'Regional Sound Stage'],
  festivals: ['Arts and Heritage Festival', 'Seasonal Cultural Fair', 'City Tradition Week'],
  technology: ['Technology Innovation Forum', 'Developer Product Conference', 'AI Builders Meetup'],
  workshops: ['Creative Skills Workshop', 'Professional Design Lab', 'Hands-on Making Circle'],
  sports: ['Community Sports Challenge', 'City Fitness Weekend', 'Endurance and Wellness Day'],
  art: ['Contemporary Art Exhibition', 'Photography Showcase', 'Craft and Illustration Fair'],
  food: ['Regional Food Showcase', 'Chef and Market Festival', 'Plant-Based Food Weekend'],
  business: ['Founder and Business Summit', 'Startup Networking Circle', 'Industry Growth Forum'],
  education: ['Career Readiness Conference', 'Student Learning Expo', 'Public Policy and Careers Dialogue'],
  comedy: ['Stand-up Comedy Showcase', 'Improv and Storytelling Night', 'Family Comedy Evening'],
  travel: ['Weekend Adventure Meetup', 'Regional Travel Showcase', 'Responsible Tourism Walk'],
  community: ['Neighbourhood Community Day', 'Volunteer Action Circle', 'City Ideas Exchange']
};

const categoryDescriptions: Record<EventCategory, string> = {
  music: 'An evening of independent musicians, acoustic sets, and emerging regional performers. This is a clearly labelled fictional EventBook sample.',
  festivals: 'A cultural gathering inspired by local traditions, craft, performance, and community participation. This demo schedule is not an official event listing.',
  technology: 'A practical technology forum covering product engineering, AI tools, cloud systems, and Indian startup experiences. This is a fictional sample event.',
  workshops: 'A hands-on workshop designed for participants to learn practical skills in small groups. Dates, instructors, and venue details are part of the demo dataset.',
  sports: 'A friendly sports and fitness programme with guided activities for varied experience levels. This is a clearly fictional EventBook sample.',
  art: 'A curated showcase of illustration, photography, craft, and contemporary visual art. Organisers and exhibitors are fictional for this demo listing.',
  food: 'A relaxed food discovery programme featuring regional recipes, small makers, chef conversations, and tasting sessions. It is not an officially listed event.',
  business: 'A community business forum for founders, operators, investors, and professional networks to exchange practical ideas. This is a sample event.',
  education: 'An informative career and learning programme with talks, guidance sessions, and hands-on activities for students and professionals.',
  comedy: 'A lively comedy programme featuring fictional performers and a family-friendly atmosphere. Event times and artists are sample data.',
  travel: 'A practical travel and outdoor session covering routes, safety, local culture, and responsible exploration in and around the city.',
  community: 'A local community gathering for volunteering, neighbourhood ideas, public services, and resident-led activities.'
};

const slugify = (value: string): string =>
  value
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 100);

const mongoURI = process.env.MONGODB_URI?.trim();
if (!mongoURI) {
  throw new Error('MONGODB_URI is required.');
}

await mongoose.connect(mongoURI);

const owner =
  await User.findOne({ role: 'admin' }).sort({ createdAt: 1 }).select('_id') ??
  await User.findOne().sort({ createdAt: 1 }).select('_id');

if (!owner) {
  await mongoose.disconnect();
  throw new Error(
    'At least one User record is required to own seeded Event documents.'
  );
}

let inserted = 0;
let existing = 0;

for (let index = 0; index < 90; index += 1) {
  const cityIndex = index % cityData.length;
  const city = cityData[cityIndex];
  const category = categories[index % categories.length];
  const nameSet = categoryNames[category];
  const title = `${city.city} ${nameSet[index % nameSet.length]} ${2027 + (index % 2)}`;
  const slug = slugify(`${title}-${city.city}`);
  const month = 1 + ((index * 3) % 12);
  const day = 7 + ((index * 5) % 20);
  const hour = 9 + (index % 9);
  const year = 2027 + (index % 2);
  const date = new Date(Date.UTC(year, month - 1, day, hour - 5, 30, 0));
  const venue = city.venues[index % city.venues.length];
  const totalSeats = 80 + ((index * 17) % 920);
  const price = category === 'community' || category === 'education'
    ? 0
    : 299 + ((index * 137) % 2401);

  const result = await Event.updateOne(
    { slug },
    {
      $setOnInsert: {
        slug,
        title,
        shortDescription: `${nameSet[index % nameSet.length]} in ${city.city}, presented as fictional demo data.`,
        description: categoryDescriptions[category],
        category,
        categoryIcon: category,
        city: city.city,
        state: city.state,
        country: 'India',
        venue,
        address: `${venue}, ${city.city}, ${city.state}, India`,
        date,
        endDate: new Date(date.getTime() + (category === 'festivals' || category === 'travel' ? 2 : 1) * 60 * 60 * 1000),
        startTime: `${String(hour).padStart(2, '0')}:30`,
        endTime: `${String((hour + (category === 'festivals' ? 5 : 3)) % 24).padStart(2, '0')}:30`,
        timezone: 'Asia/Kolkata',
        location: `${venue}, ${city.city}`,
        ticketPrice: price,
        currency: 'INR',
        totalSeats,
        availableSeats: totalSeats,
        coverImage: `/event-art/${category}.svg`,
        imageAlt: `Original EventBook illustrative artwork for ${title}`,
        imageSource: 'EventBook original category illustration',
        galleryImages: [],
        organizer: `EventBook Demo Community ${cityIndex + 1}`,
        organizerWebsite: undefined,
        officialEventUrl: undefined,
        sourceUrl: undefined,
        sourceName: undefined,
        verifiedAt: undefined,
        dateStatus: 'confirmed',
        eventType: 'sample',
        tags: [city.city, city.state, category, 'demo', 'india'],
        featured: index % 13 === 0,
        published: true,
        status: 'upcoming',
        createdBy: owner._id
      }
    },
    { upsert: true, runValidators: true }
  );

  if (result.upsertedCount === 1) {
    inserted += 1;
  } else {
    existing += 1;
  }
}

for (let index = 90; index < 120; index += 1) {
  const cityIndex = index % cityData.length;
  const city = cityData[cityIndex];
  const category = categories[index % categories.length];
  const nameSet = categoryNames[category];
  const title = `${city.city} ${nameSet[(index + 1) % nameSet.length]} India Edition ${2028 + (index % 2)}`;
  const slug = slugify(`${title}-${city.city}-india`);
  const month = 2 + ((index * 2) % 11);
  const day = 5 + ((index * 7) % 22);
  const hour = 10 + (index % 8);
  const year = 2028 + (index % 2);
  const date = new Date(Date.UTC(year, month - 1, day, hour - 5, 30, 0));
  const venue = city.venues[(index + 1) % city.venues.length];
  const totalSeats = 120 + ((index * 23) % 880);
  const price = category === 'community' || category === 'education'
    ? 0
    : 349 + ((index * 149) % 2200);

  const result = await Event.updateOne(
    { slug },
    {
      $setOnInsert: {
        slug,
        title,
        shortDescription: `${nameSet[(index + 1) % nameSet.length]} in ${city.city}, clearly labelled as a fictional demo.`,
        description: categoryDescriptions[category],
        category,
        categoryIcon: category,
        city: city.city,
        state: city.state,
        country: 'India',
        venue,
        address: `${venue}, ${city.city}, ${city.state}, India`,
        date,
        endDate: new Date(date.getTime() + 3 * 60 * 60 * 1000),
        startTime: `${String(hour).padStart(2, '0')}:30`,
        endTime: `${String((hour + 3) % 24).padStart(2, '0')}:30`,
        timezone: 'Asia/Kolkata',
        location: `${venue}, ${city.city}`,
        ticketPrice: price,
        currency: 'INR',
        totalSeats,
        availableSeats: totalSeats,
        coverImage: `/event-art/${category}.svg`,
        imageAlt: `Original EventBook illustrative artwork for ${title}`,
        imageSource: 'EventBook original category illustration',
        galleryImages: [],
        organizer: `EventBook India Demo Collective ${cityIndex + 1}`,
        dateStatus: 'confirmed',
        eventType: 'sample',
        tags: [city.city, city.state, category, 'demo', 'india'],
        featured: index % 15 === 0,
        published: true,
        status: 'upcoming',
        createdBy: owner._id
      }
    },
    { upsert: true, runValidators: true }
  );

  if (result.upsertedCount === 1) {
    inserted += 1;
  } else {
    existing += 1;
  }
}

const sampleEvents = await Event.countDocuments({ eventType: 'sample' });
await mongoose.disconnect();
console.log(
  JSON.stringify(
    {
      inserted,
      existing,
      requested: 90,
      realEvents: 0,
      sampleEvents
    },
    null,
    2
  )
);
