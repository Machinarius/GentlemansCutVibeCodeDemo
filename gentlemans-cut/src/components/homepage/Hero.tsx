import Link from 'next/link';

export default function Hero() {
  return (
    <section className="relative h-screen bg-british-racing-green flex items-center justify-center">
      <div className="absolute inset-0 bg-gradient-to-b from-black/20 to-black/40" />
      
      <div className="relative z-10 text-center text-white px-4">
        <h1 className="text-6xl md:text-7xl font-bold mb-4">
          The Gentleman&apos;s Cut
        </h1>
        <p className="text-xl md:text-2xl mb-8 text-lime">
          Traditional Barbering with British Elegance
        </p>
        <p className="text-lg mb-12 max-w-2xl mx-auto">
          Experience the art of classic grooming in our distinguished establishment.
          Expert barbers, timeless techniques, and uncompromising attention to detail.
        </p>
        <Link
          href="/chat"
          className="inline-block bg-lime text-british-racing-green px-8 py-4 rounded-lg font-bold text-lg hover:bg-lime-light transition-colors"
        >
          Book Your Appointment
        </Link>
      </div>
    </section>
  );
}
