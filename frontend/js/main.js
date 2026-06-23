// API Configuration
const API_BASE = '/api';

// Store logged in user
let currentUser = null;

// Helper: Get relative time string
function getRelativeTime(dateString) {
  const now = new Date();
  const date = new Date(dateString);
  const diffMs = now - date;
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);

  if (diffSec < 60) return 'Just now';
  if (diffMin < 60) return diffMin + ' min ago';
  if (diffHour < 24) return diffHour + 'h ago';
  if (diffDay === 1) return 'Yesterday';
  if (diffDay < 7) return diffDay + ' days ago';
  if (diffDay < 30) return Math.floor(diffDay / 7) + ' week(s) ago';
  return Math.floor(diffDay / 30) + ' month(s) ago';
}

// Helper: Check if job is new (within 7 days)
function isNewJob(dateString) {
  const now = new Date();
  const date = new Date(dateString);
  const diffMs = now - date;
  const diffDay = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  return diffDay <= 7;
}

// Initialize App
document.addEventListener('DOMContentLoaded', function() {
  checkAuth();
  loadHomeJobs();
  setupEventListeners();
});

// Setup Event Listeners
function setupEventListeners() {
  document.getElementById('loginForm').addEventListener('submit', handleLogin);
  document.getElementById('registerForm').addEventListener('submit', handleRegister);
  document.getElementById('postJobForm').addEventListener('submit', handlePostJob);
  document.getElementById('regRole').addEventListener('change', function() {
    document.getElementById('companyGroup').style.display = this.value === 'employer' ? 'block' : 'none';
  });
  document.getElementById('searchInput').addEventListener('keyup', function(e) {
    if (e.key === 'Enter') searchJobs();
  });
}

// Page Navigation
function showPage(page) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const pageEl = document.getElementById('page-' + page);
  if (pageEl) pageEl.classList.add('active');
  if (page === 'home') loadHomeJobs();
  if (page === 'jobs') loadJobs();
  if (page === 'dashboard') loadDashboard();
}

// Check Authentication
function checkAuth() {
  const token = getToken();
  if (token) {
    fetch(API_BASE + '/auth/me', {
      headers: { 'Authorization': 'Bearer ' + token }
    })
    .then(res => res.json())
    .then(user => {
      if (user._id) {
        currentUser = user;
        document.getElementById('navLogin').style.display = 'none';
        document.getElementById('navRegister').style.display = 'none';
        document.getElementById('navDashboard').style.display = 'inline';
        document.getElementById('navLogout').style.display = 'inline';
      }
    })
    .catch(() => logout());
  }
}

function getToken() {
  return localStorage.getItem('token');
}

function setToken(token) {
  localStorage.setItem('token', token);
}

// Login Handler
async function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;
  const errorDiv = document.getElementById('loginError');

  try {
    const res = await fetch(API_BASE + '/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();

    if (res.ok) {
      setToken(data.token);
      currentUser = data;
      errorDiv.style.display = 'none';
      document.getElementById('navLogin').style.display = 'none';
      document.getElementById('navRegister').style.display = 'none';
      document.getElementById('navDashboard').style.display = 'inline';
      document.getElementById('navLogout').style.display = 'inline';
      showPage('home');
      document.getElementById('loginForm').reset();
    } else {
      errorDiv.textContent = data.message;
      errorDiv.style.display = 'block';
    }
  } catch (err) {
    errorDiv.textContent = 'Server error. Please try again.';
    errorDiv.style.display = 'block';
  }
}

// Register Handler
async function handleRegister(e) {
  e.preventDefault();
  const name = document.getElementById('regName').value;
  const email = document.getElementById('regEmail').value;
  const password = document.getElementById('regPassword').value;
  const role = document.getElementById('regRole').value;
  const company = document.getElementById('regCompany').value;
  const errorDiv = document.getElementById('registerError');

  try {
    const res = await fetch(API_BASE + '/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password, role, company })
    });
    const data = await res.json();

    if (res.ok) {
      setToken(data.token);
      currentUser = data;
      errorDiv.style.display = 'none';
      document.getElementById('navLogin').style.display = 'none';
      document.getElementById('navRegister').style.display = 'none';
      document.getElementById('navDashboard').style.display = 'inline';
      document.getElementById('navLogout').style.display = 'inline';
      showPage('home');
      document.getElementById('registerForm').reset();
      document.getElementById('companyGroup').style.display = 'none';
    } else {
      errorDiv.textContent = data.message;
      errorDiv.style.display = 'block';
    }
  } catch (err) {
    errorDiv.textContent = 'Server error. Please try again.';
    errorDiv.style.display = 'block';
  }
}

// Logout
function logout() {
  localStorage.removeItem('token');
  currentUser = null;
  document.getElementById('navLogin').style.display = 'inline';
  document.getElementById('navRegister').style.display = 'inline';
  document.getElementById('navDashboard').style.display = 'none';
  document.getElementById('navLogout').style.display = 'none';
  showPage('home');
}

// Load Home Jobs
async function loadHomeJobs() {
  const container = document.getElementById('homeJobs');
  container.innerHTML = '<div class="loading"><i class="fas fa-spinner fa-spin"></i><br>Loading jobs...</div>';

  try {
    const res = await fetch(API_BASE + '/jobs');
    const jobs = await res.json();
    displayJobs(jobs, container);
  } catch (err) {
    container.innerHTML = '<p style="text-align:center;color:#666;padding:40px;">Failed to load jobs. Ensure the server is running.</p>';
  }
}

// Search Jobs
async function searchJobs() {
  const query = document.getElementById('searchInput').value;
  const category = document.getElementById('categoryFilter').value;
  const days = document.getElementById('timePeriodFilter').value;
  let url = API_BASE + '/jobs?';
  if (query) url += 'search=' + encodeURIComponent(query) + '&';
  if (category) url += 'category=' + encodeURIComponent(category) + '&';
  if (days) url += 'days=' + encodeURIComponent(days);

  const container = document.getElementById('homeJobs');
  container.innerHTML = '<div class="loading"><i class="fas fa-spinner fa-spin"></i><br>Searching...</div>';

  try {
    const res = await fetch(url);
    const jobs = await res.json();
    displayJobs(jobs, container);
    showPage('home');
  } catch (err) {
    container.innerHTML = '<p style="text-align:center;color:#666;">Search failed.</p>';
  }
}

// Load All Jobs with Filters
async function loadJobs() {
  const search = document.getElementById('jobsSearchInput').value;
  const category = document.getElementById('jobsCategoryFilter').value;
  const type = document.getElementById('jobsTypeFilter').value;
  const days = document.getElementById('jobsTimePeriodFilter').value;
  let url = API_BASE + '/jobs?';
  if (search) url += 'search=' + encodeURIComponent(search) + '&';
  if (category) url += 'category=' + encodeURIComponent(category) + '&';
  if (type) url += 'employmentType=' + encodeURIComponent(type) + '&';
  if (days) url += 'days=' + encodeURIComponent(days);

  const container = document.getElementById('jobsList');
  container.innerHTML = '<div class="loading"><i class="fas fa-spinner fa-spin"></i><br>Loading jobs...</div>';

  try {
    const res = await fetch(url);
    const jobs = await res.json();
    displayJobs(jobs, container);
  } catch (err) {
    container.innerHTML = '<p style="text-align:center;color:#666;">Failed to load jobs.</p>';
  }
}

// Display Jobs
function displayJobs(jobs, container) {
  if (jobs.length === 0) {
    container.innerHTML = '<p style="text-align:center;color:#666;padding:40px;">No jobs found.</p>';
    return;
  }
  container.innerHTML = jobs.map(job => {
    const newBadge = isNewJob(job.createdAt) ? '<span class="new-badge"><i class="fas fa-bolt"></i> NEW</span>' : '';
    const relativeTime = getRelativeTime(job.createdAt);
    return `
    <div class="job-card" onclick="viewJobDetail('${job._id}')">
      ${newBadge}
      <h3>${job.title}</h3>
      <div class="company"><i class="fas fa-building"></i> ${job.company}</div>
      <div class="details">
        <span><i class="fas fa-map-marker-alt"></i> ${job.location}</span>
        <span><i class="fas fa-clock"></i> ${job.employmentType}</span>
        ${job.salary ? `<span><i class="fas fa-dollar-sign"></i> ${job.salary}</span>` : ''}
        <span><i class="fas fa-tag"></i> ${job.category}</span>
      </div>
      <p class="description">${job.description ? job.description.substring(0, 150) + '...' : ''}</p>
      <div class="meta">
        <span class="date"><i class="far fa-clock"></i> ${relativeTime}</span>
        <button class="btn-apply" onclick="event.stopPropagation();viewJobDetail('${job._id}')">View Details</button>
      </div>
    </div>
  `}).join('');
}

// View Job Detail
async function viewJobDetail(jobId) {
  showPage('job-detail');
  const container = document.getElementById('jobDetailContent');
  container.innerHTML = '<div class="loading"><i class="fas fa-spinner fa-spin"></i><br>Loading...</div>';

  try {
    const res = await fetch(API_BASE + '/jobs/' + jobId);
    const job = await res.json();

    const relativeTime = getRelativeTime(job.createdAt);
    const newBadge = isNewJob(job.createdAt) ? '<span class="new-badge" style="margin-left:10px;"><i class="fas fa-bolt"></i> NEW</span>' : '';

    container.innerHTML = `
      <button class="back-btn" onclick="showPage('jobs')"><i class="fas fa-arrow-left"></i> Back</button>
      <div class="job-detail">
        <h1>${job.title}${newBadge}</h1>
        <div class="company-large"><i class="fas fa-building"></i> ${job.company}</div>
        <div class="detail-info">
          <span><i class="fas fa-map-marker-alt"></i> ${job.location}</span>
          <span><i class="fas fa-clock"></i> ${job.employmentType}</span>
          ${job.salary ? `<span><i class="fas fa-dollar-sign"></i> ${job.salary}</span>` : ''}
          <span><i class="fas fa-tag"></i> ${job.category}</span>
          <span><i class="fas fa-calendar-alt"></i> Posted ${relativeTime}</span>
        </div>
        <h3>Description</h3>
        <p>${job.description}</p>
        ${job.requirements && job.requirements.length > 0 ? `
          <h3>Requirements</h3>
          <ul>${job.requirements.map(r => `<li>${r}</li>`).join('')}</ul>
        ` : ''}
        ${currentUser && currentUser.role === 'jobseeker' ? `
          <div style="margin-top:30px;text-align:center;">
            <button class="btn-primary" style="width:auto;padding:12px 40px;" onclick="applyForJob('${job._id}')">
              <i class="fas fa-paper-plane"></i> Apply Now
            </button>
          </div>
        ` : ''}
        ${!currentUser ? `
          <div style="margin-top:30px;text-align:center;">
            <p style="color:#666;">Please <a href="#" onclick="showPage('login')" style="color:#1a73e8;">login</a> to apply.</p>
          </div>
        ` : ''}
        ${currentUser && currentUser.role === 'employer' ? `
          <div style="margin-top:30px;text-align:center;">
            <p style="color:#666;">Employers cannot apply for jobs.</p>
          </div>
        ` : ''}
      </div>
    `;
  } catch (err) {
    container.innerHTML = '<p style="text-align:center;color:#666;">Failed to load job details.</p>';
  }
}

// Apply for Job
async function applyForJob(jobId) {
  if (!confirm('Are you sure you want to apply for this job?')) return;

  try {
    const res = await fetch(API_BASE + '/applications', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + getToken()
      },
      body: JSON.stringify({ jobId, coverLetter: '' })
    });
    const data = await res.json();

    if (res.ok) {
      alert('Application submitted successfully!');
      showPage('dashboard');
    } else {
      alert(data.message || 'Failed to apply. You may have already applied.');
    }
  } catch (err) {
    alert('Server error. Please try again.');
  }
}

// Post Job (Employer)
async function handlePostJob(e) {
  e.preventDefault();
  const title = document.getElementById('jobTitle').value;
  const company = document.getElementById('jobCompany').value;
  const location = document.getElementById('jobLocation').value;
  const employmentType = document.getElementById('jobType').value;
  const category = document.getElementById('jobCategory').value;
  const salary = document.getElementById('jobSalary').value;
  const requirements = document.getElementById('jobRequirements').value.split('\n').filter(r => r.trim());
  const description = document.getElementById('jobDescription').value;
  const errorDiv = document.getElementById('postJobError');

  try {
    const res = await fetch(API_BASE + '/jobs', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + getToken()
      },
      body: JSON.stringify({ title, company, location, description, requirements, salary, employmentType, category })
    });
    const data = await res.json();

    if (res.ok) {
      errorDiv.style.display = 'none';
      alert('Job posted successfully!');
      document.getElementById('postJobForm').reset();
      showPage('dashboard');
    } else {
      errorDiv.textContent = data.message;
      errorDiv.style.display = 'block';
    }
  } catch (err) {
    errorDiv.textContent = 'Server error. Please try again.';
    errorDiv.style.display = 'block';
  }
}

// Dashboard
async function loadDashboard() {
  if (!currentUser) {
    showPage('login');
    return;
  }

  const infoDiv = document.getElementById('dashboardUserInfo');
  const contentDiv = document.getElementById('dashboardContent');

  infoDiv.innerHTML = `
    <p><strong>Name:</strong> ${currentUser.name}</p>
    <p><strong>Email:</strong> ${currentUser.email}</p>
    <p><strong>Role:</strong> ${currentUser.role === 'employer' ? 'Employer' : 'Job Seeker'}</p>
    ${currentUser.company ? `<p><strong>Company:</strong> ${currentUser.company}</p>` : ''}
  `;

  if (currentUser.role === 'employer') {
    contentDiv.innerHTML = `
      <div class="dashboard-actions">
        <button class="btn-post-job" onclick="showPage('post-job')"><i class="fas fa-plus-circle"></i> Post New Job</button>
      </div>
      <div class="dashboard-card">
        <h3>My Posted Jobs</h3>
        <div id="employerJobsList"></div>
      </div>
    `;
    loadEmployerJobs();
  } else {
    contentDiv.innerHTML = `
      <div class="dashboard-card">
        <h3>My Applications</h3>
        <div id="jobseekerApplicationsList"></div>
      </div>
    `;
    loadMyApplications();
  }
}

// Load Employer's Jobs
async function loadEmployerJobs() {
  const container = document.getElementById('employerJobsList');
  if (!container) return;
  container.innerHTML = '<div class="loading"><i class="fas fa-spinner fa-spin"></i><br>Loading...</div>';

  try {
    const res = await fetch(API_BASE + '/jobs/employer/myjobs', {
      headers: { 'Authorization': 'Bearer ' + getToken() }
    });
    const jobs = await res.json();

    if (jobs.length === 0) {
      container.innerHTML = '<p style="color:#666;">You haven\'t posted any jobs yet.</p>';
      return;
    }

    container.innerHTML = jobs.map(job => `
      <div class="application-card">
        <div class="app-header">
          <h4>${job.title}</h4>
          <span class="status-badge status-${job.status}">${job.status}</span>
        </div>
        <p><i class="fas fa-map-marker-alt"></i> ${job.location} | <i class="fas fa-clock"></i> ${job.employmentType}</p>
        <p><small>Category: ${job.category} ${job.salary ? '| Salary: ' + job.salary : ''}</small></p>
        <div style="margin-top:10px;">
          <button class="btn-apply" onclick="viewJobApplications('${job._id}','${job.title}')">
            <i class="fas fa-users"></i> View Applications
          </button>
        </div>
      </div>
    `).join('');
  } catch (err) {
    container.innerHTML = '<p style="color:#666;">Failed to load jobs.</p>';
  }
}

// View Applications for a Job
async function viewJobApplications(jobId, jobTitle) {
  const container = document.getElementById('employerJobsList');
  container.innerHTML = '<div class="loading"><i class="fas fa-spinner fa-spin"></i><br>Loading applications...</div>';

  try {
    const res = await fetch(API_BASE + '/applications/job/' + jobId, {
      headers: { 'Authorization': 'Bearer ' + getToken() }
    });
    const applications = await res.json();

    let html = `
      <div style="margin-bottom:15px;">
        <button class="back-btn" onclick="loadEmployerJobs()"><i class="fas fa-arrow-left"></i> Back to Jobs</button>
        <h4 style="margin-top:10px;">Applications for: ${jobTitle} (${applications.length})</h4>
      </div>
    `;

    if (applications.length === 0) {
      html += '<p style="color:#666;">No applications received yet.</p>';
    } else {
      applications.forEach(app => {
        html += `
          <div class="application-card">
            <div class="app-header">
              <h4>${app.applicant ? app.applicant.name : 'Unknown'}</h4>
              <select class="status-select" onchange="updateAppStatus('${app._id}', this.value)">
                <option value="pending" ${app.status === 'pending' ? 'selected' : ''}>Pending</option>
                <option value="reviewed" ${app.status === 'reviewed' ? 'selected' : ''}>Reviewed</option>
                <option value="shortlisted" ${app.status === 'shortlisted' ? 'selected' : ''}>Shortlisted</option>
                <option value="rejected" ${app.status === 'rejected' ? 'selected' : ''}>Rejected</option>
                <option value="hired" ${app.status === 'hired' ? 'selected' : ''}>Hired</option>
              </select>
            </div>
            <p><strong>Email:</strong> ${app.applicant ? app.applicant.email : 'N/A'}</p>
            <p><span class="status-badge status-${app.status}">${app.status}</span></p>
            ${app.coverLetter ? `<p><small>Cover Letter: ${app.coverLetter.substring(0,100)}...</small></p>` : ''}
            <small>Applied: ${new Date(app.appliedAt).toLocaleDateString()}</small>
          </div>
        `;
      });
    }
    container.innerHTML = html;
  } catch (err) {
    container.innerHTML = '<p style="color:#666;">Failed to load applications.</p>';
  }
}

// Update Application Status
async function updateAppStatus(appId, status) {
  try {
    const res = await fetch(API_BASE + '/applications/' + appId + '/status', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + getToken()
      },
      body: JSON.stringify({ status })
    });
    if (res.ok) {
      alert('Application status updated!');
    }
  } catch (err) {
    alert('Failed to update status.');
  }
}

// Load My Applications (Job Seeker)
async function loadMyApplications() {
  const container = document.getElementById('jobseekerApplicationsList');
  if (!container) return;
  container.innerHTML = '<div class="loading"><i class="fas fa-spinner fa-spin"></i><br>Loading...</div>';

  try {
    const res = await fetch(API_BASE + '/applications/my', {
      headers: { 'Authorization': 'Bearer ' + getToken() }
    });
    const applications = await res.json();

    if (applications.length === 0) {
      container.innerHTML = '<p style="color:#666;">You haven\'t applied to any jobs yet.</p>';
      return;
    }

    container.innerHTML = applications.map(app => `
      <div class="application-card">
        <div class="app-header">
          <h4>${app.job ? app.job.title : 'Unknown Job'}</h4>
          <span class="status-badge status-${app.status}">${app.status}</span>
        </div>
        ${app.job ? `
          <p><i class="fas fa-building"></i> ${app.job.company} | <i class="fas fa-map-marker-alt"></i> ${app.job.location}</p>
          <p><small>${app.job.employmentType} ${app.job.salary ? '| ' + app.job.salary : ''}</small></p>
        ` : ''}
        <small>Applied: ${new Date(app.appliedAt).toLocaleDateString()}</small>
      </div>
    `).join('');
  } catch (err) {
    container.innerHTML = '<p style="color:#666;">Failed to load applications.</p>';
  }
}