export default function Footer() {
  return (
    <footer className="border-t mt-8 py-6 text-sm text-gray-600 hidden md:block">
      <div className="container mx-auto px-4 flex items-center justify-center">
        <span>© {new Date().getFullYear()} Rôles de Moto</span>
      </div>
    </footer>
  );
}
