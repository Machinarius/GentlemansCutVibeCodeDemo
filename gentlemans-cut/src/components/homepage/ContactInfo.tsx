import Link from 'next/link';

export default function ContactInfo() {
  return (
    <section className="py-20 bg-british-racing-green text-white">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          <div>
            <h3 className="text-2xl font-bold mb-4 text-lime">Hours</h3>
            <div className="space-y-2">
              <p>Monday - Friday: 9:00 AM - 7:00 PM</p>
              <p className="text-sm text-gray-300">(Lunch break 12:00 PM - 1:00 PM)</p>
              <p>Saturday - Sunday: 9:00 AM - 1:00 PM</p>
            </div>
          </div>
          
          <div>
            <h3 className="text-2xl font-bold mb-4 text-lime">Contact</h3>
            <div className="space-y-2">
              <p>Phone: (555) 123-4567</p>
              <p>Email: info@gentlemanscut.com</p>
              <p>123 Barber Lane, London</p>
            </div>
          </div>
          
          <div>
            <h3 className="text-2xl font-bold mb-4 text-lime">Quick Links</h3>
            <div className="space-y-2">
              <Link href="/chat" className="block hover:text-lime transition-colors">
                Book Appointment
              </Link>
              <Link href="/calendar" className="block hover:text-lime transition-colors">
                View Calendar
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
