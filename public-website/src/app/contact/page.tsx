import type { Metadata } from 'next';
import ContactExperience from './ContactExperience';

export const metadata: Metadata = {
  title: 'Contact Haven Stays',
  description:
    'Talk with Haven Stays about corporate stays, group bookings, and the right property for your next trip.',
};

export default function ContactPage() {
  return <ContactExperience />;
}
