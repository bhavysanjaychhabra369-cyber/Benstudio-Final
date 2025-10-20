import { Designer } from '../types';

export const designers: Designer[] = [
  {
    id: '1',
    name: 'Amelia Vance',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=400&auto=format&fit=crop',
    specialty: 'Interior Designer',
    location: 'New York, NY',
    tags: ['Modern', 'Minimalist', 'Residential'],
    about: 'Amelia Vance is a New York-based interior designer with a passion for creating clean, serene spaces. With over a decade of experience, she specializes in modern and minimalist design for residential clients, believing that a well-designed space can significantly enhance one\'s quality of life.',
    portfolioImages: [
      'https://images.unsplash.com/photo-1618220179428-22790b461013?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1616046229478-9901c5536a45?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?q=80&w=800&auto=format&fit=crop',
    ],
    services: ['Full-Service Interior Design', 'Space Planning & Layout', 'Custom Furniture Design', '3D Rendering'],
    reviews: [
      { client: 'The Johnson Family', rating: 5, quote: 'Amelia transformed our cluttered apartment into a peaceful, functional home. Her attention to detail is unmatched.' },
      { client: 'Mark T.', rating: 5, quote: 'Working with Amelia was a dream. She understood my vision perfectly and executed it flawlessly.' },
    ],
  },
  {
    id: '2',
    name: 'Ben Carter',
    avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=400&auto=format&fit=crop',
    specialty: 'Architect',
    location: 'San Francisco, CA',
    tags: ['Sustainable', 'Commercial', 'Innovative'],
    about: 'Ben Carter is an award-winning architect focused on sustainable and innovative commercial buildings. His work integrates green technologies with cutting-edge design to create structures that are both beautiful and environmentally responsible. He leads a team at Carter Arch.',
    portfolioImages: [
      'https://images.unsplash.com/photo-1487958449943-2429e8be8625?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1511268297333-35b03c7a4c47?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1579725942434-216a61908a89?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1555907188-f55a15555c91?q=80&w=800&auto=format&fit=crop',
    ],
    services: ['Architectural Design', 'Sustainable Building Consulting', 'Project Management', 'Feasibility Studies'],
    reviews: [
      { client: 'InnovateX Corp', rating: 5, quote: 'Ben\'s design for our new headquarters exceeded all our expectations. It\'s a landmark of sustainable architecture.' },
      { client: 'City Council', rating: 4, quote: 'The public library project was complex, but Ben\'s team handled it with professionalism and creativity.' },
    ],
  },
  {
    id: '3',
    name: 'Chloe Davis',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=400&auto=format&fit=crop',
    specialty: 'Landscape Architect',
    location: 'Austin, TX',
    tags: ['Drought-Tolerant', 'Native Plants', 'Public Spaces'],
    about: 'Chloe Davis designs resilient and beautiful outdoor spaces that connect people with nature. Specializing in drought-tolerant landscapes and the use of native plants, she has designed everything from intimate residential gardens to large-scale public parks that thrive in the Texas climate.',
    portfolioImages: [
      'https://images.unsplash.com/photo-1591857177580-dc82b8ac4e13?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1549139459-60249595f33e?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1617233994328-98e6849a6eaa?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1587582423116-8c2901ae87f5?q=80&w=800&auto=format&fit=crop',
    ],
    services: ['Landscape Design', 'Garden Consultation', 'Hardscape Design', 'Irrigation Planning'],
    reviews: [
      { client: 'The Miller Residence', rating: 5, quote: 'Our backyard is now our favorite part of our home. Chloe created an oasis that is both beautiful and low-maintenance.' },
      { client: 'Greenway Parks Dept.', rating: 5, quote: 'Chloe\'s vision for the community park was transformative. It\'s become a beloved gathering place for everyone.' },
    ],
  },
    {
    id: '4',
    name: 'Samuel Lee',
    avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?q=80&w=400&auto=format&fit=crop',
    specialty: 'Interior Designer',
    location: 'Los Angeles, CA',
    tags: ['Bohemian', 'Eclectic', 'Hospitality'],
    about: 'Samuel Lee is known for his vibrant and eclectic interiors that tell a story. He draws inspiration from his travels and a love for vintage finds, creating spaces that are full of personality and warmth. He primarily works on hospitality projects like boutique hotels and restaurants.',
    portfolioImages: [
      'https://images.unsplash.com/photo-1615874959474-d609969a20ed?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1554995207-c18c203602cb?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1617104679233-a7e828489447?q=80&w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1631679700350-a6857905105d?q=80&w=800&auto=format&fit=crop',
    ],
    services: ['Commercial Interior Design', 'Sourcing & Procurement', 'Styling', 'Brand Identity Integration'],
    reviews: [
      { client: 'The Nomad Hotel', rating: 5, quote: 'Samuel\'s design gave our hotel a unique identity that guests absolutely love. Bookings have skyrocketed.' },
      { client: 'Taco Cantina', rating: 5, quote: 'He perfectly captured the fun, vibrant atmosphere we wanted for our restaurant. A true artist.' },
    ],
  },
];
