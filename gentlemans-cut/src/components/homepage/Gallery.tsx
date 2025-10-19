export default function Gallery() {
  const images = [
    { id: 1, alt: 'Classic barbershop interior' },
    { id: 2, alt: 'Professional haircut service' },
    { id: 3, alt: 'Traditional shaving' },
    { id: 4, alt: 'Barber tools' },
  ];

  return (
    <section className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4">
        <h2 className="text-4xl font-bold text-center text-british-racing-green mb-12">
          Our Craft
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {images.map((img) => (
            <div
              key={img.id}
              className="aspect-square bg-british-racing-green/10 rounded-lg flex items-center justify-center"
            >
              <p className="text-british-racing-green/50">{img.alt}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
