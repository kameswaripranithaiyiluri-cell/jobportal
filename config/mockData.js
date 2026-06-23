// Mock data for when MongoDB is not available
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const mockJobs = [
  {
    _id: '1',
    title: 'Senior Software Engineer',
    company: 'TechCorp Inc.',
    location: 'San Francisco, CA',
    description: 'We are looking for a Senior Software Engineer to join our dynamic team. You will be responsible for building scalable web applications, mentoring junior developers, and contributing to architectural decisions.',
    requirements: ['5+ years of experience in software development', 'Strong knowledge of Node.js and React', 'Experience with cloud services (AWS/GCP)', 'Excellent problem-solving skills'],
    salary: '$150,000 - $200,000',
    employmentType: 'Full-time',
    category: 'Technology',
    status: 'active',
    employer: { _id: 'emp1', name: 'John Doe', company: 'TechCorp Inc.' },
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    _id: '2',
    title: 'Financial Analyst',
    company: 'Goldman & Co.',
    location: 'New York, NY',
    description: 'Join our finance team as a Financial Analyst. You will analyze financial data, create reports, and provide insights to support business decisions.',
    requirements: ['Bachelor\'s degree in Finance or related field', '3+ years of financial analysis experience', 'Proficiency in Excel and financial modeling', 'CFA certification is a plus'],
    salary: '$85,000 - $120,000',
    employmentType: 'Full-time',
    category: 'Finance',
    status: 'active',
    employer: { _id: 'emp2', name: 'Jane Smith', company: 'Goldman & Co.' },
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    _id: '3',
    title: 'UX/UI Designer',
    company: 'DesignStudio',
    location: 'Remote',
    description: 'We need a creative UX/UI Designer to craft beautiful and intuitive user experiences. You will work closely with product managers and developers.',
    requirements: ['Portfolio demonstrating UX/UI design skills', 'Proficiency in Figma and Adobe Creative Suite', 'Understanding of user-centered design principles', '3+ years of experience'],
    salary: '$90,000 - $130,000',
    employmentType: 'Remote',
    category: 'Design',
    status: 'active',
    employer: { _id: 'emp3', name: 'Mike Johnson', company: 'DesignStudio' },
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    _id: '4',
    title: 'Marketing Manager',
    company: 'BrandBoost Agency',
    location: 'Chicago, IL',
    description: 'Lead our marketing team to create impactful campaigns. You will develop marketing strategies, manage budgets, and analyze campaign performance.',
    requirements: ['5+ years in marketing management', 'Experience with digital marketing tools', 'Strong analytical and communication skills', 'MBA preferred'],
    salary: '$100,000 - $140,000',
    employmentType: 'Full-time',
    category: 'Marketing',
    status: 'active',
    employer: { _id: 'emp4', name: 'Sarah Williams', company: 'BrandBoost Agency' },
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    _id: '5',
    title: 'Registered Nurse',
    company: 'City Hospital',
    location: 'Boston, MA',
    description: 'Join our healthcare team as a Registered Nurse. Provide excellent patient care in a fast-paced environment.',
    requirements: ['Valid RN license', 'BSN degree', '2+ years of clinical experience', 'BLS and ACLS certifications'],
    salary: '$75,000 - $95,000',
    employmentType: 'Full-time',
    category: 'Healthcare',
    status: 'active',
    employer: { _id: 'emp5', name: 'Dr. Emily Brown', company: 'City Hospital' },
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    _id: '6',
    title: 'High School Teacher',
    company: 'Lincoln High School',
    location: 'Denver, CO',
    description: 'Inspire young minds as a High School Science Teacher. Develop lesson plans, conduct experiments, and foster a love for learning.',
    requirements: ['Teaching certification', 'Bachelor\'s degree in Education or Science', 'Passion for teaching', 'Classroom management skills'],
    salary: '$50,000 - $65,000',
    employmentType: 'Full-time',
    category: 'Education',
    status: 'active',
    employer: { _id: 'emp6', name: 'Principal Davis', company: 'Lincoln High School' },
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    _id: '7',
    title: 'DevOps Engineer',
    company: 'CloudScale Solutions',
    location: 'Seattle, WA',
    description: 'Help us build and maintain our cloud infrastructure. Automate deployments, monitor systems, and ensure high availability.',
    requirements: ['Experience with Docker and Kubernetes', 'CI/CD pipeline management', 'Cloud platform expertise (AWS/Azure)', 'Scripting skills (Python/Bash)'],
    salary: '$130,000 - $170,000',
    employmentType: 'Full-time',
    category: 'Technology',
    status: 'active',
    employer: { _id: 'emp1', name: 'John Doe', company: 'CloudScale Solutions' },
    createdAt: new Date(Date.now() - 0.5 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    _id: '8',
    title: 'Data Scientist Intern',
    company: 'DataDriven Inc.',
    location: 'Austin, TX',
    description: 'Exciting internship opportunity for aspiring data scientists. Work on real-world ML projects and learn from industry experts.',
    requirements: ['Currently pursuing a degree in CS/Statistics/Math', 'Python programming skills', 'Basic knowledge of ML algorithms', 'Eagerness to learn'],
    salary: '$30 - $40/hour',
    employmentType: 'Internship',
    category: 'Technology',
    status: 'active',
    employer: { _id: 'emp2', name: 'Jane Smith', company: 'DataDriven Inc.' },
    createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    _id: '9',
    title: 'Civil Engineer',
    company: 'BuildRight Construction',
    location: 'Los Angeles, CA',
    description: 'Join our engineering team to design and oversee construction projects. Ensure structural integrity and compliance with regulations.',
    requirements: ['Professional Engineer (PE) license', '5+ years of experience', 'Proficiency in AutoCAD', 'Project management skills'],
    salary: '$95,000 - $130,000',
    employmentType: 'Full-time',
    category: 'Engineering',
    status: 'active',
    employer: { _id: 'emp3', name: 'Mike Johnson', company: 'BuildRight Construction' },
    createdAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    _id: '10',
    title: 'Part-time Content Writer',
    company: 'WordCraft Media',
    location: 'Remote',
    description: 'Create engaging content for various clients. Flexible hours and remote work. Ideal for freelance writers.',
    requirements: ['Excellent writing skills', 'SEO knowledge', 'Ability to meet deadlines', 'Portfolio of writing samples'],
    salary: '$25 - $45/hour',
    employmentType: 'Part-time',
    category: 'Marketing',
    status: 'active',
    employer: { _id: 'emp4', name: 'Sarah Williams', company: 'WordCraft Media' },
    createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString()
  }
];

const mockUsers = [];

let dbConnected = false;

function setDbStatus(connected) {
  dbConnected = connected;
}

function isDbConnected() {
  return dbConnected;
}

function filterJobs(query) {
  let results = [...mockJobs].filter(job => job.status === 'active');

  if (query.search) {
    const searchLower = query.search.toLowerCase();
    results = results.filter(job => 
      job.title.toLowerCase().includes(searchLower) ||
      job.company.toLowerCase().includes(searchLower) ||
      job.description.toLowerCase().includes(searchLower)
    );
  }
  if (query.category) {
    results = results.filter(job => job.category === query.category);
  }
  if (query.employmentType) {
    results = results.filter(job => job.employmentType === query.employmentType);
  }
  if (query.location) {
    const locLower = query.location.toLowerCase();
    results = results.filter(job => job.location.toLowerCase().includes(locLower));
  }
  if (query.days) {
    const daysNum = parseInt(query.days);
    if (!isNaN(daysNum) && daysNum > 0) {
      const threshold = new Date();
      threshold.setDate(threshold.getDate() - daysNum);
      results = results.filter(job => new Date(job.createdAt) >= threshold);
    }
  }

  results.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  return results;
}

function getJobById(id) {
  return mockJobs.find(job => job._id === id) || null;
}

// Mock Auth functions
async function mockRegister({ name, email, password, role, company }) {
  const existing = mockUsers.find(u => u.email === email);
  if (existing) {
    return { error: 'User already exists' };
  }

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  const newUser = {
    _id: 'user_' + Date.now(),
    name,
    email,
    password: hashedPassword,
    role,
    company: role === 'employer' ? company : undefined,
    createdAt: new Date().toISOString()
  };

  mockUsers.push(newUser);

  const token = jwt.sign({ id: newUser._id }, process.env.JWT_SECRET || 'job_portal_secret_key_2026', {
    expiresIn: process.env.JWT_EXPIRE || '7d'
  });

  return {
    _id: newUser._id,
    name: newUser.name,
    email: newUser.email,
    role: newUser.role,
    company: newUser.company,
    token
  };
}

async function mockLogin({ email, password }) {
  const user = mockUsers.find(u => u.email === email);
  if (!user) {
    return { error: 'Invalid email or password' };
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    return { error: 'Invalid email or password' };
  }

  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'job_portal_secret_key_2026', {
    expiresIn: process.env.JWT_EXPIRE || '7d'
  });

  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    company: user.company,
    token
  };
}

function mockGetUserById(userId) {
  const user = mockUsers.find(u => u._id === userId);
  if (!user) return null;
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    company: user.company,
    createdAt: user.createdAt
  };
}

module.exports = { mockJobs, mockUsers, filterJobs, getJobById, setDbStatus, isDbConnected, mockRegister, mockLogin, mockGetUserById };