import {
  Activity,
  Award,
  Baby,
  Bone,
  Brain,
  Building2,
  CalendarCheck,
  Clock,
  FileText,
  HeartPulse,
  ShieldCheck,
  Smile,
  Stethoscope,
  Users,
} from 'lucide-react';

import doctor1Img from '../assets/doctor-1.jpg';
import doctor2Img from '../assets/doctor-2.jpg';
import doctor3Img from '../assets/doctor-3.jpg';
import doctor4Img from '../assets/doctor-4.jpg';

/* Demonstration figures for the SmartCare frontend showcase */
export const HOSPITAL_STATS = [
  {
    id: 'doctors',
    value: '25+',
    label: 'Experienced Doctors',
    Icon: Stethoscope,
    tone: 'teal',
  },
  {
    id: 'departments',
    value: '8',
    label: 'Medical Departments',
    Icon: Building2,
    tone: 'blue',
  },
  {
    id: 'patients',
    value: '1000+',
    label: 'Happy Patients',
    Icon: Users,
    tone: 'teal',
  },
  {
    id: 'experience',
    value: '10+',
    label: 'Years of Experience',
    Icon: Award,
    tone: 'blue',
  },
];

export const ABOUT_HIGHLIGHTS = [
  {
    id: 'professionals',
    title: 'Experienced Professionals',
    description:
      'Dedicated specialists collaborating across departments for coordinated care.',
    Icon: ShieldCheck,
  },
  {
    id: 'facilities',
    title: 'Modern Healthcare Facilities',
    description:
      'Streamlined clinical workflows supported by clean, patient-friendly environments.',
    Icon: Building2,
  },
  {
    id: 'appointments',
    title: 'Easy Appointment Management',
    description:
      'Simple scheduling, clear time slots, and organized digital follow-ups.',
    Icon: CalendarCheck,
  },
];

export const HOME_DEPARTMENTS = [
  {
    id: 'cardiology',
    name: 'Cardiology',
    description:
      'Comprehensive heart evaluations, preventive screenings, and ongoing cardiovascular management.',
    Icon: HeartPulse,
    tone: 'teal',
  },
  {
    id: 'neurology',
    name: 'Neurology',
    description:
      'Diagnostic support and specialized care for neurological conditions affecting brain and nerves.',
    Icon: Brain,
    tone: 'blue',
  },
  {
    id: 'orthopedics',
    name: 'Orthopedics',
    description:
      'Focused treatment for bone, joint, spine, and sports-related injuries with mobility care.',
    Icon: Bone,
    tone: 'teal',
  },
  {
    id: 'pediatrics',
    name: 'Pediatrics',
    description:
      'Compassionate growth monitoring, immunizations, and routine health services for children.',
    Icon: Baby,
    tone: 'blue',
  },
  {
    id: 'dermatology',
    name: 'Dermatology',
    description:
      'Evidence-based consultations for common skin, hair, and nail conditions across all ages.',
    Icon: Smile,
    tone: 'teal',
  },
  {
    id: 'general-medicine',
    name: 'General Medicine',
    description:
      'Everyday primary care, routine check-ups, chronic condition monitoring, and referrals.',
    Icon: Activity,
    tone: 'blue',
  },
];

/* Fictional sample profiles for frontend demonstration only */
export const FEATURED_DOCTORS = [
  {
    id: 'dr-ananya-sharma',
    name: 'Dr. Ananya Sharma',
    specialization: 'Cardiology',
    qualification: 'MD, DM (Cardiology)',
    experience: '12 years experience',
    rating: '4.9',
    image: doctor1Img,
    alt: 'Portrait of Dr. Ananya Sharma, sample Cardiology specialist',
  },
  {
    id: 'dr-rohan-mehta',
    name: 'Dr. Rohan Mehta',
    specialization: 'Neurology',
    qualification: 'MD, DM (Neurology)',
    experience: '14 years experience',
    rating: '4.8',
    image: doctor2Img,
    alt: 'Portrait of Dr. Rohan Mehta, sample Neurology specialist',
  },
  {
    id: 'dr-priya-nair',
    name: 'Dr. Priya Nair',
    specialization: 'Pediatrics',
    qualification: 'MBBS, MD (Pediatrics)',
    experience: '9 years experience',
    rating: '4.9',
    image: doctor3Img,
    alt: 'Portrait of Dr. Priya Nair, sample Pediatrics specialist',
  },
  {
    id: 'dr-vikram-thapa',
    name: 'Dr. Vikram Thapa',
    specialization: 'Orthopedics',
    qualification: 'MBBS, MS (Orthopedics)',
    experience: '15 years experience',
    rating: '4.7',
    image: doctor4Img,
    alt: 'Portrait of Dr. Vikram Thapa, sample Orthopedics specialist',
  },
];

export const WHY_CHOOSE_FEATURES = [
  {
    id: 'qualified-staff',
    title: 'Qualified Medical Professionals',
    description:
      'Connect with specialists across core departments focused on accurate, compassionate care.',
    Icon: ShieldCheck,
    tone: 'teal',
  },
  {
    id: 'patient-centred',
    title: 'Patient-Centred Care',
    description:
      'Clear communication, transparent consultation steps, and respectful attention at every visit.',
    Icon: HeartPulse,
    tone: 'blue',
  },
  {
    id: 'online-appointments',
    title: 'Easy Online Appointments',
    description:
      'Find doctors by department, review availability, and manage bookings in just a few clicks.',
    Icon: Clock,
    tone: 'teal',
  },
  {
    id: 'medical-records',
    title: 'Organized Medical Records',
    description:
      'Keep visit history, consultation notes, and prescriptions neatly accessible in one place.',
    Icon: FileText,
    tone: 'blue',
  },
];
