// Each role lists the skills it requires with an importance weight.
// Skill names must match entries in skills.js exactly.
module.exports = [
  {
    title: 'Junior Backend Developer',
    level: 'Junior',
    category: 'Engineering',
    requires: [
      ['JavaScript', 'high'], ['Node.js', 'high'], ['REST API Design', 'high'],
      ['SQL', 'medium'], ['Git & Version Control', 'high'], ['Data Structures & Algorithms', 'medium']
    ]
  },
  {
    title: 'Backend Developer',
    level: 'Mid',
    category: 'Engineering',
    requires: [
      ['Node.js', 'high'], ['Express', 'high'], ['PostgreSQL', 'high'],
      ['REST API Design', 'high'], ['Docker', 'medium'], ['Unit Testing', 'medium'],
      ['Authentication & Authorization', 'medium']
    ]
  },
  {
    title: 'Senior Backend Developer',
    level: 'Senior',
    category: 'Engineering',
    requires: [
      ['Node.js', 'high'], ['Microservices', 'high'], ['System Design', 'high'],
      ['PostgreSQL', 'high'], ['Docker', 'high'], ['Kubernetes', 'medium'],
      ['Apache Kafka', 'medium'], ['CI/CD', 'medium']
    ]
  },
  {
    title: 'Junior Frontend Developer',
    level: 'Junior',
    category: 'Engineering',
    requires: [
      ['HTML', 'high'], ['CSS', 'high'], ['JavaScript', 'high'],
      ['React', 'medium'], ['Git & Version Control', 'high']
    ]
  },
  {
    title: 'Frontend Developer',
    level: 'Mid',
    category: 'Engineering',
    requires: [
      ['React', 'high'], ['TypeScript', 'high'], ['Redux', 'medium'],
      ['Responsive Design', 'high'], ['Accessibility (a11y)', 'medium'], ['Unit Testing', 'medium']
    ]
  },
  {
    title: 'Full Stack Developer',
    level: 'Mid',
    category: 'Engineering',
    requires: [
      ['JavaScript', 'high'], ['React', 'high'], ['Node.js', 'high'],
      ['Express', 'medium'], ['PostgreSQL', 'medium'], ['REST API Design', 'high'],
      ['Git & Version Control', 'high']
    ]
  },
  {
    title: 'Senior Full Stack Developer',
    level: 'Senior',
    category: 'Engineering',
    requires: [
      ['TypeScript', 'high'], ['React', 'high'], ['Node.js', 'high'],
      ['System Design', 'high'], ['GraphQL', 'medium'], ['Docker', 'medium'],
      ['AWS', 'medium']
    ]
  },
  {
    title: 'DevOps Engineer',
    level: 'Mid',
    category: 'Infrastructure',
    requires: [
      ['Docker', 'high'], ['Kubernetes', 'high'], ['CI/CD', 'high'],
      ['AWS', 'high'], ['Terraform', 'medium'], ['Linux Administration', 'high'],
      ['Monitoring & Observability', 'medium']
    ]
  },
  {
    title: 'Site Reliability Engineer',
    level: 'Senior',
    category: 'Infrastructure',
    requires: [
      ['Kubernetes', 'high'], ['Monitoring & Observability', 'high'], ['Linux Administration', 'high'],
      ['System Design', 'high'], ['Networking Fundamentals', 'medium'], ['Go', 'medium'],
      ['Distributed Systems Design', 'medium']
    ]
  },
  {
    title: 'Cloud Engineer',
    level: 'Mid',
    category: 'Infrastructure',
    requires: [
      ['AWS', 'high'], ['GCP', 'medium'], ['Terraform', 'high'],
      ['Networking Fundamentals', 'high'], ['Linux Administration', 'medium'], ['Docker', 'medium']
    ]
  },
  {
    title: 'Data Engineer',
    level: 'Mid',
    category: 'Data',
    requires: [
      ['Python', 'high'], ['SQL', 'high'], ['Data Pipelines (ETL)', 'high'],
      ['Apache Kafka', 'medium'], ['PostgreSQL', 'medium'], ['SQL Query Optimization', 'medium'],
      ['AWS', 'medium']
    ]
  },
  {
    title: 'Data Scientist',
    level: 'Mid',
    category: 'Data',
    requires: [
      ['Python', 'high'], ['Pandas', 'high'], ['NumPy', 'high'],
      ['Machine Learning Fundamentals', 'high'], ['SQL', 'medium'], ['Data Modeling', 'medium']
    ]
  },
  {
    title: 'Machine Learning Engineer',
    level: 'Senior',
    category: 'Data',
    requires: [
      ['Python', 'high'], ['Machine Learning Fundamentals', 'high'], ['Data Pipelines (ETL)', 'medium'],
      ['Docker', 'medium'], ['System Design', 'medium'], ['SQL', 'medium']
    ]
  },
  {
    title: 'Mobile Developer (Android)',
    level: 'Mid',
    category: 'Mobile',
    requires: [
      ['Kotlin', 'high'], ['Java', 'medium'], ['REST API Design', 'medium'],
      ['Git & Version Control', 'high'], ['Object-Oriented Design', 'medium']
    ]
  },
  {
    title: 'Mobile Developer (Cross-platform)',
    level: 'Mid',
    category: 'Mobile',
    requires: [
      ['React Native', 'high'], ['JavaScript', 'high'], ['TypeScript', 'medium'],
      ['REST API Design', 'medium'], ['React', 'medium']
    ]
  },
  {
    title: 'QA / Test Automation Engineer',
    level: 'Mid',
    category: 'Quality',
    requires: [
      ['Test Automation', 'high'], ['Unit Testing', 'high'], ['Integration Testing', 'high'],
      ['JavaScript', 'medium'], ['CI/CD', 'medium']
    ]
  },
  {
    title: 'Backend Engineer, Distributed Systems',
    level: 'Senior',
    category: 'Engineering',
    requires: [
      ['Go', 'high'], ['Distributed Systems Design', 'high'], ['Apache Kafka', 'high'],
      ['System Design', 'high'], ['Docker', 'medium'], ['Kubernetes', 'medium'],
      ['Networking Fundamentals', 'medium']
    ]
  },
  {
    title: 'Database Administrator',
    level: 'Mid',
    category: 'Data',
    requires: [
      ['PostgreSQL', 'high'], ['Database Design', 'high'], ['SQL Query Optimization', 'high'],
      ['Data Modeling', 'medium'], ['Linux Administration', 'medium'], ['MongoDB', 'medium']
    ]
  },
  {
    title: 'Technical Product Manager',
    level: 'Mid',
    category: 'Product',
    requires: [
      ['Stakeholder Communication', 'high'], ['Agile/Scrum', 'high'], ['Product Analytics', 'high'],
      ['Technical Writing', 'medium'], ['System Design', 'medium'], ['Wireframing', 'medium']
    ]
  },
  {
    title: 'UX/UI Designer',
    level: 'Mid',
    category: 'Design',
    requires: [
      ['Wireframing', 'high'], ['User Research', 'high'], ['Responsive Design', 'medium'],
      ['Accessibility (a11y)', 'medium'], ['Stakeholder Communication', 'medium']
    ]
  }
];
