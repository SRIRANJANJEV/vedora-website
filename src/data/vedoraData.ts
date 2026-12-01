import { ServiceItem, SolutionItem, ProjectItem, FaqItem } from '../types/vedora';

export const VEDORA_BRAND = {
  name: 'VEDORA',
  headline: 'IMAGINE. ENGINEER. EVOLVE.',
  subheadline: 'Building intelligent software, exploring emerging technologies, and engineering ideas into reality.',
  email: 'vedorabuildofficial@gmail.com',
  phone: '+91 9840468688',
  location: 'India, Tamilnadu, Salem',
  responseSla: 'We will respond within 16 hours',
  copyright: '© 2026 VEDORA. All rights reserved.',
  mission: 'To empower businesses with technology that transforms ideas into reality. We bridge the gap between vision and execution through strategic planning, technical excellence, and collaborative partnerships.',
  vision: 'To be recognized as a trusted technology partner that combines technical excellence with strategic insight. We deliver innovative solutions that help businesses achieve their goals.',
  builtByTwo: 'VEDORA brings together two aspiring technology builders with complementary interests across software engineering, cybersecurity, artificial intelligence, automation, and electronics. We combine our curiosity, technical learning, and practical experimentation to explore ideas and develop useful digital solutions.'
};

export const VEDORA_SERVICES: ServiceItem[] = [
  {
    id: 'software-dev',
    code: 'SRV-01',
    group: 'SOFTWARE',
    icon: 'Code2',
    title: 'Software Development',
    description: 'We build web applications and software solutions using modern frameworks and programming languages. Our focus is on creating clean, functional code that solves real problems.',
    highlights: ['Modern Frameworks & Languages', 'Clean, Maintainable Architecture', 'Problem-First Engineering']
  },
  {
    id: 'web-dev',
    code: 'SRV-02',
    group: 'SOFTWARE',
    icon: 'Globe',
    title: 'Web Development',
    description: 'Responsive web applications with modern design and functionality. We work with frontend and backend technologies to create user-friendly digital experiences.',
    highlights: ['Responsive Multi-Device UI', 'Frontend & Backend Integration', 'User-Centric Digital Experiences']
  },
  {
    id: 'cybersecurity',
    code: 'SRV-03',
    group: 'SECURITY_IOT',
    icon: 'ShieldAlert',
    title: 'Cybersecurity',
    description: 'Security-focused development and testing. We explore network security, digital forensics, and secure coding practices to build more resilient systems.',
    highlights: ['Network Security & Testing', 'Digital Forensics Exploration', 'Secure Coding Practices']
  },
  {
    id: 'embedded-iot',
    code: 'SRV-04',
    group: 'SECURITY_IOT',
    icon: 'Cpu',
    title: 'Embedded Systems & IoT',
    description: 'Electronics programming and IoT device development. We work with microcontrollers like STM32 and ESP32 to create connected hardware solutions.',
    highlights: ['STM32 & ESP32 Microcontrollers', 'Connected Hardware Solutions', 'Sensor & Firmware Programming']
  },
  {
    id: 'ai-automation',
    code: 'SRV-05',
    group: 'AI_RND',
    icon: 'Sparkles',
    title: 'AI & Automation',
    description: 'Exploration of AI technologies, large language models, and intelligent automation. We experiment with building AI-powered tools and solutions.',
    highlights: ['Large Language Models (LLMs)', 'Intelligent Workflow Automation', 'AI-Powered Custom Tools']
  },
  {
    id: 'tech-exploration',
    code: 'SRV-06',
    group: 'AI_RND',
    icon: 'Compass',
    title: 'Technology Exploration',
    description: 'Continuous learning across emerging technologies. We research and experiment with new tools, frameworks, and approaches to expand our technical capabilities.',
    highlights: ['Emerging Tooling Research', 'Rapid Technical Prototyping', 'Cross-Domain Experimentation']
  }
];

export const VEDORA_SOLUTIONS: SolutionItem[] = [
  {
    id: 'sol-planning',
    code: 'SOL-01',
    icon: 'Map',
    title: 'Project Planning & Strategy',
    description: 'Structured approach to technology projects. We break down complex problems into manageable tasks, plan architecture, and set clear development milestones.',
    deliverables: ['Problem Decomposition', 'Architecture Blueprinting', 'Milestone Roadmapping']
  },
  {
    id: 'sol-performance',
    code: 'SOL-02',
    icon: 'Zap',
    title: 'Performance Optimization',
    description: 'Focus on efficient code and optimized solutions. We work on improving application performance, database queries, and resource utilization.',
    deliverables: ['Application Speed Tuning', 'Database Query Optimization', 'Resource Efficiency']
  },
  {
    id: 'sol-data',
    code: 'SOL-03',
    icon: 'BarChart3',
    title: 'Data & Analytics',
    description: 'Working with data processing and visualization. We explore techniques for handling, analyzing, and presenting data effectively.',
    deliverables: ['Data Processing Pipelines', 'Analytical Structuring', 'Clear Visual Presentation']
  },
  {
    id: 'sol-automation',
    code: 'SOL-04',
    icon: 'Workflow',
    title: 'Automation Tools',
    description: 'Building tools to automate repetitive tasks. We create scripts and applications that streamline workflows and improve efficiency.',
    deliverables: ['Custom Python & Shell Scripts', 'Repetitive Task Elimination', 'Workflow Streamlining']
  },
  {
    id: 'sol-api',
    code: 'SOL-05',
    icon: 'Webhook',
    title: 'API Development',
    description: 'Creating interfaces for system communication. We design and implement APIs that enable different applications to work together.',
    deliverables: ['RESTful & Service Interfaces', 'Cross-Application Integration', 'Reliable Data Contracts']
  },
  {
    id: 'sol-arch',
    code: 'SOL-06',
    icon: 'Boxes',
    title: 'System Architecture',
    description: 'Understanding and designing system structures. We learn about architectural patterns and how to organize code for scalability and maintainability.',
    deliverables: ['Modular Code Organization', 'Scalable System Patterns', 'Long-Term Maintainability']
  }
];

export const VEDORA_PROJECTS: ProjectItem[] = [
  {
    id: 'proj-sec',
    category: 'CYBERSECURITY',
    title: 'Security Analysis Tools',
    description: 'Developing Python-based tools for network security analysis and digital forensics. Exploring techniques for identifying vulnerabilities and analyzing system security.',
    tech: ['Python', 'Linux', 'Security Tools'],
    typeLabel: 'R&D / Security Tooling'
  },
  {
    id: 'proj-iot',
    category: 'EMBEDDED SYSTEMS',
    title: 'IoT Device Monitoring',
    description: 'Building IoT solutions using ESP32 and STM32 microcontrollers. Working on sensor data collection, device communication, and real-time monitoring systems.',
    tech: ['C/C++', 'ESP32', 'STM32', 'MQTT'],
    typeLabel: 'Hardware & Telemetry Build'
  },
  {
    id: 'proj-ai',
    category: 'ARTIFICIAL INTELLIGENCE',
    title: 'AI-Powered Applications',
    description: 'Experimenting with AI technologies and large language models to build intelligent applications. Exploring automation and AI-powered solutions for practical use cases.',
    tech: ['Python', 'AI/ML Libraries', 'APIs'],
    typeLabel: 'Applied AI Exploration'
  },
  {
    id: 'proj-web',
    category: 'WEB DEVELOPMENT',
    title: 'Web Application Development',
    description: 'Creating responsive web applications using modern frameworks. Building functional interfaces and backend systems for various project ideas.',
    tech: ['React', 'Node.js', 'Web Technologies'],
    typeLabel: 'Full-Stack Web Engineering'
  },
  {
    id: 'proj-auto',
    category: 'AUTOMATION',
    title: 'Automation Scripts',
    description: 'Developing scripts and tools to automate repetitive tasks and improve workflow efficiency. Focusing on practical automation solutions.',
    tech: ['Python', 'Shell Scripting', 'Automation'],
    typeLabel: 'Workflow Automation'
  },
  {
    id: 'proj-edu',
    category: 'EDUCATION',
    title: 'Technical Learning Projects',
    description: 'Personal learning projects across various technologies. Building small applications and experiments to strengthen technical skills and explore new areas.',
    tech: ['Various Technologies'],
    typeLabel: 'Foundational Engineering Lab'
  }
];

export const VEDORA_FAQS: FaqItem[] = [
  {
    question: 'What is your typical project timeline?',
    answer: 'Project timelines vary based on scope and complexity. We provide detailed estimates during the discovery phase and work with you to establish realistic milestones.'
  },
  {
    question: 'Do you work with startups?',
    answer: 'Yes, we work with companies of all sizes. We offer flexible engagement models and can adapt to your budget and timeline requirements.'
  },
  {
    question: 'What technologies do you specialize in?',
    answer: 'We specialize in modern web technologies including React, Node.js, Python, Java, and Go. We work with cloud platforms like AWS, Azure, and GCP, and databases including PostgreSQL, MongoDB, and Redis.'
  },
  {
    question: 'Do you provide ongoing support?',
    answer: 'Yes, we offer maintenance and support packages with flexible options. Support includes bug fixes, security updates, and assistance with feature enhancements.'
  },
  {
    question: 'How do you handle intellectual property?',
    answer: 'All work product and intellectual property created during our engagement belongs to you. We use standard agreements that clearly assign IP rights to our clients.'
  }
];
