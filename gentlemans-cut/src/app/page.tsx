import Hero from '@/components/homepage/Hero';
import Gallery from '@/components/homepage/Gallery';
import ContactInfo from '@/components/homepage/ContactInfo';

export default function HomePage() {
  return (
    <main className="min-h-screen">
      <Hero />
      <Gallery />
      <ContactInfo />
    </main>
  );
}
