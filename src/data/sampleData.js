export const PROJECT_CATEGORIES = [
  'Website',
  'Web Application',
  'E-commerce Store',
  'Mobile App',
  'Portfolio / Landing Page',
  'UI/UX Redesign',
  'Custom Software',
  'Other',
];

export const REQUEST_CHAR_LIMIT = 4000;

export const SAMPLE_REQUESTS = [
  {
    id: 'sample-bakery',
    label: 'Bakery Website (Prompt Example)',
    category: 'Website',
    projectName: 'Sweet Crumb Bakery Website',
    clientName: 'Maya Lin',
    text: 'Build a modern bakery website quickly with online ordering.',
  },
  {
    id: 'sample-tuition',
    label: 'Tuition Centre (Plan S-01)',
    category: 'Website',
    projectName: 'BrightPath Tuition Portal',
    clientName: 'Ramesh Sharma',
    text: 'Hi, need a nice website for my tuition centre. Should look professional. Please do it fast, exam season is coming.',
  },
  {
    id: 'sample-shop',
    label: 'Shop App (Plan S-02)',
    category: 'Mobile App',
    projectName: 'FreshMart Shop App',
    clientName: 'Ananya Verma',
    text: 'Hello, we want an app for our shop where customers can order. Maybe also delivery tracking. Budget is flexible. Let me know.',
  },
  {
    id: 'sample-whatsapp',
    label: 'Portfolio + Current Practice (Plan S-03)',
    category: 'Portfolio / Landing Page',
    projectName: 'Kiran Studio Portfolio',
    clientName: 'Kiran Patel',
    text: 'Customers currently contact us on WhatsApp. Make a simple and clean portfolio site with Home, About, and Contact pages by 25 January 2027. I will provide all photos and text.',
  },
];

export const CLIENT_GUIDED_OPTIONS = {
  projectTypes: [
    'Business / Informational Website',
    'Online Store / Ordering Website',
    'Portfolio / Showcase Site',
    'Mobile or Web App',
    "I'm not sure yet",
  ],
  goals: [
    'Share business info & services',
    'Accept online orders or bookings',
    'Collect customer enquiries / leads',
    'Showcase portfolio / work samples',
    "I'm not sure yet",
  ],
  pages: [
    'Home',
    'About Us',
    'Services / Menu / Products',
    'Gallery / Portfolio',
    'Contact / Location',
    'FAQ',
    "I'm not sure yet",
  ],
  visualStyles: [
    'Clean & minimal',
    'Warm & welcoming',
    'Bold & modern',
    'Classic & formal',
    "I'm not sure yet",
  ],
  contentOwners: [
    'I will provide all text, photos, and logo',
    'I have some photos/logo, need help with text',
    'I need the freelancer to source/write everything',
    "I'm not sure yet",
  ],
  timelines: [
    'Within 2 weeks',
    'Within 1 month',
    'In 1–2 months',
    'No fixed deadline yet',
    "I'm not sure yet",
  ],
};
